import * as Bs from "react";
import { useSyncExternalStore as ah, useState as z, useEffect as $, useRef as O, useLayoutEffect as it, useCallback as Pe, createContext as tn, useId as Ct, useContext as De, useInsertionEffect as Ja, useMemo as Ot, Children as Ng, isValidElement as Eg, Fragment as el, createElement as Pg, forwardRef as tl, Component as Dg, useImperativeHandle as lh } from "react";
import { jsx as h, jsxs as M, Fragment as G } from "react/jsx-runtime";
import q from "clsx";
import Lg from "react-markdown";
import { MathUtils as Le, Float32BufferAttribute as nl, Mesh as re, Ray as Rg, Matrix4 as Ze, Vector3 as D, Group as pe, MeshStandardMaterial as Ut, MeshBasicMaterial as Te, GreaterDepth as ch, DoubleSide as St, BufferGeometry as yt, Quaternion as mt, IncrementWrapStencilOp as so, BackSide as Ig, AlwaysStencilFunc as Og, DecrementWrapStencilOp as oo, FrontSide as Vg, Color as we, LineBasicMaterial as Bt, BufferAttribute as We, PlaneGeometry as mr, BoxGeometry as js, SphereGeometry as Hn, LineSegments as Ai, EdgesGeometry as il, Box3 as Ve, Frustum as Fg, SRGBColorSpace as rl, Vector2 as At, CylinderGeometry as uh, Triangle as dh, Euler as na, RingGeometry as zg, LatheGeometry as $g, CanvasTexture as Bg, WebGLRenderTarget as jg, Scene as gs, OrthographicCamera as Wg, ShaderMaterial as fh, TextureLoader as _g, CatmullRomCurve3 as hh, TubeGeometry as ph, ExtrudeGeometry as Ug, ShapeGeometry as mh, Shape as gh, Plane as sl, DirectionalLight as Hg, ShadowMaterial as Gg, AmbientLight as qg, NeutralToneMapping as Kg, PCFShadowMap as Yg, PMREMGenerator as Xg, WebGLRenderer as Zg, ReplaceStencilOp as ao, NotEqualStencilFunc as Qg, PerspectiveCamera as yh, Raycaster as Jg, Box2 as e1, Sphere as t1, InstancedMesh as n1, MeshLambertMaterial as i1 } from "three";
import { LineMaterial as gn } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Tt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as yn } from "three/addons/lines/LineSegmentsGeometry.js";
import { ConvexGeometry as r1 } from "three/addons/geometries/ConvexGeometry.js";
import { OrbitControls as s1 } from "three/addons/controls/OrbitControls.js";
import { createPortal as ol } from "react-dom";
import { GLTFLoader as Bc } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as o1 } from "three/addons/environments/RoomEnvironment.js";
const xh = {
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
function a1(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(xh, e);
}
const al = 0.05, l1 = 0.05, c1 = 1e-3, u1 = 4;
function d1(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + al);
}
function f1(e, t, n, i) {
  const r = n.attack + n.decay + al, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let d = 0; d < o; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function h1(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function p1(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + al));
}
function m1(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(c1) / Math.log(e.feedback)));
}
let lo = null;
function g1(e) {
  if (lo)
    return lo;
  const t = e.createGain();
  t.gain.value = u1;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), lo = t, t;
}
function jc(e, t, n) {
  const i = e.currentTime, r = g1(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? h1(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? d1(e, o, l, c) : f1(e, o, l, c);
  }
  const a = (p1(t) + m1(t.shimmer) + l1) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Lr = null, ia = !0, ra = 1;
function wh(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function y1(e) {
  typeof e == "boolean" && (ia = e);
}
function x1(e) {
  ra = wh(e, ra);
}
function w1() {
  if (Lr)
    return Lr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Lr = new e();
  } catch {
    return null;
  }
  return Lr;
}
function b1(e = "chime", t) {
  if (!ia || !a1(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ra * wh(t?.volume, 1);
  if (n === 0)
    return;
  const i = w1();
  if (!i)
    return;
  const r = xh[e];
  if (i.state === "running")
    jc(i, r, n);
  else
    try {
      i.resume().then(() => {
        ia && i.state === "running" && jc(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const bi = "nurb-sound-enabled", ll = "nurb-sound-volume", Wc = "nurb-completion-sound", cl = 0.6;
function On(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function ys(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function ul(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : cl;
}
function E7() {
  const e = On(Wc);
  e !== null && (e === "off" && On(bi) === null && ys(bi, "off"), ys(Wc, null));
  const t = On(bi) !== "off", n = On(ll), i = n === null ? cl : ul(Number(n));
  return dl(t, i), { enabled: t, volume: i };
}
function P7(e) {
  ys(bi, e ? null : "off"), dl(e, v1());
}
function D7(e) {
  const t = ul(e);
  ys(ll, String(t)), dl(On(bi) !== "off", t);
}
function v1() {
  const e = On(ll);
  return e === null ? cl : ul(Number(e));
}
function dl(e, t) {
  try {
    y1(e), x1(t);
  } catch {
  }
}
function Ti(e, t) {
  if (!(typeof window > "u") && On(bi) !== "off")
    try {
      b1(e, t);
    } catch {
    }
}
const k1 = () => Math.min(4, Math.max(2, Math.ceil(window.devicePixelRatio || 1))), M1 = (e) => {
  if (typeof window.matchMedia != "function") return () => {
  };
  let t;
  const n = () => {
    t?.removeEventListener("change", n), t = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`), t.addEventListener("change", n), e();
  };
  return n(), () => t.removeEventListener("change", n);
}, S1 = () => ah(M1, k1, () => 2);
function L7(e) {
  const t = S1(), n = e(t), [i, r] = z({ src: n, density: t });
  return $(() => {
    if (n === i.src) return;
    let o = !0;
    const s = new Image();
    return s.onload = s.onerror = () => {
      o && r({ src: n, density: t });
    }, s.src = n, () => {
      o = !1;
    };
  }, [n, t, i.src]), { src: i.src, srcSet: `${i.src} ${i.density}x` };
}
const sa = "nurb-theme", bh = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function A1() {
  let e = null;
  try {
    e = localStorage.getItem(sa);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function oa() {
  const e = A1(), t = e === "dark" || e === "system" && !!bh?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function R7(e) {
  try {
    e === "system" ? localStorage.removeItem(sa) : localStorage.setItem(sa, e);
  } catch {
  }
  oa();
}
function I7() {
  oa(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), bh?.addEventListener("change", oa);
}
const Ht = () => document.documentElement.dataset.theme === "dark", T1 = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, vh = () => ah(T1, Ht, () => !1), kh = "input, textarea, [contenteditable='true']";
function Mh(e) {
  const t = getComputedStyle(e);
  return (t.webkitUserSelect || t.userSelect) === "none";
}
function Sh(e) {
  const t = e instanceof Text ? e.parentElement : e;
  return !(t instanceof Element) || Mh(t) ? !1 : [...t.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && !!n.textContent?.trim());
}
function O7(e) {
  const t = getSelection();
  return !!t?.toString() && Sh(e) && t.getRangeAt(0).intersectsNode(e);
}
function _c() {
  document.activeElement?.matches(kh) || getSelection()?.removeAllRanges();
}
function V7() {
  document.addEventListener("selectstart", (e) => {
    const t = e.target instanceof Element ? e.target : e.target?.parentElement;
    t?.closest(kh) || Sh(e.target) || (e.preventDefault(), t !== document.body && t !== document.documentElement && _c());
  }), document.addEventListener("pointerdown", (e) => {
    e.button === 0 && e.target instanceof Element && Mh(e.target) && _c();
  }, !0);
}
const Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, fe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, C1 = 140;
function Ah() {
  const e = O(null);
  return it(() => {
    const t = e.current;
    return t instanceof HTMLDialogElement && t.showModal(), () => {
      const n = N1() ? E1(t) : void 0;
      t instanceof HTMLDialogElement && t.close?.(), n?.box.width && queueMicrotask(() => {
        t.isConnected || P1(t, n);
      });
    };
  }, []), e;
}
const N1 = () => typeof Element.prototype.animate == "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function E1(e) {
  return {
    box: e.getBoundingClientRect(),
    scrim: e instanceof HTMLDialogElement ? getComputedStyle(e, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [e, ...e.querySelectorAll("*")].filter((t) => t.scrollTop || t.scrollLeft).map((t) => [t, t.scrollTop, t.scrollLeft])
  };
}
function P1(e, { box: t, scrim: n, scrolled: i }) {
  const r = document.createElement("div");
  r.inert = !0, r.ariaHidden = "true", Object.assign(r.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: n }), Object.assign(e.style, { position: "fixed", margin: "0", left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" }), e instanceof HTMLDialogElement && e.setAttribute("open", ""), r.append(e), ([...document.querySelectorAll("dialog:modal")].pop() ?? document.body).append(r);
  for (const [a, l, c] of i) a.scrollTo({ top: l, left: c, behavior: "instant" });
  const s = () => r.remove();
  r.animate({ opacity: [1, 0] }, { duration: C1, easing: "ease-out", fill: "forwards" }).finished.then(s, s);
}
function F7({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = z("idle"), o = O(null);
  $(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = Pe(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Pe(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!D1(l)) throw new Error("clipboard unavailable");
        Ti("success"), t?.(l), s("copied");
      } catch (c) {
        Ti("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function D1(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const L1 = {
  section: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ h("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ h("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  play: /* @__PURE__ */ h("polygon", { points: "3.5 2 10 6 3.5 10" }),
  "chevron-right": /* @__PURE__ */ h("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ h("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ h("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ h("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ h("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ h("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ h("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ h("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ h("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ h("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ h("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ h("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ h("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ h("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ h("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ M(G, { children: [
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
  loader: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ h("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ h("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ h("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ h("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ h("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ h("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ h("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ h("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ M(G, { children: [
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
  user: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ h("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ h("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ h("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ h("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ h("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  system: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "M1.25 7.25H6" }),
    /* @__PURE__ */ h("path", { d: "M6 4.75H10.75" }),
    /* @__PURE__ */ h("path", { d: "M6 1.25L6 10.75" }),
    /* @__PURE__ */ h("path", { d: "M8.75 1.25L3.25 1.25C2.14543 1.25 1.25 2.14543 1.25 3.25L1.25 8.75C1.25 9.85457 2.14543 10.75 3.25 10.75L8.75 10.75C9.85457 10.75 10.75 9.85457 10.75 8.75L10.75 3.25C10.75 2.14543 9.85457 1.25 8.75 1.25Z" })
  ] }),
  tag: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ h("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ h("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function te({ name: e, className: t, ...n }) {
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
      children: L1[e]
    }
  );
}
const fl = tn({});
function gr(e) {
  const t = O(null);
  return t.current === null && (t.current = e()), t.current;
}
const R1 = typeof window < "u", nr = R1 ? it : $, yr = /* @__PURE__ */ tn(null);
function hl(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function jn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Vt = (e, t, n) => n > t ? t : n < e ? e : n;
function aa(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Gn = () => {
}, xt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Gn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(aa(t, n));
}, xt = (e, t, n) => {
  if (!e)
    throw new Error(aa(t, n));
});
const Zt = {}, pl = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ml = (e) => typeof e == "object" && e !== null, gl = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Th(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const It = /* @__NO_SIDE_EFFECTS__ */ (e) => e, xr = (...e) => e.reduce((t, n) => (i) => n(t(i))), Ci = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class xs {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return hl(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    jn(this.subscriptions, t);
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
const dt = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, pt = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Ch = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Uc = /* @__PURE__ */ new Set();
function Ws(e, t, n) {
  e || Uc.has(t) || (console.warn(aa(t, n)), Uc.add(t));
}
const I1 = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Nh = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, O1 = 1e-7, V1 = 12;
function F1(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = Nh(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > O1 && ++a < V1);
  return s;
}
// @__NO_SIDE_EFFECTS__
function wr(e, t, n, i) {
  if (e === t && n === i)
    return It;
  const r = (o) => F1(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : Nh(r(o), t, i);
}
const Eh = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, yl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Ph = /* @__PURE__ */ wr(0.33, 1.53, 0.69, 0.99), xl = /* @__PURE__ */ yl(Ph), Dh = /* @__PURE__ */ Eh(xl), Lh = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * xl(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), wl = (e) => 1 - Math.sin(Math.acos(e)), Rh = /* @__PURE__ */ yl(wl), Ih = /* @__PURE__ */ Eh(wl), z1 = /* @__PURE__ */ wr(0.42, 0, 1, 1), $1 = /* @__PURE__ */ wr(0, 0, 0.58, 1), Oh = /* @__PURE__ */ wr(0.42, 0, 0.58, 1), Vh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Fh(e, t) {
  return /* @__PURE__ */ Vh(e) ? e[I1(0, e.length, t)] : e;
}
const zh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Hc = {
  linear: It,
  easeIn: z1,
  easeInOut: Oh,
  easeOut: $1,
  circIn: wl,
  circInOut: Ih,
  circOut: Rh,
  backIn: xl,
  backInOut: Dh,
  backOut: Ph,
  anticipate: Lh
}, B1 = (e) => typeof e == "string", Gc = (e) => {
  if (/* @__PURE__ */ zh(e)) {
    xt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ wr(t, n, i, r);
  } else if (B1(e))
    return xt(Hc[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Hc[e];
  return e;
}, Rr = [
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
function j1(e) {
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
    schedule: (c, u = !1, d = !1) => {
      const p = d && i ? t : n;
      return u && o.add(c), p.add(c), c;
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
      const u = t;
      t = n, n = u, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(c));
    }
  };
  return l;
}
const W1 = 40;
function $h(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Rr.reduce((v, k) => (v[k] = j1(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: p, postRender: m } = s, g = () => {
    const v = Zt.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, W1), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Rr.reduce((v, k) => {
    const A = s[k];
    return v[k] = (P, C = !1, N = !1) => (n || y(), A.schedule(P, C, N)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < Rr.length; k++)
      s[Rr[k]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: ae, cancel: Qt, state: $e, steps: co } = /* @__PURE__ */ $h(typeof requestAnimationFrame < "u" ? requestAnimationFrame : It, !0);
let Jr;
function _1() {
  Jr = void 0;
}
const Qe = {
  now: () => (Jr === void 0 && Qe.set($e.isProcessing || Zt.useManualTiming ? $e.timestamp : performance.now()), Jr),
  set: (e) => {
    Jr = e, queueMicrotask(_1);
  }
}, vi = (e) => Math.round(e * 1e5) / 1e5, Bh = (e) => (t) => typeof t == "string" && t.startsWith(e), jh = /* @__PURE__ */ Bh("--"), U1 = /* @__PURE__ */ Bh("var(--"), bl = (e) => U1(e) ? H1.test(e.split("/*")[0].trim()) : !1, H1 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function qc(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Di = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, ir = {
  ...Di,
  transform: (e) => Vt(0, 1, e)
}, Ir = {
  ...Di,
  default: 1
}, vl = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function G1(e) {
  return e == null;
}
const q1 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, kl = (e, t) => (n) => !!(typeof n == "string" && q1.test(n) && n.startsWith(e) || t && !G1(n) && Object.prototype.hasOwnProperty.call(n, t)), Wh = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(vl);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, K1 = (e) => Vt(0, 255, e), uo = {
  ...Di,
  transform: (e) => Math.round(K1(e))
}, Vn = {
  test: /* @__PURE__ */ kl("rgb", "red"),
  parse: /* @__PURE__ */ Wh("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + uo.transform(e) + ", " + uo.transform(t) + ", " + uo.transform(n) + ", " + vi(ir.transform(i)) + ")"
};
function Y1(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const la = {
  test: /* @__PURE__ */ kl("#"),
  parse: Y1,
  transform: Vn.transform
}, br = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Kt = /* @__PURE__ */ br("deg"), Wt = /* @__PURE__ */ br("%"), W = /* @__PURE__ */ br("px"), X1 = /* @__PURE__ */ br("vh"), Z1 = /* @__PURE__ */ br("vw"), Kc = {
  ...Wt,
  parse: (e) => Wt.parse(e) / 100,
  transform: (e) => Wt.transform(e * 100)
}, mi = {
  test: /* @__PURE__ */ kl("hsl", "hue"),
  parse: /* @__PURE__ */ Wh("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Wt.transform(vi(t)) + ", " + Wt.transform(vi(n)) + ", " + vi(ir.transform(i)) + ")"
}, Be = {
  test: (e) => Vn.test(e) || la.test(e) || mi.test(e),
  parse: (e) => Vn.test(e) ? Vn.parse(e) : mi.test(e) ? mi.parse(e) : la.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Vn.transform(e) : mi.transform(e),
  getAnimatableNone: (e) => {
    const t = Be.parse(e);
    return t.alpha = 0, Be.transform(t);
  }
}, Q1 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, _h = /* @__PURE__ */ new RegExp(vl.source), Uh = /* @__PURE__ */ new RegExp(Q1.source, "i");
function J1(e) {
  return isNaN(e) && typeof e == "string" && (_h.test(e) || Uh.test(e));
}
const Hh = "number", Gh = "color", ey = "var", ty = "var(", Yc = "${}", ny = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function iy(e) {
  const t = e.toString();
  return _h.test(t) || Uh.test(t);
}
function rr(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(ny, (l) => (Be.test(l) ? (i.color.push(o), r.push(Gh), n.push(Be.parse(l))) : l.startsWith(ty) ? (i.var.push(o), r.push(ey), n.push(l)) : (i.number.push(o), r.push(Hh), n.push(parseFloat(l))), ++o, Yc)).split(Yc);
  return { values: n, split: a, indexes: i, types: r };
}
function ry(e) {
  return rr(e).values;
}
function qh({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Hh ? r += vi(i[o]) : s === Gh ? r += Be.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function sy(e) {
  return qh(rr(e));
}
const oy = (e) => typeof e == "number" ? 0 : Be.test(e) ? Be.getAnimatableNone(e) : e, ay = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : oy(e);
function ly(e) {
  const t = rr(e);
  return qh(t)(t.values.map((i, r) => ay(i, t.split[r])));
}
const gt = {
  test: J1,
  parse: ry,
  createTransformer: sy,
  getAnimatableNone: ly
};
function fo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function cy({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = fo(l, a, e + 1 / 3), o = fo(l, a, e), s = fo(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function ws(e, t) {
  return (n) => n > 0 ? t : e;
}
const de = (e, t, n) => e + (t - e) * n, ho = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, uy = [la, Vn, mi], dy = (e) => uy.find((t) => t.test(e));
function Xc(e) {
  const t = dy(e);
  if (!t)
    return Gn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === mi && (n = cy(n)), n;
}
const Zc = (e, t) => {
  const n = Xc(e), i = Xc(t);
  if (!n || !i)
    return ws(e, t);
  const r = { ...n };
  return (o) => (r.red = ho(n.red, i.red, o), r.green = ho(n.green, i.green, o), r.blue = ho(n.blue, i.blue, o), r.alpha = de(n.alpha, i.alpha, o), Vn.transform(r));
}, ca = /* @__PURE__ */ new Set(["none", "hidden"]);
function fy(e, t) {
  return ca.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function hy(e, t) {
  return (n) => de(e, t, n);
}
function Ml(e) {
  return typeof e == "number" ? hy : typeof e == "string" ? bl(e) ? ws : Be.test(e) ? Zc : gy : Array.isArray(e) ? Kh : typeof e == "object" ? Be.test(e) ? Zc : py : ws;
}
function Kh(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Ml(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function py(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ml(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function my(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const gy = (e, t) => {
  const n = gt.createTransformer(t), i = rr(e), r = rr(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? ca.has(e) && !r.values.length || ca.has(t) && !i.values.length ? fy(e, t) : xr(Kh(my(i, r), r.values), n) : (Gn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), ws(e, t));
}, Qc = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function yy(e, t) {
  const n = Qc.exec(e);
  if (!n)
    return;
  const i = Qc.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => vi(de(o, s, a)) + r;
}
function Sl(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return de(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = yy(e, t);
    if (r)
      return r;
  }
  return Ml(e)(e, t);
}
const xy = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ae.update(t, n),
    stop: () => Qt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => $e.isProcessing ? $e.timestamp : Qe.now()
  };
}, Yh = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Al = 2e4;
function Tl(e, t = 50, n = Al, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Xh(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Tl(i), Al);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ pt(r)
  };
}
const ke = {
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
function ua(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const wy = 12;
function by(e, t, n) {
  let i = n;
  for (let r = 1; r < wy; r++)
    i = i - e(i) / t(i);
  return i;
}
const po = 1e-3;
function vy({ duration: e = ke.duration, bounce: t = ke.bounce, velocity: n = ke.velocity, mass: i = ke.mass }) {
  let r, o;
  Gn(e <= /* @__PURE__ */ dt(ke.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Vt(ke.minDamping, ke.maxDamping, s), e = Vt(ke.minDuration, ke.maxDuration, /* @__PURE__ */ pt(e)), s < 1 ? (r = (c) => {
    const u = c * s, d = u * e, f = u - n, p = ua(c, s), m = Math.exp(-d);
    return po - f / p * m;
  }, o = (c) => {
    const d = c * s * e, f = d * n + n, p = s * s * c * c * e, m = Math.exp(-d), g = ua(c * c, s);
    return (-r(c) + po > 0 ? -1 : 1) * ((f - p) * m) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -po + u * d;
  }, o = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = by(r, o, a);
  if (e = /* @__PURE__ */ dt(e), isNaN(l))
    return {
      stiffness: ke.stiffness,
      damping: ke.damping,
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
const Zh = ["duration", "bounce"], Qh = ["stiffness", "damping", "mass"];
function bs(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function ky(e) {
  let t = {
    velocity: ke.velocity,
    stiffness: ke.stiffness,
    damping: ke.damping,
    mass: ke.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!bs(e, Qh) && bs(e, Zh))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Vt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ke.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = vy({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ke.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function sr(e = ke.visualDuration, t = ke.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = ky({
    ...n,
    velocity: -/* @__PURE__ */ pt(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ pt(Math.sqrt(s / l)), m = f * p, g = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? ke.restSpeed.granular : ke.restSpeed.default), g.restDelta = n.restDelta || (C ? ke.restDelta.granular : ke.restDelta.default);
  };
  y();
  let x, b, v;
  if (f < 1) {
    const C = ua(p, f), N = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      N.A = (g.velocity + m * g.delta) / C, N.sinC = m * N.A + g.delta * C, N.cosC = m * g.delta - N.A * C;
    };
    const S = (T) => {
      T !== N.t && (N.t = T, N.env = Math.exp(-m * T), N.sin = Math.sin(C * T), N.cos = Math.cos(C * T));
    };
    x = (T) => (S(T), g.target - N.env * (N.A * N.sin + g.delta * N.cos)), b = (T) => (S(T), N.env * (N.sinC * N.sin + N.cosC * N.cos));
  } else if (f === 1) {
    x = (N) => g.target - Math.exp(-p * N) * (g.delta + (g.velocity + p * g.delta) * N);
    const C = { C: 0 };
    v = () => {
      C.C = g.velocity + p * g.delta;
    }, b = (N) => Math.exp(-p * N) * (p * C.C * N - g.velocity);
  } else {
    const C = p * Math.sqrt(f * f - 1);
    x = (S) => {
      const T = Math.exp(-m * S), R = Math.min(C * S, 300);
      return g.target - T * ((g.velocity + m * g.delta) * Math.sinh(R) + C * g.delta * Math.cosh(R)) / C;
    };
    const N = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      N.P = (g.velocity + m * g.delta) / C, N.sinh = m * N.P - g.delta * C, N.cosh = m * g.delta - N.P * C;
    }, b = (S) => {
      const T = Math.exp(-m * S), R = Math.min(C * S, 300);
      return T * (N.sinh * Math.sinh(R) + N.cosh * Math.cosh(R));
    };
  }
  v();
  const k = !bs(n, Qh) && bs(n, Zh), A = d && c || null, P = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, N) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ pt(N), n.restSpeed && n.restDelta || y(), P.calculatedDuration = A, o.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ dt(b(C)),
    next: (C) => {
      const N = x(C);
      if (d)
        o.done = C >= c;
      else {
        const S = /* @__PURE__ */ dt(b(C));
        o.done = Math.abs(S) <= g.restSpeed && Math.abs(g.target - N) <= g.restDelta;
      }
      return o.value = o.done ? g.target : N, o;
    },
    toString: () => {
      const C = Math.min(Tl(P), Al), N = Yh((S) => P.next(C * S).value, C, 30);
      return C + "ms " + N;
    },
    toTransition: () => {
    }
  };
  return P;
}
sr.applyToOptions = (e) => {
  const t = Xh(e, 100, sr);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ dt(t.duration), e.type = "keyframes", e;
};
function da({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const y = d + g, x = s === void 0 ? y : s(y);
  x !== y && (g = x - d);
  const b = (C) => -g * Math.exp(-C / i), v = (C) => {
    const N = b(C);
    f.done = Math.abs(N) <= c, f.value = f.done ? x : x + N;
  };
  let k, A;
  const P = (C) => {
    p(f.value) && (k = C, A = sr({
      keyframes: [f.value, m(f.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -b(C) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: u
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (C) => {
      let N = !1;
      return !A && k === void 0 && (N = !0, v(C), P(C)), k !== void 0 && C >= k ? A.next(C - k) : (!N && v(C), f);
    }
  };
}
function My(e, t, n) {
  const i = [], r = n || Zt.mix || Sl, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || It : t;
      a = xr(l, a);
    }
    i.push(a);
  }
  return i;
}
function Jh(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (xt(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = My(t, i, r), l = a.length, c = (u) => {
    if (s && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ Ci(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(Vt(e[0], e[o - 1], u)) : c;
}
function ep(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Ci(0, t, i);
    e.push(de(n, 1, r));
  }
}
function tp(e) {
  const t = [0];
  return ep(t, e.length - 1), t;
}
function Sy(e, t) {
  return e.map((n) => n * t);
}
function Ay(e, t) {
  return e.map(() => t || Oh).splice(0, e.length - 1);
}
function gi({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Vh(i) ? i.map(Gc) : Gc(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Zt.mix || Sl)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (o.value = u ? u(r(e > 0 ? Vt(0, 1, d / e) : 1)) : c, o.done = d >= e, o)
    };
  }
  const s = Sy(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : tp(t),
    e
  ), a = Jh(s, t, {
    ease: Array.isArray(r) ? r : Ay(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const Ty = 5;
function Cy(e, t, n) {
  const i = Math.max(t - Ty, 0);
  return /* @__PURE__ */ Ch(n - e(i), t - i);
}
function Ny(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Cy((i) => e.next(i).value, t, e.next(t).value);
}
const Ey = (e) => e !== null;
function _s(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(Ey), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Py = {
  decay: da,
  inertia: da,
  tween: gi,
  keyframes: gi,
  spring: sr
};
function np(e) {
  typeof e.type == "string" && (e.type = Py[e.type]);
}
function ip(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Qe.now(),
    frameTimestamp: $e.timestamp,
    frameIsProcessing: $e.isProcessing
  };
}
function rp(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...ip("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Dy(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...ip("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Cl {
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
const Ly = (e) => e / 100;
class vs extends Cl {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Qe.now() && this.tick(Qe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), rp(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    np(t);
    const { type: n = gi, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || gi;
    process.env.NODE_ENV !== "production" && l !== gi && xt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== gi && typeof a[0] != "number" && (this.mixKeyframes = xr(Ly, Sl(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Tl(c));
    const { calculatedDuration: u } = c;
    this.calculatedDuration = u, this.resolvedDuration = u + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: f, repeatDelay: p, type: m, onUpdate: g, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const x = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), b = this.playbackSpeed >= 0 ? x < 0 : x > r;
    this.currentTime = Math.max(x, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, k = i;
    if (d) {
      const N = Math.min(this.currentTime, r) / a;
      let S = Math.floor(N), T = N % 1;
      !T && N >= 1 && (T = 1), T === 1 && S--, S = Math.min(S, d + 1), S % 2 && (f === "reverse" ? (T = 1 - T, p && (T -= p / a)) : f === "mirror" && (k = s)), v = Vt(0, 1, T) * a;
    }
    let A;
    b ? (this.delayState.value = u[0], A = this.delayState) : A = k.next(v), o && !b && (A.value = o(A.value));
    let { done: P } = A;
    !b && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && m !== da && (A.value = _s(u, this.options, y, this.speed)), g && g(A.value), C && this.finish(), A;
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
    return /* @__PURE__ */ pt(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ pt(t);
  }
  get time() {
    return /* @__PURE__ */ pt(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ dt(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Ny(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Qe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ pt(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = xy, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Qe.now()), this.holdTime = this.currentTime;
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
const Ry = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Iy(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(vl) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Ry.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Oy = /\b([a-z-]*)\(.*?\)/gu, fa = {
  ...gt,
  getAnimatableNone: (e) => {
    const t = e.match(Oy);
    return t ? t.map(Iy).join(" ") : e;
  }
}, ha = {
  ...gt,
  getAnimatableNone: (e) => {
    const t = gt.parse(e);
    return gt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Jc = {
  ...Di,
  transform: Math.round
}, pa = {
  rotate: Kt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Kt,
  rotateX: Kt,
  rotateY: Kt,
  rotateZ: Kt,
  scale: Ir,
  scaleX: Ir,
  scaleY: Ir,
  scaleZ: Ir,
  skew: Kt,
  skewX: Kt,
  skewY: Kt,
  distance: W,
  translateX: W,
  translateY: W,
  translateZ: W,
  x: W,
  y: W,
  z: W,
  perspective: W,
  transformPerspective: W,
  opacity: ir,
  originX: Kc,
  originY: Kc,
  originZ: W
}, _t = {
  // Border props
  borderWidth: W,
  borderTopWidth: W,
  borderRightWidth: W,
  borderBottomWidth: W,
  borderLeftWidth: W,
  borderRadius: W,
  borderTopLeftRadius: W,
  borderTopRightRadius: W,
  borderBottomRightRadius: W,
  borderBottomLeftRadius: W,
  // Positioning props
  width: W,
  maxWidth: W,
  height: W,
  maxHeight: W,
  top: W,
  right: W,
  bottom: W,
  left: W,
  inset: W,
  insetBlock: W,
  insetBlockStart: W,
  insetBlockEnd: W,
  insetInline: W,
  insetInlineStart: W,
  insetInlineEnd: W,
  // Spacing props
  padding: W,
  paddingTop: W,
  paddingRight: W,
  paddingBottom: W,
  paddingLeft: W,
  paddingBlock: W,
  paddingBlockStart: W,
  paddingBlockEnd: W,
  paddingInline: W,
  paddingInlineStart: W,
  paddingInlineEnd: W,
  margin: W,
  marginTop: W,
  marginRight: W,
  marginBottom: W,
  marginLeft: W,
  marginBlock: W,
  marginBlockStart: W,
  marginBlockEnd: W,
  marginInline: W,
  marginInlineStart: W,
  marginInlineEnd: W,
  // Typography
  fontSize: W,
  // Misc
  backgroundPositionX: W,
  backgroundPositionY: W,
  ...pa,
  zIndex: Jc,
  // SVG
  fillOpacity: ir,
  strokeOpacity: ir,
  numOctaves: Jc
}, Vy = {
  ..._t,
  // Color props
  color: Be,
  backgroundColor: Be,
  outlineColor: Be,
  fill: Be,
  stroke: Be,
  // Border props
  borderColor: Be,
  borderTopColor: Be,
  borderRightColor: Be,
  borderBottomColor: Be,
  borderLeftColor: Be,
  filter: fa,
  WebkitFilter: fa,
  mask: ha,
  WebkitMask: ha
}, sp = (e) => Vy[e], Fy = /* @__PURE__ */ new Set([fa, ha]);
function Nl(e, t) {
  let n = sp(e);
  return Fy.has(n) || (n = gt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function zy(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Fn = (e) => e * 180 / Math.PI, ma = (e) => {
  const t = Fn(Math.atan2(e[1], e[0]));
  return ga(t);
}, $y = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: ma,
  rotateZ: ma,
  skewX: (e) => Fn(Math.atan(e[1])),
  skewY: (e) => Fn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, ga = (e) => (e = e % 360, e < 0 && (e += 360), e), eu = ma, tu = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), nu = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), By = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: tu,
  scaleY: nu,
  scale: (e) => (tu(e) + nu(e)) / 2,
  rotateX: (e) => ga(Fn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => ga(Fn(Math.atan2(-e[2], e[0]))),
  rotateZ: eu,
  rotate: eu,
  skewX: (e) => Fn(Math.atan(e[4])),
  skewY: (e) => Fn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function ya(e) {
  return e.includes("scale") ? 1 : 0;
}
function xa(e, t) {
  if (!e || e === "none")
    return ya(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = By, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = $y, r = a;
  }
  if (!r)
    return ya(t);
  const o = i[t], s = r[1].split(",").map(jy);
  return typeof o == "function" ? o(s) : s[o];
}
const op = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return xa(n, t);
};
function jy(e) {
  return parseFloat(e.trim());
}
const xn = [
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
], nn = /* @__PURE__ */ new Set([...xn, "pathRotation"]), iu = (e) => e === Di || e === W, Wy = /* @__PURE__ */ new Set(["x", "y", "z"]), _y = xn.filter((e) => !Wy.has(e));
function Uy(e) {
  const t = [];
  return _y.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Hy = /* @__PURE__ */ new Set(["bottom", "right"]);
function ru(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const zn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => ru(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => ru(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => xa(e, "x"),
  y: ({ transform: e }) => xa(e, "y")
};
zn.translateX = zn.x;
zn.translateY = zn.y;
const $n = /* @__PURE__ */ new Set();
let wa = !1, ba = !1, va = !1;
function ap() {
  if (ba) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    $n.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Hy.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = Uy(r);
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
  ba = !1, wa = !1, $n.forEach((e) => e.complete(va)), $n.clear();
}
function lp() {
  $n.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (ba = !0);
  });
}
function Gy() {
  va = !0, lp(), ap(), va = !1;
}
function qy(e, t, n) {
  if (typeof e == "string") {
    if (pl(e) || gl(e))
      return parseFloat(e);
    if (!gt.test(e) && gt.test(n))
      return Nl(t, n);
  }
  return e ?? void 0;
}
class El {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? ($n.add(this), wa || (wa = !0, ae.read(lp), ae.resolveKeyframes(ap))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = qy(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    zy(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), $n.delete(this);
  }
  cancel() {
    this.state === "scheduled" && ($n.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Pl = (e) => e.startsWith("--");
function cp(e, t, n) {
  Pl(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Ky = {};
function up(e, t) {
  const n = /* @__PURE__ */ Th(e);
  return () => Ky[t] ?? n();
}
const Yy = /* @__PURE__ */ up(() => window.ScrollTimeline !== void 0, "scrollTimeline"), dp = /* @__PURE__ */ up(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), qi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, su = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ qi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ qi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ qi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ qi([0.33, 1.53, 0.69, 0.99])
};
function fp(e, t) {
  if (e)
    return typeof e == "function" ? dp() ? Yh(e, t) : "ease-out" : /* @__PURE__ */ zh(e) ? qi(e) : Array.isArray(e) ? e.map((n) => fp(n, t) || su.easeOut) : su[e];
}
function Xy(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = fp(a, r);
  Array.isArray(d) && (u.easing = d);
  const f = {
    delay: i,
    duration: r,
    easing: Array.isArray(d) ? "linear" : d,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return c && (f.pseudoElement = c), e.animate(u, f);
}
function Dl(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Zy({ type: e, ...t }) {
  return Dl(e) && dp() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class hp extends Cl {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, xt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Zy(t);
    this.animation = Xy(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const u = _s(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), cp(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, rp(this, t, c);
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
    return /* @__PURE__ */ pt(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ pt(t);
  }
  get time() {
    return /* @__PURE__ */ pt(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ dt(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Yy() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), It) : r(this);
  }
}
const pp = {
  anticipate: Lh,
  backInOut: Dh,
  circInOut: Ih
};
function Qy(e) {
  return e in pp;
}
function Jy(e) {
  typeof e.ease == "string" && Qy(e.ease) && (e.ease = pp[e.ease]);
}
const mo = 10;
class ex extends hp {
  constructor(t) {
    Jy(t), np(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new vs({
      ...s,
      autoplay: !1
    }), l = Math.max(mo, Qe.now() - this.startTime), c = Vt(0, mo, l - mo), u = a.sample(l).value, { name: d } = this.options;
    o && d && cp(o, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const ou = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(gt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function tx(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function nx(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = ou(r, t), a = ou(o, t);
  return !s || !a ? (s !== a && Gn(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : tx(e) || (n === "spring" || Dl(n)) && i;
}
function ka(e) {
  e.duration = 0, e.type = "keyframes";
}
const Ma = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), ix = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function rx(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && ix.test(e[t]))
      return !0;
  return !1;
}
const au = /* @__PURE__ */ new Set([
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
]), sx = /* @__PURE__ */ Th(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function ox(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(Ma.has(n) || au.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return sx() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Ma.has(n) || au.has(n) && rx(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const ax = 40;
class lx extends Cl {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Qe.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || El;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, s, !u), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = Qe.now();
    let d = !0;
    nx(t, o, s, a) || (d = !1, (Zt.instantAnimations || !l) && u?.(_s(t, i, n)), t[0] = t[t.length - 1], ka(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > ax ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && ox(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new ex(i);
      } catch {
        g = new vs(i);
      }
    } else
      g = new vs(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Gy()), this._animation;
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
class cx {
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
    return lu(this.animations, "duration");
  }
  get iterationDuration() {
    return lu(this.animations, "iterationDuration");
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
function lu(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class ux extends cx {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function mp(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const cu = 30, dx = (e) => !isNaN(parseFloat(e)), Xi = {
  current: void 0
};
class Zi {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Qe.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Qe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = dx(this.current));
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
    return process.env.NODE_ENV !== "production" && Ws(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new xs())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new xs(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return Xi.current && Xi.current.push(this), this.current;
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
    const t = Qe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > cu)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, cu);
    return /* @__PURE__ */ Ch(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Jt(e, t) {
  return new Zi(e, t);
}
function gp(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Ll(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? gp(n, e) : n;
}
const fx = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, hx = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), px = {
  type: "keyframes",
  duration: 0.8
}, mx = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, gx = (e, { keyframes: t }) => t.length > 2 ? px : nn.has(e) ? e.startsWith("scale") ? hx(t[1]) : fx : mx, yx = /* @__PURE__ */ new Set([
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
function xx(e) {
  for (const t in e)
    if (!yx.has(t))
      return !0;
  return !1;
}
const Us = (e, t, n, i = {}, r, o) => (s) => {
  const a = Ll(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ dt(l);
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
      s(), a.onComplete && a.onComplete();
    },
    name: e,
    motionValue: t,
    element: o ? void 0 : r
  };
  xx(a) || Object.assign(u, gx(e, u)), u.duration && (u.duration = /* @__PURE__ */ dt(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ dt(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (ka(u), u.delay === 0 && (d = !0)), (Zt.instantAnimations || Zt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, ka(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !o && t.get() !== void 0) {
    const f = _s(u.keyframes, a);
    if (f !== void 0) {
      ae.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new vs(u) : new lx(u);
}, wx = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function bx(e) {
  const t = wx.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const vx = 4;
function yp(e, t, n = 1) {
  xt(n <= vx, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = bx(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return pl(s) ? parseFloat(s) : s;
  }
  return bl(r) ? yp(r, t, n + 1) : r;
}
function uu(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Rl(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = uu(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = uu(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function Bn(e, t, n) {
  const i = e.getProps();
  return Rl(i, t, n !== void 0 ? n : i.custom, e);
}
const Il = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...xn
]), Sa = (e) => Array.isArray(e);
function kx(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Jt(n));
}
function Mx(e) {
  return Sa(e) ? e[e.length - 1] || 0 : e;
}
function Sx(e, t) {
  const n = Bn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Mx(o[s]);
    kx(e, s, a);
  }
}
const je = (e) => !!(e && e.getVelocity);
function Ax(e) {
  return !!(je(e) && e.add);
}
function Aa(e, t) {
  const n = e.getValue("willChange");
  if (Ax(n))
    return n.add(t);
  if (!n && Zt.WillChange) {
    const i = new Zt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function vr(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Tx = "framerAppearId", xp = "data-" + vr(Tx);
function wp(e) {
  return e.props[xp];
}
const Cx = typeof window < "u";
function Nx({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function bp(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? gp(o, l) : l;
  const c = o?.reduceMotion, u = o?.skipAnimations;
  i && (o = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, d);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), y = a[m];
    if (y === void 0 || f && Nx(f, m))
      continue;
    const x = {
      delay: n,
      ...Ll(o || {}, m)
    };
    u && (x.skipAnimations = !0);
    const b = g.get();
    if (b !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === b && !x.velocity) {
      ae.update(() => g.set(y));
      continue;
    }
    let v = !1;
    if (Cx && window.MotionHandoffAnimation) {
      const P = wp(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, m, ae);
        C !== null && (x.startTime = C, v = !0);
      }
    }
    Aa(e, m);
    const k = c ?? e.shouldReduceMotion;
    g.start(Us(m, g, y, k && Il.has(m) ? { type: !1 } : x, e, v));
    const A = g.animation;
    A && d.push(A);
  }
  if (s) {
    const m = () => ae.update(() => {
      s && Sx(e, s);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function Ta(e, t, n = {}) {
  const i = Bn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(bp(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return Ex(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function Ex(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Ta(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + mp(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Px(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => Ta(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Ta(e, t, n);
  else {
    const r = typeof t == "function" ? Bn(e, t, n.custom) : t;
    i = Promise.all(bp(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Dx = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Lx = (e) => (t) => t.test(e), Rx = [Di, W, Wt, Kt, Z1, X1, Dx], du = (e) => Rx.find(Lx(e));
function Ix(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || gl(e) : !0;
}
const Ox = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Vx(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Ox.has(o) && iy(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Nl(n, r));
}
class vp extends El {
  constructor(t, n, i, r, o) {
    super(t, n, i, r, o, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let u = 0; u < t.length; u++) {
      let d = t[u];
      if (typeof d == "string" && (d = d.trim(), bl(d))) {
        const f = yp(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Il.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = du(r), a = du(o), l = qc(r), c = qc(o);
    if (l !== c && zn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (iu(s) && iu(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else zn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Ix(t[r])) && i.push(r);
    i.length && Vx(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return zn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Ol = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Vl = [];
function Fx(e) {
  xt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), kp(e), Vl.unshift(e);
}
function kp(e) {
  jn(Vl, e);
}
function zx(e) {
  return Vl.find((t) => t.test(e));
}
function Mp(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const u = e(l), d = u.get();
    if (d !== void 0 && !u.isAnimating() && !Array.isArray(c) && c === d && !o) {
      ae.update(() => u.set(c));
      continue;
    }
    u.start(Us(l, u, c, s && Il.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function Sp(e, t, n, i, r) {
  return Mp((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = $x(l) ?? e.read(t, o, l), xt(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = Jt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function $x(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function ki(e) {
  return ml(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Li(e) {
  return ml(e) && "ownerSVGElement" in e;
}
const en = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Fl(e, t, n) {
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
class Bx {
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
function zl(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Bx(t);
    i.set(o, a);
    const l = [];
    for (const c in s) {
      const u = s[c], d = e(o, a, c, u);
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
const jx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, fu = {};
function Wx(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (fu[s] || (fu[s] = (jx[s] || s) + "(")) + en(a, pa[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + en(r, pa.pathRotation) + ")"), t || "none";
}
const _x = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), go = (e, t) => en(e.get(t)?.get(), _t[t]), $l = (e, t, n, i) => {
  let r, o;
  if (nn.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => xn.indexOf(a) - xn.indexOf(l)));
    }
    t.get("transform") || (!ki(e) && !t.get("transformBox") && $l(e, t, "transformBox", new Zi("fill-box")), t.set("transform", new Zi("none"), () => {
      e.style.transform = Wx(t);
    })), o = t.get("transform");
  } else _x.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Zi(""), () => {
    const s = go(t, "originX") ?? "50%", a = go(t, "originY") ?? "50%", l = go(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Pl(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = en(i.get(), _t[n]);
  };
  return t.set(n, i, r, o);
}, Ux = (e) => ki(e) || Li(e), Ap = (e, t) => {
  if (nn.has(t))
    return op(e, t);
  const n = getComputedStyle(e), i = Pl(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Hx = /* @__PURE__ */ zl($l, {
  test: Ux,
  read: Ap
}), Gx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, qx = xn.length;
function Kx(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < qx; s++) {
    const a = xn[s], l = e[a];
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
      const u = en(l, _t[a]);
      if (!c) {
        r = !1;
        const d = Gx[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${en(o, _t.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Bl(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (nn.has(l)) {
      s = !0;
      continue;
    } else if (jh(l)) {
      r[l] = c;
      continue;
    } else {
      const u = en(c, _t[l]);
      l.startsWith("origin") ? (a = !0, o[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (s || n ? i.transform = Kx(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = o;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const Yx = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Xx = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Zx(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Yx : Xx;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const jl = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Tp(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (Bl(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const p of jl)
    d[p] !== void 0 && (f[p] = d[p], delete d[p]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && Zx(d, r, o, s, !1);
}
function Qx(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const hu = (e, t, n, i, r = n) => {
  const o = Qx(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = vr(r));
  const s = _t[n] || _t[r], a = o ? () => {
    e[r] = en(i.get(), _t[n]);
  } : () => {
    const l = en(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Jx(e, t, n, i) {
  return ae.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Zi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const ew = (e, t, n, i) => n.startsWith("path") ? Jx(e, t, n, i) : n.startsWith("attr") ? hu(e, t, n, i, Cp(n)) : (n in e.style ? $l : hu)(e, t, n, i), tw = (e, t) => nn.has(t) ? _t[t]?.default || 0 : jl.includes(t) ? Ap(e, t) : (t = Cp(t), e.getAttribute(vr(t)) ?? e.getAttribute(t) ?? void 0), nw = /* @__PURE__ */ zl(ew, {
  test: Li,
  read: tw
});
function Cp(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Np({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function iw({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function rw(e, t) {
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
function yo(e) {
  return e === void 0 || e === 1;
}
function Ca({ scale: e, scaleX: t, scaleY: n }) {
  return !yo(e) || !yo(t) || !yo(n);
}
function Dn(e) {
  return Ca(e) || Ep(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Ep(e) {
  return pu(e.x) || pu(e.y);
}
function pu(e) {
  return e && e !== "0%";
}
function ks(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function mu(e, t, n, i, r) {
  return r !== void 0 && (e = ks(e, r, i)), ks(e, n, i) + t;
}
function Na(e, t = 0, n = 1, i, r) {
  e.min = mu(e.min, t, n, i, r), e.max = mu(e.max, t, n, i, r);
}
function Pp(e, { x: t, y: n }) {
  Na(e.x, t.translate, t.scale, t.originPoint), Na(e.y, n.translate, n.scale, n.originPoint);
}
const gu = 0.999999999999, yu = 1.0000000000001;
function sw(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && ($t(e.x, -o.scroll.offset.x), $t(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, Pp(e, s)), i && Dn(o.latestValues) && es(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < yu && t.x > gu && (t.x = 1), t.y < yu && t.y > gu && (t.y = 1);
}
function $t(e, t) {
  e.min += t, e.max += t;
}
function xu(e, t, n, i, r = 0.5) {
  const o = de(e.min, e.max, r);
  Na(e, t, n, o, i);
}
function wu(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function es(e, t, n) {
  const i = n ?? e;
  xu(e.x, wu(t.x, i.x), t.scaleX, t.scale, t.originX), xu(e.y, wu(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Wl(e, t) {
  return Np(rw(e.getBoundingClientRect(), t));
}
function ow(e, t, n) {
  const i = Wl(e, n), { scroll: r } = t;
  return r && ($t(i.x, r.offset.x), $t(i.y, r.offset.y)), i;
}
const aw = {}, lw = (e) => Li(e) ? nw : Hx;
class cw {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = vp;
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
    return Wl(this.current);
  }
  getProps() {
    return aw;
  }
}
function uw(e, t, n, i) {
  if (i)
    return Mp((o) => i.getValue(o, null), t, n, i);
  const r = lw(e);
  return Sp(r, e, t, n, new cw(r, e));
}
const dw = /* @__PURE__ */ zl((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ml(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: _l } = /* @__PURE__ */ $h(queueMicrotask, !1), Lt = {
  x: !1,
  y: !1
};
function Dp() {
  return Lt.x || Lt.y;
}
function fw(e) {
  return e === "x" || e === "y" ? Lt[e] ? null : (Lt[e] = !0, () => {
    Lt[e] = !1;
  }) : Lt.x || Lt.y ? null : (Lt.x = Lt.y = !0, () => {
    Lt.x = Lt.y = !1;
  });
}
function Lp(e, t) {
  const n = Fl(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function hw(e) {
  return !(e.pointerType === "touch" || Dp());
}
function pw(e, t, n = {}) {
  const [i, r, o] = Lp(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const u = () => {
      s.removeEventListener("pointerleave", m);
    }, d = (y) => {
      c && (c(y), c = void 0), u();
    }, f = (y) => {
      a = !1, window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", f), l && (l = !1, d(y));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", f, r), window.addEventListener("pointercancel", f, r);
    }, m = (y) => {
      if (y.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(y);
      }
    }, g = (y) => {
      if (!hw(y))
        return;
      l = !1;
      const x = t(s, y);
      typeof x == "function" && (c = x, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const Rp = (e, t) => t ? e === t ? !0 : Rp(e, t.parentElement) : !1, Ul = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, mw = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function gw(e) {
  return mw.has(e.tagName) || e.isContentEditable === !0;
}
const yw = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function xw(e) {
  return yw.has(e.tagName) || e.isContentEditable === !0;
}
const ts = /* @__PURE__ */ new WeakSet();
function bu(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function xo(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const ww = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = bu(() => {
    if (ts.has(n))
      return;
    xo(n, "down");
    const r = bu(() => {
      xo(n, "up");
    }), o = () => xo(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function vu(e) {
  return Ul(e) && !Dp();
}
const ku = /* @__PURE__ */ new WeakSet();
function bw(e, t, n = {}) {
  const [i, r, o] = Lp(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!vu(a) || ku.has(a))
      return;
    ts.add(l), n.stopPropagation && ku.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (m, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", p, u), ts.has(l) && ts.delete(l), vu(m) && typeof c == "function" && c(m, { success: g });
    }, f = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || Rp(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", p, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), ki(a) && (a.addEventListener("focus", (c) => ww(c, r)), !gw(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const ns = /* @__PURE__ */ new WeakMap();
let is;
const Ip = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Li(i) && "getBBox" in i ? i.getBBox()[t] : i[n], vw = /* @__PURE__ */ Ip("inline", "width", "offsetWidth"), kw = /* @__PURE__ */ Ip("block", "height", "offsetHeight");
function Mw({ target: e, borderBoxSize: t }) {
  ns.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return vw(e, t);
      },
      get height() {
        return kw(e, t);
      }
    });
  });
}
function Sw(e) {
  e.forEach(Mw);
}
function Aw() {
  typeof ResizeObserver > "u" || (is = new ResizeObserver(Sw));
}
function Tw(e, t) {
  is || Aw();
  const n = Fl(e);
  return n.forEach((i) => {
    let r = ns.get(i);
    r || (r = /* @__PURE__ */ new Set(), ns.set(i, r)), r.add(t), is?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = ns.get(i);
      r?.delete(t), r?.size || is?.unobserve(i);
    });
  };
}
const rs = /* @__PURE__ */ new Set();
let yi;
function Cw() {
  yi = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    rs.forEach((t) => t(e));
  }, window.addEventListener("resize", yi);
}
function Nw(e) {
  return rs.add(e), yi || Cw(), () => {
    rs.delete(e), !rs.size && typeof yi == "function" && (window.removeEventListener("resize", yi), yi = void 0);
  };
}
function Mu(e, t) {
  return typeof e == "function" ? Nw(e) : Tw(e, t);
}
function Ew(e) {
  return Li(e) && e.tagName === "svg";
}
function Pw(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Jh(r, o, s);
  return t ? a(i) : a;
}
const Su = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), xi = () => ({
  x: Su(),
  y: Su()
}), Au = () => ({ min: 0, max: 0 }), ze = () => ({
  x: Au(),
  y: Au()
}), Op = /* @__PURE__ */ new WeakMap();
function Hs(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function or(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Hl = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Ms = ["initial", ...Hl];
function Gs(e) {
  if (Hs(e.animate))
    return !0;
  for (let t = 0; t < Ms.length; t++)
    if (or(e[Ms[t]]))
      return !0;
  return !1;
}
function Vp(e) {
  return !!(Gs(e) || e.variants);
}
function Dw(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (je(r))
      e.addValue(i, r);
    else if (je(o))
      e.addValue(i, Jt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, Jt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Ss = { current: null }, Gl = { current: !1 }, Lw = typeof window < "u";
function Fp() {
  if (Gl.current = !0, !!Lw)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Ss.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Ss.current = !1;
}
const Tu = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let As = {};
function zp(e) {
  As = e;
}
function Rw() {
  return As;
}
class Iw {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = El, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Qe.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ae.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Gs(n), this.isVariantNode = Vp(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in f) {
      const m = f[p];
      c[p] !== void 0 && je(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Op.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Gl.current || Fp(), this.shouldReduceMotion = Ss.current), process.env.NODE_ENV !== "production" && Ws(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Qt(this.notifyUpdate), Qt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Ma.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new hp({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ dt(u)
      }), f = s(d);
      this.valueSubscriptions.set(t, () => {
        f(), d.cancel();
      });
      return;
    }
    const i = nn.has(t);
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
    for (t in As) {
      const n = As[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : ze();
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
    for (let i = 0; i < Tu.length; i++) {
      const r = Tu[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Dw(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Jt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (pl(i) || gl(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !gt.test(i) && gt.test(n) && (i = Nl(t, n))
    ), this.setBaseTarget(t, je(i) ? i.get() : i)), je(i) ? i.get() : i;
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
      const o = Rl(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !je(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new xs()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    _l.render(this.render);
  }
}
class $p extends Iw {
  constructor() {
    super(...arguments), this.KeyframeResolver = vp;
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
    je(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class wn {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Bp(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function Cu(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Wi = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Cu(e, t.target.x), i = Cu(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Ow = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = gt.parse(e);
    if (r.length > 5)
      return i;
    const o = gt.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = de(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Ea = {
  borderRadius: {
    ...Wi,
    applyTo: [...Ol]
  },
  borderTopLeftRadius: Wi,
  borderTopRightRadius: Wi,
  borderBottomLeftRadius: Wi,
  borderBottomRightRadius: Wi,
  boxShadow: Ow
};
function jp(e, { layout: t, layoutId: n }) {
  return nn.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ea[e] || e === "opacity");
}
function ql(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (je(i[s]) || r && je(r[s]) || jp(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Vw(e) {
  return window.getComputedStyle(e);
}
class Fw extends $p {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Bp;
  }
  mount(t) {
    xt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (nn.has(n))
      return this.projection?.isProjecting ? ya(n) : op(t, n);
    {
      const i = Vw(t), r = (jh(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Wl(t, n);
  }
  build(t, n, i) {
    Bl(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return ql(t, n, i);
  }
}
const Wp = /* @__PURE__ */ new Set([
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
]), _p = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function zw(e, t, n, i) {
  Bp(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Wp.has(r) ? r : vr(r), t.attrs[r]);
}
function Up(e, t, n) {
  const i = ql(e, t, n);
  for (const r in e)
    if (je(e[r]) || je(t[r])) {
      const o = xn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class $w extends $p {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ze;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (nn.has(n)) {
      const i = sp(n);
      return i && i.default || 0;
    }
    if (jl.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Wp.has(n) ? n : vr(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Up(t, n, i);
  }
  build(t, n, i) {
    Tp(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    zw(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = _p(t.tagName), super.mount(t);
  }
}
const Bw = Ms.length;
function Hp(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Hp(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Bw; n++) {
    const i = Ms[n], r = e.props[i];
    (or(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Gp(e, t) {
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
const jw = [...Hl].reverse(), Ww = Hl.length;
function _w(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Px(e, n, i)));
}
function Uw(e) {
  let t = _w(e), n = Nu(), i = !0, r = !1;
  const o = (c) => (u, d) => {
    const f = Bn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (f) {
      const { transition: p, transitionEnd: m, ...g } = f;
      u = { ...u, ...g, ...m };
    }
    return u;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: u } = e, d = Hp(e.parent) || {}, f = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let x = 0; x < Ww; x++) {
      const b = jw[x], v = n[b], k = u[b] !== void 0 ? u[b] : d[b], A = or(k), P = b === c ? v.isActive : null;
      P === !1 && (g = x);
      let C = k === d[b] && k !== u[b] && A;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      Hs(k) || typeof k == "boolean")
        continue;
      if (b === "exit" && v.isActive && P !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const N = Hw(v.prevProp, k);
      let S = N || // If we're making this variant active, we want to always make it active
      b === c && v.isActive && !C && A || // If we removed a higher-priority variant (i is in reverse order)
      x > g && A, T = !1;
      const R = Array.isArray(k) ? k : [k];
      let F = R.reduce(o(b), {});
      P === !1 && (F = {});
      const { prevResolvedValues: V = {} } = v, oe = {
        ...V,
        ...F
      }, ne = (_) => {
        S = !0, p.has(_) && (T = !0, p.delete(_)), v.needsAnimating[_] = !0;
        const K = e.getValue(_);
        K && (K.liveStyle = !1);
      };
      for (const _ in oe) {
        const K = F[_], Re = V[_];
        if (m.hasOwnProperty(_))
          continue;
        let Ce = !1;
        Sa(K) && Sa(Re) ? Ce = !Gp(K, Re) || N : Ce = K !== Re, Ce ? K != null ? ne(_) : p.add(_) : K !== void 0 && p.has(_) ? ne(_) : v.protectedKeys[_] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = F, v.isActive && (m = { ...m, ...F }), (i || r) && e.blockInitialAnimation && (S = !1);
      const B = C && N;
      S && (!B || T) && f.push(...R.map((_) => {
        const K = { type: b };
        if (typeof _ == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Re } = e, Ce = Bn(Re, _);
          if (Re.enteringChildren && Ce) {
            const { delayChildren: ee } = Ce.transition || {};
            K.delay = mp(Re.enteringChildren, e, ee);
          }
        }
        return {
          animation: _,
          options: K
        };
      }));
    }
    if (p.size) {
      const x = {};
      if (typeof u.initial != "boolean") {
        const b = Bn(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
        b && b.transition && (x.transition = b.transition);
      }
      p.forEach((b) => {
        const v = e.getBaseTarget(b), k = e.getValue(b);
        k && (k.liveStyle = !0), x[b] = v ?? null;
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
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = Nu(), r = !0;
    }
  };
}
function Hw(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Gp(t, e) : !1;
}
function An(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Nu() {
  return {
    animate: An(!0),
    whileInView: An(),
    whileHover: An(),
    whileTap: An(),
    whileDrag: An(),
    whileFocus: An(),
    exit: An()
  };
}
function Pa(e, t) {
  e.min = t.min, e.max = t.max;
}
function Dt(e, t) {
  Pa(e.x, t.x), Pa(e.y, t.y);
}
function Eu(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const qp = 1e-4, Gw = 1 - qp, qw = 1 + qp, Kp = 0.01, Kw = 0 - Kp, Yw = 0 + Kp;
function st(e) {
  return e.max - e.min;
}
function Xw(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Pu(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = de(t.min, t.max, e.origin), e.scale = st(n) / st(t), e.translate = de(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Gw && e.scale <= qw || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Kw && e.translate <= Yw || isNaN(e.translate)) && (e.translate = 0);
}
function Qi(e, t, n, i) {
  Pu(e.x, t.x, n.x, i ? i.originX : void 0), Pu(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Du(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + st(t);
}
function Zw(e, t, n, i) {
  Du(e.x, t.x, n.x, i?.x), Du(e.y, t.y, n.y, i?.y);
}
function Lu(e, t, n, i = 0) {
  const r = i ? de(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + st(t);
}
function Ts(e, t, n, i) {
  Lu(e.x, t.x, n.x, i?.x), Lu(e.y, t.y, n.y, i?.y);
}
function Ru(e, t, n, i, r) {
  return e -= t, e = ks(e, 1 / n, i), r !== void 0 && (e = ks(e, 1 / r, i)), e;
}
function Qw(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (Wt.test(t) && (t = parseFloat(t), t = de(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = de(o.min, o.max, i);
  e === o && (a -= t), e.min = Ru(e.min, t, n, a, r), e.max = Ru(e.max, t, n, a, r);
}
function Iu(e, t, [n, i, r], o, s) {
  Qw(e, t[n], t[i], t[r], t.scale, o, s);
}
const Jw = ["x", "scaleX", "originX"], eb = ["y", "scaleY", "originY"];
function Ou(e, t, n, i) {
  Iu(e.x, t, Jw, n ? n.x : void 0, i ? i.x : void 0), Iu(e.y, t, eb, n ? n.y : void 0, i ? i.y : void 0);
}
function Vu(e) {
  return e.translate === 0 && e.scale === 1;
}
function Yp(e) {
  return Vu(e.x) && Vu(e.y);
}
function Fu(e, t) {
  return e.min === t.min && e.max === t.max;
}
function tb(e, t) {
  return Fu(e.x, t.x) && Fu(e.y, t.y);
}
function zu(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Xp(e, t) {
  return zu(e.x, t.x) && zu(e.y, t.y);
}
function $u(e) {
  return st(e.x) / st(e.y);
}
function Bu(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function zt(e) {
  return [e("x"), e("y")];
}
function nb(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const ib = Ol.length, ju = (e) => typeof e == "string" ? parseFloat(e) : e, Wu = (e) => typeof e == "number" || W.test(e);
function rb(e, t, n, i, r, o) {
  r ? (e.opacity = de(0, n.opacity ?? 1, sb(i)), e.opacityExit = de(t.opacity ?? 1, 0, ob(i))) : o && (e.opacity = de(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < ib; s++) {
    const a = Ol[s];
    let l = _u(t, a), c = _u(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Wu(l) === Wu(c) ? (e[a] = Math.max(de(ju(l), ju(c), i), 0), (Wt.test(c) || Wt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = de(t.rotate || 0, n.rotate || 0, i));
}
function _u(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const sb = /* @__PURE__ */ Zp(0, 0.5, Rh), ob = /* @__PURE__ */ Zp(0.5, 0.95, It);
function Zp(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Ci(e, t, i));
}
function Qp(e, t, n) {
  const i = je(e) ? e : Jt(e);
  return i.start(Us("", i, t, n)), i.animation;
}
function ar(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const ab = (e, t) => e.depth - t.depth;
class lb {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    hl(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    jn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(ab), this.isDirty = !1, this.children.forEach(t);
  }
}
function cb(e, t) {
  const n = Qe.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (Qt(i), e(o - t));
  };
  return ae.setup(i, !0), () => Qt(i);
}
function ss(e) {
  return je(e) ? e.get() : e;
}
class ub {
  constructor() {
    this.members = [];
  }
  add(t) {
    hl(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (jn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (jn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const os = {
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
}, wo = ["", "X", "Y", "Z"], db = 1e3;
let fb = 0;
function bo(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Jp(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = wp(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ae, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Jp(i);
}
function em({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = fb++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(mb), this.nodes.forEach(vb), this.nodes.forEach(kb), this.nodes.forEach(gb);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new lb());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new xs()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = Li(s) && !Ew(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        ae.read(() => {
          d = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, u && u(), u = cb(f, 250), os.hasAnimatedSinceResize && (os.hasAnimatedSinceResize = !1, this.nodes.forEach(Gu)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Cb, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), x = !this.targetLayout || !Xp(this.targetLayout, p), b = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || b || d && (x || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...Ll(m, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(u, b, v.path);
        } else
          d || Gu(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Qt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Mb), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Jp(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
      this.prevTransformTemplateValue = c ? c(this.latestValues, "") : void 0, this.updateSnapshot(), s && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const l = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(xb), this.nodes.forEach(Uu);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Hu);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(wb), this.nodes.forEach(bb), this.nodes.forEach(hb), this.nodes.forEach(pb)) : this.nodes.forEach(Hu), this.clearAllSnapshots();
      const a = Qe.now();
      $e.delta = Vt(0, 1e3 / 60, a - $e.timestamp), $e.timestamp = a, $e.isProcessing = !0, co.update.process($e), co.preRender.process($e), co.render.process($e), $e.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, _l.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(yb), this.sharedNodes.forEach(Sb);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !st(this.snapshot.measuredBox.x) && !st(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ze()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Yp(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || Dn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), Nb(l), {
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
        return ze();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Eb))) {
        const { scroll: c } = this.root;
        c && ($t(a.x, c.offset.x), $t(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = ze();
      if (Dt(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && Dt(a, s), $t(a.x, u.offset.x), $t(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || ze();
      Dt(c, s);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && ($t(c.x, -d.scroll.offset.x), $t(c.y, -d.scroll.offset.y)), Dn(d.latestValues) && es(c, d.latestValues, d.layout?.layoutBox);
      }
      return Dn(this.latestValues) && es(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = ze();
      Dt(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Dn(c.latestValues))
          continue;
        let u;
        c.instance && (Ca(c.latestValues) && c.updateSnapshot(), u = ze(), Dt(u, c.measurePageBox())), Ou(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return Dn(this.latestValues) && Ou(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== $e.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(s = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(s || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: u, layoutId: d } = this.options;
      if (!this.layout || !(u || d))
        return;
      this.resolvedRelativeTargetAt = $e.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ze(), this.targetWithTransforms = ze()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Zw(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Dt(this.target, this.layout.layoutBox), Pp(this.target, this.targetDelta)) : Dt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ca(this.parent.latestValues) || Ep(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ze(), this.relativeTargetOrigin = ze(), Ts(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Dt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === $e.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      Dt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      sw(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = ze());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Eu(this.prevProjectionDelta.x, this.projectionDelta.x), Eu(this.prevProjectionDelta.y, this.projectionDelta.y)), Qi(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !Bu(this.projectionDelta.x, this.prevProjectionDelta.x) || !Bu(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = xi(), this.projectionDelta = xi(), this.projectionDeltaWithTransform = xi();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = xi();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = ze(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = m !== g, x = this.getStack(), b = !x || x.members.length <= 1, v = !!(y && !b && this.options.crossfade === !0 && !this.path.some(Tb));
      this.animationProgress = 0;
      let k;
      const A = l?.interpolateProjection(s);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, N = A?.(C);
        N ? (f.x.translate = N.x, f.x.scale = de(s.x.scale, 1, C), f.x.origin = s.x.origin, f.x.originPoint = s.x.originPoint, f.y.translate = N.y, f.y.scale = de(s.y.scale, 1, C), f.y.origin = s.y.origin, f.y.originPoint = s.y.originPoint) : (qu(f.x, s.x, C), qu(f.y, s.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Ts(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Ab(this.relativeTarget, this.relativeTargetOrigin, p, C), k && tb(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = ze()), Dt(k, this.relativeTarget)), y && (this.animationValues = d, rb(d, u, this.latestValues, C, v, b)), N && N.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = N.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Qt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ae.update(() => {
        os.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Jt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Qp(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Dy(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(db), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: u } = s;
      if (!(!a || !u || !l)) {
        if (this !== s && this.layout && l && tm(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || ze();
          const d = st(this.layout.layoutBox.x);
          u.x.min = s.target.x.min, u.x.max = u.x.min + d;
          const f = st(this.layout.layoutBox.y);
          u.y.min = s.target.y.min, u.y.max = u.y.min + f;
        }
        Dt(a, u), es(a, c), Qi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new ub()), this.sharedNodes.get(s).add(a);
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
      l.z && bo("z", s, c, this.animationValues);
      for (let u = 0; u < wo.length; u++)
        bo(`rotate${wo[u]}`, s, c, this.animationValues), bo(`skew${wo[u]}`, s, c, this.animationValues);
      s.render();
      for (const u in c)
        s.setStaticValue(u, c[u]), this.animationValues && (this.animationValues[u] = c[u]);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = ss(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = ss(a?.pointerEvents) || ""), this.hasProjected && !Dn(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = nb(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), s.transform = d;
      const { x: f, y: p } = this.projectionDelta;
      s.transformOrigin = `${f.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : s.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const m in Ea) {
        if (u[m] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: x } = Ea[m], b = d === "none" ? u[m] : g(u[m], c);
        if (y) {
          const v = y.length;
          for (let k = 0; k < v; k++)
            s[y[k]] = b;
        } else
          x ? this.options.visualElement.renderState.vars[m] = b : s[m] = b;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? ss(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Uu), this.root.sharedNodes.clear();
    }
  };
}
function hb(e) {
  e.updateLayout();
}
function pb(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      zt((u) => {
        const d = o ? t.measuredBox[u] : t.layoutBox[u], f = st(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      Pa(o ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else tm(r, t.layoutBox, n) && zt((u) => {
      const d = o ? t.measuredBox[u] : t.layoutBox[u], f = st(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const s = xi();
    Qi(s, n, t.layoutBox);
    const a = xi();
    o ? Qi(a, e.applyTransform(i, !0), t.measuredBox) : Qi(a, n, t.layoutBox);
    const l = !Yp(s);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const p = e.options.layoutAnchor || void 0, m = ze();
          Ts(m, t.layoutBox, d.layoutBox, p);
          const g = ze();
          Ts(g, n, f.layoutBox, p), Xp(m, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = u);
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
function mb(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function gb(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function yb(e) {
  e.clearSnapshot();
}
function Uu(e) {
  e.clearMeasurements();
}
function xb(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Hu(e) {
  e.isLayoutDirty = !1;
}
function wb(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function bb(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Gu(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function vb(e) {
  e.resolveTargetDelta();
}
function kb(e) {
  e.calcProjection();
}
function Mb(e) {
  e.resetSkewAndRotation();
}
function Sb(e) {
  e.removeLeadSnapshot();
}
function qu(e, t, n) {
  e.translate = de(t.translate, 0, n), e.scale = de(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Ku(e, t, n, i) {
  e.min = de(t.min, n.min, i), e.max = de(t.max, n.max, i);
}
function Ab(e, t, n, i) {
  Ku(e.x, t.x, n.x, i), Ku(e.y, t.y, n.y, i);
}
function Tb(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Cb = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Yu = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Xu = Yu("applewebkit/") && !Yu("chrome/") ? Math.round : It;
function Zu(e) {
  e.min = Xu(e.min), e.max = Xu(e.max);
}
function Nb(e) {
  Zu(e.x), Zu(e.y);
}
function tm(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Xw($u(t), $u(n), 0.2);
}
function Eb(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Pb = em({
  attachResizeListener: (e, t) => ar(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), vo = {
  current: void 0
}, nm = em({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!vo.current) {
      const e = new Pb({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), vo.current = e;
    }
    return vo.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), qs = tn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Qu(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Db(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Qu(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Qu(e[r], null);
        }
      };
  };
}
function Lb(...e) {
  return Bs.useCallback(Db(...e), e);
}
class Rb extends Bs.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (ki(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = ki(i) && i.offsetWidth || 0, o = ki(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Ib({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Ct(), a = O(null), l = O({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = De(qs), u = o !== !1 ? e.props?.ref ?? e?.ref : void 0, d = Lb(a, u);
  return Ja(() => {
    const { width: f, height: p, top: m, left: g, right: y, bottom: x, direction: b } = l.current;
    if (t || o === !1 || !a.current || !f || !p)
      return;
    const v = b === "rtl", k = n === "left" ? v ? `right: ${y}` : `left: ${g}` : v ? `left: ${g}` : `right: ${y}`, A = i === "bottom" ? `bottom: ${x}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${p}px !important;
            ${k}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), h(Rb, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Bs.cloneElement(e, { ref: d }) });
}
const Ob = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const u = gr(Vb), d = Ct(), f = O(n), p = O(i);
  nr(() => {
    f.current = n, p.current = i;
  });
  let m = !0, g = Ot(() => (m = !1, {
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
      u.delete(y), !f.current && !u.size && p.current?.();
    })
  }), [n, u, i]);
  return o && m && (g = { ...g }), Ot(() => {
    u.forEach((y, x) => u.set(x, !1));
  }, [n]), Bs.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(Ib, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(yr.Provider, { value: g, children: e });
};
function Vb() {
  return /* @__PURE__ */ new Map();
}
function Kl(e = !0) {
  const t = De(yr);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Ct();
  $(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = Pe(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function Fb() {
  return zb(De(yr));
}
function zb(e) {
  return e === null ? !0 : e.isPresent;
}
const Or = (e) => e.key || "";
function Ju(e) {
  const t = [];
  return Ng.forEach(e, (n) => {
    Eg(n) && t.push(n);
  }), t;
}
const ot = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Kl(s), f = Ot(() => Ju(e), [e]), p = s && !u ? [] : f.map(Or), m = O(!0), g = O(f), y = gr(() => /* @__PURE__ */ new Map()), x = O(/* @__PURE__ */ new Set()), [b, v] = z(f), [k, A] = z(f);
  nr(() => {
    s && !u && !k.length && d?.();
  }, [u, s, k.length, d]), nr(() => {
    m.current = !1, g.current = f;
    for (let N = 0; N < k.length; N++) {
      const S = Or(k[N]);
      p.includes(S) ? (y.delete(S), x.current.delete(S)) : y.get(S) !== !0 && y.set(S, !1);
    }
  }, [k, p.length, p.join("-")]);
  const P = [];
  if (f !== b) {
    let N = [...f], S = 0;
    for (const T of k) {
      const R = p.indexOf(Or(T));
      R === -1 ? (N.splice(S++, 0, T), P.push(T)) : S = R + P.length + 1;
    }
    return o === "wait" && P.length && (N = P), A(Ju(N)), v(f), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = De(fl);
  return h(G, { children: k.map((N) => {
    const S = Or(N), T = s && !u ? !1 : f === k || p.includes(S), R = () => {
      if (x.current.has(S))
        return;
      if (y.has(S))
        x.current.add(S), y.set(S, !0);
      else
        return;
      let F = !0;
      y.forEach((V) => {
        V || (F = !1);
      }), F && (C?.(), A(g.current), s && d?.(), i && i());
    };
    return h(Ob, { isPresent: T, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: T ? void 0 : R, anchorX: a, anchorY: l, children: N }, S);
  }) });
}, im = tn({ strict: !1 }), ed = {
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
let td = !1;
function $b() {
  if (td)
    return;
  const e = {};
  for (const t in ed)
    e[t] = {
      isEnabled: (n) => ed[t].some((i) => !!n[i])
    };
  zp(e), td = !0;
}
function rm() {
  return $b(), Rw();
}
function Bb(e) {
  const t = rm();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  zp(t);
}
const Ks = /* @__PURE__ */ tn({});
function jb(e, t) {
  if (Gs(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || or(n) ? n : void 0,
      animate: or(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Wb(e) {
  const { initial: t, animate: n } = jb(e, De(Ks));
  return Ot(() => ({ initial: t, animate: n }), [nd(t), nd(n)]);
}
function nd(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Yl = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function sm(e, t, n) {
  for (const i in t)
    !je(t[i]) && !jp(i, n) && (e[i] = t[i]);
}
function _b({ transformTemplate: e }, t) {
  return Ot(() => {
    const n = Yl();
    return Bl(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Ub(e, t) {
  const n = e.style || {}, i = {};
  return sm(i, n, e), Object.assign(i, _b(e, t)), i;
}
function Hb(e, t) {
  const n = {}, i = Ub(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const om = () => ({
  ...Yl(),
  attrs: {}
});
function Gb(e, t, n, i) {
  const r = Ot(() => {
    const o = om();
    return Tp(o, t, _p(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    sm(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const qb = /* @__PURE__ */ new Set([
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
function Cs(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || qb.has(e);
}
function Kb(e, t) {
  return e.startsWith("on") ? !Cs(e) : t?.(e) ?? !Cs(e);
}
function Yb(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || je(e[o]) || (Kb(o, i) || n === !0 && Cs(o) || !t && !Cs(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const Xb = [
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
function Xl(e) {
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
      !!(Xb.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Zb(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Xl(e) ? Gb : Hb)(t, i, r, e), u = Yb(t, typeof e == "string", o, a), d = e !== el ? { ...u, ...c, ref: n } : {}, { children: f } = t, p = Ot(() => je(f) ? f.get() : f, [f]);
  return Pg(e, {
    ...d,
    children: p
  });
}
function Qb({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Jb(n, i, r, e),
    renderState: t()
  };
}
function Jb(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const f in o)
    r[f] = ss(o[f]);
  let { initial: s, animate: a } = e;
  const l = Gs(e), c = Vp(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || s === !1;
  const d = u ? a : s;
  if (d && typeof d != "boolean" && !Hs(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let p = 0; p < f.length; p++) {
      const m = Rl(e, f[p]);
      if (m) {
        const { transitionEnd: g, transition: y, ...x } = m;
        for (const b in x) {
          let v = x[b];
          if (Array.isArray(v)) {
            const k = u ? v.length - 1 : 0;
            v = v[k];
          }
          v !== null && (r[b] = v);
        }
        for (const b in g)
          r[b] = g[b];
      }
    }
  }
  return r;
}
const am = (e) => (t, n) => {
  const i = De(Ks), r = De(yr), o = () => Qb(e, t, i, r);
  return n ? o() : gr(o);
}, e2 = /* @__PURE__ */ am({
  scrapeMotionValuesFromProps: ql,
  createRenderState: Yl
}), t2 = /* @__PURE__ */ am({
  scrapeMotionValuesFromProps: Up,
  createRenderState: om
}), n2 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function i2(e, t, n) {
  const i = O(n);
  Ja(() => {
    i.current = n;
  });
  const r = O(null);
  return Pe((o) => {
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
const lm = tn({});
function si(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function r2(e, t, n, i, r, o) {
  const { visualElement: s } = De(Ks), a = De(im), l = De(yr), c = De(qs), u = c.reducedMotion, d = c.skipAnimations, f = O(null), p = O(!1);
  i = i || a.renderer, !f.current && i && (f.current = i(e, {
    visualState: t,
    parent: s,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: u,
    skipAnimations: d,
    isSVG: o
  }), p.current && f.current && (f.current.manuallyAnimateOnMount = !0));
  const m = f.current, g = De(lm);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && s2(f.current, n, r, g);
  const y = O(!1);
  Ja(() => {
    m && y.current && m.update(n, l);
  });
  const x = n[xp], b = O(!!x && typeof window < "u" && !window.MotionHandoffIsComplete?.(x) && window.MotionHasOptimisedAnimation?.(x));
  return nr(() => {
    p.current = !0, m && (y.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), b.current && m.animationState && m.animationState.animateChanges());
  }), $(() => {
    m && (!b.current && m.animationState && m.animationState.animateChanges(), b.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(x);
    }), b.current = !1), m.enteringChildren = void 0);
  }), m;
}
function s2(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : cm(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && si(a),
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
    layoutAnchor: u
  });
}
function cm(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : cm(e.parent);
}
function ko(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Bb(i);
  const o = n ? n === "svg" : Xl(e), s = o ? t2 : e2;
  function a(c, u) {
    let d;
    const f = {
      ...De(qs),
      ...c,
      layoutId: o2(c)
    }, { isStatic: p, isValidProp: m } = f, g = Wb(c), y = s(c, p);
    if (!p && typeof window < "u") {
      a2(f, i);
      const x = l2(f);
      d = x.MeasureLayout, g.visualElement = r2(e, y, f, r, x.ProjectionNode, o);
    }
    return M(Ks.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, Zb(e, c, i2(y, g.visualElement, u), y, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = tl(a);
  return l[n2] = e, l;
}
function o2({ layoutId: e }) {
  const t = De(fl).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function a2(e, t) {
  const n = De(im).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Gn(!1, i, "lazy-strict-mode") : xt(!1, i, "lazy-strict-mode");
  }
}
function l2(e) {
  const t = rm(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function c2(e, t) {
  if (typeof Proxy > "u")
    return ko;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => ko(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Ws(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, ko(s, void 0, e, t)), n.get(s))
  });
}
const u2 = (e, t) => t.isSVG ?? Xl(e) ? new $w(t) : new Fw(t, {
  allowProjection: e !== el
});
class d2 extends wn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Uw(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Hs(t) && (this.unmountControls = t.subscribe(this.node));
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
let f2 = 0;
class h2 extends wn {
  constructor() {
    super(...arguments), this.id = f2++, this.isExitComplete = !1;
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
          const a = Bn(this.node, o, s);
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
const p2 = {
  animation: {
    Feature: d2
  },
  exit: {
    Feature: h2
  }
};
function kr(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const m2 = (e) => (t) => Ul(t) && e(t, kr(t));
function Ji(e, t, n, i) {
  return ar(e, t, m2(n), i);
}
const um = ({ current: e }) => e ? e.ownerDocument.defaultView : null, id = (e, t) => Math.abs(e - t);
function g2(e, t) {
  const n = id(e.x, t.x), i = id(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const rd = /* @__PURE__ */ new Set(["auto", "scroll"]);
class dm {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Vr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Mo(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = g2(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: x } = m, { timestamp: b } = $e;
      this.history.push({ ...x, timestamp: b });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Vr(g, this.transformPagePoint), ae.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: x, resumeAnimation: b } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && b && b(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = Mo(m.type === "pointercancel" ? this.lastMoveEventInfo : Vr(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(m, v), x && x(m, v);
    }, !Ul(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = kr(t), c = Vr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = $e;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, Mo(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = xr(Ji(this.contextWindow, "pointermove", this.handlePointerMove, p), Ji(this.contextWindow, "pointerup", this.handlePointerUp, p), Ji(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (rd.has(i.overflowX) || rd.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Qt(this.updatePoint);
  }
}
function Vr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function sd(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Mo({ point: e }, t) {
  return {
    point: e,
    delta: sd(e, fm(t)),
    offset: sd(e, y2(t)),
    velocity: x2(t, 0.1)
  };
}
function y2(e) {
  return e[0];
}
function fm(e) {
  return e[e.length - 1];
}
function x2(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = fm(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ dt(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ dt(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ pt(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function w2(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? de(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? de(n, e, i.max) : Math.min(e, n)), e;
}
function od(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function b2(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: od(e.x, n, r),
    y: od(e.y, t, i)
  };
}
function ad(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function v2(e, t) {
  return {
    x: ad(e.x, t.x),
    y: ad(e.y, t.y)
  };
}
function k2(e, t) {
  let n = 0.5;
  const i = st(e), r = st(t);
  return r > i ? n = /* @__PURE__ */ Ci(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Ci(e.min, e.max - r, t.min)), Vt(0, 1, n);
}
function M2(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Da = 0.35;
function S2(e = Da) {
  return e === !1 ? e = 0 : e === !0 && (e = Da), {
    x: ld(e, "left", "right"),
    y: ld(e, "top", "bottom")
  };
}
function ld(e, t, n) {
  return {
    min: cd(e, t),
    max: cd(e, n)
  };
}
function cd(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const A2 = /* @__PURE__ */ new WeakMap();
class T2 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ze(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (d) => {
      n && this.snapToCursor(kr(d).point), this.stopAnimation();
    }, s = (d, f) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = fw(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), zt((x) => {
        let b = this.getAxisMotionValue(x).get() || 0;
        if (Wt.test(b)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[x];
            k && (b = st(k) * (parseFloat(b) / 100));
          }
        }
        this.originPoint[x] = b;
      }), g && ae.update(() => g(d, f), !1, !0), Aa(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: x } = f;
      if (m && this.currentDirection === null) {
        this.currentDirection = N2(x), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, x), this.updateAxis("y", f.point, x), this.visualElement.render(), y && ae.update(() => y(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new dm(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: um(this.visualElement),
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
    if (!i || !Fr(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = w2(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && si(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = b2(i.layoutBox, t) : this.constraints = !1, this.elastic = S2(n), r !== this.constraints && !si(t) && i && this.constraints && !this.hasMutatedConstraints && zt((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = M2(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !si(t))
      return !1;
    const i = t.current;
    xt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = ow(i, r.root, this.visualElement.getTransformPagePoint());
    let s = v2(r.layout.layoutBox, o);
    if (n) {
      const a = n(iw(s));
      this.hasMutatedConstraints = !!a, a && (s = Np(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = zt((u) => {
      if (!Fr(u, n, this.currentDirection))
        return;
      let d = l && l[u] || {};
      (s === !0 || s === u) && (d = { min: 0, max: 0 });
      const f = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[u] : 0,
        bounceStiffness: f,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...d
      };
      return this.startAxisValueAnimation(u, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return Aa(this.visualElement, t), i.start(Us(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    zt((t) => this.getAxisMotionValue(t).stop());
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
    zt((n) => {
      const { drag: i } = this.getProps();
      if (!Fr(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - de(s, a, 0.5) + l);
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
    if (!si(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    zt((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = k2({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), zt((s) => {
      if (!Fr(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(de(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    A2.set(this.visualElement, this);
    const t = this.visualElement.current, n = Ji(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, p = f !== t && xw(f);
      u && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      si(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = C2(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ae.read(r);
    const a = ar(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (zt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Da, dragMomentum: a = !0 } = t;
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
function ud(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function C2(e, t, n) {
  const i = Mu(e, ud(n)), r = Mu(t, ud(n));
  return () => {
    i(), r();
  };
}
function Fr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function N2(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class E2 extends wn {
  constructor(t) {
    super(t), this.removeGroupControls = It, this.removeListeners = It, this.controls = new T2(t);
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
const So = (e) => (t, n) => {
  e && ae.update(() => e(t, n), !1, !0);
};
class P2 extends wn {
  constructor() {
    super(...arguments), this.removePointerDownListener = It;
  }
  onPointerDown(t) {
    this.session = new dm(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: um(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: So(t),
      onStart: So(n),
      onMove: So(i),
      onEnd: (o, s) => {
        delete this.session, r && ae.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Ji(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Ao = !1;
class D2 extends Dg {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Ao && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), os.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Ao = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ae.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), _l.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Ao = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function hm(e) {
  const [t, n] = Kl(), i = De(fl);
  return h(D2, { ...e, layoutGroup: i, switchLayoutGroup: De(lm), isPresent: t, safeToRemove: n });
}
const L2 = {
  pan: {
    Feature: P2
  },
  drag: {
    Feature: E2,
    ProjectionNode: nm,
    MeasureLayout: hm
  }
};
function dd(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ae.postRender(() => o(t, kr(t)));
}
class R2 extends wn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = pw(t, (n, i) => (dd(this.node, i, "Start"), (r) => dd(this.node, r, "End"))));
  }
  unmount() {
  }
}
class I2 extends wn {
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
    this.unmount = xr(ar(this.node.current, "focus", () => this.onFocus()), ar(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function fd(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ae.postRender(() => o(t, kr(t)));
}
class O2 extends wn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = bw(t, (r, o) => (fd(this.node, o, "Start"), (s, { success: a }) => fd(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const La = /* @__PURE__ */ new WeakMap(), To = /* @__PURE__ */ new WeakMap(), V2 = (e) => {
  const t = La.get(e.target);
  t && t(e);
}, F2 = (e) => {
  e.forEach(V2);
};
function z2({ root: e, ...t }) {
  const n = e || document;
  To.has(n) || To.set(n, {});
  const i = To.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(F2, { root: e, ...t })), i[r];
}
function $2(e, t, n) {
  const i = z2(t);
  return La.set(e, n), i.observe(e), () => {
    La.delete(e), i.unobserve(e);
  };
}
const B2 = {
  some: 0,
  all: 1
};
class j2 extends wn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : B2[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = $2(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(W2(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function W2({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const _2 = {
  inView: {
    Feature: j2
  },
  tap: {
    Feature: O2
  },
  focus: {
    Feature: I2
  },
  hover: {
    Feature: R2
  }
}, U2 = {
  layout: {
    ProjectionNode: nm,
    MeasureLayout: hm
  }
}, H2 = {
  ...p2,
  ..._2,
  ...L2,
  ...U2
}, G2 = /* @__PURE__ */ c2(H2, u2);
function Ns(e) {
  const t = gr(() => Jt(e)), { isStatic: n } = De(qs);
  if (n) {
    const [, i] = z(e);
    $(() => t.on("change", i), []);
  }
  return t;
}
function pm(e, t) {
  const n = Ns(t()), i = () => n.set(t());
  return i(), nr(() => {
    const r = () => ae.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), Qt(i);
    };
  }), n;
}
function q2(e) {
  Xi.current = [], e();
  const t = pm(Xi.current, e);
  return Xi.current = void 0, t;
}
function as(e, t, n, i) {
  if (typeof e == "function")
    return q2(e);
  const o = typeof t == "function" ? t : Pw(t, n, i), s = Array.isArray(e) ? hd(e, o) : hd([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function hd(e, t) {
  const n = gr(() => []);
  return pm(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function Se() {
  !Gl.current && Fp();
  const [e] = z(Ss.current);
  return process.env.NODE_ENV !== "production" && Ws(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Zl(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function mm(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Zl(t) ? Fl(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function K2(e, t, n) {
  return e * (t + 1) + n * t;
}
function pd(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Y2(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (jn(e, r), i--);
  }
}
function X2(e, t, n, i, r, o) {
  Y2(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: de(r, o, i[s]),
      easing: /* @__PURE__ */ Fh(n, s)
    });
}
function Z2(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Q2(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const J2 = "easeInOut", Co = 20;
function ev(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, pd(d, m.at, u, c));
      continue;
    }
    let [g, y, x = {}] = m;
    x.at !== void 0 && (d = pd(d, x.at, u, c));
    let b = 0;
    const v = (k, A, P, C = 0, N = 0) => {
      const S = tv(k), { delay: T = 0, times: R = tp(S), type: F = t.type || "keyframes", repeat: V, repeatType: oe, repeatDelay: ne = 0, ...B } = A;
      let { ease: U = t.ease || "easeOut", duration: _ } = A;
      const K = typeof T == "function" ? T(C, N) : T, Re = S.length, Ce = Dl(F) ? F : r?.[F || "keyframes"];
      if (Re <= 2 && Ce) {
        let Ft = 100;
        if (Re === 2 && rv(S)) {
          const le = S[1] - S[0];
          Ft = Math.abs(le);
        }
        const J = {
          ...t,
          ...B
        };
        _ !== void 0 && (J.duration = /* @__PURE__ */ dt(_));
        const ge = Xh(J, Ft, Ce);
        U = ge.ease, _ = ge.duration;
      }
      _ ?? (_ = o);
      const ee = d + K;
      R.length === 1 && R[0] === 0 && (R[1] = 1);
      const wt = R.length - S.length;
      if (wt > 0 && ep(R, wt), S.length === 1 && S.unshift(null), V && Gn(V < Co, `Sequence segments can't repeat ${V} times — ignoring repeat option. Use a value below ${Co} or apply repeat at the sequence level instead.`), V && V < Co) {
        const Ft = _ > 0 ? ne / _ : 0;
        _ = K2(_, V, ne);
        const J = [...S], ge = [...R];
        U = Array.isArray(U) ? [...U] : [U];
        const le = [...U], Je = oe === "reverse" || oe === "mirror";
        let bt = J, et = le;
        Je && (bt = [...J].reverse(), oe === "reverse" && (et = [...le].reverse().map((tt) => typeof tt == "function" ? /* @__PURE__ */ yl(tt) : tt)));
        for (let tt = 0; tt < V; tt++) {
          const Nt = Je && tt % 2 === 0, Et = Nt ? bt : J, Kn = Nt ? et : le, Yn = (tt + 1) * (1 + Ft);
          Ft > 0 && (S.push(S[S.length - 1]), R.push(Yn), U.push("linear")), S.push(...Et);
          for (let ht = 0; ht < Et.length; ht++)
            R.push(ge[ht] + Yn), U.push(ht === 0 ? "linear" : /* @__PURE__ */ Fh(Kn, ht - 1));
        }
        Z2(R, V, Ft);
      }
      const bn = ee + _;
      X2(P, S, U, R, ee, bn), b = Math.max(K + _, b), f = Math.max(bn, f);
    };
    if (je(g)) {
      const k = md(g, a);
      v(y, x, gd("default", k));
    } else {
      const k = mm(g, y, i, l), A = k.length;
      for (let P = 0; P < A; P++) {
        y = y, x = x;
        const C = k[P], N = md(C, a);
        for (const S in y)
          v(y[S], nv(x, S), gd(S, N), P, A);
      }
    }
    u = d, d += b;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const y = p[g];
      y.sort(Q2);
      const x = [], b = [], v = [];
      for (let C = 0; C < y.length; C++) {
        const { at: N, value: S, easing: T } = y[C];
        x.push(S), b.push(/* @__PURE__ */ Ci(0, f, N)), v.push(T || "easeOut");
      }
      b[0] !== 0 && (b.unshift(0), x.unshift(x[0]), v.unshift(J2)), b[b.length - 1] !== 1 && (b.push(1), x.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const k = s.get(m);
      k.keyframes[g] = x;
      const { type: A, ...P } = t;
      k.transition[g] = {
        ...P,
        duration: f,
        ease: v,
        times: b,
        ...n
      };
    }
  }), s;
}
function md(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function gd(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function tv(e) {
  return Array.isArray(e) ? e : [e];
}
function nv(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const iv = (e) => typeof e == "number", rv = (e) => e.every(iv);
function sv(e, t) {
  return je(e) || typeof e == "number" || typeof e == "string" && !Zl(t);
}
function gm(e, t, n, i) {
  const r = [];
  if (sv(e, t))
    r.push(Qp(e, Zl(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = mm(e, t, i), s = o.length;
    xt(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...uw(l, t, c, Op.get(l))) : r.push(...Sp(zx(l) ?? dw, l, t, c));
    }
  }
  return r;
}
function ov(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = Jt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return ev(r, t, n, { spring: sr }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...gm(l, s, a));
  }), i;
}
function av(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function lv(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), av(o)) {
      const { onComplete: f, ...p } = s || {};
      typeof f == "function" && (c = f), l = ov(o, { ...u, ...p }, t);
    } else {
      const { onComplete: f, ...p } = a || {};
      typeof f == "function" && (c = f), l = gm(o, s, { ...u, ...p }, t);
    }
    const d = new ux(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      jn(t.animations, d);
    })), d;
  }
  return r;
}
const Mi = Object.assign(lv(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Fx,
  removeEffect: kp
}), Y = G2;
function Ql(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function $7(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function ym(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ri(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : ym(t);
}
function xm(e, t = Date.now()) {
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
function Ys(e, t = !1) {
  if (e < 0) return `-${Ys(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [o, s] = [Math.round(n * i) - r * i, i];
  for (; o && o % 2 === 0; ) [o, s] = [o / 2, s / 2];
  return [r || !o ? r : null, o ? `${o}/${s}` : null].filter((a) => a !== null).join("-");
}
function cv(e, t, n = 1) {
  return t === "in" ? `${Ys(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function wm(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Ys(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function B7(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Mt(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const uv = typeof window > "u" ? $ : it, dv = fe.out;
function Jl(e) {
  const t = O(null), [n, i] = z(0), [r, o] = z(!1), [s, a] = z(e), l = O(e);
  l.current !== e && (l.current = e, s && a(!1)), uv(() => {
    const u = t.current;
    if (!u) return;
    const d = () => {
      const p = u.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (d(), o(!0), typeof ResizeObserver > "u") return;
    const f = new ResizeObserver(d);
    return f.observe(u), () => f.disconnect();
  }, []);
  const c = Se();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: dv },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const fv = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Es(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function hv({ startedAt: e, className: t }) {
  const [n, i] = z(() => Date.now());
  $(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: Ri(r) });
}
function bm({ open: e }) {
  const t = Se() === !0;
  return /* @__PURE__ */ h(
    Y.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: fe.out },
      children: /* @__PURE__ */ h(te, { name: "chevron-down" })
    }
  );
}
function vm({ open: e, id: t, className: n, children: i }) {
  const r = Jl(e);
  return /* @__PURE__ */ h(Y.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function pv(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Es(e, Date.now()))} seconds`;
  const n = Es(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function km({ step: e, defaultOpen: t }) {
  const [n, i] = z(t ?? e.status === "failed");
  $(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Ct(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ M(
      "button",
      {
        type: "button",
        onClick: c ? () => i((u) => !u) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: q(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(te, { name: fv[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("text-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ h(hv, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Ri(Es(e, Date.now())) }),
          c ? /* @__PURE__ */ h(bm, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: pv(e) })
        ]
      }
    ),
    /* @__PURE__ */ M(vm, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function mv(e) {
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
function gv({ steps: e, defaultCollapsed: t }) {
  const [n, i] = z(!t), r = Ct();
  $(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + Es(a, Date.now()), 0);
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ M(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ h(te, { name: "dots" }) }),
          /* @__PURE__ */ M("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ M("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ h("span", { "aria-hidden": "true", children: "· " }),
            Ri(o)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(bm, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(vm, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ h(km, { step: s }, s.id)) })
  ] });
}
function yv({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: mv(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(gv, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(km, { step: n.step }, n.step.id)
  ) });
}
function xv({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ M("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ M("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(te, { name: "check" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ M("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(te, { name: "xmark" }) }),
      /* @__PURE__ */ M("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ M("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ h("span", { className: q("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ h(te, { name: "warning" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-ink-soft", children: o.label || o.rule }),
      /* @__PURE__ */ h("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function wv({ startedAt: e }) {
  const [t, n] = z(() => Date.now());
  return $(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(G, { children: Ri(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function j7({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error || "Something broke on my end." : null, s = [
    e.revision != null ? Ql(e.revision) : null,
    n ? /* @__PURE__ */ h(wv, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? ym(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(te, { name: "check" }) }) : n ? null : /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(te, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: s.map((a, l) => /* @__PURE__ */ M("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ h(yv, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(xv, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function yd(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const lr = Zs(/[A-Za-z]/), ec = Zs(/[\dA-Za-z]/);
function bv(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function wi(e) {
  return e !== null && e < -2;
}
function ft(e) {
  return e !== null && (e < 0 || e === 32);
}
function Yt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Xs = Zs(new RegExp("\\p{P}|\\p{S}", "u")), Wn = Zs(/\s/);
function Zs(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function vv(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Qs = (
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
      return Av;
    if (typeof e == "function")
      return Js(e);
    if (typeof e == "object")
      return Array.isArray(e) ? kv(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        Mv(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Sv(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function kv(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Qs(e[n]);
  return Js(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function Mv(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Js(n);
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
function Sv(e) {
  return Js(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Js(e) {
  return t;
  function t(n, i, r) {
    return !!(Tv(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Av() {
  return !0;
}
function Tv(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Mm = [], Cv = !0, er = !1, Ra = "skip";
function Sm(e, t, n, i) {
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
  const c = Qs(o), u = r ? 1 : -1;
  d(e, void 0, [])();
  function d(f, p, m) {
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
      const x = !o || c(f, p, m[m.length - 1] || void 0);
      let b = Mm;
      if (a && x && (b = xd(a(f, m, p)), b[0] === er))
        return b;
      if ("children" in f && f.children) {
        const v = (
          /** @type {UnistParent} */
          f
        );
        if (v.children && b[0] !== Ra) {
          let k = (r ? -1 : v.children.length) + u;
          const A = [...m, v];
          for (; k > -1 && k < v.children.length; ) {
            const P = v.children[k], C = d(P, k, A)();
            if (C[0] === er)
              return C;
            k = typeof C[1] == "number" ? C[1] : k + u;
          }
        }
      }
      if (l && x) {
        const v = xd(l(f, m, p));
        if (v[0] === Ra)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === er || typeof v[1] == "number")
          return v;
      }
      return b;
    }
  }
}
function xd(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [Cv, e] : e == null ? Mm : [e];
}
function Nv(e, t, n) {
  const r = Qs((n || {}).ignore || []), o = Ev(t);
  let s = -1;
  for (; ++s < o.length; )
    Sm(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Ra;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], p = o[s][0], m = o[s][1];
    let g = 0, y = !1, x = [];
    p.lastIndex = 0;
    let b = p.exec(c.value);
    for (; b; ) {
      const k = b.index, A = {
        index: b.index,
        input: b.input,
        stack: [...u, c]
      };
      let P = m(...b, A);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = k + 1;
      else {
        if (g !== k && v({ type: "text", value: c.value.slice(g, k) }), Array.isArray(P))
          for (const C of P) v(C);
        else P && v(P);
        g = k + b[0].length, y = !0;
      }
      if (!p.global)
        break;
      b = p.exec(c.value);
    }
    return y ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), f.children.splice(d, 1, ...x)) : x = [c], d + x.length;
    function v(k) {
      const A = x[x.length - 1];
      A && A.type === "text" && k.type === "text" ? A.value += k.value : x.push(k);
    }
  }
}
function Ev(e) {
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
    t.push([Pv(r[0]), Dv(r[1])]);
  }
  return t;
}
function Pv(e) {
  return typeof e == "string" ? new RegExp(vv(e), "g") : e;
}
function Dv(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const No = "phrasing", Eo = ["autolink", "link", "image", "label"];
function Lv() {
  return {
    transforms: [$v],
    enter: {
      literalAutolink: Iv,
      literalAutolinkEmail: Po,
      literalAutolinkHttp: Po,
      literalAutolinkWww: Po
    },
    exit: {
      literalAutolink: zv,
      literalAutolinkEmail: Fv,
      literalAutolinkHttp: Ov,
      literalAutolinkWww: Vv
    }
  };
}
function Rv() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: No,
        notInConstruct: Eo
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: No,
        notInConstruct: Eo
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: No,
        notInConstruct: Eo
      }
    ]
  };
}
function Iv(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Po(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function Ov(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function Vv(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function Fv(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function zv(e) {
  this.exit(e);
}
function $v(e) {
  Nv(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Bv],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, jv]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function Bv(e, t, n, i, r) {
  let o = "";
  if (!Am(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !Wv(n)))
    return !1;
  const s = _v(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function jv(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Am(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function Wv(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function _v(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = yd(e, "(");
  let o = yd(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function Am(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Wn(n) || Xs(n)) && (!t || n !== 47);
}
function Mr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Tm.peek = Qv;
function Uv() {
  this.buffer();
}
function Hv(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Gv() {
  this.buffer();
}
function qv(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Kv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Mr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Yv(e) {
  this.exit(e);
}
function Xv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Mr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Zv(e) {
  this.exit(e);
}
function Qv() {
  return "[";
}
function Tm(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function Jv() {
  return {
    enter: {
      gfmFootnoteCallString: Uv,
      gfmFootnoteCall: Hv,
      gfmFootnoteDefinitionLabelString: Gv,
      gfmFootnoteDefinition: qv
    },
    exit: {
      gfmFootnoteCallString: Kv,
      gfmFootnoteCall: Yv,
      gfmFootnoteDefinitionLabelString: Xv,
      gfmFootnoteDefinition: Zv
    }
  };
}
function e5(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Tm },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const c = o.enter("footnoteDefinition"), u = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), u(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? Cm : t5
      )
    )), c(), l;
  }
}
function t5(e, t, n) {
  return t === 0 ? e : Cm(e, t, n);
}
function Cm(e, t, n) {
  return (n ? "" : "    ") + e;
}
const n5 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
tc.attention = a5;
tc.peek = l5;
function i5() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: s5 },
    exit: { strikethrough: o5 }
  };
}
function r5() {
  return {
    handlers: { delete: tc },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: n5
      }
    ]
  };
}
function s5(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function o5(e) {
  this.exit(e);
}
function tc(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function a5() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function l5() {
  return "~";
}
function c5(e) {
  return e.length;
}
function u5(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || c5, o = [], s = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], y = [];
    let x = -1;
    for (e[u].length > c && (c = e[u].length); ++x < e[u].length; ) {
      const b = d5(e[u][x]);
      if (n.alignDelimiters !== !1) {
        const v = r(b);
        y[x] = v, (l[x] === void 0 || v > l[x]) && (l[x] = v);
      }
      g.push(b);
    }
    s[u] = g, a[u] = y;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      o[d] = wd(i[d]);
  else {
    const g = wd(i);
    for (; ++d < c; )
      o[d] = g;
  }
  d = -1;
  const f = [], p = [];
  for (; ++d < c; ) {
    const g = o[d];
    let y = "", x = "";
    g === 99 ? (y = ":", x = ":") : g === 108 ? y = ":" : g === 114 && (x = ":");
    let b = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - y.length - x.length
    );
    const v = y + "-".repeat(b) + x;
    n.alignDelimiters !== !1 && (b = y.length + b + x.length, b > l[d] && (l[d] = b), p[d] = b), f[d] = v;
  }
  s.splice(1, 0, f), a.splice(1, 0, p), u = -1;
  const m = [];
  for (; ++u < s.length; ) {
    const g = s[u], y = a[u], x = n.fillRows === !1 ? Math.max(1, s[u === 1 ? 0 : u].length) : c;
    d = -1;
    const b = [];
    for (; ++d < x; ) {
      const v = g[d] || "";
      let k = "", A = "";
      if (n.alignDelimiters !== !1) {
        const P = l[d] - (y[d] || 0), C = o[d];
        if (C === 114)
          k = " ".repeat(P);
        else if (C === 99) {
          const N = P / 2;
          P % 2 ? (k = " ".repeat(N + 0.5), A = " ".repeat(N - 0.5)) : (k = " ".repeat(N), A = k);
        } else
          A = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !d && b.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || d) && b.push(" "), n.alignDelimiters !== !1 && b.push(k), b.push(v), n.alignDelimiters !== !1 && b.push(A), n.padding !== !1 && b.push(" "), (n.delimiterEnd !== !1 || d !== x - 1) && b.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? b.join("").replace(/ +$/, "") : b.join("")
    );
  }
  return m.join(`
`);
}
function d5(e) {
  return e == null ? "" : String(e);
}
function wd(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function f5(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    h5
  );
  return r(), s;
}
function h5(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function p5(e, t) {
  return bd(e, t.inConstruct, !0) && !bd(e, t.notInConstruct, !1);
}
function bd(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function vd(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && p5(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function m5(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function g5(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function y5(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function x5(e, t, n, i) {
  const r = y5(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (g5(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(o, w5);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(m5(o, r) + 1, 3)), c = n.enter("codeFenced");
  let u = a.move(l);
  if (e.lang) {
    const d = n.enter(`codeFencedLang${s}`);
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
    const d = n.enter(`codeFencedMeta${s}`);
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
`), o && (u += a.move(o + `
`)), u += a.move(l), c(), u;
}
function w5(e, t, n) {
  return (n ? "" : "    ") + e;
}
function nc(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function b5(e, t, n, i) {
  const r = nc(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function v5(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function cr(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Ps(e) {
  if (e === null || ft(e) || Wn(e))
    return 1;
  if (Xs(e))
    return 2;
}
function Ds(e, t, n) {
  const i = Ps(e), r = Ps(t);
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
Nm.peek = k5;
function Nm(e, t, n, i) {
  const r = v5(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), u = Ds(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = cr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Ds(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + cr(d));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function k5(e, t, n) {
  return n.options.emphasis || "*";
}
function Em(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), Sm(e, o, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return s(l, d, u);
  }
}
const M5 = {};
function ic(e, t) {
  const n = M5, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Pm(e, i, r);
}
function Pm(e, t, n) {
  if (S5(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return kd(e.children, t, n);
  }
  return Array.isArray(e) ? kd(e, t, n) : "";
}
function kd(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Pm(e[r], t, n);
  return i.join("");
}
function S5(e) {
  return !!(e && typeof e == "object");
}
function A5(e, t) {
  let n = !1;
  return Em(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, er;
  }), !!((!e.depth || e.depth < 3) && ic(e) && (t.options.setext || n));
}
function T5(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (A5(e, n)) {
    const u = n.enter("headingSetext"), d = n.enter("phrasing"), f = n.containerPhrasing(e, {
      ...o.current(),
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
  const s = "#".repeat(r), a = n.enter("headingAtx"), l = n.enter("phrasing");
  o.move(s + " ");
  let c = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...o.current()
  });
  return /^[\t ]/.test(c) && (c = cr(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
Dm.peek = C5;
function Dm(e) {
  return e.value || "";
}
function C5() {
  return "<";
}
Lm.peek = N5;
function Lm(e, t, n, i) {
  const r = nc(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function N5() {
  return "!";
}
Rm.peek = E5;
function Rm(e, t, n, i) {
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
  const u = n.stack;
  n.stack = [], s = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = u, o(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function E5() {
  return "!";
}
Im.peek = P5;
function Im(e, t, n) {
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
function P5() {
  return "`";
}
function Om(e, t) {
  const n = ic(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Vm.peek = D5;
function Vm(e, t, n, i) {
  const r = nc(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (Om(e, n)) {
    const u = n.stack;
    n.stack = [], a = n.enter("autolink");
    let d = s.move("<");
    return d += s.move(
      n.containerPhrasing(e, {
        before: d,
        after: ">",
        ...s.current()
      })
    ), d += s.move(">"), a(), n.stack = u, d;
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
function D5(e, t, n) {
  return Om(e, n) ? "<" : "[";
}
Fm.peek = L5;
function Fm(e, t, n, i) {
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
  const u = n.stack;
  n.stack = [], s = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = u, o(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function L5() {
  return "[";
}
function rc(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function R5(e) {
  const t = rc(e), n = e.options.bulletOther;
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
function I5(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function zm(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function O5(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? I5(n) : rc(n);
  const a = e.ordered ? s === "." ? ")" : "." : R5(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), zm(n) === s && u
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
  l && (s = a), n.bulletCurrent = s;
  const c = n.containerFlow(e, i);
  return n.bulletLastUsed = s, n.bulletCurrent = o, r(), c;
}
function V5(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function F5(e, t, n, i) {
  const r = V5(n);
  let o = n.bulletCurrent || rc(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    u
  );
  return l(), c;
  function u(d, f, p) {
    return f ? (p ? "" : " ".repeat(s)) + d : (p ? o : o + " ".repeat(s - o.length)) + d;
  }
}
function z5(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const $5 = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Qs([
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
function B5(e, t, n, i) {
  return (e.children.some(function(s) {
    return $5(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function j5(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
$m.peek = W5;
function $m(e, t, n, i) {
  const r = j5(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), u = Ds(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = cr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Ds(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + cr(d));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function W5(e, t, n) {
  return n.options.strong || "*";
}
function _5(e, t, n, i) {
  return n.safe(e.value, i);
}
function U5(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function H5(e, t, n) {
  const i = (zm(n) + (n.options.ruleSpaces ? " " : "")).repeat(U5(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ia = {
  blockquote: f5,
  break: vd,
  code: x5,
  definition: b5,
  emphasis: Nm,
  hardBreak: vd,
  heading: T5,
  html: Dm,
  image: Lm,
  imageReference: Rm,
  inlineCode: Im,
  link: Vm,
  linkReference: Fm,
  list: O5,
  listItem: F5,
  paragraph: z5,
  root: B5,
  strong: $m,
  text: _5,
  thematicBreak: H5
};
function G5() {
  return {
    enter: {
      table: q5,
      tableData: Md,
      tableHeader: Md,
      tableRow: Y5
    },
    exit: {
      codeText: X5,
      table: K5,
      tableData: Do,
      tableHeader: Do,
      tableRow: Do
    }
  };
}
function q5(e) {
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
function K5(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Y5(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Do(e) {
  this.exit(e);
}
function Md(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function X5(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Z5));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Z5(e, t) {
  return t === "|" ? t : e;
}
function Q5(e) {
  const t = e || {}, {
    tableCellPadding: n,
    tablePipeAlign: i,
    stringLength: r
  } = t, o = n ? " " : "|";
  return {
    handlers: {
      inlineCode: f,
      table: s,
      tableCell: l,
      tableRow: a
    },
    join: [J5],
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
  function s(p, m, g, y) {
    const x = u(p, g, y), b = x[0];
    if (b) {
      let v = p.align ? p.align.length : 0, k = -1;
      if (!v)
        for (; ++k < x.length; )
          x[k].length > v && (v = x[k].length);
      for (; b.length < v; ) b.push("");
    }
    return c(x, p.align);
  }
  function a(p, m, g, y) {
    const x = d(p, g, y), b = c([x]);
    return b.slice(0, b.indexOf(`
`));
  }
  function l(p, m, g, y) {
    const x = g.enter("tableCell"), b = g.enter("phrasing"), v = g.containerPhrasing(p, {
      ...y,
      before: o,
      after: o
    });
    return b(), x(), v;
  }
  function c(p, m) {
    return u5(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function u(p, m, g) {
    const { children: y } = p;
    let x = -1;
    const b = [], v = m.enter("table");
    for (; ++x < y.length; )
      b[x] = d(y[x], m, g);
    return v(), b;
  }
  function d(p, m, g) {
    const { children: y } = p;
    let x = -1;
    const b = [], v = m.enter("tableRow");
    for (; ++x < y.length; )
      b[x] = l(y[x], p, m, g);
    return v(), b;
  }
  function f(p, m, g) {
    const y = Ia.inlineCode(p, m, g);
    if (!g.stack.includes("tableCell")) return y;
    const x = [];
    let b = 0, v = y.indexOf("|");
    for (; v !== -1; ) {
      let k = v;
      for (; k > b && y.charCodeAt(k - 1) === 92; )
        k--;
      x.push(y.slice(b, v)), (v - k) % 2 === 0 && x.push("\\"), b = v, v = y.indexOf("|", v + 1);
    }
    return x.push(y.slice(b)), x.join("");
  }
}
function J5(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && ek(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function ek(e, t) {
  let n = !1;
  return Em(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, er;
  }), !!((!e.depth || e.depth < 3) && ic(e) && (t.options.setext || n));
}
function tk() {
  return {
    exit: {
      taskListCheckValueChecked: Sd,
      taskListCheckValueUnchecked: Sd,
      paragraph: ik
    }
  };
}
function nk() {
  return {
    handlers: { paragraph: rk },
    join: [sk]
  };
}
function Sd(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function ik(e) {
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
function rk(e, t, n, i) {
  if (!t || t.type !== "listItem" || Bm(t) !== e)
    return Ia.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Ia.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function sk(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Bm(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Bm(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function ok() {
  return [
    Lv(),
    Jv(),
    i5(),
    G5(),
    tk()
  ];
}
function ak(e) {
  return {
    extensions: [
      Rv(),
      e5(e),
      r5(),
      Q5(e),
      nk()
    ]
  };
}
function ls(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const Ad = {}.hasOwnProperty;
function lk(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    ck(t, e[n]);
  return t;
}
function ck(e, t) {
  let n;
  for (n in t) {
    const r = (Ad.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Ad.call(r, s) || (r[s] = []);
        const a = o[s];
        uk(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function uk(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  ls(e, 0, 0, i);
}
const dk = {
  tokenize: yk,
  partial: !0
}, jm = {
  tokenize: xk,
  partial: !0
}, Wm = {
  tokenize: wk,
  partial: !0
}, _m = {
  tokenize: bk,
  partial: !0
}, fk = {
  tokenize: vk,
  partial: !0
}, Um = {
  name: "wwwAutolink",
  tokenize: mk,
  previous: Gm
}, Hm = {
  name: "protocolAutolink",
  tokenize: gk,
  previous: qm
}, rn = {
  name: "emailAutolink",
  tokenize: pk,
  previous: Km
}, Gt = {};
function hk() {
  return {
    text: Gt
  };
}
let Tn = 48;
for (; Tn < 123; )
  Gt[Tn] = rn, Tn++, Tn === 58 ? Tn = 65 : Tn === 91 && (Tn = 97);
Gt[43] = rn;
Gt[45] = rn;
Gt[46] = rn;
Gt[95] = rn;
Gt[72] = [rn, Hm];
Gt[104] = [rn, Hm];
Gt[87] = [rn, Um];
Gt[119] = [rn, Um];
function pk(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(d) {
    return !Oa(d) || !Km.call(i, i.previous) || sc(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Oa(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(fk, u, c)(d) : d === 45 || d === 95 || ec(d) ? (o = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return o && r && lr(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function mk(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Gm.call(i, i.previous) || sc(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(dk, e.attempt(jm, e.attempt(Wm, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function gk(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(d) {
    return (d === 72 || d === 104) && qm.call(i, i.previous) && !sc(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (lr(d) && r.length < 5)
      return r += String.fromCodePoint(d), e.consume(d), a;
    if (d === 58) {
      const f = r.toLowerCase();
      if (f === "http" || f === "https")
        return e.consume(d), l;
    }
    return n(d);
  }
  function l(d) {
    return d === 47 ? (e.consume(d), o ? c : (o = !0, l)) : n(d);
  }
  function c(d) {
    return d === null || bv(d) || ft(d) || Wn(d) || Xs(d) ? n(d) : e.attempt(jm, e.attempt(Wm, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function yk(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function xk(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(_m, l, a)(c) : c === null || ft(c) || Wn(c) || c !== 45 && Xs(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function wk(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(_m, t, o)(s) : s === null || ft(s) || Wn(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function bk(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || ft(a) || Wn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || ft(a) || Wn(a) ? t(a) : i(a);
  }
  function o(a) {
    return lr(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : lr(a) ? (e.consume(a), s) : n(a);
  }
}
function vk(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return ec(o) ? n(o) : t(o);
  }
}
function Gm(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || ft(e);
}
function qm(e) {
  return !lr(e);
}
function Km(e) {
  return !(e === 47 || Oa(e));
}
function Oa(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || ec(e);
}
function sc(e) {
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
function kk(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Xt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return Yt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Yt(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const Mk = {
  partial: !0,
  tokenize: Sk
};
function Sk(e, t, n) {
  return i;
  function i(o) {
    return Yt(o) ? Xt(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || wi(o) ? t(o) : n(o);
  }
}
const Ak = {
  tokenize: Rk,
  partial: !0
};
function Tk() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Pk,
        continuation: {
          tokenize: Dk
        },
        exit: Lk
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Ek
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Ck,
        resolveTo: Nk
      }
    }
  };
}
function Ck(e, t, n) {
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
    const c = Mr(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Nk(e, t) {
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
function Ek(e, t, n) {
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
      d === null || d === 91 || ft(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(Mr(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return ft(d) || (s = !0), o++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), o++, c) : c(d);
  }
}
function Pk(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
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
      s > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || ft(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return o = Mr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return ft(m) || (a = !0), s++, e.consume(m), m === 92 ? d : u;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, u) : u(m);
  }
  function f(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), Xt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function Dk(e, t, n) {
  return e.check(Mk, t, e.attempt(Ak, t, n));
}
function Lk(e) {
  e.exit("gfmFootnoteDefinition");
}
function Rk(e, t, n) {
  const i = this;
  return Xt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Ik(e) {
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
            const u = {
              type: "strikethrough",
              start: Object.assign({}, s[c][1].start),
              end: Object.assign({}, s[l][1].end)
            }, d = {
              type: "strikethroughText",
              start: Object.assign({}, s[c][1].end),
              end: Object.assign({}, s[l][1].start)
            }, f = [["enter", u, a], ["enter", s[c][1], a], ["exit", s[c][1], a], ["enter", d, a]], p = a.parser.constructs.insideSpan.null;
            p && ls(f, f.length, 0, kk(p, s.slice(c + 1, l), a)), ls(f, f.length, 0, [["exit", d, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", u, a]]), ls(s, c - 1, l - c + 3, f), l = c + f.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const c = this.previous, u = this.events;
    let d = 0;
    return f;
    function f(m) {
      return c === 126 && u[u.length - 1][1].type !== "characterEscape" ? l(m) : (s.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const g = Ps(c);
      if (m === 126)
        return d > 1 ? l(m) : (s.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const y = s.exit("strikethroughSequenceTemporary"), x = Ps(m);
      return y._open = !x || x === 2 && !!g, y._close = !g || g === 2 && !!x, a(m);
    }
  }
}
class Ok {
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
    Vk(this, t, n, i);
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
function Vk(e, t, n, i) {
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
function Fk(e, t) {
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
function zk() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: $k,
        resolveAll: Bk
      }
    }
  };
}
function $k(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(T) {
    let R = i.events.length - 1;
    for (; R > -1; ) {
      const {
        type: oe
      } = i.events[R][1];
      if (oe === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      oe === "linePrefix")
        R--;
      else
        break;
    }
    const F = R > -1 ? i.events[R][1].type : null, V = F === "tableHead" || F === "tableRow" ? P : l;
    return V === P && i.parser.lazy[i.now().line] ? n(T) : V(T);
  }
  function l(T) {
    return e.enter("tableHead"), e.enter("tableRow"), c(T);
  }
  function c(T) {
    return T === 124 || (s = !0, o += 1), u(T);
  }
  function u(T) {
    return T === null ? n(T) : wi(T) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), p) : n(T) : Yt(T) ? Xt(e, u, "whitespace")(T) : (o += 1, s && (s = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), s = !0, u) : (e.enter("data"), d(T)));
  }
  function d(T) {
    return T === null || T === 124 || ft(T) ? (e.exit("data"), u(T)) : (e.consume(T), T === 92 ? f : d);
  }
  function f(T) {
    return T === 92 || T === 124 ? (e.consume(T), d) : d(T);
  }
  function p(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), s = !1, Yt(T) ? Xt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : m(T));
  }
  function m(T) {
    return T === 45 || T === 58 ? y(T) : T === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : A(T);
  }
  function g(T) {
    return Yt(T) ? Xt(e, y, "whitespace")(T) : y(T);
  }
  function y(T) {
    return T === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), x) : T === 45 ? (o += 1, x(T)) : T === null || wi(T) ? k(T) : A(T);
  }
  function x(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), b(T)) : A(T);
  }
  function b(T) {
    return T === 45 ? (e.consume(T), b) : T === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(T));
  }
  function v(T) {
    return Yt(T) ? Xt(e, k, "whitespace")(T) : k(T);
  }
  function k(T) {
    return T === 124 ? m(T) : T === null || wi(T) ? !s || r !== o ? A(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : A(T);
  }
  function A(T) {
    return n(T);
  }
  function P(T) {
    return e.enter("tableRow"), C(T);
  }
  function C(T) {
    return T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), C) : T === null || wi(T) ? (e.exit("tableRow"), t(T)) : Yt(T) ? Xt(e, C, "whitespace")(T) : (e.enter("data"), N(T));
  }
  function N(T) {
    return T === null || T === 124 || ft(T) ? (e.exit("data"), C(T)) : (e.consume(T), T === 92 ? S : N);
  }
  function S(T) {
    return T === 92 || T === 124 ? (e.consume(T), N) : N(T);
  }
}
function Bk(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new Ok();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Td(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", u, t]])), r = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], d = zr(f, t, o, r, void 0, d), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], d = zr(f, t, o, r, void 0, d)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], d = zr(f, t, o, r, n, d)) : s[1] !== 0 && (d = zr(f, t, s, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && Td(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = Fk(t.events, n));
  }
  return e;
}
function zr(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, oi(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = oi(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = oi(t.events, n[2]), u = oi(t.events, n[3]), d = {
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
  return r !== void 0 && (o.end = Object.assign({}, oi(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function Td(e, t, n, i, r) {
  const o = [], s = oi(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function oi(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const jk = {
  name: "tasklistCheck",
  tokenize: _k
};
function Wk() {
  return {
    text: {
      91: jk
    }
  };
}
function _k(e, t, n) {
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
    return ft(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return wi(l) ? t(l) : Yt(l) ? e.check({
      tokenize: Uk
    }, t, n)(l) : n(l);
  }
}
function Uk(e, t, n) {
  return Xt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Hk(e) {
  return lk([
    hk(),
    Tk(),
    Ik(e),
    zk(),
    Wk()
  ]);
}
const Gk = {};
function qk(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Gk, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Hk(n)), o.push(ok()), s.push(ak(n));
}
const Kk = ["img"], Yk = tn(() => {
});
function Xk({ number: e, children: t }) {
  const n = De(Yk)(e);
  return n ? /* @__PURE__ */ h(
    "button",
    {
      type: "button",
      title: `Show message ${e}`,
      onClick: n,
      className: "rounded-[3px] underline decoration-1 underline-offset-[3px] hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
      children: t
    }
  ) : /* @__PURE__ */ h(G, { children: t });
}
const Va = "#message-", Zk = (e) => e?.startsWith(Va) ? Number(e.slice(Va.length)) : void 0;
function Qk() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: Va + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
    })));
  };
  return e;
}
const Jk = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ h("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ h("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ h("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ h("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ h("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ h("code", { className: q("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ h("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ h("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ h("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ h("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => {
    const n = Zk(t.href);
    return n ? /* @__PURE__ */ h(Xk, { number: n, children: t.children }) : /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t });
  }
}, e3 = [qk, Qk];
function W7({ content: e, streaming: t = !1 }) {
  const n = Ot(
    () => /* @__PURE__ */ h(
      Lg,
      {
        skipHtml: !0,
        remarkPlugins: e3,
        disallowedElements: Kk,
        components: Jk,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: q(t && "md-streaming"), children: n });
}
const t3 = tn(void 0), n3 = () => De(t3);
function eo() {
  const e = n3();
  return (t, n = 3) => cv(t, e, n);
}
const i3 = new Set("ac aa aaa abs ams asa cd cnc cpu dc din diy dvd esp gpu gps hdd hdmi ht ir lcd led nfc nvme oled pc pcb petg pla psu pvc qr rfid rgb sd ssd tpu tv ups usb vesa vhb wifi xl xxl".split(" "));
function oc(e) {
  const t = e.split("_").filter(Boolean).map((n) => n === "wifi" ? "Wi-Fi" : i3.has(n) || /^m\d+$/.test(n) ? n.toUpperCase() : n).join(" ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const _7 = (e) => oc(e).replace(/^[A-Z](?=[a-z]|\s|$)(?!i-)/, (t) => t.toLowerCase()), U7 = (e) => /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(e) ? oc(e) : e, r3 = {
  standard: "Published",
  found: "Found",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function s3(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function o3({ children: e }) {
  return /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function H7({ spec: e }) {
  const t = eo();
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ h(te, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ h("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((n) => {
        const i = n.drawing;
        if (i) return /* @__PURE__ */ M("div", { children: [
          /* @__PURE__ */ M("dt", { className: "sr-only", children: [
            Mt(n.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ M("details", { className: "group", children: [
            /* @__PURE__ */ M("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: Mt(n.name) }),
              /* @__PURE__ */ h("span", { className: "mono-value text-ink", children: t(n.value_mm) }),
              /* @__PURE__ */ M("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                i.page,
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ h(te, { name: "chevron-down" }) })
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
                Mt(i.view),
                " view · ",
                i.label,
                i.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, n.name);
        const r = s3(n);
        return /* @__PURE__ */ M(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: n.provisional ? `${n.how} · a best guess until it is measured` : n.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Mt(n.name) }),
              /* @__PURE__ */ M("dd", { className: "mono-value text-ink", children: [
                n.provisional ? "~" : "",
                t(n.value_mm)
              ] }),
              /* @__PURE__ */ h("dd", { className: r === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: r3[r] })
            ]
          },
          n.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(o3, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((n, i) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: n.criterion }, i)) })
      ] }) : null
    ] })
  ] });
}
function a3(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function G7({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = a3(e), c = eo(), u = e.provisional && n;
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ h(te, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ M("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Mt(e.name) }),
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
            disabled: o,
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft disabled:opacity-60",
            children: o ? "Rebuilding…" : "Rebuild"
          }
        ) : null
      ] }) : null
    ] })
  ] });
}
function q7(e) {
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
function K7({ designs: e, onChoose: t }) {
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
const l3 = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, c3 = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Fe = tl(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ M(
    "button",
    {
      ref: c,
      type: a,
      className: q(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        l3[t],
        t !== "accent" && "disabled:opacity-50",
        c3[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ h(te, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ h(te, { name: r }) : null
      ]
    }
  );
});
function to({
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
      className: q(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ h(te, { name: e }),
        /* @__PURE__ */ h("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const u3 = fe.out;
function Fa({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: o = !1,
  className: s
}) {
  const a = Ct(), l = Se(), c = O([]), [u, d] = z(null), f = e.findIndex((x) => x.value === n), p = f < 0 && n ? 0 : f, m = u ?? Math.max(p, 0), g = (x) => {
    const b = (x + e.length) % e.length;
    c.current[b]?.focus();
  }, y = (x) => {
    x !== n && (Ti("toggle"), i(x));
  };
  return /* @__PURE__ */ h(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || d(null);
      },
      className: q(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        s
      ),
      children: e.map((x, b) => /* @__PURE__ */ M(
        "button",
        {
          ref: (v) => {
            c.current[b] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": b === p,
          tabIndex: b === m ? 0 : -1,
          onFocus: () => d(b),
          onClick: () => y(x.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") g(b + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") g(b - 1);
            else if (v.key === "Home") g(0);
            else if (v.key === "End") g(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") y(x.value);
            else return;
            v.preventDefault();
          },
          className: q(
            "text-label relative flex items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            o ? "h-[30px]" : "h-6",
            o ? "px-[11px]" : r ? "px-2" : "px-2.5",
            b === p ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === p ? /* @__PURE__ */ h(
              Y.span,
              {
                layoutId: a,
                "aria-hidden": !0,
                transition: { duration: l ? 0 : Q.settle, ease: u3 },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ h("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const d3 = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], f3 = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function Y7(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function X7({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const r = eo(), [o, s] = z(""), [a, l] = z(null), [c, u] = z(""), [d, f] = z(null), [p, m] = z(null), g = e.filter((C) => C.state !== "open"), y = e.find((C) => C.state === "open"), [x, b] = z(y?.id);
  if (y && x !== y.id && (b(y.id), s(""), f(null)), !y) return null;
  const v = a ?? y.unit, k = p === y.id || !!i, A = async (C) => {
    if (!(!t || k)) {
      m(y.id), f(null);
      try {
        await t(y, C);
      } catch (N) {
        f(N instanceof Error ? N.message : String(N));
      } finally {
        m(null);
      }
    }
  }, P = (C) => {
    C.preventDefault(), o.trim() && A({ size: o.trim(), unit: v, how: c || void 0 });
  };
  return /* @__PURE__ */ M("section", { "aria-label": `Size needed: ${Mt(y.name)}`, className: "flex flex-col gap-3", children: [
    g.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: g.map((C) => /* @__PURE__ */ M("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Mt(C.name) }),
      /* @__PURE__ */ M("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        r(C.value_mm ?? 0)
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ M("form", { onSubmit: P, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: Mt(y.name) }),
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
              "aria-label": `Skip ${Mt(y.name)}`,
              disabled: k,
              onClick: () => {
                A({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ M("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-[3px]", children: [
          y.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${y.diagram}`, alt: `Where to measure ${Mt(y.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: y.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: y.why })
        ] }),
        t ? /* @__PURE__ */ M(G, { children: [
          /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ M("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ h(
                "input",
                {
                  "aria-label": `${Mt(y.name)} in ${v === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${y.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: v === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: o,
                  onChange: (C) => {
                    s(C.target.value), f(null);
                  },
                  className: q(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ h(Fa, { label: "Unit", options: d3, value: v, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ h("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ h(Fa, { label: "Measured with", options: f3, value: c, onValueChange: u }),
          /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(Fe, { type: "submit", variant: "accent", size: "md", disabled: k || !o.trim(), children: "Use this size" }),
            /* @__PURE__ */ M("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ M(Fe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                A({ guess: !0 });
              }, children: [
                "I don't know, use ",
                r(y.guess_mm)
              ] }),
              n ? /* @__PURE__ */ h(Fe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(y), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, y.id)
  ] });
}
const Z7 = "3D printer";
function Q7(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const dn = 16732720, ac = 7306123, Ls = 14015200, Cd = 0.3, Lo = 0.01;
function h3(e, t) {
  const n = e.attributes.position, i = (a) => e.index ? e.index.getX(a) : a, r = (e.index ?? n).count / 3;
  let [o, s] = [0, 0];
  for (const a of t ?? [{ faces: r }]) {
    const l = Math.min(s + a.faces, r);
    for (a.how === "bought" && (s = l); s < l; s++) {
      const [c, u, d] = [i(s * 3), i(s * 3 + 1), i(s * 3 + 2)], [f, p, m] = [n.getX(c), n.getY(c), n.getZ(c)], [g, y, x] = [n.getX(u) - f, n.getY(u) - p, n.getZ(u) - m], [b, v, k] = [n.getX(d) - f, n.getY(d) - p, n.getZ(d) - m];
      o += Math.hypot(y * k - x * v, x * b - g * k, g * v - y * b) / 2;
    }
  }
  return o;
}
function p3(e) {
  const t = ({ paint: o, piece: s }) => {
    const a = /^body-(\d+)-/.exec(o);
    return s ? s.index : a ? Number(a[1]) : null;
  }, n = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o);
    if (s === null || !o.surface || o.paint === "context" || /^hardware-|-paint$/.test(o.paint)) continue;
    const a = n.get(s) ?? { part: o.piece?.part ?? "", surface: 0 };
    n.set(s, { ...a, surface: a.surface + o.surface });
  }
  const i = [];
  for (const [o, { part: s, surface: a }] of [...n].sort(([l], [c]) => l - c)) {
    const l = i.find((c) => c.part === s && (s || Math.abs(c.surface - a) <= Lo * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(o)) : i.push({ part: s, surface: a, places: [o] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((o, s) => r.set(o, s % 2 ? Ls : dn));
  else if (i.length) {
    const o = Math.max(...i.map((u) => u.surface)), s = i.find((u) => u.surface >= o * (1 - Lo)), a = i.filter((u) => u !== s), l = Math.min(...a.map((u) => u.surface)), c = l < o * Cd ? a.filter((u) => u.surface < o * Cd) : a.filter((u) => u.surface <= l * (1 + Lo)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === s ? ac : c.includes(u) ? dn : Ls);
  }
  return e.map((o) => {
    const s = t(o);
    return s !== null && /^(part$|body-)/.test(o.paint) ? r.get(s) ?? null : null;
  });
}
const Ro = 120, m3 = 0.35, g3 = 0.25, y3 = 0.1, x3 = 0.5;
function Nd(e, [t, n, i]) {
  const r = Math.hypot(t, n), o = Math.hypot(r, i), s = new Float64Array(e.length);
  for (let a = 0; a < s.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    s[a] = (e[a + 1] * t - e[a] * n) / r, s[a + 1] = (e[a + 2] * r - l * i) / o, s[a + 2] = (l * r + e[a + 2] * i) / o;
  }
  return s;
}
const Ed = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function Pd(e, t, n) {
  const i = Nd(e, n), r = Nd(t, n), o = [], s = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = Ed(i, c);
    u <= 0 || (o.push(c), s.push(a += u));
  }
  if (!o.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < Ro; c++) {
    for (; u < o.length - 1 && s[u] < (c + 0.5) / Ro * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const p = o[u], m = (b) => i[p + b] + d * (i[p + 3 + b] - i[p + b]) + f * (i[p + 6 + b] - i[p + b]), [g, y, x] = [m(0), m(1), m(2) + x3];
    for (let b = 0; b < r.length; b += 9) {
      const v = Ed(r, b);
      if (Math.abs(v) < 1e-9) continue;
      const k = g - r[b], A = y - r[b + 1], P = (k * (r[b + 7] - r[b + 1]) - (r[b + 6] - r[b]) * A) / v, C = ((r[b + 3] - r[b]) * A - k * (r[b + 4] - r[b + 1])) / v;
      if (!(P < 0 || C < 0 || P + C > 1) && !(r[b + 2] + P * (r[b + 5] - r[b + 2]) + C * (r[b + 8] - r[b + 2]) <= x)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / Ro;
}
function w3(e, t, n) {
  const i = Pd(e, t, n);
  if (i >= m3) return n;
  const [r, o, s] = n, a = [n, [-r, o, s], [-r, -o, s], [r, -o, s]], l = [i, ...a.slice(1).map((u) => Pd(e, t, u))], c = Math.max(...l);
  return c < i + g3 ? n : a[l.findIndex((u) => u >= c - y3)];
}
const Io = 1e4, Dd = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), Ld = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function Ym(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, o = Math.cos(Le.DEG2RAD * t), s = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = Dd(n.count);
  for (let A = 0; A < n.count; A++) {
    const P = a[A] = Math.round(n.getX(A) * Io), C = l[A] = Math.round(n.getY(A) * Io), N = c[A] = Math.round(n.getZ(A) * Io);
    let S = Ld(P, C, N) & u.length - 1;
    for (; u[S] >= 0; S = S + 1 & u.length - 1) {
      const T = u[S];
      if (a[T] === P && l[T] === C && c[T] === N) break;
    }
    u[S] < 0 && (u[S] = A), s[A] = u[S];
  }
  const d = Dd(r), f = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const x = (A, P) => {
    let C = Ld(s[A], s[P], 0) & d.length - 1;
    for (; d[C] >= 0; C = C + 1 & d.length - 1) {
      const N = d[C];
      if (s[f[N]] === s[A] && s[p[N]] === s[P]) break;
    }
    return C;
  }, b = [], v = (A, P) => b.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(P), n.getY(P), n.getZ(P)), k = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let K = 0; K < 3; K++) k[K] = i ? i.getX(A + K) : A + K;
    const [P, C, N] = k;
    if (s[P] === s[C] || s[C] === s[N] || s[N] === s[P]) continue;
    const [S, T, R] = [n.getX(N) - n.getX(C), n.getY(N) - n.getY(C), n.getZ(N) - n.getZ(C)], [F, V, oe] = [n.getX(P) - n.getX(C), n.getY(P) - n.getY(C), n.getZ(P) - n.getZ(C)];
    let [ne, B, U] = [T * oe - R * V, R * F - S * oe, S * V - T * F];
    const _ = Math.sqrt(ne * ne + B * B + U * U);
    _ > 0 && ([ne, B, U] = [ne / _, B / _, U / _]);
    for (let K = 0; K < 3; K++) {
      const [Re, Ce] = [k[K], k[(K + 1) % 3]], ee = d[x(Ce, Re)];
      if (ee >= 0 && g[ee]) {
        ne * m[ee * 3] + B * m[ee * 3 + 1] + U * m[ee * 3 + 2] <= o && v(Re, Ce), g[ee] = 0;
        continue;
      }
      const wt = x(Re, Ce);
      d[wt] >= 0 || (d[wt] = y, f[y] = Re, p[y] = Ce, m.set([ne, B, U], y * 3), g[y++] = 1);
    }
  }
  for (let A = 0; A < y; A++) g[A] && v(f[A], p[A]);
  return new Float32Array(b);
}
class b3 extends yn {
  constructor() {
    super(), this.setIndex([0, 2, 1, 2, 3, 1]), this.setAttribute("position", new nl([-1, 2, 0, 1, 2, 0, -1, -1, 0, 1, -1, 0], 3)), this.deleteAttribute("uv");
  }
}
const Cn = (e, t, n) => {
  if (!e.includes(t)) throw new Error(`three's line shader has no ${t}`);
  return e.split(t).join(n);
};
class Xm extends gn {
  constructor(t) {
    super(t);
    let n = Cn(this.vertexShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;");
    n = Cn(n, "vUv = uv;", ""), n = Cn(n, "dir = normalize( dir );", "span = length( dir ) * resolution.y / linewidth; dir = normalize( dir );"), this.vertexShader = Cn(n, "gl_Position = clip;", "clip.z += ( position.y < 0.5 ? ndcStart.z - ndcEnd.z : ndcEnd.z - ndcStart.z ) / max( span, 1.0 ) * clip.w; gl_Position = clip; at = vec3( position.x, position.y < 0.5 ? position.y : position.y - 1.0 + span, 1.0 ) * clip.w;");
    let i = Cn(this.fragmentShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;");
    i = Cn(i, "if ( abs( vUv.y ) > 1.0 ) {", "vec2 off = at.xy / at.z; off.y -= clamp( off.y, 0.0, span ); if ( dot( off, off ) > 1.0 && off.y != 0.0 ) discard; if ( false ) {"), this.fragmentShader = Cn(i, "vUv.", "at.");
  }
}
const ur = 256, v3 = ur * 8, Rd = /* @__PURE__ */ new WeakMap();
function k3(e) {
  const t = Rd.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (ur * 3)) * 6);
  for (let o = 0, s = 0; s < i.count; o += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(s + ur * 3, i.count); s < c; s++) {
      const u = i.getX(s);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[o + c] = a[c] - 1e-3, r[o + 3 + c] = l[c] + 1e-3;
  }
  return Rd.set(e, r), r;
}
function Id(e, t, { origin: n, direction: i }) {
  let [r, o] = [0, 1 / 0];
  for (let s = 0; s < 3; s++) {
    const a = n.getComponent(s), l = i.getComponent(s);
    if (l === 0) {
      if (a < e[t + s] || a > e[t + 3 + s]) return !1;
      continue;
    }
    const [c, u] = [(e[t + s] - a) / l, (e[t + 3 + s] - a) / l];
    r = Math.max(r, Math.min(c, u)), o = Math.min(o, Math.max(c, u));
  }
  return r <= o;
}
function M3(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < v3 * 3) return re.prototype.raycast.call(this, e, t);
  const r = k3(n), o = new Rg().copy(e.ray).applyMatrix4(new Ze().copy(this.matrixWorld).invert()), { start: s, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!Id(r, l, o)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && Id(r, l + 6, o); ) l += 6;
      n.drawRange = { start: c * ur * 3, count: (l / 6 + 1 - c) * ur * 3 }, re.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: s, count: a };
  }
}
const Ae = {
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
}, Ni = () => Ht() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ae.stage, gridMinor: Ae.gridMinor, gridMajor: Ae.gridMajor, gridBorder: Ae.gridBorder }, S3 = { fail: 0.4, warn: 0.38 }, A3 = 0.62, T3 = 25, Zm = (e, t) => e === "fail" ? t.fail : t.warn, Ki = (e, t) => {
  const n = new yt();
  return n.setAttribute("position", new We(new Float32Array(e), 3)), new Ai(n, t);
};
function C3([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let p = o; p < i; p += o)
    (p % s === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = o; p < r; p += o)
    (p % s === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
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
  ], d = Ni(), f = new pe();
  return f.add(
    Ki(a, new Bt({ color: d.gridMinor, toneMapped: !1 })),
    Ki(l, new Bt({ color: d.gridMajor, toneMapped: !1 })),
    Ki(u, new Bt({ color: d.gridBorder, toneMapped: !1 })),
    Ki(c, new Bt({ color: Ae.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function N3(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), o = r / 2, s = Ni(), a = new pe(), l = [new we(s.gridMinor), new we(s.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: p } = l[u % 5 === 0 ? 1 : 0], m = u * r;
    for (let g = -Math.ceil(i / o); g < i / o; g++) {
      const y = [g * o, (g + 1) * o], x = y.map((b) => Le.clamp((i - Math.hypot(m, b)) / (i - n), 0, 1));
      if (!(!x[0] && !x[1])) {
        f.push(m, y[0], 0, m, y[1], 0, y[0], m, 0, y[1], m, 0);
        for (const b of [...x, ...x]) p.push(d.r, d.g, d.b, b);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = Ki(u, new Bt({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new We(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function E3(e) {
  const t = new pe(), n = new Te({ color: Ni().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, o, s] of e) {
    const a = new re(new mr(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
function P3([e, t, n, i, r]) {
  const o = Math.max(r, 1), s = new re(new js(n - e, i - t, o), new Te({ color: Ni().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return s.position.set((e + n) / 2, (t + i) / 2, o / 2), s;
}
const $r = 1.2;
function D3(e) {
  const t = new re(
    new js(1, $r, $r),
    new Te({ color: Ae.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + $r * 2, $r / 2), t;
}
const Qm = (e) => {
  const t = e.getSize(new D());
  return Math.max(t.x, t.y, t.z) || 10;
}, Od = [0.8, 0.64], Rs = new D(0.7, -0.75, 0.6), Jm = new D(-0.375, -0.927, 0.364), L3 = [0.84, 0.78];
function e0(e, t, n, i, r = Jm, o = L3) {
  Sr(e, t, i, r), e.updateMatrixWorld();
  const s = [];
  for (const P of n) {
    if (!P.isMesh || !P.visible || P.name === "target") continue;
    const C = P.geometry.getAttribute("position"), N = Math.ceil(C.count / 600);
    for (let S = 0; S < C.count; S += N) s.push(P.localToWorld(new D().fromBufferAttribute(C, S)));
  }
  if (!s.length) return;
  const [a, l, c] = [0, 1, 2].map((P) => new D().setFromMatrixColumn(e.matrixWorld, P)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * o[0], u * o[1]], p = (P, C, N) => Math.max(...s.map((S) => N * S.dot(P) + C * S.dot(c))), [m, g, y, x] = [p(a, d, 1), p(a, d, -1), p(l, f, 1), p(l, f, -1)], b = (m - g) / 2, v = (y - x) / 2, k = Math.max((m + g) / 2 / d, (y + x) / 2 / f), A = i.getCenter(new D()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, b).addScaledVector(l, v).addScaledVector(c, A), e.position.copy(t.target).addScaledVector(c, k - A), t.update();
}
function Sr(e, t, n, i = Rs) {
  const r = n.getCenter(new D()), o = Qm(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const s = Math.tan(e.fov * Math.PI / 180 / 2), a = new D().setFromMatrixColumn(e.matrixWorld, 0), l = new D().setFromMatrixColumn(e.matrixWorld, 1), c = new D().setFromMatrixColumn(e.matrixWorld, 2);
  let u = o / 2;
  const d = new D();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const p = d.dot(c);
    u = Math.max(
      u,
      p + Math.abs(d.dot(a)) / (s * e.aspect * Od[0]),
      p + Math.abs(d.dot(l)) / (s * Od[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = o / 100, e.far = o * 100, e.updateProjectionMatrix(), t.update();
}
function R3(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function t0(e, t, n) {
  const i = Qm(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function n0(e, t) {
  return e.updateMatrixWorld(), new Fg().setFromProjectionMatrix(
    new Ze().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const I3 = /^color-([0-9a-f]{6})-/, O3 = /^piece-\d+-1$/, V3 = /^hardware-(brass|steel|rubber|bulb)$/, Ar = (e) => V3.test(e), ct = (e) => e === "context" || Ar(e);
function F3(e) {
  const t = I3.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const za = (e) => e.userData.color, z3 = 1.15, $3 = (e) => new b3().setPositions(Ym(e, T3)), lc = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, rl).l < 0.2, B3 = 0.42;
function cs(e, t = B3) {
  const n = new we(e);
  return lc(n) ? n.lerp(new we(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function j3(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: h3(l.geometry, l.userData.placed) };
  }), o = p3(r), s = new pe(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const p = new Ut({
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
    m.raycast = M3;
    for (const y of [].concat(c.material)) y.dispose();
    m.name = u, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), d && (m.userData.piece = d), c.userData.placed && (m.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), s.add(m);
    const g = (y) => {
      a.has(f) || a.set(f, $3(f)), m.add(new Tt(a.get(f), new Xm({ color: y, linewidth: z3, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Ar(u)) {
      const y = u === "hardware-bulb", x = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      p.color.setHex(x), p.roughness = u === "hardware-rubber" ? 0.8 : 0.45, y ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(cs(x));
      const b = new re(
        f,
        new Te({ color: x, transparent: !0, opacity: 0.35, depthFunc: ch, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      b.renderOrder = 2, m.add(b);
    } else if (u === "context") {
      const y = mn(c);
      y?.color ? p.color.set(y.color) : p.color.setHex(n.context), y && (m.userData.look = y), !y || y.clear ? (p.transparent = !0, p.opacity = y ? $a : q3) : m.castShadow = m.receiveShadow = !0, y?.clear && Ba(m), y && !c.userData.sculpted && g(cs(p.color.getHex(), y.clear ? K3 : Y3)), p.side = St;
    } else {
      const y = o[l], x = F3(u) ?? (u === "text" ? n.text : O3.test(u) ? n.pieceAlt : y ?? n.part);
      m.userData.color = x, p.color.setHex(x), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(cs(x)), mn(c)?.clear && (m.userData.look = mn(c), p.transparent = !0, p.opacity = $a, Ba(m));
    }
  }
  return s;
}
const W3 = 0.8, _3 = ({ turn: e }) => new mt().setFromRotationMatrix(new Ze().set(e[0], e[1], e[2], 0, e[3], e[4], e[5], 0, e[6], e[7], e[8], 0, 0, 0, 0, 1)), Vd = (e, t) => t?.from ? new D(e.x * Math.sign(t.from[0] * Rs.x), e.y * Math.sign(t.from[1] * Rs.y), e.z) : e;
function U3(e, { clear: t, patch: n }) {
  for (const o of t ? e.children : [])
    o.name === "context" && !mn(o) && (o.material.opacity = $a, Ba(o));
  if (!n) return;
  const i = new yt();
  i.setAttribute("position", new nl(n.points.flat(), 3)), i.setIndex(n.faces.flat());
  const r = new re(i, new Te({ color: n.color, transparent: !0, opacity: n.share, depthWrite: !1, toneMapped: !1 }));
  r.name = "context", r.userData.place = !0, r.raycast = () => {
  }, e.add(r);
}
function H3(e, t) {
  const n = new Ve();
  for (const r of Ii(e)) n.expandByObject(r);
  if (n.isEmpty()) return t;
  const i = n.getSize(new D());
  return n.clone().expandByScalar(Math.max(i.x, i.y, i.z) * W3 * 0.75).intersect(t);
}
const mn = (e) => e.userData.look, G3 = (e) => e.children.some((t) => t.name === "context" && !!mn(t));
function Fd(e, t) {
  const n = e.children.filter((o) => o.isMesh && o.visible && o.name !== "target"), i = n.filter((o) => o.name === "context" && !mn(o)?.clear);
  if (!i.length || i.length === n.length) return t;
  const r = (o) => {
    const s = [], a = new D();
    for (const l of o) {
      l.updateWorldMatrix(!0, !1);
      const { index: c, attributes: u } = l.geometry, d = c ? c.count : u.position.count;
      for (let f = 0; f < d; f++)
        l.localToWorld(a.fromBufferAttribute(u.position, c ? c.getX(f) : f)), s.push(a.x, a.y, a.z);
    }
    return s;
  };
  return new D(...w3(r(n.filter((o) => o.name !== "context" && !mn(o)?.clear)), r(i), [t.x, t.y, t.z]));
}
const q3 = 0.9, $a = 0.4, K3 = 0.3, Y3 = 0.25;
function Ba(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const X3 = 0.16;
function Oo(e, t) {
  for (const n of Ii(e)) {
    const { material: i } = n;
    i.transparent === t || mn(n)?.clear || (i.transparent = t, i.opacity = t ? X3 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Tr = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !ct(t.name));
function Z3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Tr(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function Q3(e, t) {
  for (const n of Tr(e)) n.visible = !t.includes(n.userData.piece.index);
}
const dr = (e, t) => Tr(e).filter((n) => n.visible && n.userData.piece.index === t), J3 = 0.06, eM = 0.25, Br = 1e-3;
function tM(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new D();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: o, max: s } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? s.x : o.x, c & 2 ? s.y : o.y, c & 4 ? s.z : o.z), t.forEach((u, d) => {
        const f = i.dot(u);
        l.lo[d] = Math.min(l.lo[d], f), l.hi[d] = Math.max(l.hi[d], f);
      });
    n.set(a, l);
  }
  return n;
}
const nM = (e, t) => e.lo[0] < t.hi[0] - Br && t.lo[0] < e.hi[0] - Br && e.lo[1] < t.hi[1] - Br && t.lo[1] < e.hi[1] - Br, zd = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function i0(e, t, n = [0, 0, 1]) {
  const i = Tr(e), r = new D(...n).normalize(), o = new D().crossVectors(r, Math.abs(r.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), s = [o, new D().crossVectors(r, o), r], a = tM(i, s), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), d = J3 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, y], [x, b]) => y.lo[2] - b.lo[2] || zd(b) - zd(y) || g - x
  ), p = /* @__PURE__ */ new Map();
  for (const [g, y] of f) {
    let x = 0;
    for (const [b, v] of p) {
      const k = a.get(b);
      nM(y, k) && (x = Math.max(x, k.hi[2] + v + d - y.lo[2]));
    }
    p.set(g, x);
  }
  const m = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, x = a.get(y), b = [0, 1].map((v) => ((x.lo[v] + x.hi[v]) / 2 - m[v]) * eM);
    g.position.copy(s[0]).multiplyScalar(b[0]).addScaledVector(s[1], b[1]).addScaledVector(r, p.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function $d(e, t, n, i) {
  const o = t.intersectObjects(Ii(e).filter((s) => s.visible), !1).find((s) => !i || n.distanceToPoint(s.point) >= 0)?.object.userData.piece;
  return o?.part ? o : null;
}
const iM = 5592405, rM = 0.75;
function sM(e, t) {
  for (const n of Tr(e)) {
    const i = !!t && n.userData.piece.part === t, r = n.userData.closed?.material;
    for (const o of [].concat(n.material, r ?? [])) o.emissive.setHex(i ? iM : 0);
    for (const o of n.children) o instanceof Tt && o.material.color.copy(cs(za(n), i ? rM : void 0));
  }
}
const Ii = (e) => e.children.filter((t) => t.isMesh && !ct(t.name) && t.name !== "target");
function oM(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Ve();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Ve();
  for (const a of Ii(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new D()), o = new D(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new mt()) : new mt();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function Is(e, t = !1) {
  const n = new Ve(), i = new D();
  for (const r of Ii(e)) {
    if (!t) {
      n.expandByObject(r);
      continue;
    }
    r.updateWorldMatrix(!0, !1);
    const { geometry: o } = r, { elements: s } = r.matrixWorld;
    if (s[0] === 1 && s[5] === 1 && s[10] === 1) {
      o.boundingBox || o.computeBoundingBox(), n.union(o.boundingBox.clone().applyMatrix4(r.matrixWorld));
      continue;
    }
    const a = o.getAttribute("position");
    for (let l = 0; l < a.count; l++) n.expandByPoint(i.fromBufferAttribute(a, l).applyMatrix4(r.matrixWorld));
  }
  return n;
}
const Bd = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Og
};
function aM(e, t) {
  const n = new Te({
    ...Bd,
    clippingPlanes: [t],
    side: Ig,
    stencilFail: so,
    stencilZFail: so,
    stencilZPass: so
  }), i = new Te({
    ...Bd,
    clippingPlanes: [t],
    side: Vg,
    stencilFail: oo,
    stencilZFail: oo,
    stencilZPass: oo
  });
  return [n, i].map((r) => new re(e.geometry, r));
}
function lM(e, t, n, i) {
  const r = new yt();
  r.setAttribute("position", new We(new Float32Array(e), 3));
  const o = new Te({
    color: Zm(t, i),
    transparent: !0,
    opacity: S3[t],
    side: St,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new re(r, o);
}
function cM(e, t, n) {
  const i = new yt();
  i.setAttribute("position", new We(new Float32Array(e), 3));
  const r = new Ai(
    new il(i, 1),
    new Bt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function uM(e, t, n, i, r) {
  const o = [];
  for (let d = 0; d + 5 < e.length; d += 3) o.push(...e.slice(d, d + 6));
  const s = new yt();
  s.setAttribute("position", new We(new Float32Array(o), 3));
  const a = new pe(), l = new Ai(s, new Bt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Ai(
    s,
    new Bt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new re(new Hn(1, 12, 8), new Te({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Vo = { color: Ae.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function dM(e, t, n, i, r = !1) {
  const o = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new re(new Hn(1, 12, 8), new Te({ ...Vo, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new Tt(new yn().setPositions(l), new gn({ ...Vo, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const s = new yt();
  s.setAttribute("position", new We(e.slice(), 3));
  const a = new re(s, new Te({ ...Vo, opacity: o, side: St, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function jd(e, t, n) {
  const i = new pe(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new Tt(new yn().setPositions(a), new gn({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, o = [], s = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? s : o).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(o, Ht() ? 10135221 : 4871523, 1.75, 1), r(s, Ae.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Os(e[a].toArray(), "fail", n, Ae));
  return i;
}
function fM(e, t, n, i) {
  const r = new pe();
  if (e.length === 0) return r;
  const o = new Hn(1, 12, 8), s = new Te({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new re(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new yt();
    c.setAttribute("position", new We(new Float32Array([...a, ...l]), 3));
    const u = new Ai(
      c,
      new Bt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Os(e, t, n, i) {
  const r = new Te({ color: Zm(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), o = new re(new Hn(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const hM = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), hM(n.material));
  });
}
function ja(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : e.run && !ct(t.name ?? "") ? e.pieces.indexOf(0) : -1;
}
function r0(e, t, n, i = new Ze()) {
  if ("axis" in e) {
    const r = new D(...e.origin);
    return i.makeRotationAxis(new D(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function pM(e, t) {
  const n = new Ze();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0 && ct(i.name)) continue;
    const r = t ? ja(t.track, i) : -1;
    t && r >= 0 ? r0(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function no(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function mM(e) {
  return e.run ? "s" : "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(no) ? "mm" : "°";
}
function gM(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && no(a)) {
    const l = a[0], c = a[a.length - 1], u = new D(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), p = new At((d.x - f.x) * o / 2, (f.y - d.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new At(Math.min(260, o * 0.45), 0);
}
function yM(e, t) {
  const n = Wd(e, t.children.filter((i) => !ct(i.name)));
  return n.path.length ? n : Wd(e, t.children);
}
function Wd(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const o = "matrices" in e ? e.matrices.length : 1;
  for (let s = 0; s < o; s++) {
    const a = t.filter((p) => "axis" in e ? ja(e, p) >= 0 : ja(e, p) === s), l = a.flatMap((p) => {
      const m = p.geometry.getAttribute("position"), g = Math.ceil(m.count / 4e3);
      return Array.from({ length: Math.ceil(m.count / g) }, (y, x) => new D().fromBufferAttribute(m, x * g));
    });
    if (!l.length) continue;
    const c = l.reduce((p, m) => p.add(m), new D()).divideScalar(l.length), u = new D();
    if ("axis" in e) {
      const p = new D(...e.axis).normalize(), m = new D(...e.origin), g = (v) => v.clone().sub(m).addScaledVector(p, -v.clone().sub(m).dot(p)), y = Math.max(...l.map((v) => g(v).length()));
      let x = g(c);
      x.length() < y * 0.05 && (x = g(l.reduce((v, k) => g(k).length() > g(v).length() ? k : v)));
      const b = l.map((v) => v.clone().sub(m).dot(p));
      u.copy(m).addScaledVector(p, (Math.min(...b) + Math.max(...b)) / 2).addScaledVector(x.normalize(), y * 1.12);
    } else {
      const p = e.matrices[s], m = p[i === n ? 0 : n], g = new D(m[3] - p[i][3], m[7] - p[i][7], m[11] - p[i][11]);
      no(p) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((y, x) => x.distanceTo(c) > y.distanceTo(c) ? x : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((p, m) => u.clone().applyMatrix4(r0(e, m, s))), f = d.reduce((p, m, g) => g ? p + m.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function xM(e, t, n, i) {
  const r = (s) => Math.hypot(e[s].x - n, e[s].y - i);
  let o = t;
  for (const s of [1, -1]) {
    let a = 0, l = r(t);
    for (let c = t + s; c >= 0 && c < e.length; c += s) {
      a += Math.hypot(e[c].x - e[c - s].x, e[c].y - e[c - s].y);
      const u = r(c);
      if (u < r(o) && (o = c), l = Math.min(l, u), u > l + 40 && a > 60) break;
    }
  }
  return o;
}
const wM = (e) => "matrices" in e && e.matrices.every(no), jr = (e) => Uint8Array.from(atob(e), (t) => t.charCodeAt(0)).buffer, bM = (e) => Array.prototype.reduce.call(e, (t, n) => Math.max(t, n), 0);
function vM(e) {
  const t = { points: new Float32Array(jr(e.points)), faces: new Uint32Array(jr(e.faces)), loads: e.loads.map((n) => ({ shift: new Float32Array(jr(n.shift)), pull: new Float32Array(jr(n.pull)) })), larger: 1, hardest: 1 };
  return s0([t]), t;
}
function s0(e) {
  let t = 0, n = 0, i = 0;
  for (const { points: a, loads: l } of e) {
    for (let c = 0; c < 3; c++) {
      let u = 1 / 0, d = -1 / 0;
      for (let f = c; f < a.length; f += 3)
        u = Math.min(u, a[f]), d = Math.max(d, a[f]);
      n = Math.max(n, d - u);
    }
    for (const { shift: c, pull: u } of l) {
      i = Math.max(i, bM(u));
      for (let d = 0; d < c.length; d += 3) t = Math.max(t, Math.hypot(c[d], c[d + 1], c[d + 2]));
    }
  }
  const r = t > 0 ? n / 10 / t : 1, o = 10 ** Math.floor(Math.log10(Math.max(r, 1))), s = Math.min([5, 2, 1].map((a) => a * o).find((a) => a <= r) ?? 1, 1e3);
  for (const a of e)
    a.larger = s, a.hardest = i || 1;
}
const ai = 30, kM = (e) => (2 * e - 1) * ai + 1;
function MM(e) {
  const t = new yt();
  t.setAttribute("position", new We(e.points.slice(), 3)), t.setAttribute("color", new We(new Float32Array(e.points.length), 3)), t.setIndex(new We(e.faces, 1));
  const n = new re(t, new Ut({ vertexColors: !0, roughness: 0.6, metalness: 0 }));
  return n.name = "bent", n.castShadow = n.receiveShadow = !0, n.raycast = () => {
  }, n;
}
const o0 = [Ae.context, Ae.warn, Ae.fail].map((e) => new we(e)), J7 = `linear-gradient(90deg, ${o0.map((e) => `#${e.getHexString()}`).join(", ")})`;
function SM(e, { points: t, loads: n, larger: i, hardest: r }, o) {
  const { shift: s, pull: a } = n[Math.min(Math.floor(o / (2 * ai)), n.length - 1)], l = o % (2 * ai), c = (l <= ai ? l : 2 * ai - l) / ai, u = e.geometry.getAttribute("position"), d = e.geometry.getAttribute("color"), [f, p, m] = o0, g = new we();
  for (let y = 0; y < a.length; y++) {
    for (let b = 0; b < 3; b++) u.array[3 * y + b] = t[3 * y + b] + c * i * s[3 * y + b];
    const x = Math.min(Math.max(c * a[y] / r, 0), 1);
    x < 0.5 ? g.lerpColors(f, p, x * 2) : g.lerpColors(p, m, x * 2 - 1), g.toArray(d.array, 3 * y);
  }
  u.needsUpdate = d.needsUpdate = !0, e.geometry.computeVertexNormals(), e.geometry.computeBoundingSphere();
}
const a0 = 5813488;
function AM(e) {
  const t = new Float32Array(Uint8Array.from(atob(e.rows), (s) => s.charCodeAt(0)).buffer), { corner: n, side: i, tall: r, wide: o } = e;
  return { corner: n, side: i, tall: r, wide: o, level: t.subarray(0, r * o), deep: t.subarray(r * o) };
}
function TM({ corner: e, side: t, tall: n, wide: i, level: r }) {
  const o = new Int32Array(r.length).fill(-1), s = [], a = [];
  r.forEach((u, d) => {
    Number.isNaN(u) || (o[d] = s.length / 3, s.push(e[0] + d % i * t, e[1] + Math.floor(d / i) * t, u));
  });
  for (let u = 0; u + 1 < n; u++)
    for (let d = 0; d + 1 < i; d++) {
      const [f, p, m, g] = [u * i + d, u * i + d + 1, (u + 1) * i + d + 1, (u + 1) * i + d].map((b) => o[b]), y = [f, p, m, g];
      if (y.some((b) => b < 0)) continue;
      const x = y.map((b) => s[3 * b + 2]);
      Math.max(...x) - Math.min(...x) > t || a.push(f, p, m, f, m, g);
    }
  const l = new yt();
  l.setAttribute("position", new We(new Float32Array(s), 3)), l.setIndex(a), l.computeVertexNormals();
  const c = new re(l, new Ut({ color: a0, transparent: !0, opacity: 0.72, roughness: 0.15, metalness: 0, depthWrite: !1 }));
  return c.name = "water", c.raycast = () => {
  }, c;
}
function CM(e, { level: t, deep: n }, i) {
  const r = n.reduce((a, l) => l > a ? l : a, 0), o = e.geometry.getAttribute("position");
  let s = 0;
  t.forEach((a, l) => {
    Number.isNaN(a) || o.setZ(s++, a - Math.min((1 - i) * r, n[l] + 0.05));
  }), o.needsUpdate = !0;
}
function NM(e) {
  const t = Uint8Array.from(atob(e.rows), (l) => l.charCodeAt(0)), n = new Float32Array(t.buffer), i = e.things.length + e.pieces.length, r = e.bent && vM(e.bent), o = r ? kM(r.loads.length) : e.frames, s = e.pieces.map((l, c) => Array.from({ length: o }, (u, d) => {
    const f = (d * i + e.things.length + c) * 7;
    return new Ze().compose(new D(n[f], n[f + 1], n[f + 2]), new mt(n[f + 3], n[f + 4], n[f + 5], n[f + 6]), new D(1, 1, 1)).transpose().elements.slice(0, 12);
  })), a = Array.from({ length: o }, (l, c) => c / e.a_second);
  return {
    name: e.job,
    at: r || e.water ? a[o - 1] : 0,
    pieces: e.pieces,
    matrices: s,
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
      ...e.water ? { water: AM(e.water) } : null,
      ...r ? { bent: r } : null
    }
  };
}
function e8(e) {
  const t = e.map(NM);
  for (const n of new Set(t.map((i) => i.run.job))) s0(t.flatMap((i) => i.run.job === n && i.run.bent || []));
  return t;
}
const t8 = (e) => !!e.run && !e.run.water && !e.run.bent, EM = (e) => e.run.things.length + e.pieces.length;
function l0(e, t, n) {
  const i = (t * EM(e) + n) * 7;
  return Number.isNaN(e.run.rows[i]) ? void 0 : i;
}
function PM(e, t = 12) {
  const { rows: n, things: i } = e.run;
  return i.slice(0, t).map((r, o) => e.positions.flatMap((s, a) => {
    const l = l0(e, a, o);
    return l === void 0 ? [] : [new D(n[l], n[l + 1], n[l + 2])];
  }));
}
function DM([e, t, n]) {
  return e === "ball" ? new Hn(t[0], 32, 20) : e === "cylinder" ? new uh(t[0], t[0], t[1] * 2, 40).rotateX(Math.PI / 2) : e === "box" ? new js(t[0] * 2, t[1] * 2, t[2] * 2) : new r1(n.map((i) => new D(...i)));
}
function LM(e, t) {
  const n = new pe(), i = new Ut({ color: t, roughness: 0.35, metalness: 0.1 });
  for (const r of e.run.things) {
    const o = new pe();
    for (const s of r.parts) {
      const a = new re(DM(s), i);
      a.position.set(...s[3]), a.quaternion.set(...s[4]), a.castShadow = a.receiveShadow = !0, a.raycast = () => {
      }, o.add(a);
    }
    n.add(o);
  }
  return e.run.water && (n.userData.water = TM(e.run.water)), n.userData.water && n.add(n.userData.water), e.run.bent && n.add(n.userData.bent = MM(e.run.bent)), n;
}
function _d(e, t, n) {
  const { rows: i } = t.run;
  e.userData.water && CM(e.userData.water, t.run.water, n / Math.max(t.positions.length - 1, 1)), e.userData.bent && SM(e.userData.bent, t.run.bent, n), e.children.slice(0, t.run.things.length).forEach((r, o) => {
    const s = l0(t, n, o);
    r.visible = s !== void 0, s !== void 0 && (r.position.set(i[s], i[s + 1], i[s + 2]), r.quaternion.set(i[s + 3], i[s + 4], i[s + 5], i[s + 6]));
  });
}
function RM({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const o = O({ handle: null, tag: null }), s = O(null), a = O(!1), [l, c] = z(!1), u = () => {
    s.current = null, c(!1);
  }, d = (x) => (b) => {
    o.current[x] = b, typeof e == "function" ? e(o.current) : e && (e.current = o.current);
  }, f = wM(t), p = eo(), m = mM(t), g = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
  return /* @__PURE__ */ M(G, { children: [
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
        onPointerDown: (x) => {
          if (a.current = !1, x.button !== 0) return;
          const b = i()[n], v = x.currentTarget.offsetParent?.getBoundingClientRect();
          !b || !v || (x.currentTarget.setPointerCapture(x.pointerId), s.current = { id: x.pointerId, dx: b.x - (x.clientX - v.left), dy: b.y - (x.clientY - v.top), frame: n }, c(!0));
        },
        onPointerMove: (x) => {
          x.stopPropagation();
          const b = s.current, v = x.currentTarget.offsetParent?.getBoundingClientRect();
          if (!b || b.id !== x.pointerId || !v) return;
          const k = xM(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
          k !== b.frame && (b.frame = k, a.current = !0, r(k));
        },
        onPointerUp: (x) => {
          a.current && x.stopPropagation(), u();
        },
        onWheel: (x) => x.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", x.nativeEvent)),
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
        children: m === "mm" ? p(y) : `${y}°`
      }
    )
  ] });
}
const cc = 5e3, Fo = 1e4, zo = /* @__PURE__ */ new WeakMap();
function Oi(e) {
  if (zo.has(e)) return zo.get(e);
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
    const o = /* @__PURE__ */ new Map(), s = new Int32Array(t.count / 3), a = [];
    for (let l = 0; l < s.length; l++) {
      const c = r(t.getX(l * 3));
      let u = o.get(c);
      u === void 0 && (o.set(c, u = a.length), a.push([])), s[l] = u, a[u].push(l);
    }
    n = { of: s, faces: a, round: /* @__PURE__ */ new Map(), border: /* @__PURE__ */ new Map() };
  }
  return zo.set(e, n), n;
}
function Ei(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((o, s) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(o * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], s * 9 + a * 3);
    }
  }), r;
}
const rt = (e, t) => new D(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function c0(e) {
  const t = e.length, n = e.reduce((m, g) => m + g[0], 0) / t, i = e.reduce((m, g) => m + g[1], 0) / t;
  let [r, o, s, a, l] = [0, 0, 0, 0, 0];
  for (const [m, g] of e) {
    const [y, x] = [m - n, g - i], b = y * y + x * x;
    r += y * y, o += y * x, s += x * x, a += y * b, l += x * b;
  }
  const c = r * s - o * o;
  if (c < 1e-9 * (r + s) ** 2) return null;
  const [u, d] = [(a * s - l * o) / c / 2, (l * r - a * o) / c / 2], f = Math.sqrt(u * u + d * d + (r + s) / t), p = Math.max(...e.map(([m, g]) => Math.abs(Math.hypot(m - n - u, g - i - d) - f)));
  return { x: u + n, y: d + i, r: f, off: p };
}
function IM(e) {
  const t = e.length / 9;
  if (t > cc) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let k = 0; k < t; k++) {
    const [A, P, C] = [rt(e, k * 3), rt(e, k * 3 + 1), rt(e, k * 3 + 2)], N = P.sub(A).cross(C.sub(A));
    r.push(N.length()), i = Math.max(i, r[k]), n.push(N.normalize());
  }
  const o = n.filter((k, A) => r[A] > i * 1e-3);
  let s = new D();
  for (const k of o) {
    const A = new D().crossVectors(o[0], k);
    A.lengthSq() > s.lengthSq() && (s = A);
  }
  if (s.length() < 0.05 || (s.normalize(), [s.x, s.y, s.z].find((k) => Math.abs(k) > 1e-3) < 0 && s.negate(), o.some((k) => Math.abs(k.dot(s)) > 4e-3))) return null;
  const l = new D().crossVectors(s, Math.abs(s.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), c = new D().crossVectors(s, l), u = [];
  let [d, f] = [1 / 0, -1 / 0];
  for (let k = 0; k < t * 3; k++) {
    const A = rt(e, k);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(s)), f = Math.max(f, A.dot(s));
  }
  const p = c0(u);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(u.map(([k, A]) => Math.round(Math.atan2(A - p.y, k - p.x) * 18e3 / Math.PI) / 100))].sort((k, A) => k - A);
  if (m.length < 4) return null;
  const g = m.map((k, A) => (m[(A + 1) % m.length] - k + 360) % 360 || 360).sort((k, A) => A - k), y = g[0] < 60 && g[0] < g[1] * 1.8, x = rt(e, 0).add(rt(e, 1)).add(rt(e, 2)).divideScalar(3), b = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = x.sub(b);
  return v.addScaledVector(s, -v.dot(s)), { axis: s, foot: b, radius: p.r, hollow: n[0].dot(v) < 0, lo: d, hi: f, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function Pi(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > cc ? null : IM(Ei(e, t.faces[n]))), t.round.get(n);
}
const u0 = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, ut = (e) => [e.x, e.y, e.z], Rt = (e) => `${Math.round(e.x * Fo)},${Math.round(e.y * Fo)},${Math.round(e.z * Fo)}`;
function d0(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [rt(e, n * 3), rt(e, n * 3 + 1), rt(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const o = [i[r], i[(r + 1) % 3]], [s, a] = o.map(Rt);
      if (s === a) continue;
      const l = s < a ? `${s}|${a}` : `${a}|${s}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: o, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Wa([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function OM(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const p of f) n.set(Rt(p), [...n.get(Rt(p)) ?? [], f]);
  const i = (f, p) => {
    const m = (n.get(Rt(f)) ?? []).filter((x) => x !== p);
    if (m.length !== 1) return null;
    const [g, y] = m[0];
    return Rt(g) === Rt(f) ? [g, y] : [y, g];
  }, r = ([f, p]) => p.clone().sub(f).normalize(), o = (f, p) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(p))))) * 180 / Math.PI, s = ([f, p]) => f.distanceTo(p), a = ([f, p]) => [p, f], l = [t, a(t)].some((f) => {
    const p = i(f[1], t);
    return !!p && o(f, p) > 0.3 && o(f, p) < 25 && s(p) < s(f) * 3 && s(f) < s(p) * 3;
  }), c = (f) => {
    const p = [];
    let m = t, g = f;
    for (let y = 0; y < e.length; y++) {
      const x = (n.get(Rt(g[1])) ?? []).filter((k) => k !== m), b = i(g[1], m);
      if (!b || x[0] === t) break;
      const v = o(g, b);
      if (l ? v > 25 || s(b) > s(g) * 3 : v > 0.5) break;
      p.push(b[1]), m = x[0], g = b;
    }
    return p;
  }, u = c(t);
  return { points: l && u.length > 0 && Rt(u[u.length - 1]) === Rt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const li = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...ut(e[n]), ...ut(t), ...ut(t)]) : [0, 1, 2].flatMap(() => ut(e[0]))), Ud = (e) => e[0].distanceTo(e[e.length - 1]);
function fr(e, t, n, i, r, o = "part") {
  const { geometry: s } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: ut(n.clone().applyMatrix4(e.matrix)), normal: ut(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: o }, u = (x) => ut(x.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: li([n]) }), f = Oi(s);
  if (!f) return d();
  const p = f.of[t];
  if (p === void 0 || f.faces[p].length > cc) return d();
  const m = Ei(s, f.faces[p]);
  if (r > 0) {
    let x = null;
    f.border.has(p) || f.border.set(p, d0(m));
    const b = f.border.get(p);
    for (const v of b) {
      const k = Wa(v, n).distanceTo(n);
      k <= r && (!x || k < x.far) && (x = { line: v, far: k });
    }
    if (x) {
      const { points: v, curved: k } = OM(b, x.line), A = [v[0], v[v.length - 1]].find((U) => U.distanceTo(n) <= r), P = Rt(v[0]) === Rt(v[v.length - 1]);
      if (A && !P && Ud(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: li([A]) };
      if (!k) return { feature: { ...c, kind: "edge", length: Ud(v) }, mesh: e, shape: li(v) };
      const [C, N, S] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], T = N.clone().sub(C).cross(S.clone().sub(C)).normalize(), R = N.clone().sub(C).normalize(), F = new D().crossVectors(T, R), V = T.lengthSq() ? c0(v.map((U) => [U.dot(R), U.dot(F)])) : null, oe = v.every((U) => Math.abs(U.clone().sub(C).dot(T)) < 0.01), ne = Math.max(...v.slice(1).map((U, _) => U.distanceTo(v[_]))), B = v.slice(1).reduce((U, _, K) => U + _.distanceTo(v[K]), 0);
      if (V && oe && V.off < 5e-3 + V.r * 5e-4) {
        const U = R.clone().multiplyScalar(V.x).addScaledVector(F, V.y).addScaledVector(T, C.dot(T)), _ = V.r - Math.sqrt(Math.max(0, V.r ** 2 - (ne / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: V.r * 2, axis: ut(T.transformDirection(e.matrix)), center: u(U), slack: _ },
          mesh: e,
          shape: li(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: ne / 8 }, mesh: e, shape: li(v) };
    }
  }
  const g = Pi(s, f, p);
  if (g) {
    const x = f.faces.flatMap((P, C) => {
      const N = Pi(s, f, C);
      return N && u0(g, N) && N.lo < g.hi - 0.01 && N.hi > g.lo + 0.01 ? [{ i: C, other: N }] : [];
    }), v = Math.min(360, x.reduce((P, C) => P + C.other.turn, 0)) > 350, [k, A] = [Math.min(...x.map((P) => P.other.lo)), Math.max(...x.map((P) => P.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: A - k,
        axis: ut(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (k + A) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: x.length > 1 ? Ei(s, x.flatMap((P) => f.faces[P.i])) : m
    };
  }
  let y = !0;
  for (let x = 0; y && x < m.length / 3; x++) y = Math.abs(rt(m, x).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: m };
}
function VM({ feature: e, mesh: t }) {
  const n = new D(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: li([n]) };
}
function FM(e, t) {
  let n = null;
  for (const s of t) {
    s.updateMatrix();
    const a = e.clone().applyMatrix4(s.matrix.clone().invert());
    if (s.geometry.boundingBox || s.geometry.computeBoundingBox(), !a.intersectsBox(s.geometry.boundingBox)) continue;
    const l = Oi(s.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = Pi(s.geometry, l, u);
      if (!d?.hollow) return;
      const f = a.direction.dot(d.axis);
      if (Math.abs(f) < 0.05) return;
      const p = f < 0 ? d.hi : d.lo, m = (p - a.origin.dot(d.axis)) / f;
      if (m <= 0 || n && m >= n.far) return;
      a.at(m, new D()).sub(d.foot).addScaledVector(d.axis, -p).length() < d.radius && (n = { mesh: s, triangle: c[0], far: m });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new D()).applyMatrix4(i.mesh.matrix.clone().invert()), o = fr(i.mesh, i.triangle, r, new D(0, 0, 1), 0);
  return o.feature.kind === "hole" ? { found: { ...o, feature: { ...o.feature, normal: ut(e.direction.clone().negate()) } }, far: i.far } : null;
}
function zM(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const o = [];
  for (const s of t) {
    const a = Oi(s.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : Pi(s.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = Ei(s.geometry, c.slice(0, 1)), p = rt(f, 0).add(rt(f, 1)).add(rt(f, 2)).divideScalar(3), m = fr(s, c[0], p, new D(0, 0, 1), 0);
      a.faces.forEach((y, x) => {
        const b = Pi(s.geometry, a, x);
        b && u0(d, b) && b.lo < d.hi - 0.01 && b.hi > d.lo + 0.01 && l.add(x);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && o.push(m);
    });
  }
  return o.length ? o : [e];
}
const $M = new D(), BM = new D();
function jM(e, t, n, i) {
  const r = t.clone().sub(e), o = i.clone().sub(n), s = e.clone().sub(n), [a, l, c] = [r.lengthSq(), o.lengthSq(), o.dot(s)], u = (p) => Math.max(0, Math.min(1, p));
  let [d, f] = [0, 0];
  if (a < 1e-12) f = l < 1e-12 ? 0 : u(c / l);
  else {
    const p = r.dot(s);
    if (l < 1e-12) d = u(-p / a);
    else {
      const m = r.dot(o), g = a * l - m * m;
      d = g > 1e-12 ? u((m * c - p * l) / g) : 0, f = (m * d + c) / l, f < 0 ? (f = 0, d = u(-p / a)) : f > 1 && (f = 1, d = u((m - p) / a));
    }
  }
  return [r.multiplyScalar(d).add(e), o.multiplyScalar(f).add(n)];
}
function Hd(e, t, n) {
  const i = n.getNormal(new D());
  if (!i.lengthSq()) return null;
  const [r, o] = [$M.copy(e).sub(n.a).dot(i), BM.copy(t).sub(n.a).dot(i)];
  if (r * o > 0 || r === o) return null;
  const s = e.clone().lerp(t, r / (r - o));
  return n.containsPoint(s) ? s : null;
}
function WM(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let o = null;
  const s = (l, c) => {
    const u = l.distanceTo(c);
    u < (o?.far ?? n) && (o = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) s(...jM(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [Hd(i[l], i[(l + 1) % 3], t), Hd(r[l], r[(l + 1) % 3], e)];
    c && s(c, c), u && s(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) s(l, t.closestPointToPoint(l, new D()));
  if (!a(e)) for (const l of r) s(e.closestPointToPoint(l, new D()), l);
  return o;
}
function Gd(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, o, s] = [0, 1, 2].map((c) => rt(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(o).min(s), l = r.clone().max(o).max(s);
    return { tri: new dh(r, o, s), lo: ut(a), hi: ut(l) };
  });
}
const qd = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function _M(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Gd(e.shape, e.mesh.matrix), Gd(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, o = n.map((a) => ({ a, far: qd(a, r) })).sort((a, l) => a.far - l.far);
  let s = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of o) {
    if (l >= s.far ** 2) break;
    for (const c of i)
      qd(a, c) >= s.far ** 2 || (s = WM(a.tri, c.tri, s.far) ?? s);
  }
  return { mm: s.far, from: ut(s.from), to: ut(s.to) };
}
function UM(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], o = new D(...i.at).distanceTo(new D(...r.at)), s = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = s ? { mm: o, from: i.at, to: r.at } : _M(e, t), l = { first: i, second: r, spots: o, gap: { ...a, about: !s && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !s) {
    const c = new D(...i.axis);
    if (Math.abs(c.dot(new D(...r.axis))) > 0.9999) {
      const u = new D(...r.center).sub(new D(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const HM = 20, GM = 40, Kd = 1.8, qM = 60, $o = (e) => [e.x, e.y, e.z];
function Yd(e, t, n, i) {
  const r = Oi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const o = r.of[t], s = Pi(e.geometry, r, o);
  if (s) {
    const l = i.clone().sub(s.foot);
    return l.addScaledVector(s.axis, -l.dot(s.axis)).normalize(), { normal: s.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Ei(e.geometry, r.faces[o].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new D().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function KM(e, t, n, i, r, o) {
  const s = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new D(), new D(), new D()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Oi(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((b, v) => b.fromBufferAttribute(u, c.getX(f * 3 + v)));
      const p = a.filter((b) => !s(b, r) && !s(b, o));
      if (p.length !== 1) continue;
      const m = r.clone().add(o).multiplyScalar(0.5), g = Yd(t, n, i, m), y = Yd(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? HM : GM) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function YM(e, t, n, i, r, o) {
  const s = Oi(t.geometry);
  if (!s) return null;
  const a = (m, g, y, x = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: m, at: $o(g), normal: $o(r), shown: $o(g.clone().applyMatrix4(t.matrix)), tight: x }
  }), l = fr(t, n, i, r, o);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, x] = [0, 3].map((k) => new D().fromArray(l.shape, g + k)), b = Wa([y, x], i), v = b.distanceTo(i);
      (!m || v < m.far) && (m = { at: b, a: y, b: x, far: v });
    }
    if (m && KM(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = fr(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = s.faces[s.of[n]], d = d0(Ei(t.geometry, u)), f = (m) => d.reduce((g, y) => Math.min(g, Wa(y, m).distanceTo(m)), 1 / 0);
  if (f(i) >= Kd) return a("hole", i.clone(), c);
  const p = Math.ceil(u.length / qM);
  for (let m = 0; m < u.length; m += p) {
    const [g, y, x] = [0, 3, 6].map((b) => new D().fromArray(c.shape, m * 9 + b));
    if (f(g.add(y).add(x).divideScalar(3)) >= Kd) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function n8(e, t, n) {
  const i = new na().setFromQuaternion(new mt().setFromUnitVectors(new D(0, 0, 1), new D(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((o) => o * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const XM = 2;
function ZM(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), o = i.clone().applyMatrix4(n.matrix), s = o.dot(r), a = [], l = [new D(), new D(), new D()];
  for (const f of e) {
    f.updateMatrix();
    const p = f.geometry.getAttribute("position"), m = f.geometry.index, g = m ? m.count : p.count;
    for (let y = 0; y < g; y += 3) {
      let x = 0;
      for (let b = 0; b < 3; b++) {
        const v = l[b].fromBufferAttribute(p, m ? m.getX(y + b) : y + b).applyMatrix4(f.matrix).dot(r) - s;
        if (v > 0.02) return null;
        v > -0.02 && x++;
      }
      if (x === 3) for (const b of l) a.push(b.x, b.y, b.z);
    }
  }
  if (QM(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new D(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [o.x, o.y, o.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function QM(e, t) {
  if (!e.length) return !0;
  const n = new D().crossVectors(t, Math.abs(t.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), i = new D().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [o, s] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new D(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * o + u.dot(i) * s;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < XM) return !0;
  }
  return !1;
}
function Xd(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function JM(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let o = null, s = null, a = null;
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
    const [g, y] = m.map(([b, v]) => ({ clientX: b * innerWidth, clientY: v * innerHeight }));
    if (p) {
      if (![g, y].every((b) => document.elementFromPoint(b.clientX, b.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const x = Xd(g, y);
    a && !p && l(a, x), a = x;
  }
  window.addEventListener("nurb-touch", c, r);
  function u(f) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = f.targetTouches;
    if (p.length !== 2) {
      o = null;
      return;
    }
    f.preventDefault(), n();
    const m = Xd(p[0], p[1]);
    o && f.type === "touchmove" && l(o, m), o = m;
  }
  function d(f) {
    if (f.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: p, clientY: m, scale: g } = f, y = { x: p, y: m, span: g };
    f.type === "gesturechange" && s && !o && l(s, y), s = f.type === "gestureend" ? null : y;
  }
  for (const f of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(f, u, r);
  for (const f of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(f, d, r);
  return () => i.abort();
}
const Zd = 0.22;
class e4 extends s1 {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.enableDamping = !0, this.dampingFactor = Zd;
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
  push(t, n, i, r, o) {
    this._pan(t, n), this._rotateLeft(i), this._rotateUp(r), this._dollyOut(o);
  }
  /** Before the update of a frame that comes this many ms after the last. Three takes the same share of the coast in each
   * frame, so on a screen with 120 of them it would last half as long. */
  settle(t) {
    this.dampingFactor = 1 - (1 - Zd) ** (t * 60 / 1e3);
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
const Qd = 0.9, Jd = 2.4, t4 = 1.6, n4 = 1.5, ef = 300, i4 = 1e3, ci = [], r4 = [0, 0, 0, 0, 0, 0], f0 = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let lt = null, uc = -1 / 0, tf = 0, h0 = -1 / 0;
const dc = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return ci.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, fc = () => performance.now() - h0 < i4 || !!document.querySelector("dialog[open], [aria-modal='true']");
function nf(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (h0 = performance.now());
}
function i8({ axes: e, buttons: t }, n = 1) {
  const i = t & ~tf;
  tf = t, e.some((o) => o) && (uc = performance.now());
  const r = dc();
  if (!r || fc()) {
    lt = null;
    return;
  }
  lt = e.some((o) => o) ? { axes: e.map((o) => Math.sign(o) * Math.abs(o) ** n4 * n), steps: f0, at: performance.now() } : null, lt && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function r8(e, t = 1) {
  uc = performance.now();
  const n = dc();
  if (!n || fc()) return;
  const i = (o) => (lt?.steps[o] ?? 0) + e[o] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  lt = { axes: r4, steps: r, at: performance.now() }, n.wake();
}
function s4(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  ci.length || window.addEventListener("keydown", nf, !0), ci.push(i);
  const o = (s) => {
    performance.now() - uc > ef || (s.preventDefault(), s.stopPropagation());
  };
  return e.addEventListener("wheel", o, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!lt && !r) return !1;
      const s = performance.now();
      if (lt && (s - lt.at > ef || fc()) && (lt = null), !lt || !t.enabled || dc() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(s - r, 50) / 1e3 : 1 / 60;
      r = s;
      const { axes: [l, c, u, d, , f], steps: p } = lt;
      lt = { ...lt, steps: f0 };
      const m = t.domElement.clientHeight;
      return t.push(
        (l * Qd * a + p.right) * m,
        (u * Qd * a + p.sink) * m,
        -(f * Jd * a + p.twist),
        d * Jd * a + p.tip,
        Math.exp(c * t4 * a + p.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", o, { capture: !0 }), ci.splice(ci.indexOf(i), 1), !ci.length && (window.removeEventListener("keydown", nf, !0), lt = null);
    }
  };
}
const cn = 8;
function o4(e, t, n, { align: i = "right", above: r = !1, gap: o = 4 } = {}) {
  const s = (p) => Math.max(cn, Math.min(p, n.width - cn - t.width)), a = e.top - o - cn, l = n.height - e.bottom - o - cn, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: s(n.width - e.right) } : { left: s(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(cn, n.height - e.top + o) } : { top: Math.max(cn, e.bottom + o) },
    maxWidth: n.width - 2 * cn,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * cn))
  };
}
function p0(e, t, n, { align: i, above: r, gap: o } = {}, s) {
  it(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, p] = [d.maxWidth, d.maxHeight].map((y) => parseFloat(y) || 1 / 0), m = o4(
        u,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: c.offsetWidth, height: c.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align: i, above: r, gap: o }
      ), g = (y) => y === void 0 ? "auto" : `${y}px`;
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
  }, [e, t, n, i, r, o, s]);
}
const a4 = fe.out;
function hc({
  label: e,
  items: t,
  align: n = "right",
  above: i,
  gap: r,
  className: o,
  menuClassName: s,
  trigger: a,
  footer: l,
  pinned: c,
  disabled: u,
  triggerClassName: d,
  onOpenChange: f,
  filter: p
}) {
  const [m, g] = z(!1), [y, x] = z(""), b = O(null), v = O(null), k = O(null), A = Ct(), P = O(f);
  P.current = f, $(() => {
    P.current?.(m), m || x("");
  }, [m]);
  const C = y.trim().toLowerCase(), N = C ? t.filter((S) => typeof S.label == "string" && S.label.toLowerCase().includes(C)) : t;
  return p0(v, k, m, { align: n, above: i, gap: r }), it(() => {
    const S = v.current, T = m && p ? S?.querySelector("[aria-checked=true]") : null;
    S && T && T.offsetTop + 3 * T.offsetHeight > S.clientHeight && (S.scrollTop = T.offsetTop - (S.clientHeight - T.offsetHeight) / 2);
  }, [m]), $(() => {
    if (!m) return;
    const S = (R) => {
      const F = R.target;
      !b.current?.contains(F) && !v.current?.contains(F) && g(!1);
    }, T = (R) => {
      R.key === "Escape" && (R.preventDefault(), g(!1), k.current?.focus());
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", T);
    };
  }, [m]), /* @__PURE__ */ M("div", { ref: b, className: q("relative", o), children: [
    /* @__PURE__ */ h(
      "button",
      {
        ref: k,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": A,
        disabled: u,
        onClick: (S) => {
          S.preventDefault(), S.stopPropagation(), g((T) => !T);
        },
        onKeyDown: (S) => {
          if ((S.key !== "Escape" || m) && S.stopPropagation(), S.key === "Escape" && g(!1), S.key === "Tab" && !S.shiftKey && m) {
            const T = rf(v.current)[0];
            if (!T) return;
            S.preventDefault(), T.focus({ preventScroll: !0 });
          }
        },
        className: q(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(m) : /* @__PURE__ */ h(te, { name: "dots" })
      }
    ),
    y0(
      /* @__PURE__ */ h(ot, { children: m ? /* @__PURE__ */ M(
        g0,
        {
          id: A,
          ref: v,
          onKeyDown: (S) => {
            const T = rf(v.current);
            if (S.key === "ArrowDown" || S.key === "ArrowUp") {
              S.preventDefault();
              const R = T.indexOf(document.activeElement);
              return T[(R + (S.key === "ArrowDown" ? 1 : -1) + T.length) % T.length]?.focus();
            }
            S.key === "Tab" && document.activeElement === (S.shiftKey ? T[0] : T[T.length - 1]) && (k.current?.focus({ preventScroll: !0 }), S.shiftKey ? S.preventDefault() : g(!1));
          },
          className: q(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            p ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            s
          ),
          children: [
            p ? /* @__PURE__ */ M("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ h(te, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: l4,
                  value: y,
                  onChange: (S) => x(S.target.value),
                  onKeyDown: (S) => {
                    const T = C && N.find((R) => !R.disabled);
                    S.key === "Enter" && T && (T.onSelect(), g(!1));
                  },
                  placeholder: p,
                  "aria-label": p,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            p && N.length === 0 ? /* @__PURE__ */ h("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ h(
              _a,
              {
                items: N,
                onPick: (S) => {
                  S.onSelect(), S.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              _a,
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
function m0() {
  const [e, t] = z(null), [n, i] = z(), r = O(null), o = Ct();
  it(() => {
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
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = y0(
    /* @__PURE__ */ h(ot, { children: e ? /* @__PURE__ */ h(
      g0,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          _a,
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
function _a({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(G, { children: e.map((i, r) => /* @__PURE__ */ M(el, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ M(G, { children: [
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
        onClick: (o) => {
          o.preventDefault(), o.stopPropagation(), t(i);
        },
        className: q(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ h(te, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ h(te, { name: i.icon }) : null,
          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ h("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function g0({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: o
}) {
  const s = Fb();
  return /* @__PURE__ */ h(
    Y.div,
    {
      id: e,
      ref: t,
      role: s ? "menu" : "presentation",
      "aria-hidden": s ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: a4 },
      style: n,
      className: i,
      onKeyDown: r,
      children: o
    }
  );
}
function l4(e) {
  e?.focus({ preventScroll: !0 });
}
const rf = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function y0(e) {
  return typeof document < "u" ? ol(e, document.body) : e;
}
const Xe = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, x0 = Object.keys(Xe);
function ti(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = Xe[e].map((d, f) => d + a * n[f] + l * i[f]), u = x0.filter((d) => Xe[d].some((f, p) => f && f === c[p])).join(" ");
    return { direction: c, label: u, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const c4 = [
  ti("Front", "rotateY(0deg)", Xe.Right, Xe.Top),
  ti("Right", "rotateY(90deg)", Xe.Back, Xe.Top),
  ti("Back", "rotateY(180deg)", Xe.Left, Xe.Top),
  ti("Left", "rotateY(-90deg)", Xe.Front, Xe.Top),
  ti("Top", "rotateX(90deg)", Xe.Right, Xe.Back),
  ti("Bottom", "rotateX(-90deg)", Xe.Right, Xe.Front)
];
function u4(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function d4({ onSave: e, onClose: t }) {
  const [n, i] = z(""), [r, o] = z(!1), [s, a] = z(null);
  return /* @__PURE__ */ M(
    "form",
    {
      onSubmit: async (c) => {
        if (c.preventDefault(), !!n.trim()) {
          o(!0);
          try {
            await e(n.trim()), t();
          } catch (u) {
            a(u instanceof Error ? u.message : "The view did not save."), o(!1);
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
            ref: f4,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        s ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: s }) : null,
        /* @__PURE__ */ M("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(Fe, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(Fe, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const f4 = (e) => e?.focus({ preventScroll: !0 });
function h4({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: o, onRemove: s }) {
  const [a, l] = z(""), [c, u] = z(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ M(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: c4.map(({ name: f, rotation: p, cells: m }) => /* @__PURE__ */ h(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${p} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: m.map(({ label: g, direction: y, center: x }) => /* @__PURE__ */ h(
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
                children: x && /* @__PURE__ */ h("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: f })
              },
              g
            ))
          },
          f
        )) }) }),
        /* @__PURE__ */ M("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ h("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ h(
            hc,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ h(te, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((f) => ({ label: f.name, section: "Saved views", checked: f === d, onSelect: () => r?.(f) })),
                ...o ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && s ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  s(d.name);
                } }] : [],
                ...x0.map((f, p) => ({ label: f, separated: p === 0 && (n.length > 0 || !!o), onSelect: () => t(Xe[f]) }))
              ]
            }
          )
        ] }),
        c && o ? /* @__PURE__ */ h(d4, { onSave: o, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const p4 = (e, t) => Math.min(e / 5, t / 110);
function m4(e, t, n) {
  const i = e.diameter / 2, r = p4(i, n);
  return [-1, 1].map((o) => {
    const s = new D().setComponent(e.axis, o), a = new re(
      new zg(i - r / 2, i + r / 2, 96),
      new Te({
        toneMapped: !1,
        color: 1517367,
        side: St,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(s, e.depth / 2), a.quaternion.setFromUnitVectors(new D(0, 0, 1), s), a;
  });
}
const g4 = 5088255, Ua = () => Ht() ? 7189503 : 2847945, Ha = 9226495, sf = 1.5, Nn = Math.PI / 180, y4 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function x4({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Hn(t / 2, 24, 16);
  if (e === "cylinder") return new uh(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [o, s, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[o, -a], [s, -a], [s, a], [o, a], [o, -a]].map(([c, u]) => new At(c, u));
    return new $g(l, 40).rotateX(Math.PI / 2);
  }
  return new js(t, n, i);
}
function w0(e) {
  let t = [new D()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (o, s) => r.clone().addScaledVector(new D(...i), s)));
  return t;
}
function Ga(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new pe(), r = new pe(), o = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, s = new Te({ color: g4, opacity: n, ...o }), a = new gn({ color: t ? Ha : Ua(), linewidth: sf, ...o }), l = new gn({ color: t ? Ha : Ua(), linewidth: sf, ...o, opacity: 0.4 }), { motion: c } = e, u = new pe();
  if (c?.kind === "hinge") {
    const d = new mt().setFromAxisAngle(new D(...y4[c.axis]), c.angle * Nn), f = new D(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new Ze().makeRotationFromEuler(new na(d.rotate[0] * Nn, d.rotate[1] * Nn, d.rotate[2] * Nn, "XYZ")).multiply(new Ze().makeRotationFromEuler(new na(f[0] * Nn, f[1] * Nn, f[2] * Nn))).setPosition(...d.at), m = x4(d).applyMatrix4(p), g = new yn().fromEdgesGeometry(new il(m, 25));
    for (const y of w0(d)) {
      const x = new re(m, s), b = new Tt(g, a);
      if (x.position.copy(y), b.position.copy(y), x.renderOrder = 3, b.renderOrder = 4, r.add(x, b), c?.moves.includes(d.label)) {
        const v = new Tt(g, l);
        v.position.copy(y), v.renderOrder = 4, u.add(v);
      }
    }
  }
  return i.add(r, u), i;
}
function Vs(e) {
  return e.updateWorldMatrix(!0, !0), new Ve().setFromObject(e.children[0]);
}
function w4(e) {
  e.traverse((t) => {
    t instanceof Tt && t.material.color.getHex() !== Ha && t.material.color.setHex(Ua());
  });
}
function b4(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((s) => w0(s).map((a) => a.add(new D(...s.at)))), o = i.length === 1 ? r.length : 1;
    return { text: o > 1 ? `${n} × ${o}` : n, count: o, point: r.reduce((s, a) => s.add(a), new D()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const v4 = ["x", "y", "z"], k4 = 0.25;
function b0(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new D());
  for (const r of ["x", "y"]) {
    const o = t[r];
    o !== void 0 && (n.min[r] = i[r] - o / 2, n.max[r] = i[r] + o / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function M4(e, t) {
  const n = [], i = new dh(), r = new D();
  for (const o of e.children) {
    if (!o.isMesh || ct(o.name) || o.name === "target") continue;
    const { attributes: s, index: a } = o.geometry, l = a?.count ?? s.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (f) => a ? a.getX(c + f) : c + f;
      i.setFromAttributeAndIndices(s.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((f) => Math.abs(f.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const f of d) n.push(f.x, f.y, f.z);
    }
  }
  return n.length ? new yt().setAttribute("position", new We(new Float32Array(n), 3)) : null;
}
function S4(e, t, n) {
  const i = [], r = [], o = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = b0(n, e.outline);
    i.push({
      ...o,
      kind: "box",
      axis: "z",
      size: l.getSize(new D()).toArray(),
      at: l.getCenter(new D()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...o, kind: "cylinder", axis: v4[l.axis], size: [c, c, l.depth], at: l.center });
  const s = new pe().add(
    Ga({ shapes: i, motion: null }, !1, k4),
    Ga({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = M4(t, l);
    if (!u) continue;
    const d = new re(u, new Te({ color: 5088255, opacity: 0.45, side: St, ...a })), f = new Tt(
      new yn().fromEdgesGeometry(new il(u)),
      new gn({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const p of [d, f]) p.position.setComponent(l.axis, c * l.travel);
    s.add(d, f);
  }
  return s;
}
function A4(e, t, n) {
  const i = e.length / 3, r = /* @__PURE__ */ new Map(), o = new Int32Array(i), s = [];
  for (let g = 0; g < i; g++) {
    const y = [e[3 * g], e[3 * g + 1], e[3 * g + 2]], x = y.map((v) => Math.round(v * 100)).join(), b = r.get(x);
    o[g] = b ?? s.length, b === void 0 && (r.set(x, s.length), s.push(y));
  }
  const a = s.map(() => []), l = t ? t.length : i;
  for (let g = 0; g < l; g += 3) {
    const [y, x, b] = [0, 1, 2].map((v) => o[t ? t[g + v] : g + v]);
    for (const [v, k] of [[y, x], [x, b], [b, y]]) {
      const A = Math.hypot(s[v][0] - s[k][0], s[v][1] - s[k][1], s[v][2] - s[k][2]);
      a[v].push([k, A]), a[k].push([v, A]);
    }
  }
  const c = new Float64Array(s.length).fill(1 / 0);
  let u = 0;
  s.forEach((g, y) => {
    Math.hypot(g[0] - n[0], g[1] - n[1], g[2] - n[2]) < Math.hypot(s[u][0] - n[0], s[u][1] - n[1], s[u][2] - n[2]) && (u = y);
  }), c[u] = 0;
  const d = [[0, u]], f = (g, y) => d[g][0] < d[y][0], p = (g, y) => [d[g], d[y]] = [d[y], d[g]];
  for (; d.length; ) {
    const [g, y] = d[0], x = d.pop();
    if (d.length) {
      d[0] = x;
      for (let b = 0; ; ) {
        const v = 2 * b + 1;
        if (v >= d.length) break;
        const k = v + 1 < d.length && f(v + 1, v) ? v + 1 : v;
        if (!f(k, b)) break;
        p(k, b), b = k;
      }
    }
    if (!(g > c[y])) {
      for (const [b, v] of a[y])
        if (!(g + v >= c[b])) {
          c[b] = g + v, d.push([c[b], b]);
          for (let k = d.length - 1; k && f(k, k - 1 >> 1); k = k - 1 >> 1) p(k, k - 1 >> 1);
        }
    }
  }
  const m = c.reduce((g, y) => Number.isFinite(y) ? Math.max(g, y) : g, 0) || 1;
  return Float32Array.from(o, (g) => Math.min(c[g] / m, 1));
}
function T4(e, { piece: t, from: n }) {
  const i = dr(e, t), r = new Ve();
  for (const s of dr(e, n)) r.expandByObject(s);
  if (!i.length || r.isEmpty()) return null;
  const o = i.map((s) => {
    const a = s.geometry;
    if (!a.getAttribute("along")) {
      const u = s.worldToLocal(r.getCenter(new D()));
      a.setAttribute("along", new We(A4(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = s.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new we(a0) }, u.vertexShader = `attribute float along;
varying float vAlong;
${u.vertexShader}`.replace("#include <begin_vertex>", `#include <begin_vertex>
vAlong = along;`), u.fragmentShader = `uniform float reach;
uniform vec3 water;
varying float vAlong;
${u.fragmentShader}`.replace("#include <color_fragment>", `#include <color_fragment>
if (vAlong < reach) diffuseColor.rgb = water;`);
    }, l.needsUpdate = !0), c;
  });
  return (s) => o.forEach((a) => a.value = s);
}
const of = 0.6, C4 = 0.8, af = 0.88, Bo = 2;
function N4(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * Bo;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(Bo, Bo), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function E4(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [o, s, a, l, c] = [0, 0, 0, 0, 0].map(() => new D()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, p, m] = [o, s, a].map((k, A) => k.fromArray(e, 3 * (t ? t[d + A] : d + A)));
    c.subVectors(p, f).cross(l.subVectors(m, f));
    const g = c.length() / 2;
    if (g < 1e-6 || Math.abs(c.normalize().z) > 0.3) continue;
    const y = new D(-c.y, c.x, 0).normalize(), x = new D().crossVectors(c, y), b = [c.x, c.y, c.z, c.dot(f)].map((k) => Math.round(k * 50)).join(), v = r.get(b) ?? { facing: c.clone(), low: [1 / 0, 1 / 0], top: [-1 / 0, -1 / 0], area: 0 };
    for (const k of [f, p, m]) [k.dot(y), k.dot(x)].forEach((A, P) => {
      v.low[P] = Math.min(v.low[P], A), v.top[P] = Math.max(v.top[P], A);
    });
    v.area += g, r.set(b, v);
  }
  for (const [d, { facing: f, low: p, top: m, area: g }] of r) {
    const [y, x] = [m[0] - p[0], m[1] - p[1]];
    if (Math.abs(y - n) > of || Math.abs(x - i) > of || g < 0.7 * y * x) continue;
    const b = new D(-f.y, f.x, 0).normalize(), v = new D().crossVectors(f, b), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(b, (p[0] + m[0]) / 2).addScaledVector(v, (p[1] + m[1]) / 2), facing: f, high: x };
  }
  return null;
}
function P4(e, { piece: t, size: n, dots: i }) {
  const r = dr(e, t).flatMap((u) => {
    const d = E4(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), o = r.length ? N4(i) : null, s = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!o || !s) return null;
  const a = new Bg(o);
  a.colorSpace = rl;
  const l = new re(new mr(s.high * af, s.high * af), new Te({ map: a, toneMapped: !1 })), c = new D(-s.facing.y, s.facing.x, 0).normalize();
  return l.applyMatrix4(new Ze().makeBasis(c, new D().crossVectors(s.facing, c), s.facing).setPosition(s.middle.clone().addScaledVector(s.facing, C4))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, s.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const lf = 2.25;
class D4 {
  constructor() {
    this.mask = new jg(1, 1, { samples: 4 }), this.flat = new Te({ color: 16777215 }), this.pieces = new gs(), this.screen = new gs(), this.eye = new Wg(-1, 1, 1, -1, 0, 1), this.ink = new fh({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new At() }, color: { value: new we() } },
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
    }), this.screen.add(new re(new mr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const o = t.getDrawingBufferSize(new At());
    this.mask.setSize(o.x, o.y), this.ink.uniforms.reach.value.set(lf * t.getPixelRatio() / o.x, lf * t.getPixelRatio() / o.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const s of i) {
      const a = new re(s.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(s.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const L4 = 5857901, cf = 0.03, R4 = 0.2, v0 = (e) => new gh(e.map(([t, n]) => new At(t, n)));
function uf(e, t, [n, i, r, o]) {
  const s = new mh(v0(e)), a = s.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / o), a.setZ(c, t);
  return s.setAttribute("uv", new nl(l, 2)), s;
}
function I4(e, t) {
  const n = new pe();
  n.applyMatrix4(new Ze().fromArray(e.matrix));
  const i = new Ut({ map: t, metalness: 0, roughness: 0.7 }), r = (o, s) => {
    const a = new re(o, s);
    a.castShadow = !0, n.add(a);
  };
  r(uf(e.board, cf, e.picture), i);
  for (const o of e.blocks) {
    const s = new Ug(v0(o.outline), { depth: o.high - o.low, bevelEnabled: !1 });
    s.translate(0, 0, o.low), r(s, new Ut({ color: o.side, metalness: 0, roughness: 0.6, side: St })), r(uf(o.outline, o.high + cf, e.picture), i);
  }
  return n;
}
function O4(e, t, n) {
  const i = new pe(), r = new _g();
  for (const o of e.faces) {
    const s = r.load(t(o.picture_url), n);
    s.colorSpace = rl, s.anisotropy = 8, i.add(I4(o, s));
  }
  for (const o of e.cables) {
    const s = new hh(o.points.map((l) => new D(...l)), !1, "centripetal"), a = new re(new ph(s, o.points.length * 10, o.r, 12), new Ut({ color: Ht() && lc(new we(o.color)) ? L4 : o.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const k0 = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, V4 = (e, t) => e.children.filter((n) => n.name !== "context" && !Ar(n.name) && k0(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), F4 = 0.15, z4 = 0.75;
function $4(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = k0(i), o = r.map(
      ({ place: l, name: c }) => Ar(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = o.some((l) => l !== "gone"), !i.visible) continue;
    const s = o.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const p = l.clone();
        return p.clippingPlanes = [...l.clippingPlanes ?? [], ...B4(i, t.faces.find((m) => m.piece === d))], p.visible = o[f] !== "gone", o[f] !== "case" || (p.transparent = !0, p.depthWrite = !1, p.side = St), p;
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
        d.material.transparent = s, d.material.clippingPlanes = u[o.indexOf("held")]?.clippingPlanes ?? l.clippingPlanes, d.renderOrder = s ? 6 : 0, d.material.needsUpdate = !0;
    }
    const a = [].concat(i.material);
    if (o.forEach((l, c) => {
      l === "case" && (a[c].opacity = 1 + (F4 - 1) * n);
    }), !!s) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (z4 - 1) * n;
    }
  }
}
function B4(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new D(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new sl().setFromNormalAndCoplanarPoint(i, new D(n[12], n[13], n[14]).addScaledVector(i, R4)).applyMatrix4(e.matrixWorld)];
}
function j4(e) {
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
const df = 22;
function W4(e, t, n, [i, r], o, s, a, l) {
  const c = (p) => {
    const m = t.localToWorld(new D(...p)).project(n);
    return [(m.x + 1) / 2 * i, (1 - m.y) / 2 * r, m.z];
  }, u = [], d = t && s ? [0, 1, 2, 3, 4, 5, 6, 7].map((p) => c([s[p & 1][0], s[p >> 1 & 1][1], s[p >> 2 & 1][2]])) : [], f = d.reduce((p, m) => p + m[0], 0) / (d.length || 1);
  e.forEach((p, m) => {
    const [g, y] = [a[m], l[m]];
    if (!g || !y) return;
    const [x, b] = t ? [c(p.from), c(p.to)] : [], v = !!x && !!b && x[2] <= 1 && b[2] <= 1;
    if (g.style.visibility = y.style.visibility = v ? "visible" : "hidden", !v) return;
    const k = g.querySelector("line");
    [["x1", x[0]], ["y1", x[1]], ["x2", b[0]], ["y2", b[1]]].forEach(([F, V]) => k.setAttribute(F, String(V))), g.querySelectorAll("circle").forEach((F, V) => {
      F.setAttribute("cx", String([x, b][V][0])), F.setAttribute("cy", String([x, b][V][1]));
    });
    const [A, P] = [y.offsetWidth, y.offsetHeight], C = (x[0] + b[0]) / 2, S = (Math.abs(C - f) < 12 ? u.some(([F]) => F < f) : C > f) ? Math.max(x[0], b[0]) + df : Math.min(x[0], b[0]) - df - A, T = Math.max(o.left + 8, Math.min(S, o.left + o.width - A - 8));
    let R = (x[1] + b[1]) / 2 - P / 2;
    for (const [F, V, oe, ne] of [...u].sort((B, U) => B[1] - U[1])) T < oe + 8 && F < T + A + 8 && R < ne + 8 && V < R + P + 8 && (R = ne + 8);
    R = Math.max(o.top + 8, Math.min(R, o.top + o.height - P - 8)), u.push([T, R, T + A, R + P]), y.style.transform = `translate(${Math.round(T)}px, ${Math.round(R)}px)`;
  });
}
const _4 = 0.42, U4 = 1.75, H4 = 2.28, G4 = new D(0.4, -0.9, 2.9).normalize();
class M0 {
  constructor(t, n = Ht) {
    this.scene = t, this.dark = n, this.lamp = new Hg(16777215, U4), this.ground = new re(
      new mr(1, 1),
      new Gg({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.even = new qg(16777215, 0), this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = _4, t.add(this.lamp, this.lamp.target, this.ground, this.even), this.tint();
  }
  /** For a computer that is slow at drawing. */
  simple(t, { plain: n, shadow: i }) {
    this.even.intensity = n ? H4 : 0, this.lamp.castShadow = i, t.shadowMap.enabled = i, this.ground.receiveShadow = i;
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t, n = !0) {
    if (t.toneMapping = Kg, t.shadowMap.enabled = !0, t.shadowMap.type = Yg, t.shadowMap.autoUpdate = !1, !n) return;
    const i = new Xg(t), r = new o1();
    this.room?.dispose(), this.room = i.fromScene(r, 0.04), this.scene.environment = this.room.texture, r.dispose(), i.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n, i = !0) {
    if (this.ground.visible = i && !n.isEmpty(), t.shadowMap.needsUpdate = !0, n.isEmpty()) return;
    const r = n.getCenter(new D()), o = n.getSize(new D()).length() / 2 || 1;
    this.lamp.target.position.copy(r), this.lamp.position.copy(r).addScaledVector(G4, o * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -o, right: o, top: o, bottom: -o, near: o, far: o * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = o / 250, this.ground.position.set(r.x, r.y, Math.min(0, n.min.z) - o / 1e3), this.ground.scale.setScalar(o * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(this.dark() ? 0 : 2046556), this.ground.material.opacity = this.dark() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let Fs = null;
const ff = /* @__PURE__ */ new WeakSet();
function S0(e = !0) {
  const t = Fs;
  if (Fs = null, t && ff.has(t) !== e && !t.getContext().isContextLost()) return t;
  t && T0(t);
  const n = document.createElement("canvas");
  n.addEventListener("webglcontextrestored", (r) => {
    const o = i.getContext();
    (!o.getShaderPrecisionFormat(o.VERTEX_SHADER, o.HIGH_FLOAT) || o.isContextLost()) && r.stopImmediatePropagation();
  });
  const i = new Zg({ canvas: n, antialias: e, stencil: !0 });
  return e || ff.add(i), i;
}
function A0(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Fs ? T0(e) : Fs = e;
}
function T0(e) {
  e.forceContextLoss(), e.dispose();
}
const hf = { x: new D(1, 0, 0), y: new D(0, 1, 0), z: new D(0, 0, 1) }, q4 = 0.07, K4 = 0.32, pf = 2e-3;
function Y4(e, t, n) {
  const i = new we(e), r = lc(i), o = new re(
    new mr(1, 1),
    new fh({
      side: St,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new we(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Qg,
      stencilFail: ao,
      stencilZFail: ao,
      stencilZPass: ao
    })
  );
  return o.renderOrder = t, o.onAfterRender = (s) => s.clearStencil(), o;
}
class X4 {
  constructor(t) {
    this.plane = t, this.group = new pe(), this.on = !1, this.away = new sl(), this.caps = [], this.drawn = [], this.frame = new Tt(new yn(), new gn({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const s of t) n.set(za(s), [...n.get(za(s)) ?? [], s]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, o = 1;
    for (const [s, a] of n) {
      for (const c of a) {
        for (const d of aM(c, this.plane)) this.follow(d, c, r);
        this.follow(new re(c.geometry, new Te({ color: s, opacity: q4, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof Tt);
        u && this.follow(new Tt(u.geometry, new Xm({ color: u.material.color, linewidth: 1, opacity: K4, ...i })), c, 3);
      }
      const l = Y4(s, r + 5e-3, o);
      this.caps.push(l), this.group.add(l), r += 0.01, o = -o;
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
    const { axis: r } = t, o = n.min[r], s = n.max[r] - o;
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= o + s / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = o + s * Math.min(1 - pf, Math.max(pf, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(hf[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new D()).length(), c = n.getCenter(new D());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new yn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
    const t = this.box, n = t.getSize(new D()).length() * 0.03, [i, r] = ["x", "y", "z"].filter((o) => o !== this.axis);
    return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([o, s]) => {
      const a = new D();
      return a[this.axis] = this.at, a[i] = o ? t.max[i] + n : t.min[i] - n, a[r] = s ? t.max[r] + n : t.min[r] - n, a;
    });
  }
  /** Where the handle stands on screen, the way a drag moves the cut toward the high end, and how much of the part a pixel is. */
  handle(t, n, i) {
    if (!this.on || !this.box) return null;
    const r = this.box.max[this.axis] - this.box.min[this.axis] || 1, o = (f) => {
      const p = f.clone().project(t);
      return { x: (p.x + 1) / 2 * n, y: (1 - p.y) / 2 * i, z: p.z };
    }, s = this.corners(), a = s.map((f, p) => f.clone().lerp(s[(p + 1) % 4], 0.5)).map((f) => ({ p: f, at: o(f) })).filter(({ at: f }) => f.z <= 1).sort((f, p) => p.at.x - p.at.y / 2 - (f.at.x - f.at.y / 2))[0];
    if (!a) return null;
    const l = o(a.p.clone().addScaledVector(hf[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function Z4({ ref: e, section: t, onSection: n, spot: i }) {
  const r = O(null), o = () => {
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
      onPointerDown: (s) => {
        s.stopPropagation();
        const a = s.button === 0 ? i() : null;
        a && (s.currentTarget.setPointerCapture(s.pointerId), r.current = { x: s.clientX, y: s.clientY, t: t.t, dir: a.dir, perPx: a.perPx });
      },
      onPointerMove: (s) => {
        s.stopPropagation();
        const a = r.current;
        if (!a) return;
        const l = (s.clientX - a.x) * a.dir[0] + (s.clientY - a.y) * a.dir[1];
        n({ ...t, t: Math.max(0, Math.min(1, a.t + l * a.perPx)) });
      },
      onPointerUp: (s) => {
        s.stopPropagation(), o();
      },
      onLostPointerCapture: o,
      onPointerCancel: o,
      children: /* @__PURE__ */ h("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ h("path", { d: "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" }) })
    }
  );
}
const C0 = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function Q4(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), o = t.worldToLocal(n.position.clone()).sub(r), s = o.length() * C0(n);
  return { name: e, at: r.toArray(), from: o.normalize().toArray(), across: s };
}
function N0(e, t, n) {
  const i = new D(...e.at), r = new D(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / C0(n))), target: t.localToWorld(i) };
}
const E0 = 1e6, mf = 10, J4 = 42, e6 = 4e3, t6 = Math.PI / 12, n6 = [0.8, 0.83], gf = 1.8, i6 = 2, yf = 0.9, r6 = 320, qn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Cr(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, c, u) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * u + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = s(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const u = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(u) < 1e-6) break;
    a -= c / u;
  }
  return s(a, i, o);
}
const xf = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, wf = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function s6(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? xf(t) : [], a = e ? xf(e) : [];
  for (const p of s)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let u = 0, d = !0;
  const f = () => {
    if (u = 0, !d) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of s) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      u = r(f);
      return;
    }
    d = !1, wf(s), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && o(u), wf(s));
  };
}
const o6 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), a6 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function pc(e, t, n) {
  if (!e.controls) return !1;
  const i = new D().fromArray(t.position), r = new D().fromArray(t.target);
  if (!t0(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new D()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), n0(e.camera, n);
}
function P0(e, t) {
  return !e.controls || !t0(e.camera.position, e.controls.target, t) ? !1 : n0(e.camera, t);
}
function En(e, t) {
  if (e.plate && (e.scene.remove(e.plate), Me(e.plate), e.plate = null), e.stands?.patch?.on === "wall") return void (e.plateSize = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? c6(e) : null, i = e.floorGrid && n === null ? t ?? u6(e) : null;
  e.plateSize = i, n !== null && (e.plate = N3(n, e.pitch), e.plate.position.z = e.part ? l6(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = C3(i, e.pitch), e.keptClear && e.plate.add(E3(e.keptClear)), e.tower && e.plate.add(P3(e.tower)), e.scene.add(e.plate));
}
function l6(e) {
  const t = new Ve();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function c6(e) {
  const { min: t, max: n } = e.part ? new Ve().setFromObject(e.part) : Vs(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function u6(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Ve().setFromObject(e.part) : Vs(e.sketch)).getSize(new D()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function jo(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && i0(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Vi(e), qa(e);
}
function Wo(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Is(e.part, e.previewing) : null;
  pM(e.part, t), e.previewing = !!t && (!!t.track.run || t.track.positions[t.frame] !== t.track.at), e.marks.visible = !e.previewing && !e.hiding;
  for (const o of e.picks.children) o.matrixWorldNeedsUpdate = !0;
  Vi(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: o } = n.section, s = Is(e.part, e.previewing), a = i.min[o] + (i.max[o] - i.min[o]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - s.min[o]) / (s.max[o] - s.min[o] || 1))) };
    Rn(e, l), n.onSection?.(l);
  }
  e.render();
}
function us(e, t, n) {
  if (!t && !e.trail.children.length) return;
  const i = e.trail.userData.played;
  if (i && i.track === t?.track && (n || e.previewing) && !e.explode) {
    _d(i.things, i.track, t.frame);
    for (const c of e.trail.userData.pins) c.visible = t.frame === i.track.positions.length - 1;
    return e.render(!0);
  }
  if (e.trail.userData.played = void 0, Me(e.trail), e.trail.clear(), e.part && (e.part.visible = !0), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: r, frame: o } = t, s = Math.max(0.6, e.size / 90);
  if (e.trail.position.copy(e.part.position), r.run) {
    if (r.run.trail !== !1)
      for (const d of PM(r)) d.length > 1 && e.trail.add(jd(d, [], s));
    const c = LM(r, Ae.context);
    r.run.bent && (e.part.visible = !1), _d(c, r, o), e.trail.add(c);
    const u = (r.run.marks ?? []).map((d) => Os(d, "fail", s * 1.2, Ae));
    for (const d of u) d.visible = o === r.positions.length - 1;
    return u.length && e.trail.add(...u), e.trail.userData.pins = u, e.trail.userData.played = { track: r, things: c }, e.render(!0);
  }
  const { path: a } = mc(e, r);
  a.length && e.trail.add(jd(a, r.states, s));
  const l = r.states[o];
  if (l === "overlap" || l === "catch") {
    const c = l === "catch" ? "catch" : "jam", u = r.positions[o], d = (r.marks ?? []).filter((f) => f.kind === c).sort((f, p) => Math.abs(f.at - u) - Math.abs(p.at - u))[0];
    d && e.trail.add(Os(d.where, l === "catch" ? "warn" : "fail", s * 1.2, Ae));
  }
  e.render(!0);
}
function mc(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, yM(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function D0(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), mc(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const _n = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function bf(e, t) {
  !e.controls || !e.part || (e.leaving = _n(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ..._n(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function vf(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? _n(e);
  e.controls.stopMotion(), e.quiet = !0;
  const o = t ? N0(t, e.part, e.camera) : i;
  e.camera.position.copy(o.position), e.controls.target.copy(o.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new D(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Si(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const gc = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const o = new pe();
  return o.matrixAutoUpdate = !1, o.matrix = t.matrix, o.matrixWorldNeedsUpdate = !0, o.add(dM(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function L0(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Me(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(gc(e, i));
      const n = t?.gap;
      n && e.ruler.add(fM([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ae));
    }
    e.render(!0);
  }
}
function d6(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e) {
    const { kind: i } = n.feature, r = `${n.mesh.uuid}:${i}${i === "spot" || i === "corner" ? t.size : ""}`, o = t.get(r);
    o ? o.push(n) : t.set(r, [n]);
  }
  return [...t.values()].map((n) => {
    const i = new Float32Array(n.reduce((o, s) => o + s.shape.length, 0));
    let r = 0;
    for (const o of n)
      i.set(o.shape, r), r += o.shape.length;
    return { ...n[0], shape: i };
  });
}
function R0(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Me(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of d6(e.chosen.found)) e.picks.add(gc(e, n));
    }
    e.render(!0);
  }
}
function Ln(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Me(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(gc(e, t, !0))), e.render(!0));
}
function kf(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, L0(e, null), R0(e, null), Ln(e, null), us(e, void 0, !1);
}
const f6 = 1.1;
function tr(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new D(), added: 0 };
}
function qa(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, tr(e), e.explode) {
    const t = Is(e.part), n = t.getCenter(new D()).sub(e.box.getCenter(new D())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new t1()).radius / Math.sin(r) * f6, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const yc = (e) => !!(e.keptClear || e.tower);
function xc(e) {
  e.controls && (yc(e) && e.plateSize ? R3(e.camera, e.controls, e.plateSize) : I0(e));
}
function I0(e) {
  e.controls && (e.part && G3(e.part) ? e0(e.camera, e.controls, e.part.children, e.box, Fd(e.part, Vd(Jm, e.stands))) : Sr(e.camera, e.controls, e.box, e.part ? Fd(e.part, Vd(Rs, e.stands)) : void 0));
}
function Mf(e, t) {
  if (!e.part) return;
  tr(e), e.explode && i0(e.part, 0), e.box = oM(e.part, yc(e)), e.stands && (e.box = H3(e.part, e.box)), e.size = e.box.getSize(new D()).length(), e.quiet = !0, (e.framed ? P0(e, e.box) : t && pc(e, t, e.box)) || xc(e), e.quiet = !1, e.framed = !0;
}
function Sf(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Sr(e.camera, e.controls, new Ve(new D(-50, -50, 0), new D(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function h6(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Vi(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Vs(e.sketch), i = n.getCenter(new D());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Vs(e.sketch), e.size = e.box.getSize(new D()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, o = !e.framed;
  e.quiet = !0;
  const s = e.framed ? P0(e, e.box) : t ? pc(e, t, e.box) : !1;
  s || Sr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, o && !s && Si(e, r);
}
function _o(e, t, n) {
  e.sketch = t ? Ga(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), h6(e, n);
}
function _i(e, t) {
  e.change && (e.root.remove(e.change), Me(e.change)), e.change = t && e.part ? S4(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? b0(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Vi(e));
}
function Af(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  Yi(e), ds(e);
  const r = !e.outside;
  e.outside ??= _n(e);
  const o = O4(t, t.url, () => e.render());
  o.position.copy(n.position), e.root.add(o);
  const s = e.inside = { group: o, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    s.raf = 0;
    const d = !r || qn() ? 1 : Math.min(1, (performance.now() - a) / (Q.settle * 1e3));
    $4(n, t, Cr(d, fe.out)), e.render(), d < 1 && (s.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = _n(e), u = new Ve(new D(...t.box[0]), new D(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, e0(e.camera, i, V4(n, t), u, new D(...t.from), n6), e.quiet = !1, Si(e, c);
}
function ds(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), Me(e.inside.group), e.inside = null, e.part && j4(e.part));
}
function p6(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function m6(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, o = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, p6(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, xc(e), e.quiet = !1), e.render();
  };
  if (i || qn()) return o(1);
  const s = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / (Q.settle * 1e3));
    o(Cr(l, fe.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Tf = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Si(e, t, n) {
  const i = e.controls;
  if (!i || qn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, o = Tf(t.position, t.target), s = Tf(r.position, r.target), a = Le.euclideanModulo(s.turn - o.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), d = Cr(u, fe.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = o.turn + a * d, p = Le.lerp(o.tilt, s.tilt, d), m = new D(Math.cos(f) * Math.cos(p), Math.sin(f) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, Le.lerp(o.away, s.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Uo(e, t, n, i) {
  if (i || qn()) {
    if (!t) return;
    e.root.remove(t), Me(t);
    return;
  }
  const r = t ?? new pe();
  e.fading = {
    group: r,
    cancel: s6(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Me(r), e.render();
      }
    })
  };
}
function Yi(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Me(t.group));
}
function g6(e) {
  const t = e.controls;
  if (!t || qn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new D(0, 0, 1), o = performance.now(), s = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, t6 * Cr(l, fe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Ka(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Me(e.purge), e.purge = null);
}
function y6(e) {
  if (!e.plate || !e.plateSize || qn()) return !1;
  const [t, n] = e.plateSize, i = D3(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Cr(a / gf, fe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - gf - i6;
    if (r.opacity = c <= 0 ? yf : yf * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    Ka(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Cf(e, t, n) {
  !t || n.current || (n.current = y6(e));
}
function x6(e, t, n, i) {
  return (e.localToWorld(new D().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function Rn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Ii(e.part)));
    const n = Is(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: x6(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(E0);
  e.render();
}
function Ho(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...m4(r, e.plane, e.size));
    }
    e.render();
  }
}
function Ui(e, t, n, i) {
  for (const s of e.marks.children) Me(s);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, o = Math.max(0.6, e.size / 90);
  t.forEach((s, a) => {
    if (s.face && s.face.length) {
      const c = lM(s.face, s.severity, e.plane, Ae);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = A3, c.add(cM(s.face, e.plane, Ae))), e.marks.add(c), e.glows.push(c);
    }
    if (!s.where) return;
    const l = Os(
      [s.where[0] + r.x, s.where[1] + r.y, s.where[2] + r.z],
      s.severity,
      o,
      Ae
    );
    e.marks.add(l);
  });
  for (const s of i ?? []) {
    const a = uM(s.line, s.at, o, e.plane, Ae);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Nf(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Go(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Vi(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Ar(n.name) && (n.visible = t);
}
function qo(e, t, n) {
  Q3(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Vi(e);
}
function w6(e) {
  const t = new Ve();
  for (const n of e.children) {
    if (!n.isMesh || ct(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const b6 = 10;
function hr(e, t, n, i, r) {
  for (const [o, s, a] of e) {
    const l = t + i + 8 - o, c = n + r + 8 - s, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function v6(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((R) => R !== s), l = t.min.toArray(), c = t.max.toArray(), u = (R) => {
    const F = e.localToWorld(new D(R[0], R[1], R[2])).project(i);
    return { x: (F.x + 1) / 2 * r, y: (1 - F.y) / 2 * o, z: F.z, world: e.localToWorld(new D(R[0], R[1], R[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const R of [l, c])
    for (const F of [l, c]) {
      const V = (_) => {
        const K = [0, 0, 0];
        return K[s] = _[s], K[a[0]] = R[a[0]], K[a[1]] = F[a[1]], K;
      }, oe = u(V(l)), ne = u(V(c)), B = u(V(l.map((_, K) => (_ + c[K]) / 2)));
      if (B.z > 1) continue;
      const U = n === "z" ? B.x : F === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || U > f.score) && (f = { a: oe, b: ne, mid: B, score: U, ends: [V(l), V(c)] });
    }
  if (!f) return null;
  const p = c[s] - l[s];
  let m = f.b.x - f.a.x, g = f.b.y - f.a.y;
  const y = Math.hypot(m, g);
  if (!p || y < 1) return null;
  m /= y, g /= y, (m < -0.2 || Math.abs(m) <= 0.2 && g > 0) && (m = -m, g = -g);
  const x = f.ends[0].map((R, F) => (R + f.ends[1][F]) / 2), b = (R) => {
    const F = [...x];
    F[R] += Math.sign(x[R] - (l[R] + c[R]) / 2) * p * 0.1;
    const V = u(F);
    return { k: R, away: Math.hypot(V.x - f.mid.x, V.y - f.mid.y), right: V.x - f.mid.x };
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(b).sort((R, F) => F.right - R.right)[0], A = Math.sign(x[k.k] - (l[k.k] + c[k.k]) / 2) * p * 0.1 * k6 / Math.max(k.away, 0.5), P = f.ends.map((R) => R.map((F, V) => V === k.k ? F + A : F)), C = [f.ends[0], P[0], P[1], f.ends[1]].map(u).map((R) => [R.x, R.y]);
  let N = f.mid.x - d.x, S = f.mid.y - d.y;
  const T = Math.hypot(N, S) || 1;
  return N /= T, S /= T, {
    edge: [f.mid.x, f.mid.y],
    out: [N, S],
    dir: [m, g],
    pxPerMm: y / p,
    line: C
  };
}
const k6 = 40, Wr = 14, O0 = 800;
function Ef(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, o, s] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new D();
  for (const m of dr(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / O0))
      m.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), o = Math.min(o, (1 - a.y) / 2 * e.lastH), s = Math.max(s, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, y) => Math.max(g, Math.min(m, y)), u = l.left + l.width - n.offsetWidth, d = r + Wr <= u ? r + Wr : i - Wr - n.offsetWidth >= l.left ? i - Wr - n.offsetWidth : u, f = c((o + s - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = hr(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function M6(e) {
  const t = new Ve();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function S6(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: o, height: s } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = hr(e.covers, Math.max(i, Math.min(n.x - a / 2, i + o - a)), Math.max(r, Math.min(n.y - l / 2, r + s - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const A6 = 4;
function T6(e, t, n, i) {
  const r = [], o = new D(), s = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / O0);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let p = 0; p < f.count; p += s)
      d.localToWorld(o.fromBufferAttribute(f, p)).project(e.camera), r.push(new At((o.x + 1) / 2 * e.lastW, (1 - o.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new e1().setFromPoints(r).getCenter(new At()), l = new At(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + A6));
}
function C6(e, t, n, i, r) {
  const o = [], s = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  s && o.push([Number(s[1]), Number(s[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? D0(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const T of [l.handle, l.tag]) T && (T.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: p, top: m, width: g, height: y } = e.free, x = (T, R, F, V) => hr(e.covers, Math.max(p, Math.min(T, p + g - F)), Math.max(m, Math.min(R, m + y - V)), F, V), b = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? b, k = T6(e, mc(e, c).meshes, f, v);
    let [A, P] = x(k.x - b / 2, k.y - b / 2, b, b);
    r && Math.hypot(A + b / 2 - r[0], P + b / 2 - r[1]) < b / 2 + 12 && (A = r[0] - b - 14);
    for (let T = 0; T < 6 && o.some(([R, F]) => Math.hypot(R - A, F - P) < b); T++) A += 12;
    o.push([A, P]);
    const C = u[Math.max(0, d - 1)], N = u[Math.min(u.length - 1, d + 1)], S = Math.atan2(N.y - C.y, N.x - C.x);
    if (l.handle.style.transform = `translate(${A}px, ${P}px) rotate(${Math.abs(S) > Math.PI / 2 ? S + Math.PI : S}rad)`, l.tag) {
      const T = P - l.tag.offsetHeight - 8, R = x(A + b / 2 - l.tag.offsetWidth / 2, T < m ? P + b + 8 : T, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(R[0])}px, ${Math.round(R[1])}px)`;
    }
  }
}
const Ko = ({ scenery: e = !0, explode: t }) => e && !t;
function s8(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: p, className: m } = e, g = Ko(e), [y, x] = z(!1), b = y || !!e.gridfinity, v = O(null), k = O(null), A = O(null), P = O(null), C = O(null), N = O(null), S = O(e);
  S.current = e;
  const T = O(!1), R = O([]), F = O([]), V = O(/* @__PURE__ */ new WeakSet()), oe = O([]), ne = O(null), B = O(null), U = O(null), _ = O([]), [K, Re] = z(0), [Ce, ee] = z(null), wt = O([]), bn = O([]), Ft = O([]), J = Ot(() => b4(e.sketch), [e.sketch?.id]), ge = O(J);
  ge.current = J;
  const le = e.anchors ?? [], Je = e.sizes ?? [];
  $(() => {
    for (const { current: w } of e.covers ?? [])
      !w || V.current.has(w) || !A.current?.watch || (V.current.add(w), A.current.watch(w));
  });
  const bt = [...le.map((w) => `${w.key}@${w.point.join(",")}`), ...Je.map((w) => `${w.key}@${w.axis}`)].join("|");
  it(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), $(() => {
    A.current?.render();
  }, [bt]), $(() => {
    const w = k.current;
    if (!w) return;
    const L = new gs();
    L.background = new we(Ni().stage);
    const I = new yh(45, 1, 0.1, 1e4);
    I.up.set(0, 0, 1);
    const H = new pe(), X = new pe(), [j, Z, ue, ce] = [new pe(), new pe(), new pe(), new pe()];
    H.add(X, j, Z, ue, ce), L.add(H);
    const xe = new sl(new D(0, 0, -1), E0), He = new X4(xe);
    L.add(He.group);
    const ye = new M0(L), E = {
      renderer: null,
      scene: L,
      camera: I,
      controls: null,
      plane: xe,
      studio: ye,
      cut: He,
      shade: !0,
      root: H,
      stands: null,
      rims: new pe(),
      marks: X,
      ruler: j,
      picks: Z,
      hover: ue,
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
      pitch: mf,
      purge: null,
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new D(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new Ve(),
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
    A.current = E, w.__nurbViewer = E;
    try {
      E.renderer = S0();
    } catch {
      w.setAttribute("data-nogl", "");
    }
    const Ge = E.renderer?.domElement ?? null;
    let on, an;
    const $i = () => {
      ye.furnish(E.renderer), E.render();
    };
    if (E.renderer && Ge) {
      E.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), E.renderer.localClippingEnabled = !0, Ge.className = "block h-full w-full";
      const { renderer: he } = E;
      ye.furnish(he), Ge.addEventListener("webglcontextrestored", $i), w.appendChild(Ge), E.controls = new e4(I, Ge), on = JM(Ge, E.controls, () => {
        P.current = C.current = null;
      }), an = s4(w, E.controls, { wake: () => E.render(!0), whole: wg });
    }
    let Ne = 0;
    const Er = (he) => {
      if (E.raf = 0, !E.renderer || !E.controls) return;
      E.controls.settle(he - Ne > 0 && he - Ne < 50 ? he - Ne : 1e3 / 60), Ne = he;
      const be = an.push(), qe = E.controls.update() || be;
      qe || E.controls.stopMotion(), E.shade && (E.shade = !1, ye.cast(E.renderer, M6(E), E.stands?.patch?.on !== "wall")), E.renderer.render(L, I);
      const Ie = S.current.piece;
      Ie && E.part && E.loaded === E.generation && (E.outline ??= new D4(), E.outline.draw(E.renderer, I, dr(E.part, Ie.index), Ht() ? 15593974 : 1185825)), v.current && u4(v.current, I), E.place(), qe && E.render(!0);
    };
    E.place = () => {
      const he = w.getBoundingClientRect();
      E.covers = (S.current.covers ?? []).flatMap(({ current: at }) => {
        const _e = at?.getBoundingClientRect();
        return _e?.width ? [[_e.left - he.left, _e.top - he.top, _e.bottom - he.top]] : [];
      });
      const be = E.part?.children.find((at) => at.isMesh && !ct(at.name));
      let qe = null;
      for (const [at, _e] of (S.current.anchors ?? []).entries()) {
        const se = R.current[at];
        if (!se) continue;
        const Ke = _e.asShown ? E.part : be, Ee = Ke ? Ke.localToWorld(new D(..._e.point)).project(I) : null;
        if (!Ee || Ee.z > 1 || !_e.asShown && (E.explode || E.previewing) || E.loaded !== E.generation) {
          se.style.visibility = "hidden";
          continue;
        }
        const vt = (Ee.x + 1) / 2 * E.lastW, kt = E.free.left + E.free.width, Ue = vt > kt - r6;
        se.toggleAttribute("data-flip", Ue), se.style.visibility = "visible";
        const Ye = (1 - Ee.y) / 2 * E.lastH;
        if (_e.asShown && (qe = [vt, Ye]), _e.keepVisible) {
          const ln = vt - (Ue ? se.offsetWidth : 0), Mn = Math.max(E.free.left + 10, Math.min(ln, kt - se.offsetWidth - 10)), Zn = E.free.top + E.free.height, Qn = Ye + se.offsetHeight + 24 < Zn, Pr = ln === Mn ? 0 : Qn ? 20 : -se.offsetHeight - 10, Dr = Math.max(E.free.top + 12, Math.min(Ye + Pr, Zn - se.offsetHeight - 10));
          se.style.setProperty("--pin-x", `${ln - Mn}px`), se.style.setProperty("--pin-y", `${Ye - Dr}px`), se.style.transform = `translate(${Mn}px, ${Dr}px)`;
        } else
          se.style.transform = `translate(${vt}px, ${Ye}px)${Ue ? " translateX(-100%)" : ""}`;
      }
      for (const [at, _e] of (S.current.sizes ?? []).entries()) {
        const se = F.current[at], Ke = oe.current[at];
        if (Ke && (Ke.style.visibility = "hidden"), !se) continue;
        const Ee = !be || !E.localBox || E.explode ? null : v6(be, E.changeBox ?? E.localBox, _e.axis, I, E.lastW, E.lastH);
        if (!Ee || Ee.edge[0] < 0 || Ee.edge[0] > E.lastW || Ee.edge[1] < 0 || Ee.edge[1] > E.lastH) {
          se.style.visibility = "hidden";
          continue;
        }
        se.style.visibility = "visible", se.dataset.dx = String(Ee.dir[0]), se.dataset.dy = String(Ee.dir[1]), se.dataset.pxMm = String(Ee.pxPerMm);
        const [vt, kt] = Ee.out, Ue = se.offsetWidth / 2, Ye = se.offsetHeight / 2;
        if (_e.line && Ke) {
          const [vg, Jn, ei, kg] = Ee.line, [Mg, Sg, Ag] = Ke.querySelectorAll("line");
          for (const [Sn, ji, $c] of [[Mg, vg, Jn], [Sg, Jn, ei], [Ag, ei, kg]])
            Sn.setAttribute("x1", String(ji[0])), Sn.setAttribute("y1", String(ji[1])), Sn.setAttribute("x2", String($c[0])), Sn.setAttribute("y2", String($c[1]));
          Ke.querySelectorAll("circle").forEach((Sn, ji) => {
            Sn.setAttribute("cx", String([Jn, ei][ji][0])), Sn.setAttribute("cy", String([Jn, ei][ji][1]));
          }), Ke.style.visibility = "visible";
          const { left: Vc, top: Fc, width: Tg, height: Cg } = E.free, zc = hr(E.covers, Math.max(Vc + 4, Math.min((Jn[0] + ei[0]) / 2 - Ue, Vc + Tg - 2 * Ue - 4)), Math.max(Fc + 4, Math.min((Jn[1] + ei[1]) / 2 - Ye, Fc + Cg - 2 * Ye - 4)), 2 * Ue, 2 * Ye);
          se.style.transform = `translate(${zc[0]}px, ${zc[1]}px)`;
          continue;
        }
        const ln = b6 + Math.min(vt ? Ue / Math.abs(vt) : 1 / 0, kt ? Ye / Math.abs(kt) : 1 / 0), Mn = Ee.edge[0] + vt * ln - Ue, Zn = Ee.edge[1] + kt * ln - Ye, { left: Qn, top: Pr, width: Dr, height: bg } = E.free, Oc = hr(E.covers, Math.max(Qn + 4, Math.min(Mn, Qn + Dr - 2 * Ue - 4)), Math.max(Pr + 4, Math.min(Zn, Pr + bg - 2 * Ye - 4)), 2 * Ue, 2 * Ye);
        se.style.transform = `translate(${Oc[0]}px, ${Oc[1]}px)`;
      }
      W4(S.current.rulers ?? [], E.inside ? E.part : null, I, [E.lastW, E.lastH], E.free, typeof S.current.inside == "object" ? S.current.inside?.box ?? null : null, bn.current, Ft.current), Ef(E, S.current.piece?.index, B.current), S6(E, U.current), C6(E, S.current.playback, _.current, U.current, qe);
      const Ie = [];
      for (const [at, _e] of ge.current.entries()) {
        const se = wt.current[at];
        if (!se) continue;
        const Ke = E.sketch?.visible ? E.sketch.localToWorld(_e.point.clone()).project(I) : null, [Ee, vt] = [se.offsetWidth, se.offsetHeight], kt = Ke ? (Ke.x + 1) / 2 * E.lastW - Ee / 2 : 0, Ue = Ke ? (1 - Ke.y) / 2 * E.lastH - vt / 2 : 0, Ye = !!Ke && Ke.z <= 1 && Ie.every(([ln, Mn, Zn, Qn]) => kt > Zn || kt + Ee < ln || Ue > Qn || Ue + vt < Mn);
        se.style.visibility = Ye ? "visible" : "hidden", Ye && (se.style.transform = `translate(${kt}px, ${Ue}px)`, Ie.push([kt - 4, Ue - 4, kt + Ee + 4, Ue + vt + 4]));
      }
    }, E.render = (he) => {
      he || (E.shade = !0), !(!E.renderer || E.raf) && (E.raf = requestAnimationFrame(Er));
    };
    const Bi = (he, be) => {
      const qe = Math.floor(he), Ie = Math.floor(be);
      !qe || !Ie || qe === E.lastW && Ie === E.lastH || (E.lastW = qe, E.lastH = Ie, E.renderer?.setSize(qe, Ie, !1), vn(!0));
    }, vn = (he) => {
      const be = S.current.free?.current?.getBoundingClientRect(), qe = w.getBoundingClientRect(), Ie = be?.width && be.height ? { left: be.left - qe.left, top: be.top - qe.top, width: be.width, height: be.height } : { left: 0, top: 0, width: E.lastW, height: E.lastH }, at = (S.current.covers ?? []).flatMap(({ current: _e }) => {
        const se = _e?.getBoundingClientRect();
        return se?.width && se.height > Ie.height * (E.beside ? 0.28 : 0.34) ? [se.left - qe.left - 16 - Ie.left] : [];
      });
      E.beside = at.length > 0, be && (Ie.width = Math.max(Ie.width / 2, Math.min(Ie.width, ...at))), be && (w.style.setProperty("--free-left", `${Ie.left}px`), w.style.setProperty("--free-bottom", `${E.lastH - Ie.top - Ie.height}px`)), m6(E, Ie, !!S.current.camera || E.touched || !!E.nudgeRaf || !!E.before, he || !E.free.width);
    }, nt = new ResizeObserver((he) => {
      const be = he[he.length - 1].contentRect;
      Bi(be.width, be.height);
    });
    nt.observe(w), Bi(w.clientWidth, w.clientHeight);
    const kn = S.current.free?.current, io = kn ? new ResizeObserver(() => {
      w.clientWidth === E.lastW && w.clientHeight === E.lastH && vn(!1);
    }) : null;
    kn && io?.observe(kn), E.watch = (he) => io?.observe(he);
    const Pc = E.report = () => {
      E.camTimer = null, E.controls && S.current.onCamera?.({
        position: E.camera.position.toArray(),
        target: E.controls.target.toArray()
      });
    }, ro = () => {
      E.before && (E.before = null, S.current.onTurned?.());
    }, Dc = () => {
      E.render(!0), !(E.quiet || !E.part && !E.sketch) && (E.touched = !0, ee(null), ro(), E.camTimer && clearTimeout(E.camTimer), E.camTimer = setTimeout(Pc, 250));
    };
    E.controls?.addEventListener("change", Dc);
    function wg(he) {
      if (!E.controls || !(E.part || E.sketch)) return;
      const be = _n(E), qe = be.position.clone().sub(be.target);
      E.controls.stopMotion(), E.quiet = !0, tr(E), he && !yc(E) ? Sr(E.camera, E.controls, E.box, qe) : xc(E), qa(E), E.quiet = !1, E.touched = !0, ee(null), ro(), Si(E, be, E.report);
    }
    const Lc = () => {
      E.hand = !0, E.nudgeRaf && (cancelAnimationFrame(E.nudgeRaf), E.nudgeRaf = 0, E.quiet = !1, ro());
    }, Rc = () => {
      E.hand = !!E.controls?.hasPointer() || !!an?.holds();
    };
    E.controls?.addEventListener("start", Lc), E.controls?.addEventListener("end", Rc);
    const Ic = new MutationObserver(() => {
      L.background = new we(Ni().stage), E.plate && En(E, E.plateSize), E.sketch && w4(E.sketch), us(E, E.previewing || S.current.trail ? S.current.playback : void 0, S.current.trail), ye.tint(), E.render();
    });
    return Ic.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Ic.disconnect(), nt.disconnect(), io?.disconnect(), E.freeRaf && cancelAnimationFrame(E.freeRaf), E.outline?.dispose(), E.raf && cancelAnimationFrame(E.raf), E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.camTimer && (clearTimeout(E.camTimer), Pc()), E.generation++, E.targetGeneration++;
      for (const he of [E.rims, E.ruler, E.picks, E.hover, E.trail]) Me(he);
      E.controls?.removeEventListener("change", Dc), E.controls?.removeEventListener("start", Lc), E.controls?.removeEventListener("end", Rc), on?.(), an?.leave(), E.controls?.dispose(), He.dispose(), ye.dispose(), Ka(E);
      for (const he of X.children) Me(he);
      Yi(E), ds(E), E.part && Me(E.part), E.sketch && Me(E.sketch), E.change && Me(E.change), E.ghost && (E.ghost.geometry.dispose(), E.ghost.material.dispose()), E.plate && Me(E.plate), Ge?.removeEventListener("webglcontextrestored", $i), E.renderer && A0(E.renderer), delete w.__nurbViewer, A.current = null;
    };
  }, []), $(() => {
    const w = A.current;
    if (!w || !w.controls) return;
    const L = ++w.generation;
    Yi(w);
    const I = () => {
      w.part && (w.root.remove(w.part), w.ghost && w.part.remove(w.ghost), Me(w.part), w.part = null, w.localBox = null);
    };
    if (!t && !e.comparison) {
      kf(w), I(), _i(w, null), sn(w, null), w.pieces = 0, S.current.onPieces?.([]), En(w, S.current.bed), Sf(w), w.cut.detach(), Ui(w, [], null, null), Rn(w, S.current.section);
      return;
    }
    const H = new Bc();
    (e.comparison ? H.parseAsync(Uint8Array.from(atob(e.comparison.glb), (j) => j.charCodeAt(0)).buffer, "") : H.loadAsync(t)).then((j) => {
      if (L !== w.generation) {
        Me(j.scene);
        return;
      }
      const Z = j3(j.scene, w.plane, Ae), ue = w.stands;
      if (w.stands = S.current.inUse && j.asset?.extras?.stands || null, w.stands ? (U3(Z, w.stands), w.root.quaternion.copy(_3(w.stands))) : ue && w.root.quaternion.setFromUnitVectors(new D(...S.current.up ?? [0, 0, 1]).normalize(), new D(0, 0, 1)), w.root.updateMatrixWorld(!0), w.loaded = L, w.loadedUrl = t ?? void 0, !Z.children.length) {
        I(), Me(Z), w.cut.detach(), Ui(w, [], null, null), Rn(w, S.current.section);
        return;
      }
      kf(w);
      const ce = w.part;
      ce && w.ghost && ce.remove(w.ghost), w.ghost && Z.add(w.ghost), Go(Z, Ko(S.current)), S.current.comparison && Nf(Z, S.current.comparison.layer), w.hardware = S.current.hardware ?? !0, S.current.seeThrough && Oo(Z, !0), w.root.add(Z, w.rims), w.part = Z, w.localBox = w6(Z), _i(w, null), sn(w, null);
      const xe = Z3(Z);
      w.pieces = xe.length, qo(w, Z, S.current.hiddenPieces ?? []), Mf(w, S.current.camera), jo(w, S.current.explode ?? 0, S.current.up), w.posed = "", Wo(w, S.current.playback, { ...S.current, section: null }), us(w, S.current.playback, S.current.trail), S.current.onPieces?.(xe), Re((Ge) => Ge + 1), En(w, S.current.bed), Cf(w, S.current.purge, T), N.current = S.current.camera ?? null, _i(w, S.current.change), w.cut.detach(), Rn(w, S.current.section), Ho(w, S.current), Ui(w, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges);
      const He = w.sketch;
      _o(w, S.current.sketch, null);
      const ye = ce && He ? new pe().add(ce, He) : ce ?? He;
      ye && (w.root.add(ye), Uo(w, ye, Z, !!S.current.instantSwap));
      const { inside: E } = S.current;
      E && E !== "soon" ? Af(w, E) : ds(w), S.current.follow && (bf(w, !0), vf(w, S.current.follow, S.current.onTurned)), w.render();
    }).catch((j) => {
      if (L !== w.generation) return;
      _i(w, S.current.change), S.current.comparison?.failed();
      const Z = w.sketch;
      _o(w, S.current.sketch, null), Uo(w, Z, w.sketch, !0), w.render(), console.warn(`ViewerIsland: could not load ${t}`, j);
    });
  }, [t, e.comparison?.glb]), $(() => {
    const w = A.current;
    !w || !e.comparison || (Nf(w.part, e.comparison.layer), w.render());
  }, [e.comparison?.layer]), $(() => {
    const w = A.current;
    if (!w) return;
    const { sketch: L } = S.current;
    if (t && w.loaded !== w.generation || !L && !w.sketch) return;
    Yi(w);
    const I = w.sketch;
    _o(w, L, S.current.camera), w.part || En(w, S.current.bed), Uo(w, I, w.sketch, !1), w.render();
  }, [e.sketch?.id]);
  const et = JSON.stringify(e.change ?? null);
  $(() => {
    const w = A.current;
    !w || t && w.loaded !== w.generation || !e.change && !w.change || (_i(w, e.change), w.render());
  }, [et]);
  const tt = (i ?? [0, 0, 0]).join(",");
  $(() => {
    const w = A.current;
    if (!w || !w.controls) return;
    const L = ++w.targetGeneration;
    if (w.ghost && (w.ghost.parent?.remove(w.ghost), w.ghost.geometry.dispose(), w.ghost.material.dispose(), w.ghost = null), !n) {
      w.render();
      return;
    }
    new Bc().loadAsync(n).then((I) => {
      if (L !== w.targetGeneration) {
        Me(I.scene);
        return;
      }
      const H = a6(I.scene);
      if (!H) return;
      H.attributes.normal || H.computeVertexNormals();
      const X = new re(
        H,
        new Ut({
          color: Ae.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: St,
          clippingPlanes: [w.plane]
        })
      );
      X.name = "target";
      const j = tt.split(",").map(Number);
      X.position.set(j[0], j[1], j[2]), w.ghost = X, w.part?.add(X), w.render();
    }).catch(() => {
    });
  }, [n, tt]), it(() => {
    const w = A.current;
    w && Ho(w, S.current);
  }, [t, e.holes, e.activeSize]), it(() => {
    P.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Nt = e.follow?.id;
  it(() => {
    const w = A.current;
    w && bf(w, !!Nt);
  }, [Nt]);
  const Et = O(e.posedBy);
  it(() => {
    const w = A.current;
    if (!w) return;
    const L = w.loadedUrl === t ? e.playback : void 0, I = Et.current !== e.posedBy;
    I && !Et.current && (w.recut = w.cut.keep()), I && !e.posedBy && (w.recut?.(), w.recut = null), Et.current = e.posedBy, Wo(w, L, I ? { ...S.current, section: null } : S.current), us(w, L, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), it(() => {
    const w = A.current;
    w && L0(w, e.measurement);
  }, [e.measurement]), it(() => {
    const w = A.current;
    w && R0(w, e.selected);
  }, [e.selected]), $(() => {
    const w = A.current;
    w && !e.measuring && Ln(w, null);
  }, [e.measuring]), $(() => {
    const w = A.current;
    !w || w.loaded !== w.generation || Ui(w, r ?? [], o, s);
  }, [r, o, s]), $(() => {
    const w = A.current;
    w && (Go(w.part, g), w.render());
  }, [g]), $(() => A.current?.render(!0), [e.motionHandles]), $(() => {
    const w = A.current;
    w && (w.hardware = e.hardware ?? !0, Vi(w), w.render());
  }, [e.hardware]), $(() => {
    const w = A.current;
    w && (w.floorGrid = e.floorGrid ?? !0, w.openFloor = !!e.openFloor, w.keptClear = e.keptClear, w.tower = e.tower, w.floorGrid || Ka(w), En(w, a), Sf(w), w.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const Kn = !!e.seeThrough;
  $(() => {
    const w = A.current;
    w?.part && (Yi(w), Oo(w.part, Kn), w.render());
  }, [Kn]);
  const Yn = typeof e.inside == "string" ? e.inside : e.inside?.id;
  $(() => {
    const w = A.current;
    if (!w || t && w.loaded !== w.generation) return;
    const { inside: L } = S.current;
    if (L && L !== "soon") return Af(w, L);
    if (!(!w.controls || !w.inside && !w.outside)) {
      if (ds(w), w.part && (Oo(w.part, !!S.current.seeThrough), qo(w, w.part, S.current.hiddenPieces ?? []), Go(w.part, Ko(S.current))), w.outside && !L) {
        const I = _n(w);
        w.quiet = !0, w.camera.position.copy(w.outside.position), w.controls.target.copy(w.outside.target), w.controls.update(), w.quiet = !1, w.outside = null, Si(w, I);
      }
      w.render();
    }
  }, [Yn]);
  const ht = O(d);
  $(() => {
    const w = A.current, L = ht.current;
    ht.current = d, !(!w || d === void 0 || d === L || w.before) && g6(w);
  }, [d]), $(() => {
    const w = A.current;
    w && Cf(w, f, T);
  }, [f, a?.[0], a?.[1]]), $(() => {
    let w = null;
    const L = () => {
      x(!0), w && clearTimeout(w), w = setTimeout(() => x(!1), e6);
    };
    return window.addEventListener("nurb:gridfinity", L), () => {
      window.removeEventListener("nurb:gridfinity", L), w && clearTimeout(w);
    };
  }, []), $(() => {
    const w = A.current;
    w && (w.pitch = b ? J4 : mf, En(w, S.current.bed), w.render());
  }, [b]);
  const Fi = (l ?? [0, 0, 1]).join(",");
  $(() => {
    const w = A.current;
    if (!w) return;
    const L = new D(...Fi.split(",").map(Number)).normalize();
    w.root.quaternion.setFromUnitVectors(L, new D(0, 0, 1)), w.root.updateMatrixWorld(!0), w.part && (Mf(w, S.current.camera), jo(w, w.explode, S.current.up), En(w, S.current.bed), Rn(w, S.current.section), Ho(w, S.current), Ui(w, S.current.findings ?? [], S.current.highlight, S.current.sharpEdges)), w.render();
  }, [Fi]), $(() => {
    const w = A.current;
    if (w) {
      w.measured.length && w.explode !== (p ?? 0) && S.current.onMeasure?.(null), jo(w, p ?? 0, S.current.up), !p && w.loadedUrl === t && Wo(w, S.current.playback, { ...S.current, section: null });
      for (const L of w.picks.children) L.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), $(() => {
    const w = A.current;
    w && Rn(w, c);
  }, [c]);
  const Xn = e.screen ? JSON.stringify(e.screen) : null;
  $(() => {
    const w = A.current, L = Xn && w?.part ? P4(w.part, JSON.parse(Xn)) : null;
    if (!(!w || !L))
      return w.render(!0), () => {
        L(), A.current === w && w.render(!0);
      };
  }, [Xn, K]);
  const Pt = e.flow ?? null;
  $(() => {
    const w = A.current, L = Pt && w?.part ? T4(w.part, Pt) : null;
    if (!w || !L || !Pt) return;
    let I = 0;
    const H = performance.now(), X = qn(), j = () => {
      L(X ? 1.01 : Math.min((performance.now() - H) / (Pt.seconds * 1e3), 1) * 1.01), w.render(), !X && performance.now() - H < Pt.seconds * 1e3 && (I = requestAnimationFrame(j));
    };
    j();
    const Z = setTimeout(() => {
      L(0), w.render();
    }, Pt.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(I), clearTimeout(Z), L(0), A.current === w && w.render();
    };
  }, [Pt?.key]);
  const mg = (e.hiddenPieces ?? []).join(",");
  $(() => {
    const w = A.current;
    w?.part && (qo(w, w.part, S.current.hiddenPieces ?? []), Rn(w, S.current.section));
  }, [mg]), $(() => {
    const w = A.current;
    w && vf(w, S.current.follow, S.current.onTurned);
  }, [Nt]), it(() => {
    const w = A.current;
    w && (Ef(w, e.piece?.index, B.current), w.render());
  }, [e.piece]);
  const Ac = !!e.onPick || !!e.measuring;
  $(() => {
    const w = A.current;
    w && Ac && sn(w, null);
  }, [Ac]), $(() => {
    const w = A.current;
    if (!w || !(w.part || w.sketch) || !u || o6(u, N.current) || (N.current = u, w.before)) return;
    w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !0;
    const L = pc(w, u, w.box);
    w.quiet = !1, L && w.render();
  }, [u]);
  function gg(w) {
    const L = A.current;
    if (!(!L?.controls || !(L.part || L.sketch))) {
      if (L.nudgeRaf && cancelAnimationFrame(L.nudgeRaf), L.nudgeRaf = 0, L.quiet = !1, L.controls.stopMotion(), tr(L), w === "home")
        I0(L);
      else {
        const I = L.camera.position.distanceTo(L.controls.target);
        L.box.getCenter(L.controls.target), L.camera.position.fromArray(w), w[0] === 0 && w[1] === 0 && (L.camera.position.y = -1e-6), L.camera.position.setLength(I).add(L.controls.target), L.controls.update();
      }
      qa(L);
    }
  }
  function yg(w) {
    const L = A.current;
    if (!L?.controls || !L.part) return;
    const I = { position: L.camera.position.clone(), target: L.controls.target.clone() };
    L.controls.stopMotion(), tr(L);
    const { position: H, target: X } = N0(w, L.part, L.camera);
    L.quiet = !0, L.camera.position.copy(H), L.controls.target.copy(X), L.controls.update(), L.quiet = !1, L.touched = !0, L.before && (L.before = null, S.current.onTurned?.()), Si(L, I, () => {
      ee(w.name), L.report();
    }), L.render(!0);
  }
  function Tc() {
    const w = A.current;
    w?.before && (w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !1, w.before = null, S.current.onTurned?.());
  }
  const zi = (w, L) => {
    const I = k.current?.getBoundingClientRect();
    if (!I?.width || !I.height) return null;
    const H = new Jg();
    return H.setFromCamera(
      new At((w.clientX - I.left) / I.width * 2 - 1, -((w.clientY - I.top) / I.height) * 2 + 1),
      L.camera
    ), H;
  };
  function Nr(w, L, I, H = !1, X = I) {
    const j = (w.part?.children ?? []).filter((E) => E.isMesh && E.visible), Z = (E) => !w.cut.on || w.plane.distanceToPoint(E.point) >= 0, ue = L.intersectObjects(j.filter((E) => !ct(E.name)), !1).find(Z), ce = X ? L.intersectObjects(j.filter((E) => E.name === "context"), !1).find(Z) : void 0, xe = ce && (!ue || ce.distance < ue.distance) ? ce : ue, He = (E) => 2 * Math.tan(Le.degToRad(w.camera.fov / 2)) * E / (w.free.height || w.lastH || 1);
    if (w.part && !w.cut.on) {
      const E = FM(L.ray.clone().applyMatrix4(w.part.matrixWorld.clone().invert()), j.filter((on) => !ct(on.name)));
      if (E && (!xe || xe.distance > E.far && E.found.feature.across < He(E.far) * 40)) return E.found;
    }
    if (!xe?.face || xe.faceIndex == null) return null;
    const ye = He(w.camera.position.distanceTo(xe.point));
    return fr(xe.object, xe.faceIndex, xe.object.worldToLocal(xe.point.clone()), xe.face.normal, I ? ye * (H ? 14 : 7) : 0, xe === ue ? "part" : "object");
  }
  function Cc(w, L, I) {
    const H = I ?? Nr(w, L, !1, !1, !0);
    if (!H) return null;
    const X = H.feature.on === "object" || ["spot", "curved"].includes(H.feature.kind), j = X ? VM(H) : H, Z = X ? [j] : zM(j, w.part.children.filter((ce) => ce.isMesh && !ct(ce.name))), ue = `${j.mesh.uuid}:${j.shape.slice(0, 9).join()}`;
    return w.chosen = { id: ue, found: Z }, { ...j.feature, id: ue, count: Z.length };
  }
  function xg(w, L, I) {
    if (Nr(w, L, !1)?.feature.kind === "hole") return null;
    const H = (w.part?.children ?? []).filter((ue) => ue.isMesh && ue.visible && !ct(ue.name)), X = (w.part?.children ?? []).filter((ue) => ue.isMesh && ue.visible && ue.name === "context"), j = L.intersectObjects([...H, ...X], !1).find((ue) => !w.cut.on || w.plane.distanceToPoint(ue.point) >= 0);
    if (!j?.face || j.faceIndex == null || j.object.name === "context") return null;
    const Z = 2 * Math.tan(Le.degToRad(w.camera.fov / 2)) * w.camera.position.distanceTo(j.point) / (w.free.height || w.lastH || 1);
    return YM(H, j.object, j.faceIndex, j.object.worldToLocal(j.point.clone()), j.face.normal, Z * (I ? 14 : 7));
  }
  function Nc(w, L) {
    const I = (w.part?.children ?? []).filter((j) => j.isMesh && j.visible && !ct(j.name)), H = L.intersectObjects(I, !1)[0];
    if (!H?.face) return;
    const X = H.object.userData.piece?.index;
    return ZM(I.filter((j) => j.userData.piece?.index === X), {
      mesh: H.object,
      point: H.object.worldToLocal(H.point.clone()),
      normal: H.face.normal
    });
  }
  function Ec(w, L) {
    const I = S.current.playback;
    if (!I || !L || !w.part || w.loadedUrl !== t || w.loaded !== w.generation) return;
    const H = L.intersectObjects(w.part.children.filter((Z) => Z.visible && Z.isMesh), !1).find((Z) => !w.cut.on || w.plane.distanceToPoint(Z.point) >= 0), X = H?.object.userData.piece;
    if (!H || !X) return;
    const j = I.tracks.findIndex((Z) => Z.pieces.includes(X.index));
    if (j >= 0) return { index: j, piece: X, point: H.point };
  }
  const sn = (w, L, I, H = "") => {
    const X = ne.current, j = k.current?.getBoundingClientRect();
    if (X && j && L && I) {
      X.textContent = oc(L) + H;
      const Z = Math.min(I.clientX - j.left + 14, j.width - X.offsetWidth - 8), ue = Math.min(I.clientY - j.top + 14, j.height - X.offsetHeight - 8);
      X.style.transform = `translate(${Z}px, ${ue}px)`, X.style.visibility = "visible";
    } else X && (X.style.visibility = "hidden");
    k.current && (k.current.style.cursor = L ? "pointer" : ""), !(L === w.lit || !w.part) && (w.lit = L, sM(w.part, L), w.render(!0));
  };
  return /* @__PURE__ */ M(
    "div",
    {
      ref: k,
      className: q("chrome relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onPointerDown: (w) => {
        const L = A.current, I = S.current.playback;
        if (P.current = null, C.current = w.isPrimary === !1 || L?.controls?.enabled === !1 ? null : [w.clientX, w.clientY], !C.current || !I || !L?.part || w.target !== L.renderer?.domElement || w.button !== 0 || w.shiftKey || w.ctrlKey || w.metaKey) return;
        const H = Ec(L, zi(w, L));
        if (!H) return;
        L.controls?.stopMotion();
        const X = I.tracks[H.index], { width: j, height: Z } = w.currentTarget.getBoundingClientRect();
        P.current = {
          id: w.pointerId,
          origin: new At(w.clientX, w.clientY),
          index: H.index,
          active: !1,
          start: X === I.track ? I.frame : X.positions.indexOf(X.at),
          path: gM(X, H.piece.index, H.point, L.part, L.camera, j, Z)
        };
      },
      onLostPointerCapture: () => {
        P.current = null;
      },
      onPointerCancel: () => {
        P.current = C.current = null;
      },
      onPointerMove: (w) => {
        const L = A.current, I = P.current, { onPiece: H, onPick: X, playback: j } = S.current;
        if (I && j && I.id === w.pointerId) {
          const ce = new At(w.clientX, w.clientY).sub(I.origin);
          if (!I.active) {
            if (ce.length() <= 5) return w.stopPropagation();
            if (C.current = null, L && sn(L, null), Math.abs(ce.cross(I.path)) > Math.abs(ce.dot(I.path))) {
              P.current = null;
              return;
            }
            I.active = !0, w.currentTarget.style.cursor = "grabbing";
          }
          w.stopPropagation();
          const xe = j.tracks[I.index], He = xe.positions.length - 1, ye = Math.round(ce.dot(I.path) / I.path.lengthSq() * He);
          Tc(), j.seek(xe, Math.max(0, Math.min(He, I.start + ye)), !0);
          return;
        }
        if (S.current.onSide) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const ce = zi(w, L);
          return Ln(L, ce && Nc(L, ce) || null);
        }
        if (S.current.measuring) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const ce = zi(w, L);
          return Ln(L, ce && Nr(L, ce, !0));
        }
        if (!L?.part || !L.pieces || !H && !j || X || w.buttons) return;
        const Z = zi(w, L), ue = Ec(L, Z);
        ue ? (sn(L, ue.piece.part || null, w, " · Drag to move"), w.currentTarget.style.cursor = "grab") : sn(L, Z && H && $d(L.part, Z, L.plane, L.cut.on)?.part || null, w);
      },
      onPointerLeave: () => {
        const w = A.current;
        w && (sn(w, null), Ln(w, null));
      },
      onPointerUp: (w) => {
        P.current && (w.currentTarget.style.cursor = ""), P.current = null;
        const L = C.current;
        C.current = null;
        const I = A.current, { onHighlight: H, onPick: X, onPiece: j, measuring: Z, onMeasure: ue, onSelect: ce, onSide: xe, onHand: He } = S.current;
        if (!L || !I || !H && !X && !j && !Z && !ce && !xe || Math.hypot(w.clientX - L[0], w.clientY - L[1]) > 5) return;
        const ye = zi(w, I);
        if (!ye) return;
        if (xe) {
          if (w.button !== 0 || I.loaded !== I.generation) return;
          const Ne = Nc(I, ye);
          return Ne === void 0 ? void 0 : (Ln(I, null), xe(Ne && { normal: Ne.feature.normal, piece: Ne.feature.piece }));
        }
        if (Z) {
          if (w.button !== 0 || I.loaded !== I.generation) return;
          const Ne = Nr(I, ye, !0, w.pointerType === "touch");
          if (!Ne) return;
          I.measured = I.measured.length === 1 ? [I.measured[0], Ne] : [Ne], Ln(I, null), ue?.(UM(I.measured[0], I.measured[1], I.explode > 0 || I.previewing));
          return;
        }
        if (X) {
          if (w.button !== 0 || I.loaded !== I.generation) return;
          const Ne = (I.part?.children ?? []).filter((nt) => nt.isMesh && nt.visible), Er = (nt) => !I.cut.on || I.plane.distanceToPoint(nt.point) >= 0, Bi = ye.intersectObjects(Ne.filter((nt) => !ct(nt.name)), !1).find(Er), vn = Bi ?? ye.intersectObjects(Ne.filter((nt) => nt.name === "context"), !1).find(Er);
          if (vn?.face) {
            const nt = vn.object.worldToLocal(vn.point.clone()), kn = vn.face.normal;
            X({ point: [nt.x, nt.y, nt.z], normal: [kn.x, kn.y, kn.z], on: Bi ? "part" : "object" });
          }
          return;
        }
        const E = I.marks.visible ? ye.intersectObjects(I.glows, !1).find((Ne) => !I.cut.on || I.plane.distanceToPoint(Ne.point) >= 0) : void 0, Ge = w.shiftKey;
        if (E && !Ge) {
          H?.(E.object.userData.finding);
          return;
        }
        const on = j && I.part ? $d(I.part, ye, I.plane, I.cut.on) : null, an = He && w.button === 0 && I.loaded === I.generation ? xg(I, ye, w.pointerType === "touch") : null;
        He?.(!Ge && an?.spot || null, on);
        const $i = an?.spot.kind === "round" ? an.found : void 0;
        if (on && j && !Ge) {
          sn(I, null), j(on, I.loaded === I.generation ? Cc(I, ye, $i) : null);
          return;
        }
        if (j?.(null), ce && w.button === 0 && I.loaded === I.generation) {
          const Ne = Cc(I, ye, $i);
          (Ne || !Ge) && ce(Ne, Ge);
        }
        H?.(null);
      },
      children: [
        le.map((w, L) => /* @__PURE__ */ h(
          "div",
          {
            ref: (I) => {
              R.current[L] = I;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (I) => I.stopPropagation(),
            onPointerUp: (I) => I.stopPropagation(),
            children: w.node
          },
          w.key
        )),
        Je.some((w) => w.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: Je.map((w, L) => /* @__PURE__ */ M("g", { ref: (I) => {
          oe.current[L] = I;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, w.key)) }) : null,
        Je.map((w, L) => /* @__PURE__ */ h(
          "div",
          {
            ref: (I) => {
              F.current[L] = I;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (I) => I.stopPropagation(),
            onPointerUp: (I) => I.stopPropagation(),
            onWheel: (I) => k.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", I.nativeEvent)),
            children: w.node
          },
          w.key
        )),
        e.rulers?.length ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: e.rulers.map((w, L) => /* @__PURE__ */ M("g", { ref: (I) => {
          bn.current[L] = I;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, w.key)) }) : null,
        e.rulers?.map((w, L) => /* @__PURE__ */ h("div", { ref: (I) => {
          Ft.current[L] = I;
        }, className: "pointer-events-none absolute top-0 left-0 z-10", style: { visibility: "hidden" }, children: w.node }, w.key)),
        e.piece ? /* @__PURE__ */ h(
          "div",
          {
            ref: B,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (w) => w.stopPropagation(),
            onPointerUp: (w) => w.stopPropagation(),
            onPointerMove: (w) => w.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        J.map(({ text: w }, L) => /* @__PURE__ */ h(
          "div",
          {
            ref: (I) => {
              wt.current[L] = I;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: w
          },
          w
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((w, L) => w.run ? null : /* @__PURE__ */ h(
          RM,
          {
            ref: (I) => {
              _.current[L] = I;
            },
            track: w,
            frame: w === e.playback.track ? e.playback.frame : w.positions.indexOf(w.at),
            path: () => A.current ? D0(A.current, w) : [],
            onSeek: (I) => {
              Tc(), S.current.playback?.seek(w, I, !0);
            }
          },
          L
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          Z4,
          {
            ref: U,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const w = A.current;
              return w ? w.cut.handle(w.camera, w.lastW, w.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ h(
          "div",
          {
            ref: ne,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ M(
          "div",
          {
            className: q("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              b && e.floorGrid !== !1 && /* @__PURE__ */ h("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ M("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ h("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ h(
                h4,
                {
                  cube: v,
                  snap: gg,
                  views: e.views,
                  at: Ce,
                  onView: yg,
                  onSave: e.onSaveView && t ? async (w) => {
                    const L = A.current;
                    !L?.controls || !L.part || (await e.onSaveView?.(Q4(w, L.part, L.camera, L.controls.target)), ee(w));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (w) => {
                    await e.onRemoveView?.(w), ee(null);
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
const In = [
  { smooth: !0, thin: !1, plain: !1, shadow: !0, pixels: 1 / 0 },
  { smooth: !1, thin: !0, plain: !1, shadow: !0, pixels: 13e5 },
  { smooth: !1, thin: !0, plain: !0, shadow: !1, pixels: 6e5 }
], [V0, N6] = [40, 120], E6 = /swiftshader|llvmpipe|softpipe|basic render|software/i;
let _r;
function P6() {
  if (_r !== void 0) return _r;
  const e = document.createElement("canvas").getContext("webgl2"), t = e?.getExtension("WEBGL_debug_renderer_info");
  return _r = !!t && E6.test(String(e.getParameter(t.UNMASKED_RENDERER_WEBGL))), e?.getExtension("WEBGL_lose_context")?.loseContext(), _r;
}
let Pf = 0;
const Df = /* @__PURE__ */ new Map();
async function D6(e, t) {
  const n = Df.get(e);
  if (n !== void 0) return In[n];
  const i = In.length - 1;
  for (let r = P6() ? i : Pf; r <= i; r++) {
    const o = await t(In[r]);
    if (o === null) return In[r];
    if (!(o > (r < i ? V0 : N6)))
      return Pf = r, Df.set(e, r), In[r];
  }
  return null;
}
const me = (e) => new D(e[0], e[1], e[2]);
function F0(e, t, n, i) {
  const r = (o, s, a) => 3 * (1 - o) * (1 - o) * o * s + 3 * (1 - o) * o * o * a + o * o * o;
  return (o) => {
    if (o <= 0) return 0;
    if (o >= 1) return 1;
    let [s, a] = [0, 1];
    for (let l = 0; l < 22; l++) {
      const c = (s + a) / 2;
      r(c, e, n) < o ? s = c : a = c;
    }
    return r((s + a) / 2, t, i);
  };
}
const jt = F0(0.65, 0, 0.35, 1), ui = F0(0.23, 1, 0.32, 1), Yo = (e) => e, ie = (e, t, n) => Le.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class L6 {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = me(t.about), this.rows = t.way.map(({ off: s, turn: a, give: l }) => ({ off: me(s), turn: a ? new mt().setFromAxisAngle(me(a).normalize(), a[3]) : new mt(), give: l ?? 0 }));
    const { rows: i, at: r, stops: o } = this;
    for (let s = 1; s < i.length; s++) r.push(r[s - 1] + i[s].off.distanceTo(i[s - 1].off) + n * i[s].turn.angleTo(i[s - 1].turn));
    this.long = r[r.length - 1], this.axis = i[0].off.clone().normalize();
    for (let s = 1; s < i.length - 1; s++) {
      const [a, l, c] = i.slice(s - 1, s + 2);
      (a.turn.angleTo(c.turn) > 1e-4 || l.off.clone().sub(a.off).normalize().dot(c.off.clone().sub(l.off).normalize()) < 0.999) && o.push(r[s]);
    }
    o.push(this.long);
  }
  /** Where it is once it has gone this far. */
  pose(t) {
    const { rows: n, at: i, part: r } = this;
    let o = Math.min(1, n.length - 1);
    for (; o < n.length - 1 && i[o] < t; ) o++;
    const [s, a] = [n[Math.max(o - 1, 0)], n[o]], l = o ? ie(t, i[o - 1], i[o]) : 1, c = s.off.clone().lerp(a.off, l), u = s.turn.clone().slerp(a.turn, l);
    return r.pitch ? u.setFromAxisAngle(this.axis, 2 * Math.PI * Math.min(c.dot(this.axis), r.threaded ?? 0) / r.pitch) : r.kind === "screw" && r.held && u.setFromAxisAngle(this.axis, Math.min(c.length() / r.held, 1) * 6 * Math.PI), { off: c, turn: u, give: Le.lerp(s.give, a.give, l) };
  }
  /** When it is where: each stretch eased by itself, and the last bit by what holds it. One that somebody has `known` for a while is turned in quicker. */
  plan(t, n = !1) {
    const i = [];
    let r = 0;
    const o = (p, m, g, y = jt) => {
      i.push({ t0: r, t1: r += g, from: p, to: m, ease: y });
    }, s = (p) => Le.clamp(0.55 + 0.9 * p / t, 0.55, 1.35), { kind: a, held: l, threaded: c } = this.part, { rows: u, at: d, stops: f } = this;
    for (let p = 1; p < f.length; p++) {
      const [m, g] = [f[p - 1], f[p]];
      p > 1 && (r += 0.14);
      const y = Math.max(m, g - Math.max(l ?? 0, 0.03 * t));
      if (p < f.length - 1) o(m, g, s(g - m));
      else if (a === "screw")
        o(m, y, 0.4), r += 0.04, o(y, g, n ? 0.9 : 1.3, Yo);
      else if (a === "thread") {
        const x = Math.max(m, g - (c ?? 0));
        o(m, x, 0.7), r += 0.08, o(x, g, 1.6);
      } else if (a === "heat")
        o(m, y, 0.5), r += 0.2, o(y, g, 1.3, Yo);
      else if (a === "snap" && u.some((x) => x.give)) {
        const x = u.flatMap((k, A) => k.give ? [A] : []), [b, v] = [Math.max(m, d[Math.max(x[0] - 1, 0)]), d[Math.min(x[x.length - 1] + 1, d.length - 1)]];
        o(m, b, s(b - m)), r += 0.1, o(b, v, 0.75, Yo), o(v, g, 0.16, ui);
      } else a === "press" ? (o(m, y, s(y - m)), r += 0.14, o(y, g, 0.45)) : o(m, g, s(g - m));
    }
    return { legs: i, seconds: r || (a === "there" ? 0.9 : 0.5) };
  }
}
function R6(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Le.lerp(r.from, r.to, r.ease(ie(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const I6 = (e) => {
  const [t, n] = [me(e.along), me(e.out)];
  return { ...e, at: me(e.at), along: t, out: n, side: new D().crossVectors(t, n) };
};
function O6(e, t, n) {
  const i = new D();
  for (const r of t) {
    i.copy(e).sub(r.at);
    const [o, s] = [r.deep * n, i.dot(r.along)];
    if (r.kind === "ring") {
      i.addScaledVector(r.along, -s);
      const u = i.length();
      Math.abs(u - r.long / 2) < 5 && e.addScaledVector(i, o * Le.clamp(1 - s / r.reach, 0, 1.3) / Math.max(u, 1e-9));
      continue;
    }
    const [a, l] = [i.dot(r.out), i.dot(r.side)];
    if (!(a > -r.thick - 0.06 && a < r.deep + 0.2 && Math.abs(l) < r.wide / 2 + 0.3)) continue;
    let c;
    if (r.kind === "bow") c = (1 - Math.min(Math.abs(s) / (r.long / 2), 1) ** 2) ** 2;
    else {
      if (s >= r.long * 1.5) continue;
      {
        const u = Le.clamp(s / r.long, 0, 1);
        c = u * u * (3 - u) / 2 + 1.5 * Math.max(s / r.long - 1, 0);
      }
    }
    e.addScaledVector(r.out, -c * o);
  }
  return e;
}
function V6(e, t) {
  if (!e) return 0.62;
  if (e.over !== t.over) return 1.2;
  const n = ({ box: o }) => me(o[0]).add(me(o[1])).multiplyScalar(0.5), i = ({ box: o }) => Math.max(me(o[0]).distanceTo(me(o[1])) / 2, 1e-6), r = Math.acos(Le.clamp(me(e.toward).normalize().dot(me(t.toward).normalize()), -1, 1));
  return Le.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
const F6 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), z6 = 4, Un = ["screw", "heat"];
function $6(e, t, n) {
  const i = e.looks.flatMap((f, p) => {
    const m = e.parts.filter(({ part: g }) => g.group === p).map((g) => ({ ...g, box: f.box }));
    return m.length ? [{ look: f, items: m }] : [];
  }), r = ({ look: f }) => me(f.toward).normalize(), o = (f, p) => f.items[0].part.kind === p.items[0].part.kind && f.items[0].part.name === p.items[0].part.name && f.look.over === p.look.over, s = (f) => {
    const p = f.map((y) => f.filter((x) => r(y).dot(r(x)) > 0.9).length), { look: m } = f[p.indexOf(Math.max(...p))], g = (y, x) => [0, 1, 2].map((b) => x(...f.map((v) => v.look.box[y][b])));
    return { look: { ...m, box: [g(0, Math.min), g(1, Math.max)], pale: [...new Set(f.flatMap((y) => y.look.pale ?? []))] }, items: f.flatMap(({ items: y }) => y) };
  }, a = [];
  for (let f = 0; f < i.length; ) {
    let p = f + 1;
    for (; p < i.length && o(i[f], i[p]); ) p++;
    if (p - f <= z6) for (p = f + 1; p < i.length && o(i[f], i[p]) && r(i[f]).dot(r(i[p])) > 0.9; ) p++;
    a.push(p - f > 1 ? s(i.slice(f, p)) : i[f]), f = p;
  }
  if (!t) return a;
  const l = a.filter(({ items: f }) => f.every(({ part: p }) => Un.includes(p.kind))), c = a[a.indexOf(l[0]) - 1], u = n && !!c && a.slice(a.indexOf(c) + 1).every((f) => l.includes(f) && f.look.over === c.look.over && r(f).dot(r(c)) > 0);
  if (!l.length || !u && l.length < 2 && (!c || c.look.over === l[0].look.over)) return a;
  const d = !u && l.filter((f) => !c || f.look.over === c.look.over).sort((f, p) => p.items.length - f.items.length)[0];
  return d ? a.flatMap((f) => f === d ? [{ look: f.look, items: [...f.items, ...l.filter((p) => p !== d).flatMap(({ items: p }) => p)] }] : l.includes(f) ? [] : [f]) : a.flatMap((f) => f === c ? [{ look: f.look, items: [...f.items, ...l.flatMap(({ items: p }) => p.map((m) => ({ ...m, later: !0 })))] }] : l.includes(f) ? [] : [f]);
}
const fs = 0.7, z0 = 0.3, B6 = (e, t) => Un.includes(e.part.kind) && Un.includes(t.part.kind) && e.way.axis.dot(t.way.axis) > 0.999;
function j6(e, t, n, i, r = !1, o = !1) {
  let s = 0;
  const a = [];
  return $6(e, r, o).forEach(({ look: l, items: c }, u) => {
    const d = s, f = V6(n, l);
    n = l;
    const p = c.some(({ part: A }) => A.glue?.length) ? [d + f * 0.8, d + f * 0.8 + 0.6] : null, m = p ? p[1] + (i ? 0.2 : 1.2) : d + f + (i ? 0.2 : 0.5), g = new Set(c.filter(({ later: A }) => !A).map(({ part: A }) => A.group)).size > 1, x = g || c.length > 1 && ["screw", "heat", "press"].includes(c[0].part.kind) && !(e.first && u === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / c.length) : 0, b = [];
    let v = 0;
    const k = c.map(({ part: A, way: P, box: C, later: N }, S) => {
      const { legs: T, seconds: R } = P.plan(t, r && o), F = Math.max(m + S * (N ? 0.04 : x), N ? v + 0.1 : 0, ...b.filter((V) => V.part.group !== A.group && !F6(V.box, C) && !(r && B6(V, { part: A, way: P }))).map(({ end: V }) => V));
      return b.push({ box: C, part: A, way: P, end: F + R }), N || (v = Math.max(v, F + R)), { part: A, way: P, legs: T, shown: Math.max(d + f * (e.first && u === 0 ? 0.4 : 0.7) + S * Math.min(x, 0.06), g || N ? F - 0.4 : 0), start: F, end: F + R };
    });
    s = Math.max(...k.map(({ end: A }) => A)) + (i ? 0.1 : 0.3), a.push({ look: l, from: d, until: s, travel: f, items: k, glue: p });
  }), { phases: a, seconds: s + (i ? 0.1 : fs + z0) };
}
const [W6, pr, wc] = [90, 1.1, 4.2], [Xo, _6] = [1.15, 1.5], U6 = 1.6, H6 = 40, Lf = 28, Ur = (e) => e.reduce((t, n) => t + n, 0);
function G6(e, t = W6 - pr - wc) {
  const n = (s) => e.map(({ seconds: a, again: l }) => Math.max(a / (Xo + (_6 - Xo) * Math.min(Math.max(l ? s : s - 1, 0), 1)), Math.min(a / Xo, U6)));
  if (Ur(n(0)) <= t) return n(0);
  const i = n(2);
  if (Ur(i) > t) return i.map((s) => s * t / Ur(i));
  let [r, o] = [0, 2];
  for (let s = 0; s < 40; s++) {
    const a = (r + o) / 2;
    Ur(n(a)) > t ? r = a : o = a;
  }
  return n(o);
}
function q6(e) {
  const t = e.parts.map(({ part: s }) => s).filter(({ kind: s }) => !Un.includes(s)), n = t.filter(({ kind: s }) => s !== "stick"), i = [...new Set((n.length ? n : t).map(({ name: s }) => s.split(/[,(]/)[0].trim()))].filter((s) => s && s.length <= Lf && !/^Piece [A-Z]{1,2}$/.test(s)), r = i.join(" and ");
  return (i.length > 2 ? "" : r.length > Lf ? i[0] : r).replace(/^./, (s) => s.toUpperCase());
}
const Hr = Math.tan(Le.degToRad(12)), K6 = Math.tan(Le.degToRad(0.75)), Rf = 0.3, If = 0.45, Zo = 2.2, Y6 = 0.5, X6 = [0.589, -0.631, 0.505], { lerp: di, clamp: fi } = Le, Of = /* @__PURE__ */ new WeakMap();
function Z6(e) {
  const t = Of.get(e);
  if (t) return t;
  const n = e.attributes.position, i = Array.from({ length: 60 }, (s, a) => {
    const l = 1 - (2 * a + 1) / 60, c = a * Math.PI * (3 - Math.sqrt(5));
    return [Math.sqrt(1 - l * l) * Math.cos(c), Math.sqrt(1 - l * l) * Math.sin(c), l];
  }), r = i.map(() => [-1 / 0, 0]);
  for (let s = 0, a = Math.max(1, Math.floor(n.count / 6e3)); s < n.count; s += a) {
    const [l, c, u] = [n.getX(s), n.getY(s), n.getZ(s)];
    i.forEach(([d, f, p], m) => {
      const g = d * l + f * c + p * u;
      g > r[m][0] && (r[m] = [g, s]);
    });
  }
  const o = [...new Set(r.map(([, s]) => s))].map((s) => new D().fromBufferAttribute(n, s));
  return Of.set(e, o), o;
}
function Gr(e, t, n, i = 0) {
  const r = new mt().slerpQuaternions(new mt(), new mt().setFromUnitVectors(e.dir, t.dir), n), o = (c) => di(e.room[c], t.room[c], n), s = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (s * t.room.width), l = fi(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / s))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: di(e.over, t.over, n),
    low: di(e.low, t.low, n),
    lens: di(e.lens, t.lens, n),
    scale: Math.exp(di(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: o("left"), top: o("top"), width: o("width"), height: o("height") }
  };
}
function Q6(e) {
  const t = () => e.film.map((s) => e.timeline(s, !0).seconds);
  t().reduce((s, a) => s + a, 0) > H6 && e.shorten();
  const n = t(), i = G6(e.film.map((s, a) => ({ seconds: n[a], again: e.again(s) })));
  let r = pr;
  const o = i.map((s) => {
    const a = r;
    return r += s, a;
  });
  return { rates: n.map((s, a) => s / i[a]), marks: o, end: r, seconds: r + wc };
}
async function o8(e, t, n) {
  let i = null;
  const r = (o) => i?.grade === o ? i : (i?.dispose(), i = t(o));
  try {
    const o = await D6(e, async (s) => n() ? r(s).takes() : null);
    if (o && n()) return r(o);
  } catch {
  }
  return i?.dispose(), null;
}
class J6 {
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r, o = In[0], s = Math.min(window.devicePixelRatio || 1, 2)) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.grade = o, this.sharp = s, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new gs(), this.lens = new yh(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.room = null, this.onLost = () => this.heard.lost(), this.cut = [!1, !1, !1, !1], this.frame = (c) => {
      this.raf = 0;
      const u = this.last ? Math.min((c - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = c, this.advance(u)) {
        const m = performance.now();
        this.draw(), this.spent.push(performance.now() - m), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: d, paused: f, mode: p } = this.state;
      p !== "off" && !this.raf && (d && !f || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
    }, this.film = Q6(i), i.draw(o), this.renderer = S0(o.smooth), this.renderer.setClearColor(0, 0);
    const a = this.renderer.domElement;
    a.className = "block h-full w-full", a.addEventListener("webglcontextlost", this.onLost), t.appendChild(a), t.__nurbSteps = this, this.studio = new M0(this.scene, i.dark), this.studio.furnish(this.renderer, !o.plain), this.studio.simple(this.renderer, o), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
    const l = i.told.whole;
    this.studio.cast(this.renderer, new Ve(new D(-l / 2, -l / 2, 0), new D(l / 2, l / 2, l * 0.8)), !i.hangs), this.watch = new ResizeObserver(() => this.state.mode !== "off" && this.draw()), this.watch.observe(t), this.theme = new MutationObserver(() => {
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
      this.thing.finish(Zo), this.renderer.shadowMap.needsUpdate = !0, this.eye = null, this.draw(this.whole());
      const o = t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE, 0);
      for (t.flush(); t.getSyncParameter(o, t.SYNC_STATUS) !== t.SIGNALED && !t.isContextLost(); ) await new Promise((s) => setTimeout(s, 1));
      if (t.deleteSync(o), i && (n = Math.min(n, performance.now() - r)), n <= V0) break;
    }
    return this.posed = !1, this.eye = null, document.hidden ? null : n;
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.domElement.style.opacity = "", this.renderer.setClearColor(0, 1), A0(this.renderer);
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
    this.at = fi(t, 0, this.film.seconds), this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds });
  }
  hold(t) {
    this.say({ paused: t });
  }
  /** One moment of the film for a video, without a clock. The eye takes in all that is there, and not only what moves. `draws` is false for whoever only measures. */
  still(t, n, i = !0) {
    this.room = n, this.at = fi(t, 0, this.film.seconds), this.state = { ...this.state, mode: "film", playing: !0, paused: !0, beat: this.beatAt(this.at) }, this.posed = !1, i ? this.draw() : this.aim();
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
    const { w: t, h: n } = this.size, i = [1 / 0, 1 / 0, -1 / 0, -1 / 0], r = [1 / 0, 1 / 0, -1 / 0, -1 / 0], o = new D();
    this.scene.updateMatrixWorld();
    for (const u of this.thing.root.children)
      if (!(!(u instanceof re) || "isInstancedMesh" in u || !u.visible || u.material.opacity < 0.05))
        for (const d of Z6(u.geometry)) {
          o.copy(d).applyMatrix4(u.matrixWorld).project(this.lens);
          for (const f of u.userData.beside ? [r] : [r, i])
            f[0] = Math.min(f[0], o.x), f[1] = Math.min(f[1], -o.y), f[2] = Math.max(f[2], o.x), f[3] = Math.max(f[3], -o.y);
        }
    let [s, a, l, c] = r;
    if (i[0] < i[2]) {
      const u = Math.max((i[2] - i[0]) * t, (i[3] - i[1]) * n) * 0.8;
      [s, a, l, c] = [Math.max(s, i[0] - u / t), Math.max(a, i[1] - u / n), Math.min(l, i[2] + u / t), Math.min(c, i[3] + u / n)];
    }
    return this.cut = [s > r[0], a > r[1], l < r[2], c < r[3]], { left: (s + 1) * t / 2, top: (a + 1) * n / 2, width: (l - s) * t / 2, height: (c - a) * n / 2 };
  }
  turn(t, n) {
    this.hand.home = !1, this.hand.yaw -= t * 9e-3, this.hand.pitch += n * 7e-3, this.handed();
  }
  slide(t, n) {
    this.hand.home = !1, this.hand.x += t, this.hand.y += n, this.handed();
  }
  /** Goes in or out at a point of the canvas. */
  zoom(t, n, i) {
    const { hand: r, eye: o } = this;
    if (!o) return;
    const s = fi(r.zoom * t, 0.5, 12), a = s / r.zoom, [l, c] = [o.room.left + o.room.width / 2, o.room.top + o.room.height / 2];
    r.x = n - l - (n - l - r.x) * a, r.y = i - c - (i - c - r.y) * a, r.zoom = s, r.home = !1, this.handed();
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
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? Rf : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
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
      return i.t += t, i.t < If ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: o, mode: s, seen: a } = this.state;
    if (!r || o) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (s === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
    return this.t += t * (s === "step" && a > 1 ? Y6 : 1), this.t > (s === "step" ? this.thing.timeline(this.step, !1).seconds : Zo) && this.say({ playing: !1, seen: a + 1 }), !0;
  }
  // ---- the eye ----
  live() {
    if (this.room) return this.room;
    const [t, n] = [this.host.getBoundingClientRect(), (this.region() ?? this.host).getBoundingClientRect()];
    return { left: n.left - t.left, top: n.top - t.top, width: Math.max(n.width, 40), height: Math.max(n.height, 40) };
  }
  /** Where a point of the design is once it lies on the table, turned over or on its way there. */
  onTable(t, n, i) {
    const { middle: r } = this.thing, [o, s, a] = [n * Math.PI, t.y - r.y, t.z - r.z];
    return new D(t.x - r.x, s * Math.cos(o) - a * Math.sin(o), s * Math.sin(o) + a * Math.cos(o) + r.z - i);
  }
  /** What a look has to have in the picture: what moves, and for a video all else there too. */
  taken(t, n) {
    return this.room ? { toward: n.toward, box: this.thing.whereabouts(t) } : n;
  }
  /** How the eye stands for a look: as near as everything that moves in it allows, and never nearer than a fifth of the thing. */
  seen({ toward: t, box: n }, { over: i, low: r }) {
    const o = this.live(), s = Array.from({ length: 8 }, (g, y) => this.onTable(new D(n[y & 1][0], n[y >> 1 & 1][1], n[y >> 2 & 1][2]), i ? 1 : 0, r)), a = s.reduce((g, y) => g.add(y), new D()).multiplyScalar(1 / 8), l = me(t).normalize(), c = new D(-l.y, l.x, 0).normalize(), u = new D().crossVectors(l, c), d = this.host.clientHeight || 1, [f, p] = [Hr * o.width / d, Hr * o.height / d];
    let m = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, p)));
    for (const g of s)
      g.sub(a), m = Math.max(m, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / p) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * m * Hr / d, room: o };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: X6, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
  }
  seenAs({ eye: t, room: n }) {
    const i = this.thing.box.min.z;
    return { dir: me(t.toward).normalize(), at: this.onTable(me(t.middle), 0, i), over: 0, low: i, lens: 0, scale: t.tall / n.height, room: n };
  }
  through(t, n, i, r) {
    let [o, s] = [r, r];
    const a = this.thing.timeline(t, i), l = this.whole().scale;
    for (const c of a.phases) {
      const u = jt(ie(n, c.from, c.from + c.travel));
      if (u <= 0) break;
      const d = this.seen(this.taken(t, c.look), this.thing.stood(t, a, c));
      o = u < 1 ? Gr(s, d, u, l) : d, s = d;
    }
    return o;
  }
  lastOf(t) {
    const n = this.thing.timeline(t, !0), i = n.phases[n.phases.length - 1];
    return this.seen(this.taken(t, i.look), this.thing.stood(t, n, i));
  }
  // ---- a frame ----
  /** Poses the pieces when they moved, and says how the eye stands now. */
  set() {
    const { thing: t, going: n, state: i } = this, r = !this.posed;
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return Gr(this.from, n.to, jt(ie(n.t, 0, If)));
    const o = (a) => ({ all: new Set(t.after(a)), fresh: new Set(a.parts.flatMap(({ part: l }) => l.objects)), wires: a.wires.after }), s = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), wires: t.told.laid ?? [], own: !0 };
    if (i.mode === "film") {
      const { marks: a, rates: l, end: c } = this.film, u = this.beatAt(this.at), d = t.film, f = (m, g) => ({ ...m, dir: m.dir.clone().applyAxisAngle(new D(0, 0, 1), g) });
      if (u < 0 || u >= d.length) {
        const m = u < 0 ? 99 : this.at - c;
        return r && t.finish(m, u < 0 ? null : o(d[u - 1])), this.there = s, u < 0 ? f(this.whole(), (1 - this.at / pr) * -0.25) : f(Gr(this.lastOf(d[u - 1]), this.whole(), jt(ie(m, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(m / wc, 1) * Math.PI)));
      }
      const p = (this.at - a[u]) * l[u];
      return r && t.pose(d[u], p, !0, 0, u ? o(d[u - 1]) : s), this.there = o(d[u]), this.through(d[u], p, !0, u ? this.lastOf(d[u - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / Rf : 0, this.was), this.there = o(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? Zo : this.t, this.was), this.there = s, this.from ? Gr(this.from, this.whole(), jt(ie(this.t, 0, 1.1))) : this.whole());
  }
  draw(t) {
    this.aim(t) && (this.renderer.domElement.style.opacity = `${this.faint}`, this.renderer.render(this.scene, this.lens));
  }
  /** Puts everything in its place, the eye too. `false` where the page has no room. */
  aim(t) {
    const { renderer: n, lens: i, hand: r, host: o, thing: s } = this, [a, l] = [o.clientWidth, o.clientHeight];
    if (!a || !l) return !1;
    (this.size.w !== a || this.size.h !== l) && (this.size = { w: a, h: l }, n.setPixelRatio(Math.min(this.sharp, Math.sqrt(this.grade.pixels / (a * l)))), n.setSize(a, l, !1));
    const c = this.eye = t ?? this.set(), u = Math.sin(c.over * Math.PI) * s.told.whole * 0.22, { middle: d } = s;
    s.root.matrix.makeTranslation(-d.x, -d.y, -d.z), s.root.matrix.premultiply(new Ze().makeRotationX(c.over * Math.PI)).premultiply(new Ze().makeTranslation(0, 0, d.z - c.low + u)), s.root.matrixWorldNeedsUpdate = !0;
    const f = Math.asin(fi(c.dir.z, -1, 1)), p = r.pitch ? fi(f + r.pitch, -1.5, 1.5) : f;
    r.pitch && (r.pitch = p - f);
    const m = Math.atan2(c.dir.y, c.dir.x) + r.yaw, g = new D(Math.cos(p) * Math.cos(m), Math.cos(p) * Math.sin(m), Math.sin(p)), y = di(K6, Hr, c.lens), x = c.scale * l / (2 * y), b = s.told.whole;
    i.fov = Le.radToDeg(Math.atan(y) * 2), i.aspect = a / l, i.zoom = r.zoom, i.near = Math.max(x - b * 3, x * 0.02), i.far = x + b * 6, i.position.copy(c.at).addScaledVector(g, x), i.lookAt(c.at);
    const { room: v } = c;
    return i.setViewOffset(a, l, a / 2 - (v.left + v.width / 2 + r.x), l / 2 - (v.top + v.height / 2 + r.y), a, l), i.updateProjectionMatrix(), i.updateMatrixWorld(), !0;
  }
}
const zs = () => new Promise((e) => {
  const { port1: t, port2: n } = new MessageChannel();
  t.onmessage = () => {
    t.close(), e();
  }, n.postMessage(0);
}), eS = Math.cos(0.5), tS = 0.05, nS = 0.012;
function iS(e, t) {
  const n = Array.from({ length: e.length / 3 }, (a, l) => `${Math.round(e[l * 3] * 1e3)},${Math.round(e[l * 3 + 1] * 1e3)},${Math.round(e[l * 3 + 2] * 1e3)}`), i = /* @__PURE__ */ new Map();
  n.forEach((a, l) => {
    i.get(a)?.push(l >> 1) ?? i.set(a, [l >> 1]);
  });
  const r = /* @__PURE__ */ new Set(), o = [];
  for (let a = 0; a < n.length / 2; a++) {
    if (r.has(a)) continue;
    const l = [a];
    r.add(a);
    let c = !0;
    const [u, d] = [[1 / 0, 1 / 0, 1 / 0], [-1 / 0, -1 / 0, -1 / 0]];
    for (let f = 0; f < l.length; f++)
      for (const p of [l[f] * 2, l[f] * 2 + 1]) {
        const m = i.get(n[p]);
        m.length < 2 && (c = !1);
        for (let g = 0; g < 3; g++)
          u[g] = Math.min(u[g], e[p * 3 + g]), d[g] = Math.max(d[g], e[p * 3 + g]);
        for (const g of m) r.has(g) || (r.add(g), l.push(g));
      }
    Math.hypot(...d.map((f, p) => f - u[p])) > t * (c ? nS : tS) && o.push(...l);
  }
  const s = new Float32Array(o.length * 6);
  return o.forEach((a, l) => s.set(e.subarray(a * 6, a * 6 + 6), l * 6)), s;
}
function Vf(e, t, n = !1) {
  const i = new Uint16Array(t, e.corners[0], e.corners[1] * 3), r = new Float32Array(i.length);
  for (let x = 0; x < i.length; x++) r[x] = i[x] / 65535 * e.size;
  const o = new (e.wide ? Uint32Array : Uint16Array)(t, e.triangles[0], e.triangles[1] * 3), s = o.length / 3, a = new Float32Array(o.length), l = new Uint32Array(r.length / 3 + 1);
  for (let x = 0; x < s; x++) {
    const [b, v, k] = [o[x * 3] * 3, o[x * 3 + 1] * 3, o[x * 3 + 2] * 3], [A, P, C] = [r[v] - r[b], r[v + 1] - r[b + 1], r[v + 2] - r[b + 2]], [N, S, T] = [r[k] - r[b], r[k + 1] - r[b + 1], r[k + 2] - r[b + 2]], [R, F, V] = [P * T - C * S, C * N - A * T, A * S - P * N], oe = Math.hypot(R, F, V) || 1;
    a[x * 3] = R / oe, a[x * 3 + 1] = F / oe, a[x * 3 + 2] = V / oe;
    for (let ne = 0; ne < 3; ne++) l[o[x * 3 + ne] + 1]++;
  }
  for (let x = 1; x < l.length; x++) l[x] += l[x - 1];
  const [c, u] = [l.slice(), new Uint32Array(o.length)];
  for (let x = 0; x < o.length; x++) u[c[o[x]]++] = Math.floor(x / 3);
  const [d, f] = [new Float32Array(o.length * 3), new Float32Array(o.length * 3)];
  for (let x = 0; x < o.length; x++) {
    const [b, v] = [o[x], Math.floor(x / 3) * 3];
    let [k, A, P] = [0, 0, 0];
    for (let N = l[b]; N < l[b + 1]; N++) {
      const S = u[N] * 3;
      a[v] * a[S] + a[v + 1] * a[S + 1] + a[v + 2] * a[S + 2] < eS && v !== S || (k += a[S], A += a[S + 1], P += a[S + 2]);
    }
    const C = Math.hypot(k, A, P) || 1;
    d.set(r.subarray(b * 3, b * 3 + 3), x * 3), f[x * 3] = k / C, f[x * 3 + 1] = A / C, f[x * 3 + 2] = P / C;
  }
  const p = new yt();
  p.setAttribute("position", new We(d, 3)), p.setAttribute("normal", new We(f, 3));
  const m = new yt();
  m.setAttribute("position", new We(r, 3)), m.setIndex(new We(o, 1));
  const g = Ym(m, 25), y = n ? iS(g, e.size) : g;
  return { mesh: p, edges: new yn().setPositions(y), lines: y };
}
const hs = 10726841, rS = 16183780, Ff = 1.15, ni = 0.26, sS = 6, oS = 0.25, zf = new D(0, 0, 1), $f = 0.5, aS = 0.18, lS = { during: [], after: [] }, Qo = 0.3, ii = (e, t) => e.clone().multiplyScalar(t ? 0.45 : 0.62), Bf = 6583435, cS = 0.2;
function uS(e) {
  if (!e) return new we(hs);
  const t = new we(e);
  if (t.getHex() === ac || t.getHex() === Ls) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new we(hs) : t.lerp(new we(hs), 0.55);
}
const dS = 2, Jo = (e) => e.parts.map(({ part: t }) => Un.includes(t.kind) ? "driven" : t.name.split(/[,(]/)[0].trim().replace(/ (?:[A-Z]{1,2}|\d+)$/, ""));
class fS {
  constructor(t, n, i, r = null, o = Ht) {
    this.told = t, this.numbers = n, this.dark = o, this.root = new pe(), this.box = new Ve(), this.steps = [], this.film = [], this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.wires = [], this.glue = new n1(new Hn(1, 10, 8), new Ut({ color: rS, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.faint = 1, this.real = !1, this.grade = { thin: !1, plain: !1 }, this.short = !1, this.shapes = r && !r.gone ? r.shapes : { by: /* @__PURE__ */ new Map(), users: 0 }, this.shapes.users++;
    for (const s of t.shapes) if (s.corners[0] + s.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: s, at: a, color: l, soft: c, beside: u }) => {
      const { corners: d, size: f } = t.shapes[s], p = new Uint16Array(n, d[0], d[1] * 3), [m, g] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let x = 0; x < p.length; x++)
        p[x] < m[x % 3] && (m[x % 3] = p[x]), p[x] > g[x % 3] && (g[x % 3] = p[x]);
      const y = me(a);
      return { at: y, box: new Ve(me(m).multiplyScalar(f / 65535).add(y), me(g).multiplyScalar(f / 65535).add(y)), color: new we(u === "place" ? Bf : l ?? dn), calm: u ? new we(u === "place" ? Bf : l) : uS(l), soft: !!c, beside: u, drawn: null };
    });
    for (const s of i) {
      const a = t.steps[s];
      if (!a || !("parts" in a)) continue;
      const { before: l } = a, c = a.parts.filter(({ objects: d }) => d.length);
      for (const { gives: d } of c) for (const { objects: f, springs: p } of d ?? []) for (const m of f) this.bends.set(m, p.map(I6));
      const u = {
        id: s,
        before: l,
        parts: c.map((d) => ({ part: d, way: new L6(d, this.around(d.objects).getSize(new D()).length() / 2) })),
        looks: a.looks.map((d, f) => this.placed(d, c, f, l)),
        first: !l.length,
        wires: a.wires ?? lS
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
    if (n.some((u) => u.group === i && !Un.includes(u.kind))) return t;
    const o = n.filter((u) => !Un.includes(u.kind)).flatMap(({ objects: u }) => u), { min: s, max: a } = this.around(o.length ? o : r.length ? r : this.end), l = new Ve(me(t.box[0]), me(t.box[1])), c = l.getCenter(new D());
    return l.expandByPoint(new D(...[0, 1, 2].map((u) => (Math.abs(s.getComponent(u) - c.getComponent(u)) < Math.abs(a.getComponent(u) - c.getComponent(u)) ? s : a).getComponent(u)))), l.expandByVector(l.getSize(new D()).multiplyScalar(-0.5).addScalar(this.told.whole * aS).max(new D())), { ...t, box: [l.min.toArray(), l.max.toArray()] };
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
    for (const i of t.looks) n.union(new Ve(me(i.box[0]), me(i.box[1])));
    return [n.min.toArray(), n.max.toArray()];
  }
  around(t) {
    return t.reduce((n, i) => n.union(this.pieces[i].box), new Ve());
  }
  timeline(t, n) {
    const i = `${t.id}`;
    if (!this.lines.has(i)) {
      const r = (s) => {
        const a = s.indexOf(t);
        return a > 0 ? s[a - 1].looks.at(-1) ?? null : null;
      }, o = (s, a) => j6(t, this.told.whole, r(s), a, a && this.short, this.film.slice(0, this.film.indexOf(t)).filter((l) => Jo(l).includes("driven")).length >= dS);
      this.lines.set(i, { slow: o(this.steps, !1), brisk: o(this.film, !0) });
    }
    return this.lines.get(i)[n ? "brisk" : "slow"];
  }
  /** Whether steps before it showed all of its kinds of pieces already. */
  again(t) {
    const n = new Set(this.film.slice(0, this.film.indexOf(t)).flatMap(Jo));
    return Jo(t).every((i) => n.has(i));
  }
  /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
   * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
  wearOwn() {
    const t = ({ box: r }) => {
      const { x: o, y: s, z: a } = r.getSize(new D());
      return o * s + s * a + a * o;
    }, [n, i] = this.end.reduce(([r, o], s) => {
      const [a, { color: l }] = [t(this.pieces[s]), this.told.objects[s]];
      return [r + a, o + (l && ![ac, Ls, dn].includes(new we(l).getHex()) ? a : 0)];
    }, [0, 0]);
    if (this.real = i > n * oS, this.real) for (const r of this.pieces) r.calm = r.color.clone();
  }
  /** From now on the film shows only the main things. */
  shorten() {
    this.short = !0, this.lines.clear();
  }
  /** How it stands on the table in a phase: turned over or not, and its lowest point then. */
  stood(t, n, i) {
    const r = [...t.before, ...n.phases.slice(0, n.phases.indexOf(i)).flatMap(({ items: o }) => o.flatMap(({ part: s }) => s.objects))];
    return { over: i.look.over, low: this.lowest(r.length ? r : i.items.flatMap(({ part: o }) => o.objects), i.look.over) };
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
        if (performance.now() - i > sS) {
          if (await zs(), this.gone || !n()) return !1;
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
    return this.grade.plain ? new i1(n) : new Ut({ metalness: 0, roughness: t, ...n });
  }
  edged(t) {
    return this.grade.thin ? (t.thin ??= new yt().setAttribute("position", new We(t.lines.slice(), 3)), new Ai(t.thin, new Bt({ toneMapped: !1 }))) : new Tt(t.edges, new gn({ linewidth: Ff, toneMapped: !1 }));
  }
  /** From now on it is drawn like this, with all that is made already. */
  draw(t) {
    t.thin === this.grade.thin && t.plain === this.grade.plain || (this.grade = t, this.pieces.forEach(({ drawn: n }, i) => {
      n && (n.mesh.material.dispose(), n.mesh.material = this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), n.line && (n.line.removeFromParent(), n.line.material.dispose(), n.line = this.edged(n.rest?.shape ?? this.shapes.by.get(this.named(this.told.objects[i].shape))), n.rest && (n.line.frustumCulled = !1), n.mesh.add(n.line)));
    }), this.wires.forEach(({ mesh: n }) => {
      n.material.dispose(), n.material = this.lit(0.7, { side: St });
    }));
  }
  make(t) {
    const n = this.pieces[t];
    if (n.drawn || this.gone) return;
    const i = this.told.objects[t].shape, r = this.bends.has(t);
    let o = this.shapes.by.get(this.named(i));
    o || this.shapes.by.set(this.named(i), o = Vf(this.told.shapes[i], this.numbers, this.real));
    const s = r ? Vf(this.told.shapes[i], this.numbers, this.real) : o, a = new re(s.mesh, this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = s.lines.length && !n.soft && n.beside !== "place" ? this.edged(s) : null, c = new re(o.mesh, new Te({ transparent: !0, depthWrite: !1, toneMapped: !1, color: dn, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    n.beside === "place" && (a.receiveShadow = !1), a.userData.beside = n.beside, (this.real || n.beside) && c.material.color.copy(n.color);
    const u = new re(s.mesh, new Te({ transparent: !0, depthWrite: !1, depthFunc: ch, toneMapped: !1, color: this.real || n.beside ? n.color : dn }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: s.mesh.attributes.position.array.slice(), lines: s.lines, shape: s, bent: 0 } : null };
  }
  /** Makes a wire, a round line along its points. */
  lead(t) {
    const { color: n, r: i, points: r } = this.told.wires[t], o = new hh(r.map(me)), s = new we(n), a = new re(new ph(o, Math.max(r.length - 1, 2), i, 8), this.lit(0.7, { side: St }));
    a.castShadow = a.receiveShadow = !0, a.visible = !1, this.root.add(a), this.wires[t] = { mesh: a, color: s, calm: this.real ? s : s.clone().lerp(new we(hs), 0.5), high: r.reduce((l, [, , c]) => l + c, 0) / r.length };
  }
  /** Shows wires, each as much as this says, from its quiet color at 0 to its own at 1. */
  laid(t, n) {
    this.wires.forEach(({ mesh: i, color: r, calm: o, high: s }, a) => {
      const l = t(a);
      if (i.visible = l > 4e-3, !i.visible) return;
      const { material: c } = i;
      c.color.copy(o).lerp(r, n(s)), c.opacity = l, c.transparent !== l < 0.996 && (c.transparent = l < 0.996, c.needsUpdate = !0);
    });
  }
  /** The drive on a screw's head, because one that is drawn as a plain cylinder doesn't show that it turns. */
  markOf(t) {
    const n = this.screws.get(t);
    if (!n) return null;
    const { way: i, held: r, kind: o } = n;
    if (!this.marks.has(o)) {
      const d = new gh(), [f, p] = [0.13, 0.62];
      (o === "hex" ? Array.from({ length: 6 }, (g, y) => [0.55 * Math.cos(y * Math.PI / 3), 0.55 * Math.sin(y * Math.PI / 3)]) : o === "slot" ? [[-p, -f], [p, -f], [p, f], [-p, f]] : [[-f, -p], [f, -p], [f, -f], [p, -f], [p, f], [f, f], [f, p], [-f, p], [-f, f], [-p, f], [-p, -f], [-f, -f]]).forEach(([g, y], x) => x ? d.lineTo(g, y) : d.moveTo(g, y)), this.marks.set(o, new mh(d));
    }
    const { box: s, at: a } = this.pieces[t], l = s.getSize(new D()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new re(this.marks.get(o), new Te({ toneMapped: !1, side: St, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(s.getCenter(new D()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new mt().setFromUnitVectors(zf, i), new D(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, o) {
    const { phases: s } = this.timeline(t, i);
    if (this.faint = 1, o?.own && t.first) {
      const b = Math.min(...s[0].items.map(({ shown: v }) => v));
      if (n < b) {
        this.finish(99), this.faint = 1 - ui(ie(n, 0, Math.min(ni, b)));
        return;
      }
      o = null;
    }
    const a = new Set(t.before), l = this.isFor(t), c = /* @__PURE__ */ new Map();
    for (const b of s) for (const v of b.items) for (const k of v.part.objects) c.set(k, [v, b]);
    this.pieces.forEach((b, v) => {
      if (!b.drawn) return;
      const k = c.get(v);
      if (k) return this.move(v, k[0], n, i, k[1] === s[0] ? r : 0);
      let A = 0, P = ii(b.calm, this.dark());
      const C = b.calm.clone();
      if (a.has(v)) {
        A = !o || o.all.has(v) ? 1 : ui(ie(n, 0, ni)), o?.fresh.has(v) && !this.real && (P = new we(dn).lerp(P, ie(n, 0, ni)));
        for (const N of s) {
          const S = Math.min(ie(n, N.from + N.travel * 0.5, N.from + N.travel), 1 - ie(n, N.until - 0.1, N.until + 0.25));
          N.look.pale?.includes(v) && (A = Math.min(A, Le.lerp(1, 0.16, S)));
          const T = N.items.find(({ part: R }) => R.aside?.includes(v));
          T && (A = Math.min(A, 1 - Math.min(ie(n, N.from, N.from + 0.3), 1 - ie(n, T.end, T.end + 0.3))));
        }
      } else o?.all.has(v) && (A = 1 - ie(n, 0, ni));
      if (l)
        C.lerp(b.color, o?.own ? 1 : ie(n, 0, ni)), P = ii(C, this.dark());
      else if (o?.own) {
        const N = a.has(v) ? ie(n, 0, ni) : 0;
        C.lerp(b.color, 1 - N), P = ii(C, this.dark());
      }
      this.wear(v, { color: C, edge: P, alpha: A, veil: A < 0.996 });
    }), this.glueOn(s, n);
    const u = s.flatMap((b) => b.items), [d, f] = [Math.min(...u.map(({ start: b }) => b)), Math.max(...u.map(({ end: b }) => b)) + (i ? 0 : fs)], p = i ? 0.2 : Qo, [m, g] = [ie(n, 0, Math.min(p, d)), ie(n, f, f + p)], { during: y, after: x } = t.wires;
    this.laid((b) => {
      const v = y.includes(b) ? !o || o.wires.includes(b) ? 1 : m : o?.wires.includes(b) ? 1 - m : 0;
      return Le.lerp(v, x.includes(b) ? 1 : 0, g);
    }, () => o?.own ? 1 - m : 0);
  }
  /** Whether a step only puts what the finished thing is for in its place. */
  isFor(t) {
    return t.parts.length > 0 && t.parts.every(({ part: n }) => n.objects.every((i) => this.pieces[i].beside));
  }
  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t, n = null) {
    this.faint = 1;
    const i = new Set(this.end), r = Math.max(this.box.max.z - this.box.min.z, 1), o = this.film.at(-1), s = (l) => o && this.isFor(o) ? 1 : jt(ie(t, 0.35 + l * 0.8, 0.95 + l * 0.8)), a = this.told.laid ?? [];
    this.laid((l) => a.includes(l) ? !n || n.wires.includes(l) ? 1 : ie(t, 0, Qo) : n?.wires.includes(l) ? 1 - ie(t, 0, Qo) : 0, (l) => s((l - this.box.min.z) / r)), this.pieces.forEach((l, c) => {
      if (!l.drawn) return;
      const u = (l.box.min.z / 2 + l.box.max.z / 2 - this.box.min.z) / r, d = l.calm.clone().lerp(l.color, s(u));
      this.wear(c, { color: d, edge: ii(d, this.dark()), alpha: i.has(c) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: o, start: s, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, p = n.kind === "there", m = Math.max(ui(u), p ? jt(ie(l, o, o + $f)) : ui(ie(l, o, o + 0.24))), { off: g, turn: y, give: x } = i.pose(R6(r, l - s, i.long)), b = p ? ie(l, o + $f, a + 0.2) : c ? ie(l, a, a + 0.2) : ie(l, a + fs, a + fs + z0), v = this.real || !!d.beside, k = v ? d.color : new we(dn);
    this.wear(t, { color: k.clone().lerp(d.calm, b), edge: v ? ii(k, this.dark()) : ii(k, this.dark()).lerp(k, b), alpha: m, veil: !1, heavy: b > 0.5 && !v, through: 0.35 * (1 - b) * m, ghost: i.long ? m * (1 - ie(ie(l, s, a), 0.55, 0.95)) * (this.dark() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new Ze().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new Ze().makeRotationFromQuaternion(y)), f.matrix.premultiply(new Ze().makeTranslation(i.about.clone().add(g)));
    for (const { objects: A } of n.gives ?? []) for (const P of A) this.bend(P, x);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: o, heavy: s = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u, beside: d } = this.pieces[t], { mesh: f, line: p, mark: m, ghost: g, through: y } = u;
    if (d === "place" && (r *= cS), f.visible = r > 4e-3, g.visible = l > 0.01, !f.visible) return;
    f.matrix.makeTranslation(c);
    const x = r < 0.996 || a > 0.01;
    for (const b of [f.material, p?.material])
      b && (b.opacity = r, b.transparent !== x && (b.transparent = x, b.needsUpdate = !0), b.depthWrite = !o);
    f.material.color.copy(n), f.renderOrder = o ? 0.5 : x ? 2 : 0, f.castShadow = r > 0.6, p && (p.renderOrder = f.renderOrder, p.material.color.copy(i), this.grade.thin || (p.material.linewidth = s ? 2 : Ff)), y.visible = a > 0.01, y.material.opacity = a, g.material.opacity = l, m && (m.visible = r > 0.5, m.material.color.copy(i).multiplyScalar(0.6));
  }
  /** Draws a piece with its springs pushed back. */
  bend(t, n) {
    const { at: i, drawn: r } = this.pieces[t], [o, s] = [r?.rest, this.bends.get(t)];
    if (!o || !s || o.bent === n) return;
    o.bent = n;
    const a = new D(), l = (d, f) => {
      for (let p = 0; p < d.length; p += 3)
        O6(a.set(d[p], d[p + 1], d[p + 2]).add(i), s, n).sub(i), f[p] = a.x, f[p + 1] = a.y, f[p + 2] = a.z;
      return f;
    }, c = o.shape.mesh.attributes.position;
    if (l(o.mesh, c.array), c.needsUpdate = !0, !o.lines.length) return;
    const u = l(o.lines, new Float32Array(o.lines.length));
    if (!o.shape.thin) return void o.shape.edges.setPositions(u);
    o.shape.thin.attributes.position.array.set(u), o.shape.thin.attributes.position.needsUpdate = !0;
  }
  /** Which way the side of a piece looks that this point lies on, so that a drop lies flat on it. */
  faces(t, n) {
    const i = t.objects.map((o) => this.pieces[o].box).reduce((o, s) => s.distanceToPoint(n) < o.distanceToPoint(n) ? s : o), r = [0, 1, 2].map((o) => Math.min(Math.abs(n.getComponent(o) - i.min.getComponent(o)), Math.abs(n.getComponent(o) - i.max.getComponent(o))));
    return new D().setComponent(r.indexOf(Math.min(...r)), 1);
  }
  glueOn(t, n) {
    let i = 0;
    for (const { glue: r, items: o } of t) {
      if (!r) continue;
      const s = this.told.whole * 0.016;
      for (const { part: a, end: l } of o) (a.glue ?? []).forEach((c, u, d) => {
        const f = u / d.length * 0.7, p = s * ui(ie(ie(n, ...r), f, f + 0.3)), m = ie(n, l - 0.35, l), g = p * (1 + 0.9 * m);
        p > 0 && m < 1 && i < 1600 && this.glue.setMatrixAt(i++, new Ze().compose(me(c), new mt().setFromUnitVectors(zf, this.faces(a, me(c))), new D(g, g, p * 0.1 * (1 - 0.8 * m))));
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
function a8(e, t, n) {
  const i = new AbortController(), { signal: r } = i;
  let o = null, s = 1;
  const a = (u) => {
    const d = t.getBoundingClientRect();
    return [u.clientX - d.left, u.clientY - d.top];
  }, l = (u, d, f = !0) => e.addEventListener(u, d, { signal: r, passive: f });
  l("pointerdown", (u) => {
    o || !n() || u.button > 2 || u.target.closest("button, a, input") || (o = { id: u.pointerId, x: u.clientX, y: u.clientY, slides: u.button > 0 || u.shiftKey }, e.setPointerCapture(u.pointerId));
  }), l("pointermove", (u) => {
    if (o?.id !== u.pointerId) return;
    const [d, f] = [u.clientX - o.x, u.clientY - o.y];
    !d && !f || (Object.assign(o, { x: u.clientX, y: u.clientY }), o.slides ? n()?.slide(d, f) : n()?.turn(d, f));
  });
  const c = (u) => {
    o?.id === u.pointerId && (o = null);
  };
  return l("pointerup", c), l("pointercancel", c), l("contextmenu", (u) => n() && u.preventDefault(), !1), l("wheel", (u) => {
    if (!n()) return;
    u.preventDefault();
    const d = u.deltaMode === 1 ? 16 : 1;
    n()?.zoom(Math.exp(-Math.max(-60, Math.min(60, u.deltaY * d)) * (u.ctrlKey ? 0.012 : 25e-4)), ...a(u));
  }, !1), l("gesturestart", (u) => {
    u.preventDefault(), s = u.scale;
  }, !1), l("gesturechange", (u) => {
    u.preventDefault(), n()?.zoom(u.scale / s, ...a(u)), s = u.scale;
  }, !1), () => i.abort();
}
const $0 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Hi = 0.1, hS = 0.5, jf = [0.9, 0.94], pS = 0.96, ea = (e, [t, n, i]) => {
  const [r, o] = [e.width * Math.exp(i), e.height * Math.exp(i)];
  return { left: t - r / 2, top: n - o / 2, width: r, height: o };
};
function B0(e, t) {
  const [n, i] = [e.left + e.width / 2, e.top + e.height / 2];
  return Math.max(0, Math.log(Math.max(2 * Math.max(n - t.left, t.left + t.width - n) / (e.width * pS), 2 * Math.max(i - t.top, t.top + t.height - i) / e.height)) || 0);
}
function mS(e, t, n) {
  const i = Math.exp(-B0(e, n));
  if (!(i > 0 && i < 1)) return t;
  const [r, o] = [e.left + e.width / 2, e.top + e.height / 2];
  return { left: r + (t.left - r) * i, top: o + (t.top - o) * i, width: t.width * i, height: t.height * i };
}
async function gS(e, t, n, i) {
  const r = [t.left + t.width / 2, t.top + t.height / 2], o = Math.ceil(e / Hi) + 1, s = [];
  for (let g = 0; g < o; g++) {
    let y = s[g - 1] ?? [...r, 0], x = null;
    for (let b = 0; b < (g ? 3 : 5); b++) {
      const v = n(Math.min(g * Hi, e), ea(t, y));
      if (x && x.grows > 0.02 && Math.log(v.width / x.width) < x.grows / 2) {
        y = x.eye;
        break;
      }
      const k = Math.log(Math.min(t.width * jf[0] / v.width, t.height * jf[1] / v.height));
      if (!Number.isFinite(k)) break;
      x = { eye: y, width: v.width, grows: k };
      const A = Math.exp(k);
      y = [r[0] + (y[0] - v.left - v.width / 2) * A, r[1] + (y[1] - v.top - v.height / 2) * A, y[2] + k];
    }
    s.push(y), g % 8 === 7 && await i();
  }
  const a = Math.round(hS / Hi), l = (g) => Array.from({ length: a * 2 + 1 }, (y, x) => Math.max(0, Math.min(o - 1, g + x - a))), c = s.map((g, y) => Math.min(...l(y).map((x) => s[x][2]))), u = l(0).map((g, y) => 1 + Math.cos((y - a) / (a + 1) * Math.PI)), d = u.reduce((g, y) => g + y, 0), f = s.map((g, y) => {
    const x = l(y), b = (P) => x.reduce((C, N, S) => C + P(N) * u[S], 0) / d, v = b((P) => c[P]), [k, A] = [0, 1].map((P) => r[P] + b((C) => (s[C][P] - r[P]) / Math.exp(s[C][2])) * Math.exp(v));
    return [k, A, v];
  }), p = [];
  for (let g = 0; g < o; g++) {
    const y = n(Math.min(g * Hi, e), ea(t, f[g]));
    p.push(B0(t, y)), g % 8 === 7 && await i();
  }
  const m = p.map((g, y) => Math.max(...l(y).map((x) => p[x])));
  return m.forEach((g, y) => {
    const x = l(y).reduce((A, P, C) => A + m[P] * u[C], 0) / d, [b, v, k] = f[y];
    f[y] = [r[0] + (b - r[0]) * Math.exp(-x), r[1] + (v - r[1]) * Math.exp(-x), k - x];
  }), (g) => {
    const y = Math.min(Math.max(g / Hi, 0), o - 1), [x, b] = [f[Math.floor(y)], f[Math.ceil(y)]];
    return ea(t, x.map((v, k) => v + (b[k] - v) * (y % 1)));
  };
}
const pn = 30, hi = (e) => Uint8Array.from(e, (t) => t.charCodeAt(0)), qt = (...e) => e.flatMap((t) => [t >> 8 & 255, t & 255]), Oe = (...e) => e.flatMap((t) => [t >>> 24, t >> 16 & 255, t >> 8 & 255, t & 255]), Pn = (e) => new Array(e).fill(0), Wf = Oe(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824);
function ve(e, ...t) {
  const n = t.reduce((o, s) => o + s.length, 8), i = new Uint8Array(n);
  i.set(Oe(n)), i.set(hi(e), 4);
  let r = 8;
  for (const o of t)
    i.set(o, r), r += o.length;
  return i;
}
function yS(e, t, n, i, r, o, { curve: s, matrix: a }) {
  const l = r.length, c = ve("avcC", [1, n[1], n[2], n[3], 255, 225, ...qt(n.length)], n, [1, ...qt(i.length)], i, n[1] === 100 ? [253, 248, 248, 0] : []), u = ve("avc1", Pn(6), qt(1), Pn(16), qt(e, t), Oe(4718592, 4718592, 0), qt(1), Pn(32), qt(24, 65535), c, ve("colr", hi("nclx"), qt(1, s, a), [0])), d = (y) => ve("stbl", ve("stsd", Oe(0, 1), u), ve("stts", Oe(0, 1, l, 1)), ve("stss", Oe(0, o.length, ...o)), ve("stsc", Oe(0, 1, 1, l, 1)), ve("stsz", Oe(0, 0, l, ...r)), ve("stco", Oe(0, 1, y))), f = (y) => ve(
    "moov",
    ve("mvhd", Oe(0, 0, 0, pn, l, 65536), qt(256), Pn(10), Wf, Pn(24), Oe(2)),
    ve(
      "trak",
      ve("tkhd", Oe(3, 0, 0, 1, 0, l), Pn(16), Wf, Oe(e * 65536, t * 65536)),
      ve(
        "mdia",
        ve("mdhd", Oe(0, 0, 0, pn, l), qt(21956, 0)),
        ve("hdlr", Oe(0, 0), hi("vide"), Pn(13)),
        ve("minf", ve("vmhd", Oe(1, 0, 0)), ve("dinf", ve("dref", Oe(0, 1), ve("url ", Oe(1)))), d(y))
      )
    )
  ), p = ve("ftyp", hi("isom"), Oe(512), hi("isomiso2avc1mp41")), m = p.length + f(0).length + 8, g = new Uint8Array(m);
  return g.set(p), g.set(f(m), p.length), g.set(Oe(r.reduce((y, x) => y + x, 8)), m - 8), g.set(hi("mdat"), m - 4), g;
}
function xS(e) {
  const t = (r) => e[r] << 8 | e[r + 1], n = e.slice(8, 8 + t(6)), i = 8 + n.length;
  if ((e[5] & 31) !== 1 || e[i] !== 1) throw new Error("the video has more than one set of parameters");
  return [n, e.slice(i + 3, i + 3 + t(i + 1))];
}
function wS(e, t, n = 1) {
  const i = [];
  e.forEach((y, x) => {
    y === 3 && x > 1 && !e[x - 1] && !e[x - 2] ? 0 : i.push(y);
  });
  let r = i.slice(4).map((y) => y.toString(2).padStart(8, "0")).join(""), o = 0;
  const s = (y) => parseInt(r.slice(o, o += y) || "0", 2), a = () => {
    const y = r.indexOf("1", o) - o;
    return o += y, s(y + 1) - 1;
  };
  if (a(), i[1] === 100) for (const y of [a, a, a, () => s(1), () => s(1)]) y();
  a(), a() === 0 && a();
  for (const y of [a, () => s(1), a, a]) y();
  if (!s(1)) throw new Error("the video isn't made of whole pictures");
  if (s(1), s(1)) for (let y = 0; y < 4; y++) a();
  const l = o;
  let c = n;
  const u = r.lastIndexOf("1");
  let [d, f] = ["00", "000000"];
  if (s(1)) {
    const y = o;
    s(1) && s(8) === 255 && s(32), s(1) && s(1), d = r.slice(y, o), s(1) && (s(4), s(1) && (s(16), c = s(8) === 1 ? 1 : 6)), f = r.slice(o, u);
  }
  const p = (y) => y.toString(2).padStart(8, "0");
  r = `${r.slice(0, l)}1${d}110101${p(1)}${p(t)}${p(c)}${f}1`, r = r.padEnd(Math.ceil(r.length / 8) * 8, "0");
  const m = i.slice(0, 4);
  let g = 0;
  for (let y = 0; y < r.length; y += 8) {
    const x = parseInt(r.slice(y, y + 8), 2);
    g === 2 && x <= 3 && (m.push(3), g = 0), m.push(x), g = x ? 0 : g + 1;
  }
  return { sps: Uint8Array.from(m), matrix: c };
}
function bS(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [];
  let i = !1;
  for (let o = 0; o < e.length; ) {
    const s = o + 4 + t.getUint32(o), a = e[o + 4] & 31;
    (a === 1 || a === 5) && n.push(e.subarray(o, s)), i ||= a === 5, o = s;
  }
  const r = new Uint8Array(n.reduce((o, s) => o + s.length, 0));
  return n.reduce((o, s) => (r.set(s, o), o + s.length), 0), { data: r, key: i };
}
const Ya = {
  wide: { w: 960, h: 540, room: { left: 0, top: 78, width: 960, height: 410 }, words: [44, 60], letters: 30, mark: { size: 15, low: 512, right: !0 } },
  // A phone's own buttons lie over the top 120 and the bottom 170.
  upright: { w: 540, h: 960, room: { left: 0, top: 186, width: 540, height: 580 }, words: [36, 160], letters: 40, mark: { size: 20, low: 806, right: !1 } },
  square: { w: 540, h: 540, room: { left: 0, top: 72, width: 540, height: 408 }, words: [32, 52], letters: 27, mark: { size: 15, low: 514, right: !0 } }
}, j0 = { 1080: 4e6, 720: 2e6 }, vS = 1e6, kS = 2, MS = "avc1.640028", SS = 4, Xa = 0.15, AS = 'Satoshi, "Instrument Sans", system-ui, sans-serif', W0 = (e, t, n, i = !1) => ({ codec: MS, width: Ya[e].w * t / 540, height: Ya[e].h * t / 540, bitrate: n, framerate: pn, latencyMode: i ? "realtime" : "quality", avc: { format: "avc" } }), TS = 2e4;
let CS = null;
const l8 = () => CS ??= NS().catch(() => !1);
async function NS() {
  if (typeof VideoEncoder > "u") return !1;
  typeof MediaRecorder > "u" ? document.createElement("video").canPlayType("video/mp4") : MediaRecorder.isTypeSupported("video/mp4");
  const e = W0("upright", 1080, j0[1080]);
  if (!(await VideoEncoder.isConfigSupported(e)).supported) return !1;
  const t = Object.assign(document.createElement("canvas"), { width: e.width, height: e.height }), n = t.getContext("2d", { alpha: !1 });
  return new Promise((i) => {
    let [r, o] = [0, !1];
    const s = new VideoEncoder({
      output: (c, u) => {
        r++, o ||= !!u?.decoderConfig?.description;
      },
      error: () => l(!1)
    }), a = setTimeout(() => l(!1), TS), l = (c) => {
      clearTimeout(a), s.state !== "closed" && s.close(), i(c);
    };
    try {
      s.configure(e);
      for (let c = 0; c < 3; c++) {
        n.fillStyle = ["#e5f0fb", "#fe4f2d", "#141a22"][c], n.fillRect(0, 0, t.width, t.height);
        const u = new VideoFrame(t, { timestamp: $s(c), duration: $s(1) });
        s.encode(u, { keyFrame: c === 0 }), u.close();
      }
      s.flush().then(() => l(o && r === 3), () => l(!1));
    } catch {
      l(!1);
    }
  });
}
const $s = (e) => Math.round(e * 1e6 / pn);
async function ES(e, t, n, { shape: i, title: r, made: o, size: s = 1080, most: a, dark: l, signal: c, progress: u }) {
  const d = s / 540, f = l ?? Ht(), { w: p, h: m, room: g, words: y, letters: x, mark: b } = Ya[i], v = new fS(e, t, n, null, () => f);
  v.wearOwn();
  const k = document.createElement("div");
  k.style.cssText = `position:fixed;left:-9999px;top:0;width:${p}px;height:${m}px`;
  let A = null, P = !1;
  const C = () => {
    A?.dispose(), v.dispose(), k.remove();
  };
  try {
    await v.prepare([.../* @__PURE__ */ new Set([...v.needs(), ...v.film.flatMap((J) => v.needs(J))])]), c?.throwIfAborted(), document.body.append(k);
    const N = A = new J6(k, () => k, v, { state: () => {
    }, film: () => {
    }, lost: () => P = !0 }, In[0], a ? 2 : d);
    await zs(), c?.throwIfAborted();
    const { marks: S, end: T } = N.film, R = a ? T + kS : N.film.seconds, F = (J) => J >= T ? S.length : S.filter((ge) => J >= ge).length - 1, V = v.film.map(q6), oe = getComputedStyle(document.documentElement), ne = (J, ge, le) => (f !== Ht() ? "" : oe.getPropertyValue(`--color-${J}`).trim()) || (f ? le : ge), [B, U, _] = [a ? f ? "#141a22" : "#e5f0fb" : ne("stage", "#e5f0fb", "#0e1218"), ne("ink", "#121821", "#edf1f6"), ne("on-stage-muted", "#556174", "#8f9bad")], K = new Image();
    K.src = `data:image/svg+xml,${encodeURIComponent($0.replace('fill="#121821"', `fill="${U}"`))}`, await Promise.all([K.decode(), document.fonts.load("700 30px Satoshi"), document.fonts.load('500 15px "Instrument Sans"')]);
    const Re = await gS(R, g, (J, ge) => (u?.(J / R * Xa), N.still(J, ge, !1), N.reach()), async () => {
      await zs(), c?.throwIfAborted();
    }), Ce = document.createElement("canvas");
    Ce.width = p * d, Ce.height = m * d;
    const ee = Ce.getContext("2d", { alpha: !1 }), wt = (J, ge, le = 0) => {
      !J || ge <= 0 || (ee.globalAlpha = ge, ee.fillStyle = U, ee.font = `700 ${x}px ${AS}`, ee.fillText(J, y[0], y[1] + le, p - y[0] * 2), ee.globalAlpha = 1);
    }, bn = ({ left: J, top: ge, width: le, height: Je }, bt) => {
      const et = Math.min(le, Je) * 0.14;
      [[J, 0, J + et, 0, 0, J + et], [0, ge, 0, ge + et, 0, ge + et], [J + le, 0, J + le - et, 0, J + le - et, p], [0, ge + Je, 0, ge + Je - et, ge + Je - et, m]].forEach(([Nt, Et, Kn, Yn, ht, Fi], Xn) => {
        if (!bt[Xn]) return;
        const Pt = ee.createLinearGradient(Nt, Et, Kn, Yn);
        Pt.addColorStop(0, B), Pt.addColorStop(1, `${B}00`), ee.fillStyle = Pt, Xn % 2 ? ee.fillRect(0, ht, p, Fi - ht) : ee.fillRect(ht, 0, Fi - ht, m);
      });
    };
    return { canvas: Ce, seconds: R, draw: (J, ge = o) => {
      if (N.still(J, Re(J), !1), N.still(J, mS(g, Re(J), N.reach())), P) throw new Error("the graphics chip was taken away");
      ee.setTransform(d, 0, 0, d, 0, 0), ee.fillStyle = B, ee.fillRect(0, 0, p, m), ee.globalAlpha = N.faint, ee.drawImage(N.canvas, 0, 0, p, m), ee.globalAlpha = 1, bn(N.reach(), N.cut);
      const le = F(J);
      if (le < 0) wt(r, 1 - ie(J, pr - 0.2, pr));
      else if (le < S.length) {
        const Et = V[le - 1] === V[le] ? 1 : jt(ie(J, S[le] + 0.05, S[le] + 0.3));
        wt(V[le], Math.min(Et, V[le + 1] === V[le] ? 1 : 1 - ie(J, (S[le + 1] ?? T) - 0.12, S[le + 1] ?? T)), (1 - Et) * 8);
      } else wt(r, jt(ie(J, T + 0.5, T + 0.95)));
      if (!ge || le < S.length) return;
      const Je = "Made with";
      ee.globalAlpha = jt(ie(J, T + 1.1, T + 1.6)), ee.font = `500 ${b.size}px "Instrument Sans", system-ui, sans-serif`, ee.fillStyle = _;
      const [bt, et] = [b.size * 4.8, b.size * 0.55], tt = ee.measureText(Je).width + et + bt, Nt = b.right ? p - y[0] - tt : y[0];
      ee.fillText(Je, Nt, b.low), ee.drawImage(K, Nt + tt - bt, b.low - bt * 0.2, bt, bt * 46 / 166), ee.globalAlpha = 1;
    }, says: V, reach: () => N.reach(), dispose: C };
  } catch (N) {
    throw C(), N;
  }
}
async function c8(e, t, n, i) {
  const { signal: r, progress: o, shape: s, size: a = 1080, most: l } = i, c = await ES(e, t, n, i), u = Math.round(c.seconds * pn), d = async (f, p) => {
    const m = [], g = [];
    let y = null, x, b = null, v = !1;
    const k = new VideoEncoder({
      output: (R, F) => {
        try {
          const V = F?.decoderConfig?.description;
          V && (y ??= xS(ArrayBuffer.isView(V) ? new Uint8Array(V.buffer, V.byteOffset, V.byteLength) : new Uint8Array(V))), x ??= F?.decoderConfig?.colorSpace?.matrix, v ||= Math.round(R.timestamp * pn / 1e6) !== m.length;
          const oe = new Uint8Array(R.byteLength);
          R.copyTo(oe);
          const { data: ne, key: B } = bS(oe);
          m.push(ne), B && g.push(m.length);
        } catch (V) {
          b ??= V;
        }
      },
      error: (R) => {
        b ??= R;
      }
    });
    try {
      k.configure(W0(s, a, f, p));
      for (let R = 0; R < u; R++) {
        c.draw(R / pn);
        const F = new VideoFrame(c.canvas, { timestamp: $s(R), duration: $s(1) });
        k.encode(F, { keyFrame: R % (pn * (l ? 10 : 2)) === 0 }), F.close();
        do
          if (await zs(), r?.throwIfAborted(), b) throw b;
        while (k.encodeQueueSize > SS);
        o?.(Xa + (1 - Xa) * (R + 1) / u);
      }
      if (await k.flush(), b) throw b;
      if (!y || m.length !== u) throw new Error(`the encoder gave ${m.length} of ${u} pictures${y ? "" : " and no parameters"}`);
    } finally {
      k.state !== "closed" && k.close();
    }
    if (v) return null;
    const [A, P] = y, C = l ? 13 : 1, { sps: N, matrix: S } = wS(A, C, x === "smpte170m" ? 6 : 1), T = yS(c.canvas.width, c.canvas.height, N, P, m.map((R) => R.length), g, { curve: C, matrix: S });
    return new Blob([T, ...m], { type: "video/mp4" });
  };
  try {
    let f = l ? vS : j0[a];
    for (let p = 0; p < 4; p++) {
      const m = await d(f, !1) ?? await d(f, !0);
      if (!m) break;
      if (!l || m.size <= l) return m;
      f *= l / m.size * 0.7;
    }
    throw new Error("this computer's encoder can't make the video");
  } finally {
    c.dispose();
  }
}
const PS = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function DS(e, t) {
  return `${wm(e, t)} ${t ?? "mm"}`;
}
function _0(e) {
  const t = typeof e == "string" ? e : e.path;
  return t.split("/").pop() ?? t;
}
function LS(e) {
  const t = e.map(_0);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function u8({ stats: e, unit: t, building: n, now: i, room: r, line: o, onChooseJoint: s }) {
  if (!e?.size_mm) return o ? /* @__PURE__ */ h("div", { className: "border-b border-line px-3.5 py-2", children: o }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ M("div", { className: "flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(_f, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    o ?? /* @__PURE__ */ h(_f, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ M("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${PS[e.joint]}` : null
    ] }) : null,
    a && e.joint && s ? /* @__PURE__ */ h(Fe, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: s, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ M("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        LS(e.meshes)
      ] })
    ) : null,
    e.meshes?.map((l) => typeof l == "string" ? null : /* @__PURE__ */ M("span", { className: "text-xs leading-4", children: [
      e.meshes.length > 1 ? `${_0(l)}: ` : null,
      l.mended
    ] }, l.path))
  ] });
}
function _f({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ M("span", { className: q("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: DS(t, n) })
  ] });
}
const U0 = tl(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const c = O(null);
  return lh(l, () => c.current), p0(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : ol(
    /* @__PURE__ */ h(
      "div",
      {
        ref: c,
        style: { width: n },
        className: q("fixed overflow-y-auto", o),
        ...a,
        children: s
      }
    ),
    document.body
  );
}), H0 = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], G0 = "nurb.exportFormat";
function RS() {
  try {
    const e = localStorage.getItem(G0);
    if (H0.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function d8({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: o, openIn: s }) {
  const [a, l] = z(RS), [c, u] = z(!1), [d, f] = z(null), [p, m] = z(null), g = O(null), y = O(null), x = O(null), b = O(null), v = O(0);
  lh(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => x.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = O({ partId: t, revision: r, runId: o });
  $(() => {
    const N = k.current;
    N.partId === t && Object.is(N.revision, r) && Object.is(N.runId, o) || (k.current = { partId: t, revision: r, runId: o }, v.current += 1, f(null), m(null));
  }, [t, r, o]), $(() => {
    if (!c) return;
    const N = (T) => {
      const R = T.target;
      g.current?.contains(R) || b.current?.contains(R) || u(!1);
    }, S = (T) => {
      if (T.key === "Escape") {
        u(!1), y.current?.focus();
        return;
      }
      if (T.key !== "ArrowDown" && T.key !== "ArrowUp") return;
      const R = Array.from(x.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (R.length === 0) return;
      T.preventDefault();
      const F = T.key === "ArrowDown" ? 1 : -1, V = R.indexOf(document.activeElement), oe = V === -1 ? F === 1 ? 0 : R.length - 1 : (V + F + R.length) % R.length;
      R[oe].focus();
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", S), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", S);
    };
  }, [c]);
  const A = async (N, S) => {
    const T = ++v.current;
    f(N), m(null);
    try {
      await S(), T === v.current && u(!1);
    } catch (R) {
      if (T !== v.current) return;
      m(R instanceof Error ? R.message : "The download did not finish."), u(!0);
    } finally {
      T === v.current && f(null);
    }
  }, P = (N) => A(N, () => n(N)), C = (N) => {
    l(N);
    try {
      localStorage.setItem(G0, N);
    } catch {
    }
    P(N);
  };
  return /* @__PURE__ */ M("div", { ref: g, className: "relative flex-1", children: [
    /* @__PURE__ */ M("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-on-accent has-[button:disabled:last-child]:bg-raised has-[button:disabled:last-child]:text-muted", children: [
      /* @__PURE__ */ M(
        "button",
        {
          type: "button",
          disabled: i || d !== null,
          title: s ? `Saves a 3MF to Downloads and opens it in ${s.name}` : void 0,
          onClick: () => {
            s ? A("slicer", s.open) : P(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            s ? null : /* @__PURE__ */ h(te, { name: "download" }),
            d ? "Preparing…" : s ? `Open in ${s.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ h(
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
          children: /* @__PURE__ */ h(te, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ M(
      U0,
      {
        ref: b,
        anchor: y,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ h("span", { className: "text-label text-muted", children: s ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: Ql(r) }) : null
          ] }),
          p ? /* @__PURE__ */ M("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ h("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ h("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ M(
            "div",
            {
              ref: x,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                H0.map((N) => {
                  const S = d === N.format, T = !s && a === N.format;
                  return /* @__PURE__ */ M(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": T || void 0,
                      onClick: () => C(N.format),
                      className: q(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        T && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ M("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ h("span", { className: "text-label text-ink", children: N.format.toUpperCase() }),
                          T ? /* @__PURE__ */ h(te, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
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
                      P("gif");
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
function f8({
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
  const c = O(null);
  return $(() => {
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
    U0,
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
              className: q(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                d ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ h(te, { name: "check" }) : null }),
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
            onClick: o,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ h("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        s ? /* @__PURE__ */ M(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left text-caption text-muted transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ h("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ h(te, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function q0({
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
function IS(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -OS(e));
  return { lo: Uf(Math.floor(n / r) * r, r), hi: Uf(Math.ceil(i / r) * r, r), step: r };
}
function h8(e, t) {
  const n = IS(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function bc(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Za = 25.4;
function ps(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, o, s, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(o ?? 0) + Number(s) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? bc(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Za);
}
function vc(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Za, o = i === "int" ? 1 : (t === "mm" ? 1 : Za / (r ? 64 : 16)) / n, s = (l) => +l.toFixed(6), a = (l) => t === "in" ? Ys(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: o,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && ps(l, t) === ps(a(c), t),
    read: (l) => {
      const c = s(ps(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => s(Math.round(l / o) * o)
  };
}
function p8(e, t) {
  const n = vc(e);
  if (n) return n.read(t);
  const i = bc(t);
  return Number.isFinite(i) || Y0(e) || X0(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +ps(t, "mm").toFixed(6);
}
function m8(e, t) {
  const n = e && vc(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function OS(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Uf(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const VS = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function K0(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : VS.has(e.kind);
}
function g8(e, t) {
  const n = {};
  for (const i of e) {
    if (!K0(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function y8(e, t, n, i) {
  const r = e.filter(K0), o = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), s = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return o.find((a) => a.name === i) ?? (s ? null : o[0]) ?? null;
}
const FS = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, Y0 = (e) => e.kind === "int" && !FS.test(e.name);
function x8(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const zS = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, $S = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, BS = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function X0(e) {
  const t = vc(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return BS.test(n) || n.endsWith("_mm") ? "mm" : zS.test(n) ? "°" : $S.test(n) ? "" : "mm";
}
const w8 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !Y0(e) && ["mm", "in"].includes(X0(e)), jS = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, b8 = (e) => Mt(jS(e)), Z0 = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", qr = (e) => e.toLowerCase().replace(/×/g, "x").replace(/[\s-]/g, "");
function WS(e, t) {
  const n = t.replace(/(\d)\s*[x×]\s*(?=\d)/gi, "$1x").split(/\s+/).map(qr).filter(Boolean);
  return e.filter((i) => {
    const r = [qr(i.label), qr(i.brand)], o = qr(Z0(i.bed));
    return n.every((s) => r.some((a) => a.includes(s)) || /^\d{3}|\dx\d/.test(s) && o.includes(s));
  });
}
const ri = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Kr = "text-caption text-muted";
function v8({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const a = Ah(), [l, c] = z("catalog"), [u, d] = z(""), [f, p] = z(null), [m, g] = z(""), [y, x] = z("256"), [b, v] = z("256"), [k, A] = z("256"), [P, C] = z(""), [N, S] = z(""), [T, R] = z(null);
  $(() => {
    const B = (U) => {
      U.key === "Escape" && s();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [s]);
  const F = Ot(() => {
    const B = WS(e, u), U = [], _ = /* @__PURE__ */ new Map();
    for (const K of B)
      _.has(K.brand) || (_.set(K.brand, []), U.push(K.brand)), _.get(K.brand).push(K);
    return U.map((K) => ({ brand: K, rows: _.get(K) }));
  }, [e, u]), V = (B) => {
    B && !m.trim() && g(B.trim()), R(null), c("custom");
  }, oe = () => {
    if (!o) return;
    const B = m.trim();
    if (!B) {
      R("Give this printer a name.");
      return;
    }
    const U = [y, b, k].map(bc);
    if (U.some((_) => !Number.isFinite(_) || _ < 10 || _ > 2e3)) {
      R("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    R(null), o({
      label: B,
      bed: [U[0], U[1], U[2]],
      ...P.trim() ? { slicer: P.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, ne = T || i;
  return ol(
    /* @__PURE__ */ h(
      "div",
      {
        ref: a,
        className: "modal-over fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
        onClick: (B) => B.target === B.currentTarget && s(),
        children: /* @__PURE__ */ M(
          "div",
          {
            className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "Add a printer",
            children: [
              /* @__PURE__ */ h(
                q0,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ h(to, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ M("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ M("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  o ? /* @__PURE__ */ h(
                    Fa,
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
                l === "catalog" ? /* @__PURE__ */ M("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                  /* @__PURE__ */ h("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ h(te, { name: "search" }) }),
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
              l === "catalog" ? /* @__PURE__ */ M(G, { children: [
                /* @__PURE__ */ h("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: F.length === 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                  /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                  o ? /* @__PURE__ */ M(
                    "button",
                    {
                      type: "button",
                      onClick: () => V(u),
                      className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                      children: [
                        "+ Add ",
                        u.trim() ? `"${u.trim()}"` : "a custom printer"
                      ]
                    }
                  ) : null
                ] }) : F.map((B) => /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
                  /* @__PURE__ */ h("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: B.brand }),
                  B.rows.map((U) => {
                    const _ = f === U.name;
                    return /* @__PURE__ */ M(
                      "button",
                      {
                        type: "button",
                        disabled: n,
                        "aria-pressed": _,
                        onClick: () => p(U.name),
                        className: q(
                          "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                          _ ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                        ),
                        children: [
                          /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: _ ? /* @__PURE__ */ h(te, { name: "check" }) : null }),
                          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: U.label }),
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Z0(U.bed) })
                        ]
                      },
                      U.name
                    );
                  })
                ] }, B.brand)) }),
                ne ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ne }) : null,
                /* @__PURE__ */ M("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                  o ? /* @__PURE__ */ M("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                    "Not listed?",
                    " ",
                    /* @__PURE__ */ h(
                      "button",
                      {
                        type: "button",
                        onClick: () => V(u),
                        className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                        children: "Add a custom printer"
                      }
                    )
                  ] }) : /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                  /* @__PURE__ */ h(Fe, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                  /* @__PURE__ */ h(
                    Fe,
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
                    B.preventDefault(), oe();
                  },
                  children: [
                    /* @__PURE__ */ M("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Kr, children: "Printer name" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "custom-printer-name",
                            className: ri,
                            placeholder: "e.g. Custom CoreXY 270",
                            value: m,
                            onChange: (B) => g(B.target.value),
                            autoFocus: !0
                          }
                        )
                      ] }),
                      /* @__PURE__ */ M("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Kr, children: "Build volume (mm)" }),
                        /* @__PURE__ */ M("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-x",
                                inputMode: "decimal",
                                className: `${ri} font-mono tabular-nums`,
                                value: y,
                                onChange: (B) => x(B.target.value)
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
                                className: `${ri} font-mono tabular-nums`,
                                value: b,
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
                                className: `${ri} font-mono tabular-nums`,
                                value: k,
                                onChange: (B) => A(B.target.value)
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      t && t.length > 0 ? /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Kr, children: "Preferred slicer" }),
                        /* @__PURE__ */ M(
                          "select",
                          {
                            name: "slicer-app",
                            className: ri,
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
                        /* @__PURE__ */ h("span", { className: Kr, children: "Slicer machine profile (optional)" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "slicer-profile",
                            className: ri,
                            placeholder: "e.g. Voron 2.4 300",
                            value: P,
                            onChange: (B) => C(B.target.value)
                          }
                        ),
                        /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                      ] })
                    ] }),
                    ne ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ne }) : null,
                    /* @__PURE__ */ M("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ h(Fe, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                      /* @__PURE__ */ h(Fe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const _S = [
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
function Q0(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), o = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), s = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * o - 0.0040720468 * s, 1.9779984951 * r - 2.428592205 * o + 0.4505937099 * s, 0.0259040371 * r + 0.7827717662 * o - 0.808675766 * s];
}
const US = _S.map(([e, t]) => ({ name: e, at: Q0(t) }));
function k8(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = Q0(t), i = (r) => Math.hypot(...r.map((o, s) => o - n[s]));
  return US.reduce((r, o) => i(o.at) < i(r.at) ? o : r).name;
}
const HS = "" + new URL("nurb-lockup.svg", import.meta.url).href, GS = "" + new URL("nurb-mark-16.svg", import.meta.url).href, qS = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, KS = "" + new URL("nurb-mark-small.svg", import.meta.url).href, YS = "" + new URL("favicon.svg", import.meta.url).href, XS = "" + new URL("auth-plane.svg", import.meta.url).href, ZS = "" + new URL("ghost-bracket.svg", import.meta.url).href, QS = "" + new URL("404-squiggle.svg", import.meta.url).href, kc = { lockup: HS, mark: GS, markOutline: qS, markSmall: KS, favicon: YS, authPlane: XS, ghostBracket: ZS, squiggle: QS }, Mc = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Gi = 240, Yr = 148;
function un(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function J0({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((T) => T / o), c = [
    un(0, 0, 0),
    un(s, 0, 0),
    un(s, a, 0),
    un(0, a, 0),
    un(0, 0, l),
    un(s, 0, l),
    un(s, a, l),
    un(0, a, l)
  ], u = c.map((T) => T[0]), d = c.map((T) => T[1]), f = Math.min(...u), p = Math.max(...u), m = Math.min(...d), g = Math.max(...d), y = Math.min((Gi - 60) / (p - f), (Yr - 40) / (g - m)), x = Gi / 2 - (f + p) / 2 * y, b = Yr / 2 - (m + g) / 2 * y, v = (T) => `${(c[T][0] * y + x).toFixed(1)},${(c[T][1] * y + b).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, A = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, P = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = Gi / 2, N = Math.max(...c.map((T) => T[1])) * y + b + 6, S = (p - f) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${Gi} ${Yr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ M("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: k }),
    /* @__PURE__ */ h("polygon", { points: A }),
    /* @__PURE__ */ h("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ M("svg", { viewBox: `0 0 ${Gi} ${Yr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: C, cy: N, rx: S, ry: S * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ M("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const eg = fe.out, tg = 2.5, Xr = 20, JS = 10;
function eA({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = z(0), [o, s] = z("idle"), a = O("idle"), l = O(!1), c = O(0), u = O(0), d = O(0), f = O(null), p = O(e);
  p.current = e;
  const m = Pe((v) => {
    a.current = v, s(v);
  }, []), g = Pe(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), m("idle");
  }, [m]), y = Pe(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = v ?? null, l.current = !0, m("holding"), Ti("press"), d.current)) return;
      u.current = performance.now();
      const k = (A) => {
        const P = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? P : -P * tg, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(Xr), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(Xr, Math.floor(c.current / t * Xr));
        r((N) => N === C ? N : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, m]
  ), x = Pe(() => {
    a.current === "holding" && (l.current = !1, f.current = null, m("releasing"));
  }, [m]);
  return $(() => {
    const v = () => x(), k = () => {
      document.hidden && x();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", k), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", k), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [x]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), y({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const k = f.current;
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > JS && x();
    },
    onPointerUp: x,
    onPointerCancel: x,
    onPointerLeave: x,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), g());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), y());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && x();
    },
    onBlur: x,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: o, progress: i / Xr, reset: g };
}
function tA({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = eA({ onConfirm: i, holdMs: n, disabled: o }), u = Se(), d = Ct(), f = l === "committed", p = Math.round(n / 100) / 10, m = Ns(0), g = as(m, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return $(() => {
    if (!f) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [f, c]), $(() => {
    if (u) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const b = Mi(m, 1, { duration: Q.tick, ease: "linear" });
      return () => b.stop();
    }
    const y = m.get();
    if (l === "holding") {
      const b = Mi(m, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => b.stop();
    }
    const x = Mi(m, 0, { duration: n * y / tg / 1e3, ease: eg });
    return () => x.stop();
  }, [l, n, u, m]), /* @__PURE__ */ M(
    Fe,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(Hf, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          Y.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(Hf, { committed: f, label: e, confirmLabel: t })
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
function Hf({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: eg };
  return /* @__PURE__ */ M("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ h(
      Y.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ M(
      Y.span,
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
function M8({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = Ah(), a = O(null);
  return $(() => {
    a.current?.focus();
  }, []), /* @__PURE__ */ M(
    "dialog",
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      "data-tauri-drag-region": "false",
      className: "modal panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30",
      children: [
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ h("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ M("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ h(Fe, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ h(tA, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(Fe, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const nA = $0.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function S8({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: nA }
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
const iA = fe.out, rA = { duration: 0 }, sA = typeof window > "u" ? $ : it;
function oA({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = O(null), [r, o] = z({ status: "loading", instant: !1 }), s = O(t);
  s.current = t;
  const a = O(n);
  return a.current = n, sA(() => {
    const l = i.current, c = (m, g) => o((y) => y.status === m && y.instant === g ? y : { status: m, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let u = !0;
    const d = l.complete && l.naturalWidth > 0, f = () => {
      u && (c("ready", d), s.current?.());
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
function aA({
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
  className: u
}) {
  const d = Se() === !0, { ref: f, status: p, instant: m } = oA({ src: e, onReady: l, onError: c }), g = p === "ready", y = d || m, x = y ? rA : { duration: Q.arrive, ease: iA };
  return /* @__PURE__ */ M(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: q("relative w-full overflow-hidden rounded-[6px]", u),
      children: [
        /* @__PURE__ */ h(
          Y.img,
          {
            ref: f,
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
              y ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: x
          }
        ),
        p === "error" ? /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ h(te, { name: "image" }) }) : null
      ]
    }
  );
}
const lA = fe.out;
function Sc({ draw: e = !1, size: t = 12, className: n }) {
  const i = Se() === !0;
  return /* @__PURE__ */ h("svg", { "aria-hidden": !0, "data-drawn": e && !i ? "" : void 0, width: t, height: t, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: n, children: /* @__PURE__ */ h(Y.path, { d: "m1.76,7.004l2.25,3L10.24,1.746", initial: e && !i ? { pathLength: 0 } : !1, animate: { pathLength: 1 }, transition: { duration: Q.arrive, ease: lA } }) });
}
const cA = [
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
], uA = [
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
], dA = 0.12, fA = 0.05;
function hA(e) {
  if (e?.length !== 3) return null;
  const t = [...e].sort((s, a) => a - s), n = ([, ...s]) => Math.max(...s.map((a, l) => Math.abs(t[l] - a) / a)), i = (s, a) => s.filter((l) => n(l) <= a).sort((l, c) => n(l) - n(c))[0]?.[0], r = i(cA, dA);
  if (r) return `About as big as ${r}`;
  const o = i(uA, fA);
  return o ? `About as long as ${o}` : null;
}
const Gf = 3e4;
function pA(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = z(() => Date.now());
  return $(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Gf - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Gf : !1;
}
const ng = (e) => e ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2";
function ig({ says: e, seen: t }) {
  return /* @__PURE__ */ M("span", { title: e, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${t ? "text-ink" : ""}`, children: [
    t ? /* @__PURE__ */ h(te, { name: "eye", className: "shrink-0" }) : null,
    /* @__PURE__ */ h("span", { className: "truncate", children: e })
  ] });
}
function A8({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = wm(e.bbox, e.unit), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = xm(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = pA(c, e.buildingSince), [f, p] = z(e.status !== "built");
  $(() => {
    e.status !== "built" && p(!0);
  }, [e.status]);
  const m = e.pieces ? null : hA(e.bbox), g = m0(), y = vh(), x = e.thumbnailUrl && y ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ M(
    "div",
    {
      onContextMenu: (b) => g.open(b, i ? void 0 : n),
      className: "chrome group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
      children: [
        g.menu,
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
                aA,
                {
                  src: x,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(J0, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          hc,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(mA, { name: e.name, onDone: (b) => r?.(b) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ h("span", { className: "text-warn", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : c ? /* @__PURE__ */ h(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : e.status === "built" && e.printed === void 0 ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(Sc, { draw: f }) }) : null
          ] }),
          /* @__PURE__ */ M("div", { className: "text-caption relative text-muted normal-case", children: [
            /* @__PURE__ */ h("p", { className: `truncate transition-opacity ${m ? "group-focus-within:opacity-0 group-hover:opacity-0" : ""}`, children: [o ? `${o} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " }),
            m ? /* @__PURE__ */ h("p", { className: "absolute inset-0 truncate opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100", children: m }) : null
          ] })
        ] }),
        /* @__PURE__ */ M("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${ng(!!e.mark && !l)}`, children: [
          e.printed !== void 0 && !u && !l ? /* @__PURE__ */ M("span", { className: `flex items-center gap-1.5 normal-case ${e.printed ? "text-pass" : ""}`, children: [
            e.printed ? /* @__PURE__ */ h(te, { name: "check" }) : null,
            e.printed ? "Printed" : "Not printed"
          ] }) : u ? /* @__PURE__ */ M("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ h(ig, { ...e.mark }) : /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (u || e.printed !== void 0 ? "" : Ql(e.revision)) })
        ] })
      ]
    }
  );
}
function mA({ name: e, onDone: t }) {
  const [n, i] = z(e), r = O(!1), o = (s) => {
    r.current || (r.current = !0, t(s && s.trim() && s.trim() !== e ? s.trim() : null));
  };
  return /* @__PURE__ */ h(
    "input",
    {
      autoFocus: !0,
      "aria-label": `Rename ${e}`,
      value: n,
      onFocus: (s) => s.currentTarget.select(),
      onChange: (s) => i(s.target.value),
      onBlur: () => o(n),
      onKeyDown: (s) => {
        s.keyCode !== 229 && (s.key === "Enter" ? o(n) : s.key === "Escape" && o(null));
      },
      className: "relative z-20 h-[22px] min-w-0 flex-1 rounded-[2px] border border-accent bg-ground px-1 text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink focus:outline-none"
    }
  );
}
function T8({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = m0(), r = vh(), o = xm(e.builtAt), s = e.pictures.slice(0, 4), { system: a } = e, l = a?.parts ?? e.parts;
  return /* @__PURE__ */ M("div", { onContextMenu: (c) => i.open(c, n), className: "chrome group relative", children: [
    i.menu,
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ M("div", { className: "relative flex h-full flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
      /* @__PURE__ */ h(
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
        /* @__PURE__ */ h("div", { className: "relative flex-1 overflow-hidden rounded-t-[6px] border-b border-line-soft", style: { minHeight: 380 }, children: /* @__PURE__ */ h("img", { loading: "lazy", decoding: "async", src: a.picture(r), alt: "", className: "absolute inset-0 size-full object-contain p-5" }) })
      ) : /* @__PURE__ */ h(
        "div",
        {
          className: q(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ h("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ h(te, { name: a ? "system" : "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((c, u) => /* @__PURE__ */ h("div", { className: "min-h-0 bg-ground", children: c ? c.thumbnailUrl ? /* @__PURE__ */ h(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${c.thumbnailUrl}&theme=dark` : c.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ h(J0, { bbox: c.bbox, ghost: !c.bbox, className: "size-full" }) : null }, u))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        hc,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ h("span", { className: "text-muted", children: /* @__PURE__ */ h(te, { name: a ? "system" : "folder" }) }),
          /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ h("p", { className: "text-caption truncate text-muted normal-case", children: a ? a.says : `${l} ${l === 1 ? "part" : "parts"}` })
      ] }),
      /* @__PURE__ */ M("div", { className: q("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", ng(!!e.mark)), children: [
        /* @__PURE__ */ M("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : a ? `${l} ${l === 1 ? "part" : "parts"}${a.printed ? `, ${a.printed} printed` : ""}` : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        e.mark ? /* @__PURE__ */ h(ig, { ...e.mark }) : /* @__PURE__ */ h("span", { children: a ? "System" : "Project" })
      ] })
    ] })
  ] });
}
function C8({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: o
}) {
  return /* @__PURE__ */ M("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    o ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Mc(kc.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(Fe, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(Fe, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    o
  ] });
}
function N8({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ M("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Mc(kc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const gA = 300, rg = "nurb.odd-drawer", qf = 40, sg = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function yA() {
  try {
    return localStorage.getItem(rg) !== sg();
  } catch {
    return !1;
  }
}
function E8({ query: e, onAsk: t }) {
  const [n, i] = z(null), [r] = z(yA), o = n !== null;
  $(() => {
    const l = setTimeout(() => i(e.trim()), gA);
    return () => clearTimeout(l);
  }, [e]), $(() => {
    if (!(!o || !r))
      try {
        localStorage.setItem(rg, sg());
      } catch {
      }
  }, [o, r]);
  const s = [...n ?? ""], a = s.length > qf ? `${s.slice(0, qf).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    o ? /* @__PURE__ */ h(xA, {}) : null,
    /* @__PURE__ */ M("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: o ? `Nothing here matches “${a}”.` : null }),
      o && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    o ? /* @__PURE__ */ h(Fe, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ M("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const hn = "#2B3748", og = "#CBD3DE", Zr = "#8E6D3C", Kf = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function Qr({ shaft: e, head: [t, n], slot: i, color: r = og }) {
  return /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: hn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: hn }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: hn, strokeWidth: "0.9" }) : null
  ] });
}
function xA() {
  return /* @__PURE__ */ M("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ M("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: Zr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(Qr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(Qr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: hn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: og, stroke: hn }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: Zr, stroke: hn }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: hn }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: Zr, stroke: hn }),
    /* @__PURE__ */ h("path", { d: Kf, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: Kf, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: Zr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(Qr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(Qr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
function P8({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ M(
    "div",
    {
      className: q("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        o ? /* @__PURE__ */ h("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ h("div", { className: "relative ml-[var(--side-bar,0px)] flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function wA({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ h(
    "div",
    {
      onContextMenu: n,
      className: q("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function D8({ children: e, className: t }) {
  return /* @__PURE__ */ h(wA, { className: q("items-center justify-center", t), children: e });
}
const Yf = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, ag = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function lg(e, t) {
  return ag.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const L8 = (e, t) => ag.has(e.kind) && lg(e, t), bA = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function vA({ count: e, used: t = !1, done: n = !1 }) {
  return n ? /* @__PURE__ */ M("span", { title: "All used", className: "flex h-[18px] shrink-0 items-center text-pass", children: [
    /* @__PURE__ */ h(Sc, { draw: !0 }),
    /* @__PURE__ */ h("span", { className: "sr-only", children: "All used" })
  ] }) : e ? /* @__PURE__ */ M("span", { className: `text-label shrink-0 text-ink ${t ? "font-semibold" : ""}`, children: [
    "×",
    e
  ] }) : null;
}
function R8({ items: e, saved: t, onManage: n, plain: i, using: r, done: o, places: s }) {
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((a) => {
      const l = !!t?.length && !lg(a, t);
      return /* @__PURE__ */ M("li", { "aria-current": r?.includes(a.name) ? "step" : void 0, className: i ? bA(!!r?.includes(a.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: a.kind === "oring" ? { border: `2px solid ${Yf.oring}` } : { backgroundColor: Yf[a.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ M("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ h("span", { className: "text-[13px] leading-[18px]", children: a.name }),
          a.note ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: a.note }) : null,
          s?.[a.name] ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: s[a.name] }) : null,
          l ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        i ? /* @__PURE__ */ h(vA, { count: a.count, used: r?.includes(a.name), done: o?.includes(a.name) }) : /* @__PURE__ */ M("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          a.count
        ] })
      ] }, a.name);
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
function I8(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function O8({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ M(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ M(G, { children: [
          /* @__PURE__ */ h("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function V8() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function kA({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: q("flex h-full items-center px-4", t), children: e });
}
function F8({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(kA, { className: n, children: /* @__PURE__ */ M("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function z8({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: q("flex h-full items-center gap-1 px-3", t), children: e });
}
const MA = tn(null);
function $8({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  const s = De(MA);
  return /* @__PURE__ */ M("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      q0,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || s ? /* @__PURE__ */ M("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          s ? /* @__PURE__ */ h(to, { icon: "sidebar", label: `Fold the chat (${s.keys})`, className: "-mr-2", onClick: s.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const SA = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function B8({ hand: e, problem: t, print: n, actions: i, after: r, beside: o, printRef: s, handRef: a, besideRef: l }) {
  return /* @__PURE__ */ M("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col justify-end gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: a, "aria-label": "Change by hand", className: "panel mb-auto flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    o ? /* @__PURE__ */ h("div", { ref: l, className: "flex w-full shrink-0 flex-col gap-4 empty:hidden", children: o }) : null,
    /* @__PURE__ */ M("section", { ref: s, "aria-label": "Print", className: `panel min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ M("div", { className: "min-h-0 overflow-y-auto", style: SA, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null,
      i ? r : null
    ] })
  ] });
}
function j8({ children: e, plain: t }) {
  return /* @__PURE__ */ M("div", { className: "panel flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const Xf = fe.out;
function W8({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(ot, { children: e ? /* @__PURE__ */ h(AA, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function AA({ expected: e, label: t, onStop: n }) {
  const i = Se(), [r] = z(() => performance.now()), [o, s] = z(0), [a, l] = z(!1);
  return $(() => {
    const c = setInterval(() => s((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ M(
    Y.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: Xf, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: Xf },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Ri(o) }),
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
const TA = fe.out, CA = fe.inOut, fn = 31, ms = 226, Qa = ms - fn, NA = 700, EA = 7;
function PA(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Qa / e * i >= EA) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: fn - 1 + (r + 1) * n * Qa / e, long: (r + 1) % 5 === 0 }));
}
function DA({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const o = Se() === !0, s = Ct(), a = Ns(fn), l = Ns(0), c = O(r);
  c.current = r;
  const [u, d] = z(t), f = fn + Qa * Math.min(1, Math.max(0, e / t)), p = O({ to: f, total: t });
  p.current = { to: f, total: t };
  const m = O(fn), g = O(void 0);
  $(() => {
    if (i) return;
    const v = (k) => {
      clearTimeout(g.current), g.current = void 0, m.current = p.current.to, d(p.current.total), o ? a.jump(m.current) : Mi(a, m.current, k ? { duration: Q.arrive, ease: CA } : { duration: Q.settle, ease: TA });
    };
    f >= m.current ? v(!1) : g.current ??= setTimeout(() => v(!0), NA);
  }, [f, t, i, o]), $(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), $(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, m.current = fn, o) return c.current?.();
    let v;
    const k = Mi(a, fn, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        v = Mi(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      k.stop(), v?.stop();
    };
  }, [i, o]);
  const y = as(a, (v) => Math.min(v + 4, ms)), x = as(a, (v) => Math.max(0, v - 24)), b = as(a, (v) => v > fn + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ M("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ M("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(Y.line, { x1: y, x2: ms, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${ms} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: s, children: /* @__PURE__ */ h(Y.rect, { x: "24", y: "0", width: x, height: "30" }) }),
    /* @__PURE__ */ M(Y.g, { style: { opacity: b }, children: [
      /* @__PURE__ */ h(Y.rect, { x: "24", y: "17", width: x, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${s})`, d: PA(u).map(({ at: v, long: k }) => `M${v.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ M(Y.g, { style: { x: a }, children: [
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ M(Y.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const LA = 12, RA = 700;
function _8({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(ot, { children: e ? /* @__PURE__ */ h(IA, { ...t }, "waiting") : null });
}
function IA({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [o, s] = Kl(), [a] = z(() => performance.now()), [l, c] = z(0);
  $(() => {
    const b = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(b);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = z(null), [p, m] = z(!1);
  $(() => {
    if (u)
      return f({ done: n, total: i }), m(!1);
    const b = setTimeout(() => m(!0), RA);
    return () => clearTimeout(b);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, y = O(!1), x = () => {
    if (!o) return s();
    y.current = !0, f(null);
  };
  return $(() => {
    !o && !g && s();
  }, [o, g === null]), /* @__PURE__ */ M("div", { "aria-hidden": o ? void 0 : !0, className: q("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", o ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: Mc(kc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ M("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ M("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ M("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(DA, { ...g, label: e, over: !o || p && !u, onGone: x }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ M(Y.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Q.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Ri(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= LA ? r : null })
    ] })
  ] });
}
const cg = fe.out, OA = 3e3;
function U8({ on: e }) {
  const t = Se();
  return /* @__PURE__ */ h(ot, { children: e ? /* @__PURE__ */ h(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Q.settle, ease: cg },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function H8({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: o }) {
  const s = Se(), a = O(e), [l, c] = z(!1), [u, d] = z(!1), f = u || r;
  $(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), OA);
    return () => clearTimeout(y);
  }, [e]);
  const p = e ? "working" : l ? "finished" : null, m = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: s ? 0 : Q.settle, ease: cg }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(ot, { mode: "popLayout", initial: !1, children: p ? /* @__PURE__ */ h(
    Y.div,
    {
      ...m,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: p === "working" ? /* @__PURE__ */ M(G, { children: [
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
        t ? /* @__PURE__ */ M(G, { children: [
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
        o ? /* @__PURE__ */ M(
          "button",
          {
            type: "button",
            disabled: f,
            onClick: () => {
              d(!0), o();
            },
            className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
              f ? "Stopping" : "Stop"
            ]
          }
        ) : /* @__PURE__ */ h("span", { className: "w-1.5" })
      ] }) : /* @__PURE__ */ M(G, { children: [
        /* @__PURE__ */ h(Sc, { draw: !0, className: "text-pass" }),
        /* @__PURE__ */ h("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    p
  ) : null }) });
}
const VA = fe.out;
function G8({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = Se() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ M(
    Y.div,
    {
      ...s,
      transition: { duration: o ? 0 : Q.settle, ease: VA },
      className: q("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ h(Fe, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(Fe, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const FA = fe.out, zA = { duration: Q.settle, ease: FA }, $A = { duration: 0 };
function BA({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = z("idle"), r = O("idle"), o = O(0), s = O(null), a = O(!0), l = O(e);
  l.current = e;
  const c = Pe(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), u = Pe(() => {
    if (r.current === "pending") return;
    c();
    const d = ++o.current;
    r.current = "pending", i("pending");
    const f = (p) => {
      !a.current || d !== o.current || (r.current = p, i(p), s.current = setTimeout(() => {
        !a.current || d !== o.current || (r.current = "idle", i("idle"));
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
function jA({ still: e }) {
  return /* @__PURE__ */ M(
    Y.svg,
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
function Zf({ d: e, extra: t }) {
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
function q8({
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
  const c = Se(), { status: u, run: d, pending: f } = BA({ action: r, resetAfter: o }), p = c ? $A : zA, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(jA, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(Zf, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(Zf, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((y) => y.key === u) ?? m[0];
  return /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h(
      Fe,
      {
        variant: s,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (Ti("press"), d());
        },
        children: /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((y) => /* @__PURE__ */ M(
          Y.span,
          {
            initial: !1,
            animate: y.key === u ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: u === "success" ? n : u === "error" ? i : "" })
  ] });
}
const Qf = fe.out;
function WA(e, t = 900) {
  const [n, i] = z({ direction: null, from: e, changeId: 0, flashing: !1 }), r = O(e), o = O(null);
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
function K8({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = WA(e, i), l = Se(), c = t ? t(e) : String(e), [u, d] = z(c);
  $(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const f = { duration: l ? 0 : Q.settle, ease: Qf }, p = { duration: l ? 0 : Q.tick * 2, ease: Qf };
  return /* @__PURE__ */ M(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: q(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ h(
          Y.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: f,
            className: q(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(ot, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(ot, { initial: !1, children: s && o ? /* @__PURE__ */ h(
          Y.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: f },
            transition: f,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: o === "up" ? /* @__PURE__ */ h("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ h("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${o}`
        ) : null }) }),
        /* @__PURE__ */ h("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${u}` : u })
      ]
    }
  );
}
const _A = fe.out, Jf = [100, 93, 97, 88, 95, 91];
function UA(e, t) {
  return t > 1 && e === t - 1 ? 62 : Jf[(e * 7 + 3) % Jf.length];
}
function HA({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = z(!1), o = O(0);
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
function Y8({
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
  const { showSkeleton: c } = HA({ loading: e, delay: o, minVisible: s }), u = Se(), d = O(null), f = O(null), [p, m] = z(!1), g = r ?? n * i, y = { duration: u ? 0 : Q.settle, ease: _A };
  return $(() => {
    const x = d.current;
    if (!x || typeof ResizeObserver > "u") return;
    const b = () => m(x.scrollHeight - x.clientHeight > 1);
    b();
    const v = new ResizeObserver(b);
    return v.observe(x), f.current && v.observe(f.current), () => v.disconnect();
  }, []), /* @__PURE__ */ M(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: g },
      className: q("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ h(
          Y.div,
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
        /* @__PURE__ */ h(ot, { initial: !1, children: c ? /* @__PURE__ */ h(
          Y.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (x, b) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${UA(b, n)}%` } }) }, b))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const eh = fe.out, th = 0.35, GA = 2200;
function X8({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = Se(), l = Ct(), [c, u] = z(0), d = e === null;
  $(() => {
    if (!d || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function A() {
      const P = th * (1 - Math.exp(-(performance.now() - v) / GA));
      u((C) => Math.max(C, P)), th - P > 2e-3 && (k = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, f), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), y = !d && m >= 1, x = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, b = { duration: a ? 0 : Q.settle, ease: eh };
  return /* @__PURE__ */ M("div", { className: q("w-full", s), children: [
    /* @__PURE__ */ M("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ h("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ M("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ h(
          Y.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: b,
            children: r
          }
        ),
        /* @__PURE__ */ M(
          Y.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: d ? 0 : 1 },
            transition: b,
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
        ...x,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ h("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, k) => /* @__PURE__ */ h(
          Y.span,
          {
            "data-lit": k < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: k < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: eh }
          },
          k
        )) }) : /* @__PURE__ */ h(
          Y.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: b
          }
        )
      }
    ),
    /* @__PURE__ */ h("span", { "aria-live": "polite", className: "sr-only", children: y ? o : d ? r : "" })
  ] });
}
const ta = fe.out, nh = { duration: 0 }, ih = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function qA({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = z(t), s = e ?? r, a = O(n);
  a.current = n;
  const l = O(i);
  l.current = i;
  const c = Pe((m) => {
    o(m), a.current?.(m);
  }, []), u = Pe(() => c("folded"), [c]), d = Pe(() => c("open"), [c]), f = Pe(() => c(s === "open" ? "folded" : "open"), [c, s]), p = Pe(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: s,
    open: s === "open",
    folded: s === "folded",
    dismissed: s === "dismissed",
    fold: u,
    expand: d,
    toggle: f,
    dismiss: p
  };
}
function Z8({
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
  dismissLabel: u = "Dismiss notice",
  className: d
}) {
  const f = Se() === !0, p = Ct(), m = `${p}-body`, g = `${p}-title`, { state: y, open: x, dismissed: b, toggle: v, fold: k, dismiss: A } = qA({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: f ? 0 : Q.settle, ease: ta };
  return /* @__PURE__ */ M(G, { children: [
    /* @__PURE__ */ h(
      Y.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: b ? 0 : "auto", opacity: b ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ M(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: q("rounded-[12px] border", ih[r].surface, d),
            children: [
              /* @__PURE__ */ M("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("flex shrink-0", ih[r].mark), children: /* @__PURE__ */ h(te, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ M(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (N) => {
                      N.key !== "Escape" || !x || (N.stopPropagation(), k());
                    },
                    "aria-expanded": x,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ h(
                        Y.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: x ? 180 : 0 },
                          transition: f ? nh : { duration: Q.tick, ease: ta },
                          children: /* @__PURE__ */ h(te, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ h(to, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              P ? /* @__PURE__ */ h(
                Y.div,
                {
                  id: m,
                  inert: !x,
                  initial: !1,
                  animate: { height: x ? "auto" : 0, opacity: x ? 1 : 0 },
                  transition: f ? nh : { height: C, opacity: { duration: Q.tick, ease: ta, delay: x ? 0.05 : 0 } },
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
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: y === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const KA = fe.out, ug = { duration: 0 }, YA = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function Q8({ linger: e = 2e3 } = {}) {
  const [t, n] = z(null), i = O(0), r = O(null), o = Pe(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = Pe(
    (d) => {
      o(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [o]
  ), a = Pe((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = Pe(() => {
    o(), n(null);
  }, [o]), c = Pe(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), u = Pe(
    (d) => {
      o(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [o]
  );
  return $(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: u, dismiss: l };
}
function J8({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = Se() === !0, o = XA(e, r ? 0 : Q.settle * 1e3), s = !e && o !== null, [a, l] = z(""), c = O(/* @__PURE__ */ new Set()), u = o?.tone ?? "working";
  return $(() => {
    if (!e) return;
    const d = `${e.id}:${u}`;
    c.current.has(d) || (c.current.add(d), l(
      u === "working" ? `${e.title} started.` : u === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, u]), /* @__PURE__ */ M("div", { role: "region", "aria-label": n, className: q("pointer-events-none flex justify-center", i), children: [
    o ? /* @__PURE__ */ M(
      Y.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: s ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? ug : { duration: Q.settle, ease: KA },
        style: { transformOrigin: "50% 0%" },
        className: q(
          s ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(ZA, { tone: u, reduced: r }),
          /* @__PURE__ */ M("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ h("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: o.title }),
            o.detail ? /* @__PURE__ */ h(
              "span",
              {
                className: q(
                  "block",
                  u === "fail" ? "text-[12px] leading-4 break-words text-ink-soft" : "text-caption truncate text-muted"
                ),
                children: o.detail
              }
            ) : null
          ] }),
          t && u !== "working" ? /* @__PURE__ */ h(to, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      o.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function XA(e, t) {
  const [n, i] = z(e);
  return e && e !== n && i(e), $(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function ZA({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(te, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : /* @__PURE__ */ h(
    Y.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? ug : YA,
      children: /* @__PURE__ */ h(te, { name: "loader" })
    }
  );
}
const QA = fe.out, rh = { duration: 0 }, JA = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function eT({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = JA,
  className: r
}) {
  const o = Se() === !0, [s, a] = z(0);
  $(() => {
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
      className: q(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ h(ot, { initial: !1, children: e > 0 ? /* @__PURE__ */ M(
          Y.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: rh } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? rh : { duration: Q.settle, ease: QA },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ h(te, { name: "arrow-up" }) }),
              /* @__PURE__ */ h("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const dg = fe.out, pi = { duration: 0 };
function e7({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function t7({ reduced: e }) {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h(
    Y.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Q.settle, ease: dg }
    }
  ) });
}
function n7() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function i7({ reduced: e }) {
  return /* @__PURE__ */ M(
    Y.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? pi : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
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
function tT({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = e7({ steps: e, current: t, failed: n }), l = Se() === !0, [c, u] = z("");
  $(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Q.settle, ease: dg };
  return /* @__PURE__ */ M("div", { className: q("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((f) => /* @__PURE__ */ M(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ h("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ h(ot, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ h(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pi },
              transition: d,
              children: /* @__PURE__ */ h(t7, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pi },
              transition: d,
              children: /* @__PURE__ */ h(n7, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            Y.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pi },
              transition: d,
              children: /* @__PURE__ */ h(i7, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ h(
            Y.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pi },
              transition: pi
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ h("span", { className: q("text-caption min-w-0 flex-1 truncate transition-colors", r7[f.status]), children: f.label }),
          f.meta ? /* @__PURE__ */ h(
            "span",
            {
              "aria-hidden": f.status !== "done",
              className: q(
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
    /* @__PURE__ */ h("span", { className: "sr-only", "aria-live": s || n ? "polite" : "off", children: s ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const s7 = fe.out, fg = /-?\d*\.?\d+/g, o7 = "12", a7 = {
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
  const t = e.match(fg);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function c7(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(fg, o7);
    return { key: o, d: l, visible: !l7(l) };
  });
}
function nT({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = a7[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ot(() => c7(s, a), [s, a]), u = Se() ? { duration: 0 } : { duration: Q.settle, ease: s7 };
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
      className: o,
      style: { display: "block" },
      children: l.map((d) => /* @__PURE__ */ h(
        Y.path,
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
const hg = fe.out;
function u7({ value: e }) {
  const t = Se() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(ot, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    Y.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: hg },
      children: e
    },
    e
  ) }) });
}
function iT({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = z(0), o = O(!1), s = e.length;
  $(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, Ti("scan"));
  }, [s]);
  const a = Jl(!0), l = e[0];
  if (!l) return null;
  const c = i + s, u = Math.min(i + 1, c), d = (f) => {
    r((p) => p + 1), t(l.id, f);
  };
  return /* @__PURE__ */ M("div", { className: q("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ M("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ M("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(u7, { value: u }),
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
    /* @__PURE__ */ h(Y.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(ot, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ M(
      Y.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: hg },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ h("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ h(Fe, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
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
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function sh(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(d7);
  if (!n) return t;
  for (const i of f7(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function h7(e, t) {
  const n = sh(e), i = sh(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function p7(e, t) {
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
function m7(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const oh = 12;
function rT({ input: e, className: t }) {
  const [n, i] = z(null), [r, o] = z(!1), s = Jl(n !== null), a = m7(e), l = a?.before !== void 0 ? h7(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = p7(a.before ?? "", a.after), d = r ? u : u.slice(0, oh);
  return /* @__PURE__ */ M("div", { className: q("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1", children: c.map((f) => /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        "aria-expanded": n === f,
        onClick: () => i((p) => p === f ? null : f),
        className: q(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === f && "text-ink"
        ),
        children: f
      },
      f
    )) }),
    /* @__PURE__ */ h(Y.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: s.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((f, p) => /* @__PURE__ */ M(
        "span",
        {
          className: q(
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
      !r && u.length > oh ? /* @__PURE__ */ h(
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
const pg = fe.out;
function sT({ active: e, label: t = "Drop the photo here" }) {
  const n = Se() === !0;
  return /* @__PURE__ */ h(ot, { initial: !1, children: e ? /* @__PURE__ */ h(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: pg },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function oT({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = z(0), s = Se() === !0;
  return $(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: q("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(ot, { initial: !1, children: /* @__PURE__ */ h(
    Y.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Q.settle, ease: pg },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function aT(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Kk as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  v8 as AddPrinterDialog,
  iT as ApprovalCard,
  W7 as AssistantMarkdown,
  aA as BlurUpImage,
  j7 as BuildCard,
  Fe as Button,
  $8 as ChatPanel,
  Z8 as CollapsibleBanner,
  M8 as ConfirmDialog,
  oT as CyclingPlaceholder,
  K7 as DesignsCard,
  Sc as DrawnCheck,
  sT as DropHint,
  rT as EditChips,
  N8 as EmptyProject,
  C8 as EmptyShelf,
  d8 as ExportMenu,
  U0 as Floating,
  O8 as FloatingHeader,
  MA as FoldChatContext,
  R8 as HardwareList,
  kA as HeaderCell,
  V8 as HeaderDivider,
  z8 as HeaderIcons,
  F8 as HeaderStack,
  tA as HoldToConfirm,
  te as Icon,
  to as IconButton,
  nT as IconMorph,
  J0 as IsoBox,
  J8 as LiveActivity,
  q8 as LoadingButton,
  S8 as Lockup,
  G7 as MeasurementCard,
  hc as Menu,
  Xk as MessageLink,
  Yk as MessageLinks,
  eT as NewItemsPill,
  E8 as NothingMatches,
  Z7 as PRINTER,
  q0 as PanelStrip,
  A8 as PartCard,
  B8 as PartRail,
  u8 as PartSize,
  vA as PlainCount,
  f8 as PrinterMenu,
  X8 as ProgressBar,
  T8 as ProjectCard,
  Fa as SegmentedControl,
  X7 as SizeCard,
  Y8 as SkeletonSwap,
  H7 as SpecCard,
  P8 as Stage,
  W8 as StageBuilding,
  wA as StageColumn,
  D8 as StageEmpty,
  j8 as StageNotice,
  _8 as StageWaiting,
  H8 as StageWorking,
  J6 as StepStage,
  tT as TaskSteps,
  fS as Thing,
  km as ToolStepCard,
  yv as ToolStepGroup,
  t3 as UnitContext,
  G8 as UpdateCard,
  K8 as ValueFlash,
  s8 as ViewerIsland,
  U8 as WorkingFrame,
  Y7 as askedSizes,
  Z0 as bedLine,
  kc as brand,
  l8 as canMakeVideo,
  p7 as changedLines,
  a3 as changedSize,
  ym as clock,
  k8 as colorName,
  x8 as countName,
  Ti as cue,
  y8 as currentVariant,
  OS as decimals,
  h7 as diffDefaults,
  s3 as dimensionSource,
  g8 as dirtyValues,
  Q as duration,
  fe as ease,
  Ri as elapsedLabel,
  wm as formatBbox,
  a8 as handOn,
  ps as heardMm,
  Ys as inches,
  B7 as initials,
  Y0 as isCount,
  Ht as isDark,
  w8 as isLength,
  sh as keywordDefaults,
  c8 as makeVideo,
  mM as motionUnit,
  O7 as onSelection,
  L8 as owned,
  b8 as paramWords,
  _7 as partInside,
  oc as partWords,
  aT as photoDescription,
  bA as plainRow,
  e8 as playedTracks,
  n8 as plug,
  J7 as pulledColors,
  h8 as rangeFor,
  p8 as readSize,
  E7 as readSoundPrefs,
  A1 as readThemeChoice,
  xm as relativeTime,
  Ql as rev,
  vc as saidIn,
  P7 as setSoundEnabled,
  D7 as setSoundVolume,
  R7 as setThemeChoice,
  q7 as settledDesigns,
  cv as sizeIn,
  U7 as sizeName,
  m8 as sizeSaid,
  m7 as sourceEdit,
  $7 as stackLabel,
  o8 as stageFor,
  V7 as startSelecting,
  I7 as startTheme,
  i8 as steer,
  r8 as step,
  Uf as tidy,
  t8 as timed,
  Q7 as toolUnits,
  I8 as totalHardware,
  bc as typedNumber,
  X0 as unitOf,
  BA as useAsyncAction,
  Jl as useAutoHeight,
  p0 as useBeside,
  oA as useBlurUpImage,
  qA as useCollapsibleBanner,
  m0 as useContextMenu,
  F7 as useCopyToClipboard,
  S1 as useDensity,
  eA as useHoldToConfirm,
  vh as useIsDark,
  Q8 as useLiveActivity,
  Ah as useModal,
  L7 as usePicture,
  eo as useSizeSaid,
  HA as useSkeletonSwap,
  e7 as useTaskSteps,
  n3 as useUnit,
  WA as useValueFlash,
  ES as videoOf,
  Mt as words
};
