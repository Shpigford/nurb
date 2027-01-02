import * as Bo from "react";
import { useSyncExternalStore as Tg, useRef as O, useLayoutEffect as it, useState as z, useEffect as $, useCallback as De, createContext as tn, useId as Ct, useContext as Le, useInsertionEffect as Qa, useMemo as Ot, Children as Cg, isValidElement as Ng, Fragment as Ja, createElement as Eg, forwardRef as el, Component as Pg, useImperativeHandle as sh } from "react";
import { jsx as h, jsxs as S, Fragment as q } from "react/jsx-runtime";
import G from "clsx";
import Dg from "react-markdown";
import { MathUtils as Re, Float32BufferAttribute as tl, Mesh as re, Ray as Lg, Matrix4 as Ze, Vector3 as D, Group as me, MeshStandardMaterial as Ut, MeshBasicMaterial as Ce, GreaterDepth as ah, DoubleSide as St, BufferGeometry as yt, Quaternion as mt, IncrementWrapStencilOp as os, BackSide as Rg, AlwaysStencilFunc as Ig, DecrementWrapStencilOp as ss, FrontSide as Og, Color as be, LineBasicMaterial as Bt, BufferAttribute as We, PlaneGeometry as mr, BoxGeometry as jo, SphereGeometry as Hn, LineSegments as Ai, EdgesGeometry as nl, Box3 as Ve, Frustum as Vg, SRGBColorSpace as il, Vector2 as At, CylinderGeometry as lh, Triangle as ch, Euler as ta, RingGeometry as Fg, LatheGeometry as zg, CanvasTexture as $g, WebGLRenderTarget as Bg, Scene as go, OrthographicCamera as jg, ShaderMaterial as uh, TextureLoader as Wg, CatmullRomCurve3 as dh, TubeGeometry as fh, ExtrudeGeometry as _g, ShapeGeometry as hh, Shape as ph, Plane as rl, DirectionalLight as Ug, ShadowMaterial as Hg, AmbientLight as Gg, NeutralToneMapping as qg, PCFShadowMap as Kg, PMREMGenerator as Yg, WebGLRenderer as Xg, ReplaceStencilOp as as, NotEqualStencilFunc as Zg, PerspectiveCamera as mh, Raycaster as Qg, Box2 as Jg, Sphere as e1, InstancedMesh as t1, MeshLambertMaterial as n1 } from "three";
import { LineMaterial as gn } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Tt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as yn } from "three/addons/lines/LineSegmentsGeometry.js";
import { ConvexGeometry as i1 } from "three/addons/geometries/ConvexGeometry.js";
import { OrbitControls as r1 } from "three/addons/controls/OrbitControls.js";
import { createPortal as ol } from "react-dom";
import { GLTFLoader as zc } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as o1 } from "three/addons/environments/RoomEnvironment.js";
const gh = {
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
function s1(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(gh, e);
}
const sl = 0.05, a1 = 0.05, l1 = 1e-3, c1 = 4;
function u1(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + sl);
}
function d1(e, t, n, i) {
  const r = n.attack + n.decay + sl, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function f1(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function h1(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + sl));
}
function p1(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(l1) / Math.log(e.feedback)));
}
let ls = null;
function m1(e) {
  if (ls)
    return ls;
  const t = e.createGain();
  t.gain.value = c1;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), ls = t, t;
}
function $c(e, t, n) {
  const i = e.currentTime, r = m1(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? f1(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? u1(e, s, l, c) : d1(e, s, l, c);
  }
  const a = (h1(t) + p1(t.shimmer) + a1) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let Lr = null, na = !0, ia = 1;
function yh(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function g1(e) {
  typeof e == "boolean" && (na = e);
}
function y1(e) {
  ia = yh(e, ia);
}
function x1() {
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
function w1(e = "chime", t) {
  if (!na || !s1(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ia * yh(t?.volume, 1);
  if (n === 0)
    return;
  const i = x1();
  if (!i)
    return;
  const r = gh[e];
  if (i.state === "running")
    $c(i, r, n);
  else
    try {
      i.resume().then(() => {
        na && i.state === "running" && $c(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const bi = "nurb-sound-enabled", al = "nurb-sound-volume", Bc = "nurb-completion-sound", ll = 0.6;
function On(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function yo(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function cl(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ll;
}
function S7() {
  const e = On(Bc);
  e !== null && (e === "off" && On(bi) === null && yo(bi, "off"), yo(Bc, null));
  const t = On(bi) !== "off", n = On(al), i = n === null ? ll : cl(Number(n));
  return ul(t, i), { enabled: t, volume: i };
}
function A7(e) {
  yo(bi, e ? null : "off"), ul(e, b1());
}
function T7(e) {
  const t = cl(e);
  yo(al, String(t)), ul(On(bi) !== "off", t);
}
function b1() {
  const e = On(al);
  return e === null ? ll : cl(Number(e));
}
function ul(e, t) {
  try {
    g1(e), y1(t);
  } catch {
  }
}
function Ti(e, t) {
  if (!(typeof window > "u") && On(bi) !== "off")
    try {
      w1(e, t);
    } catch {
    }
}
const ra = "nurb-theme", xh = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function v1() {
  let e = null;
  try {
    e = localStorage.getItem(ra);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function oa() {
  const e = v1(), t = e === "dark" || e === "system" && !!xh?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function C7(e) {
  try {
    e === "system" ? localStorage.removeItem(ra) : localStorage.setItem(ra, e);
  } catch {
  }
  oa();
}
function N7() {
  oa(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), xh?.addEventListener("change", oa);
}
const Ht = () => document.documentElement.dataset.theme === "dark", k1 = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, wh = () => Tg(k1, Ht, () => !1), bh = "input, textarea, [contenteditable='true']";
function vh(e) {
  const t = getComputedStyle(e);
  return (t.webkitUserSelect || t.userSelect) === "none";
}
function kh(e) {
  const t = e instanceof Text ? e.parentElement : e;
  return !(t instanceof Element) || vh(t) ? !1 : [...t.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && !!n.textContent?.trim());
}
function E7(e) {
  const t = getSelection();
  return !!t?.toString() && kh(e) && t.getRangeAt(0).intersectsNode(e);
}
function jc() {
  document.activeElement?.matches(bh) || getSelection()?.removeAllRanges();
}
function P7() {
  document.addEventListener("selectstart", (e) => {
    const t = e.target instanceof Element ? e.target : e.target?.parentElement;
    t?.closest(bh) || kh(e.target) || (e.preventDefault(), t !== document.body && t !== document.documentElement && jc());
  }), document.addEventListener("pointerdown", (e) => {
    e.button === 0 && e.target instanceof Element && vh(e.target) && jc();
  }, !0);
}
const Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, he = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, M1 = 140;
function Mh() {
  const e = O(null);
  return it(() => {
    const t = e.current;
    return t instanceof HTMLDialogElement && t.showModal(), () => {
      const n = S1() ? A1(t) : void 0;
      t instanceof HTMLDialogElement && t.close?.(), n?.box.width && queueMicrotask(() => {
        t.isConnected || T1(t, n);
      });
    };
  }, []), e;
}
const S1 = () => typeof Element.prototype.animate == "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function A1(e) {
  return {
    box: e.getBoundingClientRect(),
    scrim: e instanceof HTMLDialogElement ? getComputedStyle(e, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [e, ...e.querySelectorAll("*")].filter((t) => t.scrollTop || t.scrollLeft).map((t) => [t, t.scrollTop, t.scrollLeft])
  };
}
function T1(e, { box: t, scrim: n, scrolled: i }) {
  const r = document.createElement("div");
  r.inert = !0, r.ariaHidden = "true", Object.assign(r.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: n }), Object.assign(e.style, { position: "fixed", margin: "0", left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" }), e instanceof HTMLDialogElement && e.setAttribute("open", ""), r.append(e), ([...document.querySelectorAll("dialog:modal")].pop() ?? document.body).append(r);
  for (const [a, l, c] of i) a.scrollTo({ top: l, left: c, behavior: "instant" });
  const o = () => r.remove();
  r.animate({ opacity: [1, 0] }, { duration: M1, easing: "ease-out", fill: "forwards" }).finished.then(o, o);
}
function D7({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = z("idle"), s = O(null);
  $(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = De(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = De(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!C1(l)) throw new Error("clipboard unavailable");
        Ti("success"), t?.(l), o("copied");
      } catch (c) {
        Ti("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function C1(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const N1 = {
  section: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ h("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ h("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no circle with a line in it at 12px, so this is its circle with one.
  "not-checked": /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "5.25" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "6", x2: "8.25", y2: "6" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  play: /* @__PURE__ */ h("polygon", { points: "3.5 2 10 6 3.5 10" }),
  "chevron-right": /* @__PURE__ */ h("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ h("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ h("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ h("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ h("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ h("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ h("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ h("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ h("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ h("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ h("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ h("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ h("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ h("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ h("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ h("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ h("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ h("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ h("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ h("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ h("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ h("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ h("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ h("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ S(q, { children: [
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
  loader: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ h("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ h("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ h("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ h("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ h("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ h("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ h("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ h("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ h("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ h("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ S(q, { children: [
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
  user: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ h("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ h("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ h("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ h("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ h("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ h("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ h("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ h("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ S(q, { children: [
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
      children: N1[e]
    }
  );
}
const dl = tn({});
function gr(e) {
  const t = O(null);
  return t.current === null && (t.current = e()), t.current;
}
const E1 = typeof window < "u", nr = E1 ? it : $, yr = /* @__PURE__ */ tn(null);
function fl(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function jn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Vt = (e, t, n) => n > t ? t : n < e ? e : n;
function sa(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Gn = () => {
}, xt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Gn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(sa(t, n));
}, xt = (e, t, n) => {
  if (!e)
    throw new Error(sa(t, n));
});
const Zt = {}, hl = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), pl = (e) => typeof e == "object" && e !== null, ml = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Sh(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const It = /* @__NO_SIDE_EFFECTS__ */ (e) => e, xr = (...e) => e.reduce((t, n) => (i) => n(t(i))), Ci = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class xo {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return fl(this.subscriptions, t), () => this.remove(t);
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
const dt = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, pt = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Ah = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Wc = /* @__PURE__ */ new Set();
function Wo(e, t, n) {
  e || Wc.has(t) || (console.warn(sa(t, n)), Wc.add(t));
}
const P1 = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Th = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, D1 = 1e-7, L1 = 12;
function R1(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Th(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > D1 && ++a < L1);
  return o;
}
// @__NO_SIDE_EFFECTS__
function wr(e, t, n, i) {
  if (e === t && n === i)
    return It;
  const r = (s) => R1(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Th(r(s), t, i);
}
const Ch = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, gl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Nh = /* @__PURE__ */ wr(0.33, 1.53, 0.69, 0.99), yl = /* @__PURE__ */ gl(Nh), Eh = /* @__PURE__ */ Ch(yl), Ph = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * yl(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), xl = (e) => 1 - Math.sin(Math.acos(e)), Dh = /* @__PURE__ */ gl(xl), Lh = /* @__PURE__ */ Ch(xl), I1 = /* @__PURE__ */ wr(0.42, 0, 1, 1), O1 = /* @__PURE__ */ wr(0, 0, 0.58, 1), Rh = /* @__PURE__ */ wr(0.42, 0, 0.58, 1), Ih = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Oh(e, t) {
  return /* @__PURE__ */ Ih(e) ? e[P1(0, e.length, t)] : e;
}
const Vh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", _c = {
  linear: It,
  easeIn: I1,
  easeInOut: Rh,
  easeOut: O1,
  circIn: xl,
  circInOut: Lh,
  circOut: Dh,
  backIn: yl,
  backInOut: Eh,
  backOut: Nh,
  anticipate: Ph
}, V1 = (e) => typeof e == "string", Uc = (e) => {
  if (/* @__PURE__ */ Vh(e)) {
    xt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ wr(t, n, i, r);
  } else if (V1(e))
    return xt(_c[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), _c[e];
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
function F1(e) {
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
const z1 = 40;
function Fh(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Rr.reduce((v, k) => (v[k] = F1(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: p, postRender: m } = o, g = () => {
    const v = Zt.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, z1), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Rr.reduce((v, k) => {
    const A = o[k];
    return v[k] = (P, C = !1, N = !1) => (n || y(), A.schedule(P, C, N)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < Rr.length; k++)
      o[Rr[k]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: le, cancel: Qt, state: $e, steps: cs } = /* @__PURE__ */ Fh(typeof requestAnimationFrame < "u" ? requestAnimationFrame : It, !0);
let Qr;
function $1() {
  Qr = void 0;
}
const Qe = {
  now: () => (Qr === void 0 && Qe.set($e.isProcessing || Zt.useManualTiming ? $e.timestamp : performance.now()), Qr),
  set: (e) => {
    Qr = e, queueMicrotask($1);
  }
}, vi = (e) => Math.round(e * 1e5) / 1e5, zh = (e) => (t) => typeof t == "string" && t.startsWith(e), $h = /* @__PURE__ */ zh("--"), B1 = /* @__PURE__ */ zh("var(--"), wl = (e) => B1(e) ? j1.test(e.split("/*")[0].trim()) : !1, j1 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Hc(e) {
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
}, bl = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function W1(e) {
  return e == null;
}
const _1 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, vl = (e, t) => (n) => !!(typeof n == "string" && _1.test(n) && n.startsWith(e) || t && !W1(n) && Object.prototype.hasOwnProperty.call(n, t)), Bh = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(bl);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, U1 = (e) => Vt(0, 255, e), us = {
  ...Di,
  transform: (e) => Math.round(U1(e))
}, Vn = {
  test: /* @__PURE__ */ vl("rgb", "red"),
  parse: /* @__PURE__ */ Bh("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + us.transform(e) + ", " + us.transform(t) + ", " + us.transform(n) + ", " + vi(ir.transform(i)) + ")"
};
function H1(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const aa = {
  test: /* @__PURE__ */ vl("#"),
  parse: H1,
  transform: Vn.transform
}, br = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Kt = /* @__PURE__ */ br("deg"), Wt = /* @__PURE__ */ br("%"), W = /* @__PURE__ */ br("px"), G1 = /* @__PURE__ */ br("vh"), q1 = /* @__PURE__ */ br("vw"), Gc = {
  ...Wt,
  parse: (e) => Wt.parse(e) / 100,
  transform: (e) => Wt.transform(e * 100)
}, mi = {
  test: /* @__PURE__ */ vl("hsl", "hue"),
  parse: /* @__PURE__ */ Bh("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Wt.transform(vi(t)) + ", " + Wt.transform(vi(n)) + ", " + vi(ir.transform(i)) + ")"
}, Be = {
  test: (e) => Vn.test(e) || aa.test(e) || mi.test(e),
  parse: (e) => Vn.test(e) ? Vn.parse(e) : mi.test(e) ? mi.parse(e) : aa.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Vn.transform(e) : mi.transform(e),
  getAnimatableNone: (e) => {
    const t = Be.parse(e);
    return t.alpha = 0, Be.transform(t);
  }
}, K1 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, jh = /* @__PURE__ */ new RegExp(bl.source), Wh = /* @__PURE__ */ new RegExp(K1.source, "i");
function Y1(e) {
  return isNaN(e) && typeof e == "string" && (jh.test(e) || Wh.test(e));
}
const _h = "number", Uh = "color", X1 = "var", Z1 = "var(", qc = "${}", Q1 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function J1(e) {
  const t = e.toString();
  return jh.test(t) || Wh.test(t);
}
function rr(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(Q1, (l) => (Be.test(l) ? (i.color.push(s), r.push(Uh), n.push(Be.parse(l))) : l.startsWith(Z1) ? (i.var.push(s), r.push(X1), n.push(l)) : (i.number.push(s), r.push(_h), n.push(parseFloat(l))), ++s, qc)).split(qc);
  return { values: n, split: a, indexes: i, types: r };
}
function ey(e) {
  return rr(e).values;
}
function Hh({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === _h ? r += vi(i[s]) : o === Uh ? r += Be.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function ty(e) {
  return Hh(rr(e));
}
const ny = (e) => typeof e == "number" ? 0 : Be.test(e) ? Be.getAnimatableNone(e) : e, iy = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : ny(e);
function ry(e) {
  const t = rr(e);
  return Hh(t)(t.values.map((i, r) => iy(i, t.split[r])));
}
const gt = {
  test: Y1,
  parse: ey,
  createTransformer: ty,
  getAnimatableNone: ry
};
function ds(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function oy({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = ds(l, a, e + 1 / 3), s = ds(l, a, e), o = ds(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function wo(e, t) {
  return (n) => n > 0 ? t : e;
}
const fe = (e, t, n) => e + (t - e) * n, fs = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, sy = [aa, Vn, mi], ay = (e) => sy.find((t) => t.test(e));
function Kc(e) {
  const t = ay(e);
  if (!t)
    return Gn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === mi && (n = oy(n)), n;
}
const Yc = (e, t) => {
  const n = Kc(e), i = Kc(t);
  if (!n || !i)
    return wo(e, t);
  const r = { ...n };
  return (s) => (r.red = fs(n.red, i.red, s), r.green = fs(n.green, i.green, s), r.blue = fs(n.blue, i.blue, s), r.alpha = fe(n.alpha, i.alpha, s), Vn.transform(r));
}, la = /* @__PURE__ */ new Set(["none", "hidden"]);
function ly(e, t) {
  return la.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function cy(e, t) {
  return (n) => fe(e, t, n);
}
function kl(e) {
  return typeof e == "number" ? cy : typeof e == "string" ? wl(e) ? wo : Be.test(e) ? Yc : fy : Array.isArray(e) ? Gh : typeof e == "object" ? Be.test(e) ? Yc : uy : wo;
}
function Gh(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => kl(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function uy(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = kl(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function dy(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const fy = (e, t) => {
  const n = gt.createTransformer(t), i = rr(e), r = rr(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? la.has(e) && !r.values.length || la.has(t) && !i.values.length ? ly(e, t) : xr(Gh(dy(i, r), r.values), n) : (Gn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), wo(e, t));
}, Xc = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function hy(e, t) {
  const n = Xc.exec(e);
  if (!n)
    return;
  const i = Xc.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => vi(fe(s, o, a)) + r;
}
function Ml(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return fe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = hy(e, t);
    if (r)
      return r;
  }
  return kl(e)(e, t);
}
const py = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => le.update(t, n),
    stop: () => Qt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => $e.isProcessing ? $e.timestamp : Qe.now()
  };
}, qh = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Sl = 2e4;
function Al(e, t = 50, n = Sl, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Kh(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Al(i), Sl);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ pt(r)
  };
}
const Me = {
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
function ca(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const my = 12;
function gy(e, t, n) {
  let i = n;
  for (let r = 1; r < my; r++)
    i = i - e(i) / t(i);
  return i;
}
const hs = 1e-3;
function yy({ duration: e = Me.duration, bounce: t = Me.bounce, velocity: n = Me.velocity, mass: i = Me.mass }) {
  let r, s;
  Gn(e <= /* @__PURE__ */ dt(Me.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Vt(Me.minDamping, Me.maxDamping, o), e = Vt(Me.minDuration, Me.maxDuration, /* @__PURE__ */ pt(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, p = ca(c, o), m = Math.exp(-d);
    return hs - f / p * m;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, p = o * o * c * c * e, m = Math.exp(-d), g = ca(c * c, o);
    return (-r(c) + hs > 0 ? -1 : 1) * ((f - p) * m) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -hs + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = gy(r, s, a);
  if (e = /* @__PURE__ */ dt(e), isNaN(l))
    return {
      stiffness: Me.stiffness,
      damping: Me.damping,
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
const Yh = ["duration", "bounce"], Xh = ["stiffness", "damping", "mass"];
function bo(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function xy(e) {
  let t = {
    velocity: Me.velocity,
    stiffness: Me.stiffness,
    damping: Me.damping,
    mass: Me.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!bo(e, Xh) && bo(e, Yh))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Vt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: Me.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = yy({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: Me.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function or(e = Me.visualDuration, t = Me.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = xy({
    ...n,
    velocity: -/* @__PURE__ */ pt(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(o * l)), p = /* @__PURE__ */ pt(Math.sqrt(o / l)), m = f * p, g = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? Me.restSpeed.granular : Me.restSpeed.default), g.restDelta = n.restDelta || (C ? Me.restDelta.granular : Me.restDelta.default);
  };
  y();
  let x, b, v;
  if (f < 1) {
    const C = ca(p, f), N = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      N.A = (g.velocity + m * g.delta) / C, N.sinC = m * N.A + g.delta * C, N.cosC = m * g.delta - N.A * C;
    };
    const M = (T) => {
      T !== N.t && (N.t = T, N.env = Math.exp(-m * T), N.sin = Math.sin(C * T), N.cos = Math.cos(C * T));
    };
    x = (T) => (M(T), g.target - N.env * (N.A * N.sin + g.delta * N.cos)), b = (T) => (M(T), N.env * (N.sinC * N.sin + N.cosC * N.cos));
  } else if (f === 1) {
    x = (N) => g.target - Math.exp(-p * N) * (g.delta + (g.velocity + p * g.delta) * N);
    const C = { C: 0 };
    v = () => {
      C.C = g.velocity + p * g.delta;
    }, b = (N) => Math.exp(-p * N) * (p * C.C * N - g.velocity);
  } else {
    const C = p * Math.sqrt(f * f - 1);
    x = (M) => {
      const T = Math.exp(-m * M), I = Math.min(C * M, 300);
      return g.target - T * ((g.velocity + m * g.delta) * Math.sinh(I) + C * g.delta * Math.cosh(I)) / C;
    };
    const N = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      N.P = (g.velocity + m * g.delta) / C, N.sinh = m * N.P - g.delta * C, N.cosh = m * g.delta - N.P * C;
    }, b = (M) => {
      const T = Math.exp(-m * M), I = Math.min(C * M, 300);
      return T * (N.sinh * Math.sinh(I) + N.cosh * Math.cosh(I));
    };
  }
  v();
  const k = !bo(n, Xh) && bo(n, Yh), A = d && c || null, P = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, N) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ pt(N), n.restSpeed && n.restDelta || y(), P.calculatedDuration = A, s.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ dt(b(C)),
    next: (C) => {
      const N = x(C);
      if (d)
        s.done = C >= c;
      else {
        const M = /* @__PURE__ */ dt(b(C));
        s.done = Math.abs(M) <= g.restSpeed && Math.abs(g.target - N) <= g.restDelta;
      }
      return s.value = s.done ? g.target : N, s;
    },
    toString: () => {
      const C = Math.min(Al(P), Sl), N = qh((M) => P.next(C * M).value, C, 30);
      return C + "ms " + N;
    },
    toTransition: () => {
    }
  };
  return P;
}
or.applyToOptions = (e) => {
  const t = Kh(e, 100, or);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ dt(t.duration), e.type = "keyframes", e;
};
function ua({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const y = d + g, x = o === void 0 ? y : o(y);
  x !== y && (g = x - d);
  const b = (C) => -g * Math.exp(-C / i), v = (C) => {
    const N = b(C);
    f.done = Math.abs(N) <= c, f.value = f.done ? x : x + N;
  };
  let k, A;
  const P = (C) => {
    p(f.value) && (k = C, A = or({
      keyframes: [f.value, m(f.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -b(C) / i * 1e3,
      damping: r,
      stiffness: s,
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
function wy(e, t, n) {
  const i = [], r = n || Zt.mix || Ml, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || It : t;
      a = xr(l, a);
    }
    i.push(a);
  }
  return i;
}
function Zh(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (xt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = wy(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ Ci(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(Vt(e[0], e[s - 1], u)) : c;
}
function Qh(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Ci(0, t, i);
    e.push(fe(n, 1, r));
  }
}
function Jh(e) {
  const t = [0];
  return Qh(t, e.length - 1), t;
}
function by(e, t) {
  return e.map((n) => n * t);
}
function vy(e, t) {
  return e.map(() => t || Rh).splice(0, e.length - 1);
}
function gi({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Ih(i) ? i.map(Uc) : Uc(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Zt.mix || Ml)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? Vt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = by(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Jh(t),
    e
  ), a = Zh(o, t, {
    ease: Array.isArray(r) ? r : vy(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const ky = 5;
function My(e, t, n) {
  const i = Math.max(t - ky, 0);
  return /* @__PURE__ */ Ah(n - e(i), t - i);
}
function Sy(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : My((i) => e.next(i).value, t, e.next(t).value);
}
const Ay = (e) => e !== null;
function _o(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(Ay), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const Ty = {
  decay: ua,
  inertia: ua,
  tween: gi,
  keyframes: gi,
  spring: or
};
function ep(e) {
  typeof e.type == "string" && (e.type = Ty[e.type]);
}
function tp(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Qe.now(),
    frameTimestamp: $e.timestamp,
    frameIsProcessing: $e.isProcessing
  };
}
function np(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...tp("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Cy(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...tp("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Tl {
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
const Ny = (e) => e / 100;
class vo extends Tl {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Qe.now() && this.tick(Qe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), np(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    ep(t);
    const { type: n = gi, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || gi;
    process.env.NODE_ENV !== "production" && l !== gi && xt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== gi && typeof a[0] != "number" && (this.mixKeyframes = xr(Ny, Ml(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = Al(c));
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
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: f, repeatDelay: p, type: m, onUpdate: g, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const x = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), b = this.playbackSpeed >= 0 ? x < 0 : x > r;
    this.currentTime = Math.max(x, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, k = i;
    if (d) {
      const N = Math.min(this.currentTime, r) / a;
      let M = Math.floor(N), T = N % 1;
      !T && N >= 1 && (T = 1), T === 1 && M--, M = Math.min(M, d + 1), M % 2 && (f === "reverse" ? (T = 1 - T, p && (T -= p / a)) : f === "mirror" && (k = o)), v = Vt(0, 1, T) * a;
    }
    let A;
    b ? (this.delayState.value = u[0], A = this.delayState) : A = k.next(v), s && !b && (A.value = s(A.value));
    let { done: P } = A;
    !b && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && m !== ua && (A.value = _o(u, this.options, y, this.speed)), g && g(A.value), C && this.finish(), A;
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
    return Sy(this.generator, this.currentTime, this.options.velocity);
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
    const { driver: t = py, startTime: n } = this.options;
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
const Ey = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Py(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(bl) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = Ey.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const Dy = /\b([a-z-]*)\(.*?\)/gu, da = {
  ...gt,
  getAnimatableNone: (e) => {
    const t = e.match(Dy);
    return t ? t.map(Py).join(" ") : e;
  }
}, fa = {
  ...gt,
  getAnimatableNone: (e) => {
    const t = gt.parse(e);
    return gt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Zc = {
  ...Di,
  transform: Math.round
}, ha = {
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
  originX: Gc,
  originY: Gc,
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
  ...ha,
  zIndex: Zc,
  // SVG
  fillOpacity: ir,
  strokeOpacity: ir,
  numOctaves: Zc
}, Ly = {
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
  filter: da,
  WebkitFilter: da,
  mask: fa,
  WebkitMask: fa
}, ip = (e) => Ly[e], Ry = /* @__PURE__ */ new Set([da, fa]);
function Cl(e, t) {
  let n = ip(e);
  return Ry.has(n) || (n = gt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Iy(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Fn = (e) => e * 180 / Math.PI, pa = (e) => {
  const t = Fn(Math.atan2(e[1], e[0]));
  return ma(t);
}, Oy = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: pa,
  rotateZ: pa,
  skewX: (e) => Fn(Math.atan(e[1])),
  skewY: (e) => Fn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, ma = (e) => (e = e % 360, e < 0 && (e += 360), e), Qc = pa, Jc = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), eu = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Vy = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Jc,
  scaleY: eu,
  scale: (e) => (Jc(e) + eu(e)) / 2,
  rotateX: (e) => ma(Fn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => ma(Fn(Math.atan2(-e[2], e[0]))),
  rotateZ: Qc,
  rotate: Qc,
  skewX: (e) => Fn(Math.atan(e[4])),
  skewY: (e) => Fn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function ga(e) {
  return e.includes("scale") ? 1 : 0;
}
function ya(e, t) {
  if (!e || e === "none")
    return ga(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = Vy, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Oy, r = a;
  }
  if (!r)
    return ga(t);
  const s = i[t], o = r[1].split(",").map(Fy);
  return typeof s == "function" ? s(o) : o[s];
}
const rp = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ya(n, t);
};
function Fy(e) {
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
], nn = /* @__PURE__ */ new Set([...xn, "pathRotation"]), tu = (e) => e === Di || e === W, zy = /* @__PURE__ */ new Set(["x", "y", "z"]), $y = xn.filter((e) => !zy.has(e));
function By(e) {
  const t = [];
  return $y.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const jy = /* @__PURE__ */ new Set(["bottom", "right"]);
function nu(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const zn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => nu(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => nu(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ya(e, "x"),
  y: ({ transform: e }) => ya(e, "y")
};
zn.translateX = zn.x;
zn.translateY = zn.y;
const $n = /* @__PURE__ */ new Set();
let xa = !1, wa = !1, ba = !1;
function op() {
  if (wa) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    $n.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), jy.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = By(r);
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
  wa = !1, xa = !1, $n.forEach((e) => e.complete(ba)), $n.clear();
}
function sp() {
  $n.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (wa = !0);
  });
}
function Wy() {
  ba = !0, sp(), op(), ba = !1;
}
function _y(e, t, n) {
  if (typeof e == "string") {
    if (hl(e) || ml(e))
      return parseFloat(e);
    if (!gt.test(e) && gt.test(n))
      return Cl(t, n);
  }
  return e ?? void 0;
}
class Nl {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? ($n.add(this), xa || (xa = !0, le.read(sp), le.resolveKeyframes(op))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = _y(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    Iy(t);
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
const El = (e) => e.startsWith("--");
function ap(e, t, n) {
  El(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Uy = {};
function lp(e, t) {
  const n = /* @__PURE__ */ Sh(e);
  return () => Uy[t] ?? n();
}
const Hy = /* @__PURE__ */ lp(() => window.ScrollTimeline !== void 0, "scrollTimeline"), cp = /* @__PURE__ */ lp(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), qi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, iu = {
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
function up(e, t) {
  if (e)
    return typeof e == "function" ? cp() ? qh(e, t) : "ease-out" : /* @__PURE__ */ Vh(e) ? qi(e) : Array.isArray(e) ? e.map((n) => up(n, t) || iu.easeOut) : iu[e];
}
function Gy(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = up(a, r);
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
function Pl(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function qy({ type: e, ...t }) {
  return Pl(e) && cp() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class dp extends Tl {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, xt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = qy(t);
    this.animation = Gy(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = _o(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), ap(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, np(this, t, c);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Hy() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), It) : r(this);
  }
}
const fp = {
  anticipate: Ph,
  backInOut: Eh,
  circInOut: Lh
};
function Ky(e) {
  return e in fp;
}
function Yy(e) {
  typeof e.ease == "string" && Ky(e.ease) && (e.ease = fp[e.ease]);
}
const ps = 10;
class Xy extends dp {
  constructor(t) {
    Yy(t), ep(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new vo({
      ...o,
      autoplay: !1
    }), l = Math.max(ps, Qe.now() - this.startTime), c = Vt(0, ps, l - ps), u = a.sample(l).value, { name: d } = this.options;
    s && d && ap(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const ru = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(gt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Zy(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Qy(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = ru(r, t), a = ru(s, t);
  return !o || !a ? (o !== a && Gn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : Zy(e) || (n === "spring" || Pl(n)) && i;
}
function va(e) {
  e.duration = 0, e.type = "keyframes";
}
const ka = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Jy = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function ex(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Jy.test(e[t]))
      return !0;
  return !1;
}
const ou = /* @__PURE__ */ new Set([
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
]), tx = /* @__PURE__ */ Sh(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function nx(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(ka.has(n) || ou.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return tx() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (ka.has(n) || ou.has(n) && ex(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const ix = 40;
class rx extends Tl {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Qe.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || Nl;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = Qe.now();
    let d = !0;
    Qy(t, s, o, a) || (d = !1, (Zt.instantAnimations || !l) && u?.(_o(t, i, n)), t[0] = t[t.length - 1], va(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > ix ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && nx(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Xy(i);
      } catch {
        g = new vo(i);
      }
    } else
      g = new vo(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Wy()), this._animation;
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
class ox {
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
    return su(this.animations, "duration");
  }
  get iterationDuration() {
    return su(this.animations, "iterationDuration");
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
function su(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class sx extends ox {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function hp(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const au = 30, ax = (e) => !isNaN(parseFloat(e)), Xi = {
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
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Qe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = ax(this.current));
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
    return process.env.NODE_ENV !== "production" && Wo(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new xo())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new xo(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > au)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, au);
    return /* @__PURE__ */ Ah(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function pp(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Dl(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? pp(n, e) : n;
}
const lx = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, cx = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), ux = {
  type: "keyframes",
  duration: 0.8
}, dx = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, fx = (e, { keyframes: t }) => t.length > 2 ? ux : nn.has(e) ? e.startsWith("scale") ? cx(t[1]) : lx : dx, hx = /* @__PURE__ */ new Set([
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
function px(e) {
  for (const t in e)
    if (!hx.has(t))
      return !0;
  return !1;
}
const Uo = (e, t, n, i = {}, r, s) => (o) => {
  const a = Dl(i, e) || {}, l = a.delay || i.delay || 0;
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
      o(), a.onComplete && a.onComplete();
    },
    name: e,
    motionValue: t,
    element: s ? void 0 : r
  };
  px(a) || Object.assign(u, fx(e, u)), u.duration && (u.duration = /* @__PURE__ */ dt(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ dt(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (va(u), u.delay === 0 && (d = !0)), (Zt.instantAnimations || Zt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, va(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = _o(u.keyframes, a);
    if (f !== void 0) {
      le.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new vo(u) : new rx(u);
}, mx = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function gx(e) {
  const t = mx.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const yx = 4;
function mp(e, t, n = 1) {
  xt(n <= yx, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = gx(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return hl(o) ? parseFloat(o) : o;
  }
  return wl(r) ? mp(r, t, n + 1) : r;
}
function lu(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Ll(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = lu(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = lu(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function Bn(e, t, n) {
  const i = e.getProps();
  return Ll(i, t, n !== void 0 ? n : i.custom, e);
}
const Rl = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...xn
]), Ma = (e) => Array.isArray(e);
function xx(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Jt(n));
}
function wx(e) {
  return Ma(e) ? e[e.length - 1] || 0 : e;
}
function bx(e, t) {
  const n = Bn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = wx(s[o]);
    xx(e, o, a);
  }
}
const je = (e) => !!(e && e.getVelocity);
function vx(e) {
  return !!(je(e) && e.add);
}
function Sa(e, t) {
  const n = e.getValue("willChange");
  if (vx(n))
    return n.add(t);
  if (!n && Zt.WillChange) {
    const i = new Zt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function vr(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const kx = "framerAppearId", gp = "data-" + vr(kx);
function yp(e) {
  return e.props[gp];
}
const Mx = typeof window < "u";
function Sx({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function xp(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? pp(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], p = s?.path;
  p && p.animateVisualElement(e, a, s, n, d);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), y = a[m];
    if (y === void 0 || f && Sx(f, m))
      continue;
    const x = {
      delay: n,
      ...Dl(s || {}, m)
    };
    u && (x.skipAnimations = !0);
    const b = g.get();
    if (b !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === b && !x.velocity) {
      le.update(() => g.set(y));
      continue;
    }
    let v = !1;
    if (Mx && window.MotionHandoffAnimation) {
      const P = yp(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, m, le);
        C !== null && (x.startTime = C, v = !0);
      }
    }
    Sa(e, m);
    const k = c ?? e.shouldReduceMotion;
    g.start(Uo(m, g, y, k && Rl.has(m) ? { type: !1 } : x, e, v));
    const A = g.animation;
    A && d.push(A);
  }
  if (o) {
    const m = () => le.update(() => {
      o && bx(e, o);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function Aa(e, t, n = {}) {
  const i = Bn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(xp(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return Ax(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function Ax(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(Aa(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + hp(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Tx(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => Aa(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = Aa(e, t, n);
  else {
    const r = typeof t == "function" ? Bn(e, t, n.custom) : t;
    i = Promise.all(xp(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Cx = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Nx = (e) => (t) => t.test(e), Ex = [Di, W, Wt, Kt, q1, G1, Cx], cu = (e) => Ex.find(Nx(e));
function Px(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ml(e) : !0;
}
const Dx = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Lx(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !Dx.has(s) && J1(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = Cl(n, r));
}
class wp extends Nl {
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
      if (typeof d == "string" && (d = d.trim(), wl(d))) {
        const f = mp(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Rl.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = cu(r), a = cu(s), l = Hc(r), c = Hc(s);
    if (l !== c && zn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (tu(o) && tu(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else zn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Px(t[r])) && i.push(r);
    i.length && Lx(t, i, n);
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
    n[i] = this.measure(), r !== null && this.finalKeyframe === void 0 && (this.finalKeyframe = r), this.removedTransforms?.length && this.removedTransforms.forEach(([s, o]) => {
      t.getValue(s).set(o);
    }), this.resolveNoneKeyframes();
  }
}
const Il = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ol = [];
function Rx(e) {
  xt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), bp(e), Ol.unshift(e);
}
function bp(e) {
  jn(Ol, e);
}
function Ix(e) {
  return Ol.find((t) => t.test(e));
}
function vp(e, t, n = {}, i) {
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
    u.start(Uo(l, u, c, o && Rl.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function kp(e, t, n, i, r) {
  return vp((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = Ox(l) ?? e.read(t, s, l), xt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Jt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function Ox(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function ki(e) {
  return pl(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Li(e) {
  return pl(e) && "ownerSVGElement" in e;
}
const en = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Vl(e, t, n) {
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
class Vx {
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
function Fl(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new Vx(t);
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
const Fx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, uu = {};
function zx(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (uu[o] || (uu[o] = (Fx[o] || o) + "(")) + en(a, ha[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + en(r, ha.pathRotation) + ")"), t || "none";
}
const $x = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), ms = (e, t) => en(e.get(t)?.get(), _t[t]), zl = (e, t, n, i) => {
  let r, s;
  if (nn.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => xn.indexOf(a) - xn.indexOf(l)));
    }
    t.get("transform") || (!ki(e) && !t.get("transformBox") && zl(e, t, "transformBox", new Zi("fill-box")), t.set("transform", new Zi("none"), () => {
      e.style.transform = zx(t);
    })), s = t.get("transform");
  } else $x.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Zi(""), () => {
    const o = ms(t, "originX") ?? "50%", a = ms(t, "originY") ?? "50%", l = ms(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : El(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = en(i.get(), _t[n]);
  };
  return t.set(n, i, r, s);
}, Bx = (e) => ki(e) || Li(e), Mp = (e, t) => {
  if (nn.has(t))
    return rp(e, t);
  const n = getComputedStyle(e), i = El(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, jx = /* @__PURE__ */ Fl(zl, {
  test: Bx,
  read: Mp
}), Wx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, _x = xn.length;
function Ux(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < _x; o++) {
    const a = xn[o], l = e[a];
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
        const d = Wx[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${en(s, _t.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function $l(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (nn.has(l)) {
      o = !0;
      continue;
    } else if ($h(l)) {
      r[l] = c;
      continue;
    } else {
      const u = en(c, _t[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = Ux(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const Hx = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Gx = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function qx(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? Hx : Gx;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Bl = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Sp(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if ($l(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const p of Bl)
    d[p] !== void 0 && (f[p] = d[p], delete d[p]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && qx(d, r, s, o, !1);
}
function Kx(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const du = (e, t, n, i, r = n) => {
  const s = Kx(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = vr(r));
  const o = _t[n] || _t[r], a = s ? () => {
    e[r] = en(i.get(), _t[n]);
  } : () => {
    const l = en(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Yx(e, t, n, i) {
  return le.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Zi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Xx = (e, t, n, i) => n.startsWith("path") ? Yx(e, t, n, i) : n.startsWith("attr") ? du(e, t, n, i, Ap(n)) : (n in e.style ? zl : du)(e, t, n, i), Zx = (e, t) => nn.has(t) ? _t[t]?.default || 0 : Bl.includes(t) ? Mp(e, t) : (t = Ap(t), e.getAttribute(vr(t)) ?? e.getAttribute(t) ?? void 0), Qx = /* @__PURE__ */ Fl(Xx, {
  test: Li,
  read: Zx
});
function Ap(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Tp({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Jx({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function ew(e, t) {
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
function gs(e) {
  return e === void 0 || e === 1;
}
function Ta({ scale: e, scaleX: t, scaleY: n }) {
  return !gs(e) || !gs(t) || !gs(n);
}
function Dn(e) {
  return Ta(e) || Cp(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Cp(e) {
  return fu(e.x) || fu(e.y);
}
function fu(e) {
  return e && e !== "0%";
}
function ko(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function hu(e, t, n, i, r) {
  return r !== void 0 && (e = ko(e, r, i)), ko(e, n, i) + t;
}
function Ca(e, t = 0, n = 1, i, r) {
  e.min = hu(e.min, t, n, i, r), e.max = hu(e.max, t, n, i, r);
}
function Np(e, { x: t, y: n }) {
  Ca(e.x, t.translate, t.scale, t.originPoint), Ca(e.y, n.translate, n.scale, n.originPoint);
}
const pu = 0.999999999999, mu = 1.0000000000001;
function tw(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && ($t(e.x, -s.scroll.offset.x), $t(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Np(e, o)), i && Dn(s.latestValues) && Jr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < mu && t.x > pu && (t.x = 1), t.y < mu && t.y > pu && (t.y = 1);
}
function $t(e, t) {
  e.min += t, e.max += t;
}
function gu(e, t, n, i, r = 0.5) {
  const s = fe(e.min, e.max, r);
  Ca(e, t, n, s, i);
}
function yu(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Jr(e, t, n) {
  const i = n ?? e;
  gu(e.x, yu(t.x, i.x), t.scaleX, t.scale, t.originX), gu(e.y, yu(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function jl(e, t) {
  return Tp(ew(e.getBoundingClientRect(), t));
}
function nw(e, t, n) {
  const i = jl(e, n), { scroll: r } = t;
  return r && ($t(i.x, r.offset.x), $t(i.y, r.offset.y)), i;
}
const iw = {}, rw = (e) => Li(e) ? Qx : jx;
class ow {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = wp;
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
    return jl(this.current);
  }
  getProps() {
    return iw;
  }
}
function sw(e, t, n, i) {
  if (i)
    return vp((s) => i.getValue(s, null), t, n, i);
  const r = rw(e);
  return kp(r, e, t, n, new ow(r, e));
}
const aw = /* @__PURE__ */ Fl((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => pl(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Wl } = /* @__PURE__ */ Fh(queueMicrotask, !1), Lt = {
  x: !1,
  y: !1
};
function Ep() {
  return Lt.x || Lt.y;
}
function lw(e) {
  return e === "x" || e === "y" ? Lt[e] ? null : (Lt[e] = !0, () => {
    Lt[e] = !1;
  }) : Lt.x || Lt.y ? null : (Lt.x = Lt.y = !0, () => {
    Lt.x = Lt.y = !1;
  });
}
function Pp(e, t) {
  const n = Vl(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function cw(e) {
  return !(e.pointerType === "touch" || Ep());
}
function uw(e, t, n = {}) {
  const [i, r, s] = Pp(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const u = () => {
      o.removeEventListener("pointerleave", m);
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
      if (!cw(y))
        return;
      l = !1;
      const x = t(o, y);
      typeof x == "function" && (c = x, o.addEventListener("pointerleave", m, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", p, r);
  }), s;
}
const Dp = (e, t) => t ? e === t ? !0 : Dp(e, t.parentElement) : !1, _l = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, dw = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function fw(e) {
  return dw.has(e.tagName) || e.isContentEditable === !0;
}
const hw = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function pw(e) {
  return hw.has(e.tagName) || e.isContentEditable === !0;
}
const eo = /* @__PURE__ */ new WeakSet();
function xu(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function ys(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const mw = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = xu(() => {
    if (eo.has(n))
      return;
    ys(n, "down");
    const r = xu(() => {
      ys(n, "up");
    }), s = () => ys(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function wu(e) {
  return _l(e) && !Ep();
}
const bu = /* @__PURE__ */ new WeakSet();
function gw(e, t, n = {}) {
  const [i, r, s] = Pp(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!wu(a) || bu.has(a))
      return;
    eo.add(l), n.stopPropagation && bu.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (m, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", p, u), eo.has(l) && eo.delete(l), wu(m) && typeof c == "function" && c(m, { success: g });
    }, f = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || Dp(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", p, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), ki(a) && (a.addEventListener("focus", (c) => mw(c, r)), !fw(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const to = /* @__PURE__ */ new WeakMap();
let no;
const Lp = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Li(i) && "getBBox" in i ? i.getBBox()[t] : i[n], yw = /* @__PURE__ */ Lp("inline", "width", "offsetWidth"), xw = /* @__PURE__ */ Lp("block", "height", "offsetHeight");
function ww({ target: e, borderBoxSize: t }) {
  to.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return yw(e, t);
      },
      get height() {
        return xw(e, t);
      }
    });
  });
}
function bw(e) {
  e.forEach(ww);
}
function vw() {
  typeof ResizeObserver > "u" || (no = new ResizeObserver(bw));
}
function kw(e, t) {
  no || vw();
  const n = Vl(e);
  return n.forEach((i) => {
    let r = to.get(i);
    r || (r = /* @__PURE__ */ new Set(), to.set(i, r)), r.add(t), no?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = to.get(i);
      r?.delete(t), r?.size || no?.unobserve(i);
    });
  };
}
const io = /* @__PURE__ */ new Set();
let yi;
function Mw() {
  yi = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    io.forEach((t) => t(e));
  }, window.addEventListener("resize", yi);
}
function Sw(e) {
  return io.add(e), yi || Mw(), () => {
    io.delete(e), !io.size && typeof yi == "function" && (window.removeEventListener("resize", yi), yi = void 0);
  };
}
function vu(e, t) {
  return typeof e == "function" ? Sw(e) : kw(e, t);
}
function Aw(e) {
  return Li(e) && e.tagName === "svg";
}
function Tw(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Zh(r, s, o);
  return t ? a(i) : a;
}
const ku = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), xi = () => ({
  x: ku(),
  y: ku()
}), Mu = () => ({ min: 0, max: 0 }), ze = () => ({
  x: Mu(),
  y: Mu()
}), Rp = /* @__PURE__ */ new WeakMap();
function Ho(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function sr(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Ul = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Mo = ["initial", ...Ul];
function Go(e) {
  if (Ho(e.animate))
    return !0;
  for (let t = 0; t < Mo.length; t++)
    if (sr(e[Mo[t]]))
      return !0;
  return !1;
}
function Ip(e) {
  return !!(Go(e) || e.variants);
}
function Cw(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (je(r))
      e.addValue(i, r);
    else if (je(s))
      e.addValue(i, Jt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Jt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const So = { current: null }, Hl = { current: !1 }, Nw = typeof window < "u";
function Op() {
  if (Hl.current = !0, !!Nw)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => So.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      So.current = !1;
}
const Su = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Ao = {};
function Vp(e) {
  Ao = e;
}
function Ew() {
  return Ao;
}
class Pw {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Nl, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Qe.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, le.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = Go(n), this.isVariantNode = Ip(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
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
    this.current = t, Rp.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Hl.current || Op(), this.shouldReduceMotion = So.current), process.env.NODE_ENV !== "production" && Wo(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && ka.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new dp({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ dt(u)
      }), f = o(d);
      this.valueSubscriptions.set(t, () => {
        f(), d.cancel();
      });
      return;
    }
    const i = nn.has(t);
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
    for (t in Ao) {
      const n = Ao[t];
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
    for (let i = 0; i < Su.length; i++) {
      const r = Su[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = Cw(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i != null && (typeof i == "string" && (hl(i) || ml(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !gt.test(i) && gt.test(n) && (i = Cl(t, n))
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
      const s = Ll(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !je(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new xo()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Wl.render(this.render);
  }
}
class Fp extends Pw {
  constructor() {
    super(...arguments), this.KeyframeResolver = wp;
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
function zp(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Au(e, t) {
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
    const n = Au(e, t.target.x), i = Au(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, Dw = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = gt.parse(e);
    if (r.length > 5)
      return i;
    const s = gt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = fe(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, Na = {
  borderRadius: {
    ...Wi,
    applyTo: [...Il]
  },
  borderTopLeftRadius: Wi,
  borderTopRightRadius: Wi,
  borderBottomLeftRadius: Wi,
  borderBottomRightRadius: Wi,
  boxShadow: Dw
};
function $p(e, { layout: t, layoutId: n }) {
  return nn.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Na[e] || e === "opacity");
}
function Gl(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (je(i[o]) || r && je(r[o]) || $p(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function Lw(e) {
  return window.getComputedStyle(e);
}
class Rw extends Fp {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = zp;
  }
  mount(t) {
    xt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (nn.has(n))
      return this.projection?.isProjecting ? ga(n) : rp(t, n);
    {
      const i = Lw(t), r = ($h(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return jl(t, n);
  }
  build(t, n, i) {
    $l(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Gl(t, n, i);
  }
}
const Bp = /* @__PURE__ */ new Set([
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
]), jp = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Iw(e, t, n, i) {
  zp(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Bp.has(r) ? r : vr(r), t.attrs[r]);
}
function Wp(e, t, n) {
  const i = Gl(e, t, n);
  for (const r in e)
    if (je(e[r]) || je(t[r])) {
      const s = xn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class Ow extends Fp {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = ze;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (nn.has(n)) {
      const i = ip(n);
      return i && i.default || 0;
    }
    if (Bl.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Bp.has(n) ? n : vr(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Wp(t, n, i);
  }
  build(t, n, i) {
    Sp(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Iw(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = jp(t.tagName), super.mount(t);
  }
}
const Vw = Mo.length;
function _p(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? _p(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Vw; n++) {
    const i = Mo[n], r = e.props[i];
    (sr(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Up(e, t) {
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
const Fw = [...Ul].reverse(), zw = Ul.length;
function $w(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Tx(e, n, i)));
}
function Bw(e) {
  let t = $w(e), n = Tu(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = Bn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: u } = e, d = _p(e.parent) || {}, f = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let x = 0; x < zw; x++) {
      const b = Fw[x], v = n[b], k = u[b] !== void 0 ? u[b] : d[b], A = sr(k), P = b === c ? v.isActive : null;
      P === !1 && (g = x);
      let C = k === d[b] && k !== u[b] && A;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      Ho(k) || typeof k == "boolean")
        continue;
      if (b === "exit" && v.isActive && P !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const N = jw(v.prevProp, k);
      let M = N || // If we're making this variant active, we want to always make it active
      b === c && v.isActive && !C && A || // If we removed a higher-priority variant (i is in reverse order)
      x > g && A, T = !1;
      const I = Array.isArray(k) ? k : [k];
      let F = I.reduce(s(b), {});
      P === !1 && (F = {});
      const { prevResolvedValues: V = {} } = v, se = {
        ...V,
        ...F
      }, ne = (_) => {
        M = !0, p.has(_) && (T = !0, p.delete(_)), v.needsAnimating[_] = !0;
        const X = e.getValue(_);
        X && (X.liveStyle = !1);
      };
      for (const _ in se) {
        const X = F[_], ae = V[_];
        if (m.hasOwnProperty(_))
          continue;
        let Ne = !1;
        Ma(X) && Ma(ae) ? Ne = !Up(X, ae) || N : Ne = X !== ae, Ne ? X != null ? ne(_) : p.add(_) : X !== void 0 && p.has(_) ? ne(_) : v.protectedKeys[_] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = F, v.isActive && (m = { ...m, ...F }), (i || r) && e.blockInitialAnimation && (M = !1);
      const B = C && N;
      M && (!B || T) && f.push(...I.map((_) => {
        const X = { type: b };
        if (typeof _ == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: ae } = e, Ne = Bn(ae, _);
          if (ae.enteringChildren && Ne) {
            const { delayChildren: ee } = Ne.transition || {};
            X.delay = hp(ae.enteringChildren, e, ee);
          }
        }
        return {
          animation: _,
          options: X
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
    setAnimateFunction: o,
    getState: () => n,
    reset: () => {
      n = Tu(), r = !0;
    }
  };
}
function jw(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Up(t, e) : !1;
}
function An(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Tu() {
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
function Ea(e, t) {
  e.min = t.min, e.max = t.max;
}
function Dt(e, t) {
  Ea(e.x, t.x), Ea(e.y, t.y);
}
function Cu(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Hp = 1e-4, Ww = 1 - Hp, _w = 1 + Hp, Gp = 0.01, Uw = 0 - Gp, Hw = 0 + Gp;
function ot(e) {
  return e.max - e.min;
}
function Gw(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Nu(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = fe(t.min, t.max, e.origin), e.scale = ot(n) / ot(t), e.translate = fe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Ww && e.scale <= _w || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Uw && e.translate <= Hw || isNaN(e.translate)) && (e.translate = 0);
}
function Qi(e, t, n, i) {
  Nu(e.x, t.x, n.x, i ? i.originX : void 0), Nu(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Eu(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + ot(t);
}
function qw(e, t, n, i) {
  Eu(e.x, t.x, n.x, i?.x), Eu(e.y, t.y, n.y, i?.y);
}
function Pu(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + ot(t);
}
function To(e, t, n, i) {
  Pu(e.x, t.x, n.x, i?.x), Pu(e.y, t.y, n.y, i?.y);
}
function Du(e, t, n, i, r) {
  return e -= t, e = ko(e, 1 / n, i), r !== void 0 && (e = ko(e, 1 / r, i)), e;
}
function Kw(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Wt.test(t) && (t = parseFloat(t), t = fe(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = fe(s.min, s.max, i);
  e === s && (a -= t), e.min = Du(e.min, t, n, a, r), e.max = Du(e.max, t, n, a, r);
}
function Lu(e, t, [n, i, r], s, o) {
  Kw(e, t[n], t[i], t[r], t.scale, s, o);
}
const Yw = ["x", "scaleX", "originX"], Xw = ["y", "scaleY", "originY"];
function Ru(e, t, n, i) {
  Lu(e.x, t, Yw, n ? n.x : void 0, i ? i.x : void 0), Lu(e.y, t, Xw, n ? n.y : void 0, i ? i.y : void 0);
}
function Iu(e) {
  return e.translate === 0 && e.scale === 1;
}
function qp(e) {
  return Iu(e.x) && Iu(e.y);
}
function Ou(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Zw(e, t) {
  return Ou(e.x, t.x) && Ou(e.y, t.y);
}
function Vu(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Kp(e, t) {
  return Vu(e.x, t.x) && Vu(e.y, t.y);
}
function Fu(e) {
  return ot(e.x) / ot(e.y);
}
function zu(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function zt(e) {
  return [e("x"), e("y")];
}
function Qw(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Jw = Il.length, $u = (e) => typeof e == "string" ? parseFloat(e) : e, Bu = (e) => typeof e == "number" || W.test(e);
function eb(e, t, n, i, r, s) {
  r ? (e.opacity = fe(0, n.opacity ?? 1, tb(i)), e.opacityExit = fe(t.opacity ?? 1, 0, nb(i))) : s && (e.opacity = fe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Jw; o++) {
    const a = Il[o];
    let l = ju(t, a), c = ju(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Bu(l) === Bu(c) ? (e[a] = Math.max(fe($u(l), $u(c), i), 0), (Wt.test(c) || Wt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = fe(t.rotate || 0, n.rotate || 0, i));
}
function ju(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const tb = /* @__PURE__ */ Yp(0, 0.5, Dh), nb = /* @__PURE__ */ Yp(0.5, 0.95, It);
function Yp(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Ci(e, t, i));
}
function Xp(e, t, n) {
  const i = je(e) ? e : Jt(e);
  return i.start(Uo("", i, t, n)), i.animation;
}
function ar(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const ib = (e, t) => e.depth - t.depth;
class rb {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    fl(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    jn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(ib), this.isDirty = !1, this.children.forEach(t);
  }
}
function ob(e, t) {
  const n = Qe.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Qt(i), e(s - t));
  };
  return le.setup(i, !0), () => Qt(i);
}
function ro(e) {
  return je(e) ? e.get() : e;
}
class sb {
  constructor() {
    this.members = [];
  }
  add(t) {
    fl(this.members, t);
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
const oo = {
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
}, xs = ["", "X", "Y", "Z"], ab = 1e3;
let lb = 0;
function ws(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Zp(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = yp(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", le, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Zp(i);
}
function Qp({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = lb++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(db), this.nodes.forEach(yb), this.nodes.forEach(xb), this.nodes.forEach(fb);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new rb());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new xo()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Li(o) && !Aw(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        le.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, u && u(), u = ob(f, 250), oo.hasAnimatedSinceResize && (oo.hasAnimatedSinceResize = !1, this.nodes.forEach(Uu)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Mb, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), x = !this.targetLayout || !Kp(this.targetLayout, p), b = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || b || d && (x || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...Dl(m, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(u, b, v.path);
        } else
          d || Uu(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Qt(this.updateProjection);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Zp(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(pb), this.nodes.forEach(Wu);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(_u);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(mb), this.nodes.forEach(gb), this.nodes.forEach(cb), this.nodes.forEach(ub)) : this.nodes.forEach(_u), this.clearAllSnapshots();
      const a = Qe.now();
      $e.delta = Vt(0, 1e3 / 60, a - $e.timestamp), $e.timestamp = a, $e.isProcessing = !0, cs.update.process($e), cs.preRender.process($e), cs.render.process($e), $e.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Wl.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(hb), this.sharedNodes.forEach(bb);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !ot(this.snapshot.measuredBox.x) && !ot(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = ze()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !qp(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || Dn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), Sb(l), {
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
        return ze();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Ab))) {
        const { scroll: c } = this.root;
        c && ($t(a.x, c.offset.x), $t(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = ze();
      if (Dt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && Dt(a, o), $t(a.x, u.offset.x), $t(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || ze();
      Dt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && ($t(c.x, -d.scroll.offset.x), $t(c.y, -d.scroll.offset.y)), Dn(d.latestValues) && Jr(c, d.latestValues, d.layout?.layoutBox);
      }
      return Dn(this.latestValues) && Jr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = ze();
      Dt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Dn(c.latestValues))
          continue;
        let u;
        c.instance && (Ta(c.latestValues) && c.updateSnapshot(), u = ze(), Dt(u, c.measurePageBox())), Ru(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return Dn(this.latestValues) && Ru(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== $e.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = $e.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = ze(), this.targetWithTransforms = ze()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), qw(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Dt(this.target, this.layout.layoutBox), Np(this.target, this.targetDelta)) : Dt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ta(this.parent.latestValues) || Cp(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = ze(), this.relativeTargetOrigin = ze(), To(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Dt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === $e.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      Dt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      tw(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = ze());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Cu(this.prevProjectionDelta.x, this.projectionDelta.x), Cu(this.prevProjectionDelta.y, this.projectionDelta.y)), Qi(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !zu(this.projectionDelta.x, this.prevProjectionDelta.x) || !zu(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = xi(), this.projectionDelta = xi(), this.projectionDeltaWithTransform = xi();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = xi();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = ze(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = m !== g, x = this.getStack(), b = !x || x.members.length <= 1, v = !!(y && !b && this.options.crossfade === !0 && !this.path.some(kb));
      this.animationProgress = 0;
      let k;
      const A = l?.interpolateProjection(o);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, N = A?.(C);
        N ? (f.x.translate = N.x, f.x.scale = fe(o.x.scale, 1, C), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = N.y, f.y.scale = fe(o.y.scale, 1, C), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (Hu(f.x, o.x, C), Hu(f.y, o.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (To(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), vb(this.relativeTarget, this.relativeTargetOrigin, p, C), k && Zw(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = ze()), Dt(k, this.relativeTarget)), y && (this.animationValues = d, eb(d, u, this.latestValues, C, v, b)), N && N.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = N.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Qt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = le.update(() => {
        oo.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Jt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Xp(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), Cy(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(ab), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && Jp(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || ze();
          const d = ot(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = ot(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        Dt(a, u), Jr(a, c), Qi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new sb()), this.sharedNodes.get(o).add(a);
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
      l.z && ws("z", o, c, this.animationValues);
      for (let u = 0; u < xs.length; u++)
        ws(`rotate${xs[u]}`, o, c, this.animationValues), ws(`skew${xs[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = ro(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = ro(a?.pointerEvents) || ""), this.hasProjected && !Dn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Qw(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: p } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const m in Na) {
        if (u[m] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: x } = Na[m], b = d === "none" ? u[m] : g(u[m], c);
        if (y) {
          const v = y.length;
          for (let k = 0; k < v; k++)
            o[y[k]] = b;
        } else
          x ? this.options.visualElement.renderState.vars[m] = b : o[m] = b;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? ro(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Wu), this.root.sharedNodes.clear();
    }
  };
}
function cb(e) {
  e.updateLayout();
}
function ub(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      zt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = ot(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      Ea(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else Jp(r, t.layoutBox, n) && zt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = ot(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = xi();
    Qi(o, n, t.layoutBox);
    const a = xi();
    s ? Qi(a, e.applyTransform(i, !0), t.measuredBox) : Qi(a, n, t.layoutBox);
    const l = !qp(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const p = e.options.layoutAnchor || void 0, m = ze();
          To(m, t.layoutBox, d.layoutBox, p);
          const g = ze();
          To(g, n, f.layoutBox, p), Kp(m, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = u);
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
function db(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function fb(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function hb(e) {
  e.clearSnapshot();
}
function Wu(e) {
  e.clearMeasurements();
}
function pb(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function _u(e) {
  e.isLayoutDirty = !1;
}
function mb(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function gb(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Uu(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function yb(e) {
  e.resolveTargetDelta();
}
function xb(e) {
  e.calcProjection();
}
function wb(e) {
  e.resetSkewAndRotation();
}
function bb(e) {
  e.removeLeadSnapshot();
}
function Hu(e, t, n) {
  e.translate = fe(t.translate, 0, n), e.scale = fe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Gu(e, t, n, i) {
  e.min = fe(t.min, n.min, i), e.max = fe(t.max, n.max, i);
}
function vb(e, t, n, i) {
  Gu(e.x, t.x, n.x, i), Gu(e.y, t.y, n.y, i);
}
function kb(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Mb = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, qu = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Ku = qu("applewebkit/") && !qu("chrome/") ? Math.round : It;
function Yu(e) {
  e.min = Ku(e.min), e.max = Ku(e.max);
}
function Sb(e) {
  Yu(e.x), Yu(e.y);
}
function Jp(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Gw(Fu(t), Fu(n), 0.2);
}
function Ab(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Tb = Qp({
  attachResizeListener: (e, t) => ar(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), bs = {
  current: void 0
}, em = Qp({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!bs.current) {
      const e = new Tb({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), bs.current = e;
    }
    return bs.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), qo = tn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Xu(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Cb(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Xu(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Xu(e[r], null);
        }
      };
  };
}
function Nb(...e) {
  return Bo.useCallback(Cb(...e), e);
}
class Eb extends Bo.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (ki(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = ki(i) && i.offsetWidth || 0, s = ki(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Pb({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = Ct(), a = O(null), l = O({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Le(qo), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = Nb(a, u);
  return Qa(() => {
    const { width: f, height: p, top: m, left: g, right: y, bottom: x, direction: b } = l.current;
    if (t || s === !1 || !a.current || !f || !p)
      return;
    const v = b === "rtl", k = n === "left" ? v ? `right: ${y}` : `left: ${g}` : v ? `left: ${g}` : `right: ${y}`, A = i === "bottom" ? `bottom: ${x}` : `top: ${m}`;
    a.current.dataset.motionPopId = o;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${p}px !important;
            ${k}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), h(Eb, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Bo.cloneElement(e, { ref: d }) });
}
const Db = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = gr(Lb), d = Ct(), f = O(n), p = O(i);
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
  return s && m && (g = { ...g }), Ot(() => {
    u.forEach((y, x) => u.set(x, !1));
  }, [n]), Bo.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(Pb, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(yr.Provider, { value: g, children: e });
};
function Lb() {
  return /* @__PURE__ */ new Map();
}
function ql(e = !0) {
  const t = Le(yr);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = Ct();
  $(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = De(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function Rb() {
  return Ib(Le(yr));
}
function Ib(e) {
  return e === null ? !0 : e.isPresent;
}
const Or = (e) => e.key || "";
function Zu(e) {
  const t = [];
  return Cg.forEach(e, (n) => {
    Ng(n) && t.push(n);
  }), t;
}
const st = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = ql(o), f = Ot(() => Zu(e), [e]), p = o && !u ? [] : f.map(Or), m = O(!0), g = O(f), y = gr(() => /* @__PURE__ */ new Map()), x = O(/* @__PURE__ */ new Set()), [b, v] = z(f), [k, A] = z(f);
  nr(() => {
    o && !u && !k.length && d?.();
  }, [u, o, k.length, d]), nr(() => {
    m.current = !1, g.current = f;
    for (let N = 0; N < k.length; N++) {
      const M = Or(k[N]);
      p.includes(M) ? (y.delete(M), x.current.delete(M)) : y.get(M) !== !0 && y.set(M, !1);
    }
  }, [k, p.length, p.join("-")]);
  const P = [];
  if (f !== b) {
    let N = [...f], M = 0;
    for (const T of k) {
      const I = p.indexOf(Or(T));
      I === -1 ? (N.splice(M++, 0, T), P.push(T)) : M = I + P.length + 1;
    }
    return s === "wait" && P.length && (N = P), A(Zu(N)), v(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Le(dl);
  return h(q, { children: k.map((N) => {
    const M = Or(N), T = o && !u ? !1 : f === k || p.includes(M), I = () => {
      if (x.current.has(M))
        return;
      if (y.has(M))
        x.current.add(M), y.set(M, !0);
      else
        return;
      let F = !0;
      y.forEach((V) => {
        V || (F = !1);
      }), F && (C?.(), A(g.current), o && d?.(), i && i());
    };
    return h(Db, { isPresent: T, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: T ? void 0 : I, anchorX: a, anchorY: l, children: N }, M);
  }) });
}, tm = tn({ strict: !1 }), Qu = {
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
let Ju = !1;
function Ob() {
  if (Ju)
    return;
  const e = {};
  for (const t in Qu)
    e[t] = {
      isEnabled: (n) => Qu[t].some((i) => !!n[i])
    };
  Vp(e), Ju = !0;
}
function nm() {
  return Ob(), Ew();
}
function Vb(e) {
  const t = nm();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Vp(t);
}
const Ko = /* @__PURE__ */ tn({});
function Fb(e, t) {
  if (Go(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || sr(n) ? n : void 0,
      animate: sr(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function zb(e) {
  const { initial: t, animate: n } = Fb(e, Le(Ko));
  return Ot(() => ({ initial: t, animate: n }), [ed(t), ed(n)]);
}
function ed(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Kl = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function im(e, t, n) {
  for (const i in t)
    !je(t[i]) && !$p(i, n) && (e[i] = t[i]);
}
function $b({ transformTemplate: e }, t) {
  return Ot(() => {
    const n = Kl();
    return $l(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Bb(e, t) {
  const n = e.style || {}, i = {};
  return im(i, n, e), Object.assign(i, $b(e, t)), i;
}
function jb(e, t) {
  const n = {}, i = Bb(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const rm = () => ({
  ...Kl(),
  attrs: {}
});
function Wb(e, t, n, i) {
  const r = Ot(() => {
    const s = rm();
    return Sp(s, t, jp(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    im(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const _b = /* @__PURE__ */ new Set([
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
function Co(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || _b.has(e);
}
function Ub(e, t) {
  return e.startsWith("on") ? !Co(e) : t?.(e) ?? !Co(e);
}
function Hb(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || je(e[s]) || (Ub(s, i) || n === !0 && Co(s) || !t && !Co(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const Gb = [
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
function Yl(e) {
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
      !!(Gb.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function qb(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Yl(e) ? Wb : jb)(t, i, r, e), u = Hb(t, typeof e == "string", s, a), d = e !== Ja ? { ...u, ...c, ref: n } : {}, { children: f } = t, p = Ot(() => je(f) ? f.get() : f, [f]);
  return Eg(e, {
    ...d,
    children: p
  });
}
function Kb({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Yb(n, i, r, e),
    renderState: t()
  };
}
function Yb(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = ro(s[f]);
  let { initial: o, animate: a } = e;
  const l = Go(e), c = Ip(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !Ho(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let p = 0; p < f.length; p++) {
      const m = Ll(e, f[p]);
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
const om = (e) => (t, n) => {
  const i = Le(Ko), r = Le(yr), s = () => Kb(e, t, i, r);
  return n ? s() : gr(s);
}, Xb = /* @__PURE__ */ om({
  scrapeMotionValuesFromProps: Gl,
  createRenderState: Kl
}), Zb = /* @__PURE__ */ om({
  scrapeMotionValuesFromProps: Wp,
  createRenderState: rm
}), Qb = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Jb(e, t, n) {
  const i = O(n);
  Qa(() => {
    i.current = n;
  });
  const r = O(null);
  return De((s) => {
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
const sm = tn({});
function oi(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function e2(e, t, n, i, r, s) {
  const { visualElement: o } = Le(Ko), a = Le(tm), l = Le(yr), c = Le(qo), u = c.reducedMotion, d = c.skipAnimations, f = O(null), p = O(!1);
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
  const m = f.current, g = Le(sm);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && t2(f.current, n, r, g);
  const y = O(!1);
  Qa(() => {
    m && y.current && m.update(n, l);
  });
  const x = n[gp], b = O(!!x && typeof window < "u" && !window.MotionHandoffIsComplete?.(x) && window.MotionHasOptimisedAnimation?.(x));
  return nr(() => {
    p.current = !0, m && (y.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), b.current && m.animationState && m.animationState.animateChanges());
  }), $(() => {
    m && (!b.current && m.animationState && m.animationState.animateChanges(), b.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(x);
    }), b.current = !1), m.enteringChildren = void 0);
  }), m;
}
function t2(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : am(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && oi(a),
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
function am(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : am(e.parent);
}
function vs(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Vb(i);
  const s = n ? n === "svg" : Yl(e), o = s ? Zb : Xb;
  function a(c, u) {
    let d;
    const f = {
      ...Le(qo),
      ...c,
      layoutId: n2(c)
    }, { isStatic: p, isValidProp: m } = f, g = zb(c), y = o(c, p);
    if (!p && typeof window < "u") {
      i2(f, i);
      const x = r2(f);
      d = x.MeasureLayout, g.visualElement = e2(e, y, f, r, x.ProjectionNode, s);
    }
    return S(Ko.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, qb(e, c, Jb(y, g.visualElement, u), y, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = el(a);
  return l[Qb] = e, l;
}
function n2({ layoutId: e }) {
  const t = Le(dl).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function i2(e, t) {
  const n = Le(tm).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Gn(!1, i, "lazy-strict-mode") : xt(!1, i, "lazy-strict-mode");
  }
}
function r2(e) {
  const t = nm(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function o2(e, t) {
  if (typeof Proxy > "u")
    return vs;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => vs(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Wo(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, vs(o, void 0, e, t)), n.get(o))
  });
}
const s2 = (e, t) => t.isSVG ?? Yl(e) ? new Ow(t) : new Rw(t, {
  allowProjection: e !== Ja
});
class a2 extends wn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Bw(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Ho(t) && (this.unmountControls = t.subscribe(this.node));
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
let l2 = 0;
class c2 extends wn {
  constructor() {
    super(...arguments), this.id = l2++, this.isExitComplete = !1;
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
          const a = Bn(this.node, s, o);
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
const u2 = {
  animation: {
    Feature: a2
  },
  exit: {
    Feature: c2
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
const d2 = (e) => (t) => _l(t) && e(t, kr(t));
function Ji(e, t, n, i) {
  return ar(e, t, d2(n), i);
}
const lm = ({ current: e }) => e ? e.ownerDocument.defaultView : null, td = (e, t) => Math.abs(e - t);
function f2(e, t) {
  const n = td(e.x, t.x), i = td(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const nd = /* @__PURE__ */ new Set(["auto", "scroll"]);
class cm {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Vr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = ks(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = f2(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: x } = m, { timestamp: b } = $e;
      this.history.push({ ...x, timestamp: b });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Vr(g, this.transformPagePoint), le.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: x, resumeAnimation: b } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && b && b(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = ks(m.type === "pointercancel" ? this.lastMoveEventInfo : Vr(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(m, v), x && x(m, v);
    }, !_l(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = kr(t), c = Vr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = $e;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, ks(c, this.history));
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
      (nd.has(i.overflowX) || nd.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Qt(this.updatePoint);
  }
}
function Vr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function id(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ks({ point: e }, t) {
  return {
    point: e,
    delta: id(e, um(t)),
    offset: id(e, h2(t)),
    velocity: p2(t, 0.1)
  };
}
function h2(e) {
  return e[0];
}
function um(e) {
  return e[e.length - 1];
}
function p2(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = um(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ dt(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ dt(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ pt(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function m2(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? fe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? fe(n, e, i.max) : Math.min(e, n)), e;
}
function rd(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function g2(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: rd(e.x, n, r),
    y: rd(e.y, t, i)
  };
}
function od(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function y2(e, t) {
  return {
    x: od(e.x, t.x),
    y: od(e.y, t.y)
  };
}
function x2(e, t) {
  let n = 0.5;
  const i = ot(e), r = ot(t);
  return r > i ? n = /* @__PURE__ */ Ci(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Ci(e.min, e.max - r, t.min)), Vt(0, 1, n);
}
function w2(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Pa = 0.35;
function b2(e = Pa) {
  return e === !1 ? e = 0 : e === !0 && (e = Pa), {
    x: sd(e, "left", "right"),
    y: sd(e, "top", "bottom")
  };
}
function sd(e, t, n) {
  return {
    min: ad(e, t),
    max: ad(e, n)
  };
}
function ad(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const v2 = /* @__PURE__ */ new WeakMap();
class k2 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = ze(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(kr(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = lw(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), zt((x) => {
        let b = this.getAxisMotionValue(x).get() || 0;
        if (Wt.test(b)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[x];
            k && (b = ot(k) * (parseFloat(b) / 100));
          }
        }
        this.originPoint[x] = b;
      }), g && le.update(() => g(d, f), !1, !0), Sa(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: x } = f;
      if (m && this.currentDirection === null) {
        this.currentDirection = S2(x), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, x), this.updateAxis("y", f.point, x), this.visualElement.render(), y && le.update(() => y(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new cm(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: lm(this.visualElement),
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
    if (!i || !Fr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = m2(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && oi(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = g2(i.layoutBox, t) : this.constraints = !1, this.elastic = b2(n), r !== this.constraints && !oi(t) && i && this.constraints && !this.hasMutatedConstraints && zt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = w2(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !oi(t))
      return !1;
    const i = t.current;
    xt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = nw(i, r.root, this.visualElement.getTransformPagePoint());
    let o = y2(r.layout.layoutBox, s);
    if (n) {
      const a = n(Jx(o));
      this.hasMutatedConstraints = !!a, a && (o = Tp(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = zt((u) => {
      if (!Fr(u, n, this.currentDirection))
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
    return Sa(this.visualElement, t), i.start(Uo(t, i, 0, n, this.visualElement, !1));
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
      const { projection: r } = this.visualElement, s = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: o, max: a } = r.layout.layoutBox[n], l = s.get() || 0;
        s.set(t[n] - fe(o, a, 0.5) + l);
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
    if (!oi(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    zt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = x2({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), zt((o) => {
      if (!Fr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(fe(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    v2.set(this.visualElement, this);
    const t = this.visualElement.current, n = Ji(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, p = f !== t && pw(f);
      u && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      oi(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = M2(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), le.read(r);
    const a = ar(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (zt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Pa, dragMomentum: a = !0 } = t;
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
function ld(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function M2(e, t, n) {
  const i = vu(e, ld(n)), r = vu(t, ld(n));
  return () => {
    i(), r();
  };
}
function Fr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function S2(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class A2 extends wn {
  constructor(t) {
    super(t), this.removeGroupControls = It, this.removeListeners = It, this.controls = new k2(t);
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
const Ms = (e) => (t, n) => {
  e && le.update(() => e(t, n), !1, !0);
};
class T2 extends wn {
  constructor() {
    super(...arguments), this.removePointerDownListener = It;
  }
  onPointerDown(t) {
    this.session = new cm(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: lm(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Ms(t),
      onStart: Ms(n),
      onMove: Ms(i),
      onEnd: (s, o) => {
        delete this.session, r && le.postRender(() => r(s, o));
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
let Ss = !1;
class C2 extends Pg {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), Ss && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), oo.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), Ss = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || le.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Wl.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Ss = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function dm(e) {
  const [t, n] = ql(), i = Le(dl);
  return h(C2, { ...e, layoutGroup: i, switchLayoutGroup: Le(sm), isPresent: t, safeToRemove: n });
}
const N2 = {
  pan: {
    Feature: T2
  },
  drag: {
    Feature: A2,
    ProjectionNode: em,
    MeasureLayout: dm
  }
};
function cd(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && le.postRender(() => s(t, kr(t)));
}
class E2 extends wn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = uw(t, (n, i) => (cd(this.node, i, "Start"), (r) => cd(this.node, r, "End"))));
  }
  unmount() {
  }
}
class P2 extends wn {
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
function ud(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && le.postRender(() => s(t, kr(t)));
}
class D2 extends wn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = gw(t, (r, s) => (ud(this.node, s, "Start"), (o, { success: a }) => ud(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Da = /* @__PURE__ */ new WeakMap(), As = /* @__PURE__ */ new WeakMap(), L2 = (e) => {
  const t = Da.get(e.target);
  t && t(e);
}, R2 = (e) => {
  e.forEach(L2);
};
function I2({ root: e, ...t }) {
  const n = e || document;
  As.has(n) || As.set(n, {});
  const i = As.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(R2, { root: e, ...t })), i[r];
}
function O2(e, t, n) {
  const i = I2(t);
  return Da.set(e, n), i.observe(e), () => {
    Da.delete(e), i.unobserve(e);
  };
}
const V2 = {
  some: 0,
  all: 1
};
class F2 extends wn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : V2[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = O2(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(z2(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function z2({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const $2 = {
  inView: {
    Feature: F2
  },
  tap: {
    Feature: D2
  },
  focus: {
    Feature: P2
  },
  hover: {
    Feature: E2
  }
}, B2 = {
  layout: {
    ProjectionNode: em,
    MeasureLayout: dm
  }
}, j2 = {
  ...u2,
  ...$2,
  ...N2,
  ...B2
}, W2 = /* @__PURE__ */ o2(j2, s2);
function No(e) {
  const t = gr(() => Jt(e)), { isStatic: n } = Le(qo);
  if (n) {
    const [, i] = z(e);
    $(() => t.on("change", i), []);
  }
  return t;
}
function fm(e, t) {
  const n = No(t()), i = () => n.set(t());
  return i(), nr(() => {
    const r = () => le.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Qt(i);
    };
  }), n;
}
function _2(e) {
  Xi.current = [], e();
  const t = fm(Xi.current, e);
  return Xi.current = void 0, t;
}
function so(e, t, n, i) {
  if (typeof e == "function")
    return _2(e);
  const s = typeof t == "function" ? t : Tw(t, n, i), o = Array.isArray(e) ? dd(e, s) : dd([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function dd(e, t) {
  const n = gr(() => []);
  return fm(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function Ae() {
  !Hl.current && Op();
  const [e] = z(So.current);
  return process.env.NODE_ENV !== "production" && Wo(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Xl(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function hm(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Xl(t) ? Vl(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function U2(e, t, n) {
  return e * (t + 1) + n * t;
}
function fd(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function H2(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (jn(e, r), i--);
  }
}
function G2(e, t, n, i, r, s) {
  H2(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: fe(r, s, i[o]),
      easing: /* @__PURE__ */ Oh(n, o)
    });
}
function q2(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function K2(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Y2 = "easeInOut", Ts = 20;
function X2(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, fd(d, m.at, u, c));
      continue;
    }
    let [g, y, x = {}] = m;
    x.at !== void 0 && (d = fd(d, x.at, u, c));
    let b = 0;
    const v = (k, A, P, C = 0, N = 0) => {
      const M = Z2(k), { delay: T = 0, times: I = Jh(M), type: F = t.type || "keyframes", repeat: V, repeatType: se, repeatDelay: ne = 0, ...B } = A;
      let { ease: U = t.ease || "easeOut", duration: _ } = A;
      const X = typeof T == "function" ? T(C, N) : T, ae = M.length, Ne = Pl(F) ? F : r?.[F || "keyframes"];
      if (ae <= 2 && Ne) {
        let Ft = 100;
        if (ae === 2 && ev(M)) {
          const ce = M[1] - M[0];
          Ft = Math.abs(ce);
        }
        const J = {
          ...t,
          ...B
        };
        _ !== void 0 && (J.duration = /* @__PURE__ */ dt(_));
        const ye = Kh(J, Ft, Ne);
        U = ye.ease, _ = ye.duration;
      }
      _ ?? (_ = s);
      const ee = d + X;
      I.length === 1 && I[0] === 0 && (I[1] = 1);
      const wt = I.length - M.length;
      if (wt > 0 && Qh(I, wt), M.length === 1 && M.unshift(null), V && Gn(V < Ts, `Sequence segments can't repeat ${V} times — ignoring repeat option. Use a value below ${Ts} or apply repeat at the sequence level instead.`), V && V < Ts) {
        const Ft = _ > 0 ? ne / _ : 0;
        _ = U2(_, V, ne);
        const J = [...M], ye = [...I];
        U = Array.isArray(U) ? [...U] : [U];
        const ce = [...U], Je = se === "reverse" || se === "mirror";
        let bt = J, et = ce;
        Je && (bt = [...J].reverse(), se === "reverse" && (et = [...ce].reverse().map((tt) => typeof tt == "function" ? /* @__PURE__ */ gl(tt) : tt)));
        for (let tt = 0; tt < V; tt++) {
          const Nt = Je && tt % 2 === 0, Et = Nt ? bt : J, Kn = Nt ? et : ce, Yn = (tt + 1) * (1 + Ft);
          Ft > 0 && (M.push(M[M.length - 1]), I.push(Yn), U.push("linear")), M.push(...Et);
          for (let ht = 0; ht < Et.length; ht++)
            I.push(ye[ht] + Yn), U.push(ht === 0 ? "linear" : /* @__PURE__ */ Oh(Kn, ht - 1));
        }
        q2(I, V, Ft);
      }
      const bn = ee + _;
      G2(P, M, U, I, ee, bn), b = Math.max(X + _, b), f = Math.max(bn, f);
    };
    if (je(g)) {
      const k = hd(g, a);
      v(y, x, pd("default", k));
    } else {
      const k = hm(g, y, i, l), A = k.length;
      for (let P = 0; P < A; P++) {
        y = y, x = x;
        const C = k[P], N = hd(C, a);
        for (const M in y)
          v(y[M], Q2(x, M), pd(M, N), P, A);
      }
    }
    u = d, d += b;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const y = p[g];
      y.sort(K2);
      const x = [], b = [], v = [];
      for (let C = 0; C < y.length; C++) {
        const { at: N, value: M, easing: T } = y[C];
        x.push(M), b.push(/* @__PURE__ */ Ci(0, f, N)), v.push(T || "easeOut");
      }
      b[0] !== 0 && (b.unshift(0), x.unshift(x[0]), v.unshift(Y2)), b[b.length - 1] !== 1 && (b.push(1), x.push(null)), o.has(m) || o.set(m, {
        keyframes: {},
        transition: {}
      });
      const k = o.get(m);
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
  }), o;
}
function hd(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function pd(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Z2(e) {
  return Array.isArray(e) ? e : [e];
}
function Q2(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const J2 = (e) => typeof e == "number", ev = (e) => e.every(J2);
function tv(e, t) {
  return je(e) || typeof e == "number" || typeof e == "string" && !Xl(t);
}
function pm(e, t, n, i) {
  const r = [];
  if (tv(e, t))
    r.push(Xp(e, Xl(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = hm(e, t, i), o = s.length;
    xt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...sw(l, t, c, Rp.get(l))) : r.push(...kp(Ix(l) ?? aw, l, t, c));
    }
  }
  return r;
}
function nv(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Jt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return X2(r, t, n, { spring: or }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...pm(l, o, a));
  }), i;
}
function iv(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function rv(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), iv(s)) {
      const { onComplete: f, ...p } = o || {};
      typeof f == "function" && (c = f), l = nv(s, { ...u, ...p }, t);
    } else {
      const { onComplete: f, ...p } = a || {};
      typeof f == "function" && (c = f), l = pm(s, o, { ...u, ...p }, t);
    }
    const d = new sx(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      jn(t.animations, d);
    })), d;
  }
  return r;
}
const Mi = Object.assign(rv(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Rx,
  removeEffect: bp
}), K = W2;
function Zl(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function R7(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function mm(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ri(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : mm(t);
}
function gm(e, t = Date.now()) {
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
function Yo(e, t = !1) {
  if (e < 0) return `-${Yo(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function ov(e, t, n = 1) {
  return t === "in" ? `${Yo(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function ym(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Yo(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function I7(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function Mt(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const sv = typeof window > "u" ? $ : it, av = he.out;
function Ql(e) {
  const t = O(null), [n, i] = z(0), [r, s] = z(!1), [o, a] = z(e), l = O(e);
  l.current !== e && (l.current = e, o && a(!1)), sv(() => {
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
  const c = Ae();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: av },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const lv = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Eo(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function cv({ startedAt: e, className: t }) {
  const [n, i] = z(() => Date.now());
  $(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: Ri(r) });
}
function xm({ open: e }) {
  const t = Ae() === !0;
  return /* @__PURE__ */ h(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: he.out },
      children: /* @__PURE__ */ h(te, { name: "chevron-down" })
    }
  );
}
function wm({ open: e, id: t, className: n, children: i }) {
  const r = Ql(e);
  return /* @__PURE__ */ h(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function uv(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Eo(e, Date.now()))} seconds`;
  const n = Eo(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function bm({ step: e, defaultOpen: t }) {
  const [n, i] = z(t ?? e.status === "failed");
  $(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Ct(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ S("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ S(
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
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(te, { name: lv[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ h(cv, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Ri(Eo(e, Date.now())) }),
          c ? /* @__PURE__ */ h(xm, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: uv(e) })
        ]
      }
    ),
    /* @__PURE__ */ S(wm, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ S("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ h("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ h("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ S("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ h("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ h("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function dv(e) {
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
function fv({ steps: e, defaultCollapsed: t }) {
  const [n, i] = z(!t), r = Ct();
  $(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Eo(a, Date.now()), 0);
  return /* @__PURE__ */ S("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ S(
      "button",
      {
        type: "button",
        onClick: () => i((o) => !o),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ h(te, { name: "dots" }) }),
          /* @__PURE__ */ S("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ S("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ h("span", { "aria-hidden": "true", children: "· " }),
            Ri(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(xm, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(wm, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(bm, { step: o }, o.id)) })
  ] });
}
function hv({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: dv(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(fv, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(bm, { step: n.step }, n.step.id)
  ) });
}
function pv({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ S("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ S("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(te, { name: "check" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ S("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(te, { name: "xmark" }) }),
      /* @__PURE__ */ S("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ S("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ h("span", { className: G("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ h(te, { name: "warning" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ h("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function mv({ startedAt: e }) {
  const [t, n] = z(() => Date.now());
  return $(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(q, { children: Ri(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function O7({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Zl(e.revision) : null,
    n ? /* @__PURE__ */ h(mv, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? mm(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ S("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ S("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(te, { name: "check" }) }) : n ? null : /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(te, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ S("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ S("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ h(hv, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(pv, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function md(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const lr = Zo(/[A-Za-z]/), Jl = Zo(/[\dA-Za-z]/);
function gv(e) {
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
const Xo = Zo(new RegExp("\\p{P}|\\p{S}", "u")), Wn = Zo(/\s/);
function Zo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function yv(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Qo = (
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
      return vv;
    if (typeof e == "function")
      return Jo(e);
    if (typeof e == "object")
      return Array.isArray(e) ? xv(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        wv(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return bv(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function xv(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Qo(e[n]);
  return Jo(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function wv(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Jo(n);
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
function bv(e) {
  return Jo(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Jo(e) {
  return t;
  function t(n, i, r) {
    return !!(kv(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function vv() {
  return !0;
}
function kv(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const vm = [], Mv = !0, er = !1, La = "skip";
function km(e, t, n, i) {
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
  const c = Qo(s), u = r ? 1 : -1;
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
      const x = !s || c(f, p, m[m.length - 1] || void 0);
      let b = vm;
      if (a && x && (b = gd(a(f, m, p)), b[0] === er))
        return b;
      if ("children" in f && f.children) {
        const v = (
          /** @type {UnistParent} */
          f
        );
        if (v.children && b[0] !== La) {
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
        const v = gd(l(f, m, p));
        if (v[0] === La)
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
function gd(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [Mv, e] : e == null ? vm : [e];
}
function Sv(e, t, n) {
  const r = Qo((n || {}).ignore || []), s = Av(t);
  let o = -1;
  for (; ++o < s.length; )
    km(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return La;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], p = s[o][0], m = s[o][1];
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
function Av(e) {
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
    t.push([Tv(r[0]), Cv(r[1])]);
  }
  return t;
}
function Tv(e) {
  return typeof e == "string" ? new RegExp(yv(e), "g") : e;
}
function Cv(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Cs = "phrasing", Ns = ["autolink", "link", "image", "label"];
function Nv() {
  return {
    transforms: [Ov],
    enter: {
      literalAutolink: Pv,
      literalAutolinkEmail: Es,
      literalAutolinkHttp: Es,
      literalAutolinkWww: Es
    },
    exit: {
      literalAutolink: Iv,
      literalAutolinkEmail: Rv,
      literalAutolinkHttp: Dv,
      literalAutolinkWww: Lv
    }
  };
}
function Ev() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Cs,
        notInConstruct: Ns
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Cs,
        notInConstruct: Ns
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Cs,
        notInConstruct: Ns
      }
    ]
  };
}
function Pv(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Es(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function Dv(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function Lv(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function Rv(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function Iv(e) {
  this.exit(e);
}
function Ov(e) {
  Sv(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Vv],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Fv]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function Vv(e, t, n, i, r) {
  let s = "";
  if (!Mm(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !zv(n)))
    return !1;
  const o = $v(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function Fv(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Mm(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function zv(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function $v(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = md(e, "(");
  let s = md(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Mm(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Wn(n) || Xo(n)) && (!t || n !== 47);
}
function Mr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Sm.peek = Kv;
function Bv() {
  this.buffer();
}
function jv(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Wv() {
  this.buffer();
}
function _v(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Uv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Mr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Hv(e) {
  this.exit(e);
}
function Gv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Mr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function qv(e) {
  this.exit(e);
}
function Kv() {
  return "[";
}
function Sm(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function Yv() {
  return {
    enter: {
      gfmFootnoteCallString: Bv,
      gfmFootnoteCall: jv,
      gfmFootnoteDefinitionLabelString: Wv,
      gfmFootnoteDefinition: _v
    },
    exit: {
      gfmFootnoteCallString: Uv,
      gfmFootnoteCall: Hv,
      gfmFootnoteDefinitionLabelString: Gv,
      gfmFootnoteDefinition: qv
    }
  };
}
function Xv(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Sm },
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
        t ? Am : Zv
      )
    )), c(), l;
  }
}
function Zv(e, t, n) {
  return t === 0 ? e : Am(e, t, n);
}
function Am(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Qv = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
ec.attention = i5;
ec.peek = r5;
function Jv() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: t5 },
    exit: { strikethrough: n5 }
  };
}
function e5() {
  return {
    handlers: { delete: ec },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Qv
      }
    ]
  };
}
function t5(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function n5(e) {
  this.exit(e);
}
function ec(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function i5() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function r5() {
  return "~";
}
function o5(e) {
  return e.length;
}
function s5(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || o5, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], y = [];
    let x = -1;
    for (e[u].length > c && (c = e[u].length); ++x < e[u].length; ) {
      const b = a5(e[u][x]);
      if (n.alignDelimiters !== !1) {
        const v = r(b);
        y[x] = v, (l[x] === void 0 || v > l[x]) && (l[x] = v);
      }
      g.push(b);
    }
    o[u] = g, a[u] = y;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      s[d] = yd(i[d]);
  else {
    const g = yd(i);
    for (; ++d < c; )
      s[d] = g;
  }
  d = -1;
  const f = [], p = [];
  for (; ++d < c; ) {
    const g = s[d];
    let y = "", x = "";
    g === 99 ? (y = ":", x = ":") : g === 108 ? y = ":" : g === 114 && (x = ":");
    let b = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - y.length - x.length
    );
    const v = y + "-".repeat(b) + x;
    n.alignDelimiters !== !1 && (b = y.length + b + x.length, b > l[d] && (l[d] = b), p[d] = b), f[d] = v;
  }
  o.splice(1, 0, f), a.splice(1, 0, p), u = -1;
  const m = [];
  for (; ++u < o.length; ) {
    const g = o[u], y = a[u], x = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const b = [];
    for (; ++d < x; ) {
      const v = g[d] || "";
      let k = "", A = "";
      if (n.alignDelimiters !== !1) {
        const P = l[d] - (y[d] || 0), C = s[d];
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
function a5(e) {
  return e == null ? "" : String(e);
}
function yd(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function l5(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    c5
  );
  return r(), o;
}
function c5(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function u5(e, t) {
  return xd(e, t.inConstruct, !0) && !xd(e, t.notInConstruct, !1);
}
function xd(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function wd(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && u5(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function d5(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function f5(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function h5(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function p5(e, t, n, i) {
  const r = h5(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (f5(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, m5);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(d5(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function m5(e, t, n) {
  return (n ? "" : "    ") + e;
}
function tc(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function g5(e, t, n, i) {
  const r = tc(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function y5(e) {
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
function Po(e) {
  if (e === null || ft(e) || Wn(e))
    return 1;
  if (Xo(e))
    return 2;
}
function Do(e, t, n) {
  const i = Po(e), r = Po(t);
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
Tm.peek = x5;
function Tm(e, t, n, i) {
  const r = y5(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Do(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = cr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Do(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + cr(d));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function x5(e, t, n) {
  return n.options.emphasis || "*";
}
function Cm(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), km(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const w5 = {};
function nc(e, t) {
  const n = w5, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Nm(e, i, r);
}
function Nm(e, t, n) {
  if (b5(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return bd(e.children, t, n);
  }
  return Array.isArray(e) ? bd(e, t, n) : "";
}
function bd(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Nm(e[r], t, n);
  return i.join("");
}
function b5(e) {
  return !!(e && typeof e == "object");
}
function v5(e, t) {
  let n = !1;
  return Cm(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, er;
  }), !!((!e.depth || e.depth < 3) && nc(e) && (t.options.setext || n));
}
function k5(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (v5(e, n)) {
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
  return /^[\t ]/.test(c) && (c = cr(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
Em.peek = M5;
function Em(e) {
  return e.value || "";
}
function M5() {
  return "<";
}
Pm.peek = S5;
function Pm(e, t, n, i) {
  const r = tc(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function S5() {
  return "!";
}
Dm.peek = A5;
function Dm(e, t, n, i) {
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
function A5() {
  return "!";
}
Lm.peek = T5;
function Lm(e, t, n) {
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
function T5() {
  return "`";
}
function Rm(e, t) {
  const n = nc(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Im.peek = C5;
function Im(e, t, n, i) {
  const r = tc(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Rm(e, n)) {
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
function C5(e, t, n) {
  return Rm(e, n) ? "<" : "[";
}
Om.peek = N5;
function Om(e, t, n, i) {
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
function N5() {
  return "[";
}
function ic(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function E5(e) {
  const t = ic(e), n = e.options.bulletOther;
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
function P5(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Vm(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function D5(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? P5(n) : ic(n);
  const a = e.ordered ? o === "." ? ")" : "." : E5(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Vm(n) === o && u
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
function L5(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function R5(e, t, n, i) {
  const r = L5(n);
  let s = n.bulletCurrent || ic(n);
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
function I5(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const O5 = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Qo([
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
function V5(e, t, n, i) {
  return (e.children.some(function(o) {
    return O5(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function F5(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Fm.peek = z5;
function Fm(e, t, n, i) {
  const r = F5(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Do(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = cr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Do(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + cr(d));
  const p = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function z5(e, t, n) {
  return n.options.strong || "*";
}
function $5(e, t, n, i) {
  return n.safe(e.value, i);
}
function B5(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function j5(e, t, n) {
  const i = (Vm(n) + (n.options.ruleSpaces ? " " : "")).repeat(B5(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ra = {
  blockquote: l5,
  break: wd,
  code: p5,
  definition: g5,
  emphasis: Tm,
  hardBreak: wd,
  heading: k5,
  html: Em,
  image: Pm,
  imageReference: Dm,
  inlineCode: Lm,
  link: Im,
  linkReference: Om,
  list: D5,
  listItem: R5,
  paragraph: I5,
  root: V5,
  strong: Fm,
  text: $5,
  thematicBreak: j5
};
function W5() {
  return {
    enter: {
      table: _5,
      tableData: vd,
      tableHeader: vd,
      tableRow: H5
    },
    exit: {
      codeText: G5,
      table: U5,
      tableData: Ps,
      tableHeader: Ps,
      tableRow: Ps
    }
  };
}
function _5(e) {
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
function U5(e) {
  this.exit(e), this.data.inTable = void 0;
}
function H5(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Ps(e) {
  this.exit(e);
}
function vd(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function G5(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, q5));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function q5(e, t) {
  return t === "|" ? t : e;
}
function K5(e) {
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
    join: [Y5],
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
  function o(p, m, g, y) {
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
      before: s,
      after: s
    });
    return b(), x(), v;
  }
  function c(p, m) {
    return s5(p, {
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
    const y = Ra.inlineCode(p, m, g);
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
function Y5(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && X5(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function X5(e, t) {
  let n = !1;
  return Cm(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, er;
  }), !!((!e.depth || e.depth < 3) && nc(e) && (t.options.setext || n));
}
function Z5() {
  return {
    exit: {
      taskListCheckValueChecked: kd,
      taskListCheckValueUnchecked: kd,
      paragraph: J5
    }
  };
}
function Q5() {
  return {
    handlers: { paragraph: ek },
    join: [tk]
  };
}
function kd(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function J5(e) {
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
function ek(e, t, n, i) {
  if (!t || t.type !== "listItem" || zm(t) !== e)
    return Ra.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Ra.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function tk(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = zm(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function zm(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function nk() {
  return [
    Nv(),
    Yv(),
    Jv(),
    W5(),
    Z5()
  ];
}
function ik(e) {
  return {
    extensions: [
      Ev(),
      Xv(e),
      e5(),
      K5(e),
      Q5()
    ]
  };
}
function ao(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Md = {}.hasOwnProperty;
function rk(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    ok(t, e[n]);
  return t;
}
function ok(e, t) {
  let n;
  for (n in t) {
    const r = (Md.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Md.call(r, o) || (r[o] = []);
        const a = s[o];
        sk(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function sk(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  ao(e, 0, 0, i);
}
const ak = {
  tokenize: hk,
  partial: !0
}, $m = {
  tokenize: pk,
  partial: !0
}, Bm = {
  tokenize: mk,
  partial: !0
}, jm = {
  tokenize: gk,
  partial: !0
}, lk = {
  tokenize: yk,
  partial: !0
}, Wm = {
  name: "wwwAutolink",
  tokenize: dk,
  previous: Um
}, _m = {
  name: "protocolAutolink",
  tokenize: fk,
  previous: Hm
}, rn = {
  name: "emailAutolink",
  tokenize: uk,
  previous: Gm
}, Gt = {};
function ck() {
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
Gt[72] = [rn, _m];
Gt[104] = [rn, _m];
Gt[87] = [rn, Wm];
Gt[119] = [rn, Wm];
function uk(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Ia(d) || !Gm.call(i, i.previous) || rc(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Ia(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(lk, u, c)(d) : d === 45 || d === 95 || Jl(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && lr(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function dk(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Um.call(i, i.previous) || rc(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(ak, e.attempt($m, e.attempt(Bm, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function fk(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && Hm.call(i, i.previous) && !rc(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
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
    return d === 47 ? (e.consume(d), s ? c : (s = !0, l)) : n(d);
  }
  function c(d) {
    return d === null || gv(d) || ft(d) || Wn(d) || Xo(d) ? n(d) : e.attempt($m, e.attempt(Bm, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function hk(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function pk(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(jm, l, a)(c) : c === null || ft(c) || Wn(c) || c !== 45 && Xo(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function mk(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(jm, t, s)(o) : o === null || ft(o) || Wn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function gk(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || ft(a) || Wn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || ft(a) || Wn(a) ? t(a) : i(a);
  }
  function s(a) {
    return lr(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : lr(a) ? (e.consume(a), o) : n(a);
  }
}
function yk(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Jl(s) ? n(s) : t(s);
  }
}
function Um(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || ft(e);
}
function Hm(e) {
  return !lr(e);
}
function Gm(e) {
  return !(e === 47 || Ia(e));
}
function Ia(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Jl(e);
}
function rc(e) {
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
function xk(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Xt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Yt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Yt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const wk = {
  partial: !0,
  tokenize: bk
};
function bk(e, t, n) {
  return i;
  function i(s) {
    return Yt(s) ? Xt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || wi(s) ? t(s) : n(s);
  }
}
const vk = {
  tokenize: Ek,
  partial: !0
};
function kk() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Tk,
        continuation: {
          tokenize: Ck
        },
        exit: Nk
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Ak
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Mk,
        resolveTo: Sk
      }
    }
  };
}
function Mk(e, t, n) {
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
    const c = Mr(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Sk(e, t) {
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
function Ak(e, t, n) {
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
      d === null || d === 91 || ft(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(Mr(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return ft(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function Tk(e, t, n) {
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
      m === null || m === 91 || ft(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = Mr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return ft(m) || (a = !0), o++, e.consume(m), m === 92 ? d : u;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, u) : u(m);
  }
  function f(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), Xt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function Ck(e, t, n) {
  return e.check(wk, t, e.attempt(vk, t, n));
}
function Nk(e) {
  e.exit("gfmFootnoteDefinition");
}
function Ek(e, t, n) {
  const i = this;
  return Xt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function Pk(e) {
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
            p && ao(f, f.length, 0, xk(p, o.slice(c + 1, l), a)), ao(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), ao(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
      const g = Po(c);
      if (m === 126)
        return d > 1 ? l(m) : (o.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const y = o.exit("strikethroughSequenceTemporary"), x = Po(m);
      return y._open = !x || x === 2 && !!g, y._close = !g || g === 2 && !!x, a(m);
    }
  }
}
class Dk {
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
    Lk(this, t, n, i);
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
function Lk(e, t, n, i) {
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
function Rk(e, t) {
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
function Ik() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Ok,
        resolveAll: Vk
      }
    }
  };
}
function Ok(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(T) {
    let I = i.events.length - 1;
    for (; I > -1; ) {
      const {
        type: se
      } = i.events[I][1];
      if (se === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      se === "linePrefix")
        I--;
      else
        break;
    }
    const F = I > -1 ? i.events[I][1].type : null, V = F === "tableHead" || F === "tableRow" ? P : l;
    return V === P && i.parser.lazy[i.now().line] ? n(T) : V(T);
  }
  function l(T) {
    return e.enter("tableHead"), e.enter("tableRow"), c(T);
  }
  function c(T) {
    return T === 124 || (o = !0, s += 1), u(T);
  }
  function u(T) {
    return T === null ? n(T) : wi(T) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), p) : n(T) : Yt(T) ? Xt(e, u, "whitespace")(T) : (s += 1, o && (o = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(T)));
  }
  function d(T) {
    return T === null || T === 124 || ft(T) ? (e.exit("data"), u(T)) : (e.consume(T), T === 92 ? f : d);
  }
  function f(T) {
    return T === 92 || T === 124 ? (e.consume(T), d) : d(T);
  }
  function p(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), o = !1, Yt(T) ? Xt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : m(T));
  }
  function m(T) {
    return T === 45 || T === 58 ? y(T) : T === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : A(T);
  }
  function g(T) {
    return Yt(T) ? Xt(e, y, "whitespace")(T) : y(T);
  }
  function y(T) {
    return T === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), x) : T === 45 ? (s += 1, x(T)) : T === null || wi(T) ? k(T) : A(T);
  }
  function x(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), b(T)) : A(T);
  }
  function b(T) {
    return T === 45 ? (e.consume(T), b) : T === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(T));
  }
  function v(T) {
    return Yt(T) ? Xt(e, k, "whitespace")(T) : k(T);
  }
  function k(T) {
    return T === 124 ? m(T) : T === null || wi(T) ? !o || r !== s ? A(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : A(T);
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
    return T === null || T === 124 || ft(T) ? (e.exit("data"), C(T)) : (e.consume(T), T === 92 ? M : N);
  }
  function M(T) {
    return T === 92 || T === 124 ? (e.consume(T), N) : N(T);
  }
}
function Vk(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new Dk();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Sd(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", u, t]])), r = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = zr(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = zr(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = zr(f, t, s, r, n, d)) : o[1] !== 0 && (d = zr(f, t, o, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && Sd(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = Rk(t.events, n));
  }
  return e;
}
function zr(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, si(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = si(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = si(t.events, n[2]), u = si(t.events, n[3]), d = {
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
  return r !== void 0 && (s.end = Object.assign({}, si(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function Sd(e, t, n, i, r) {
  const s = [], o = si(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function si(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Fk = {
  name: "tasklistCheck",
  tokenize: $k
};
function zk() {
  return {
    text: {
      91: Fk
    }
  };
}
function $k(e, t, n) {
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
    return ft(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return wi(l) ? t(l) : Yt(l) ? e.check({
      tokenize: Bk
    }, t, n)(l) : n(l);
  }
}
function Bk(e, t, n) {
  return Xt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function jk(e) {
  return rk([
    ck(),
    kk(),
    Pk(e),
    Ik(),
    zk()
  ]);
}
const Wk = {};
function _k(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Wk, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(jk(n)), s.push(nk()), o.push(ik(n));
}
const Uk = ["img"], Hk = tn(() => {
});
function Gk({ number: e, children: t }) {
  const n = Le(Hk)(e);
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
const Oa = "#message-", qk = (e) => e?.startsWith(Oa) ? Number(e.slice(Oa.length)) : void 0;
function Kk() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: Oa + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
    })));
  };
  return e;
}
const Yk = {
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
    const n = qk(t.href);
    return n ? /* @__PURE__ */ h(Gk, { number: n, children: t.children }) : /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t });
  }
}, Xk = [_k, Kk];
function V7({ content: e, streaming: t = !1 }) {
  const n = Ot(
    () => /* @__PURE__ */ h(
      Dg,
      {
        skipHtml: !0,
        remarkPlugins: Xk,
        disallowedElements: Uk,
        components: Yk,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: G(t && "md-streaming"), children: n });
}
const Zk = tn(void 0), Qk = () => Le(Zk);
function es() {
  const e = Qk();
  return (t, n = 3) => ov(t, e, n);
}
const Jk = new Set("ac aa aaa abs ams asa cd cnc cpu dc din diy dvd esp gpu gps hdd hdmi ht ir lcd led nfc nvme oled pc pcb petg pla psu pvc qr rfid rgb sd ssd tpu tv ups usb vesa vhb wifi xl xxl".split(" "));
function oc(e) {
  const t = e.split("_").filter(Boolean).map((n) => n === "wifi" ? "Wi-Fi" : Jk.has(n) || /^m\d+$/.test(n) ? n.toUpperCase() : n).join(" ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const F7 = (e) => oc(e).replace(/^[A-Z](?=[a-z]|\s|$)(?!i-)/, (t) => t.toLowerCase()), z7 = (e) => /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(e) ? oc(e) : e, e3 = {
  standard: "Published",
  found: "Found",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function t3(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function n3({ children: e }) {
  return /* @__PURE__ */ S("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function $7({ spec: e }) {
  const t = es();
  return /* @__PURE__ */ S("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ S("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ h(te, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ S("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ h("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((n) => {
        const i = n.drawing;
        if (i) return /* @__PURE__ */ S("div", { children: [
          /* @__PURE__ */ S("dt", { className: "sr-only", children: [
            Mt(n.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ S("details", { className: "group", children: [
            /* @__PURE__ */ S("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: Mt(n.name) }),
              /* @__PURE__ */ h("span", { className: "mono-value text-ink", children: t(n.value_mm) }),
              /* @__PURE__ */ S("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                i.page,
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ h(te, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ S("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              i.preview && /* @__PURE__ */ h(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${i.preview}`,
                  alt: `Drawing detail on page ${i.page}, ${i.leader} leader`
                }
              ),
              /* @__PURE__ */ S("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                Mt(i.view),
                " view · ",
                i.label,
                i.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, n.name);
        const r = t3(n);
        return /* @__PURE__ */ S(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: n.provisional ? `${n.how} · a best guess until it is measured` : n.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Mt(n.name) }),
              /* @__PURE__ */ S("dd", { className: "mono-value text-ink", children: [
                n.provisional ? "~" : "",
                t(n.value_mm)
              ] }),
              /* @__PURE__ */ h("dd", { className: r === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: e3[r] })
            ]
          },
          n.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(n3, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((n, i) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: n.criterion }, i)) })
      ] }) : null
    ] })
  ] });
}
function i3(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function B7({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = i3(e), c = es(), u = e.provisional && n;
  return /* @__PURE__ */ S("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ S("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ h(te, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ S("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: Mt(e.name) }),
        l ? /* @__PURE__ */ h("span", { className: "mono-value text-muted line-through", children: c(e.previous_value_mm) }) : null,
        /* @__PURE__ */ h("span", { className: "mono-value text-ink", children: c(e.value_mm) })
      ] }),
      /* @__PURE__ */ h("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      u || i ? /* @__PURE__ */ S("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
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
      a.length > 0 ? /* @__PURE__ */ S("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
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
function j7(e) {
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
function W7({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ S("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ h("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ h("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ S("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ h(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ S("span", { className: "text-xs leading-4 text-ink", children: [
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
const r3 = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, o3 = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Fe = el(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ S(
    "button",
    {
      ref: c,
      type: a,
      className: G(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        r3[t],
        t !== "accent" && "disabled:opacity-50",
        o3[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ h(te, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ h(te, { name: r }) : null
      ]
    }
  );
});
function ts({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ S(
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
        /* @__PURE__ */ h(te, { name: e }),
        /* @__PURE__ */ h("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const s3 = he.out;
function Va({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: s = !1,
  className: o
}) {
  const a = Ct(), l = Ae(), c = O([]), [u, d] = z(null), f = e.findIndex((x) => x.value === n), p = f < 0 && n ? 0 : f, m = u ?? Math.max(p, 0), g = (x) => {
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
      className: G(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        o
      ),
      children: e.map((x, b) => /* @__PURE__ */ S(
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
          className: G(
            "text-label relative flex items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            s ? "h-[30px]" : "h-6",
            s ? "px-[11px]" : r ? "px-2" : "px-2.5",
            b === p ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === p ? /* @__PURE__ */ h(
              K.span,
              {
                layoutId: a,
                "aria-hidden": !0,
                transition: { duration: l ? 0 : Q.settle, ease: s3 },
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
const a3 = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], l3 = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function _7(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function U7({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const r = es(), [s, o] = z(""), [a, l] = z(null), [c, u] = z(""), [d, f] = z(null), [p, m] = z(null), g = e.filter((C) => C.state !== "open"), y = e.find((C) => C.state === "open"), [x, b] = z(y?.id);
  if (y && x !== y.id && (b(y.id), o(""), f(null)), !y) return null;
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
    C.preventDefault(), s.trim() && A({ size: s.trim(), unit: v, how: c || void 0 });
  };
  return /* @__PURE__ */ S("section", { "aria-label": `Size needed: ${Mt(y.name)}`, className: "flex flex-col gap-3", children: [
    g.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: g.map((C) => /* @__PURE__ */ S("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: Mt(C.name) }),
      /* @__PURE__ */ S("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        r(C.value_mm ?? 0)
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ S("form", { onSubmit: P, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: Mt(y.name) }),
        /* @__PURE__ */ S("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ S("span", { className: "text-caption text-muted", children: [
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
      /* @__PURE__ */ S("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ S("div", { className: "flex flex-col gap-[3px]", children: [
          y.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${y.diagram}`, alt: `Where to measure ${Mt(y.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: y.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: y.why })
        ] }),
        t ? /* @__PURE__ */ S(q, { children: [
          /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ S("div", { className: "flex items-stretch gap-2", children: [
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
              /* @__PURE__ */ h(Va, { label: "Unit", options: a3, value: v, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ h("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ h(Va, { label: "Measured with", options: l3, value: c, onValueChange: u }),
          /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(Fe, { type: "submit", variant: "accent", size: "md", disabled: k || !s.trim(), children: "Use this size" }),
            /* @__PURE__ */ S("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ S(Fe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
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
const H7 = "3D printer";
function G7(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const dn = 16732720, sc = 7306123, Lo = 14015200, Ad = 0.3, Ds = 0.01;
function c3(e, t) {
  const n = e.attributes.position, i = (a) => e.index ? e.index.getX(a) : a, r = (e.index ?? n).count / 3;
  let [s, o] = [0, 0];
  for (const a of t ?? [{ faces: r }]) {
    const l = Math.min(o + a.faces, r);
    for (a.how === "bought" && (o = l); o < l; o++) {
      const [c, u, d] = [i(o * 3), i(o * 3 + 1), i(o * 3 + 2)], [f, p, m] = [n.getX(c), n.getY(c), n.getZ(c)], [g, y, x] = [n.getX(u) - f, n.getY(u) - p, n.getZ(u) - m], [b, v, k] = [n.getX(d) - f, n.getY(d) - p, n.getZ(d) - m];
      s += Math.hypot(y * k - x * v, x * b - g * k, g * v - y * b) / 2;
    }
  }
  return s;
}
function u3(e) {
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
    const l = i.find((c) => c.part === o && (o || Math.abs(c.surface - a) <= Ds * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(s)) : i.push({ part: o, surface: a, places: [s] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((s, o) => r.set(s, o % 2 ? Lo : dn));
  else if (i.length) {
    const s = Math.max(...i.map((u) => u.surface)), o = i.find((u) => u.surface >= s * (1 - Ds)), a = i.filter((u) => u !== o), l = Math.min(...a.map((u) => u.surface)), c = l < s * Ad ? a.filter((u) => u.surface < s * Ad) : a.filter((u) => u.surface <= l * (1 + Ds)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === o ? sc : c.includes(u) ? dn : Lo);
  }
  return e.map((s) => {
    const o = t(s);
    return o !== null && /^(part$|body-)/.test(s.paint) ? r.get(o) ?? null : null;
  });
}
const Ls = 120, d3 = 0.35, f3 = 0.25, h3 = 0.1, p3 = 0.5;
function Td(e, [t, n, i]) {
  const r = Math.hypot(t, n), s = Math.hypot(r, i), o = new Float64Array(e.length);
  for (let a = 0; a < o.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    o[a] = (e[a + 1] * t - e[a] * n) / r, o[a + 1] = (e[a + 2] * r - l * i) / s, o[a + 2] = (l * r + e[a + 2] * i) / s;
  }
  return o;
}
const Cd = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function Nd(e, t, n) {
  const i = Td(e, n), r = Td(t, n), s = [], o = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = Cd(i, c);
    u <= 0 || (s.push(c), o.push(a += u));
  }
  if (!s.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < Ls; c++) {
    for (; u < s.length - 1 && o[u] < (c + 0.5) / Ls * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const p = s[u], m = (b) => i[p + b] + d * (i[p + 3 + b] - i[p + b]) + f * (i[p + 6 + b] - i[p + b]), [g, y, x] = [m(0), m(1), m(2) + p3];
    for (let b = 0; b < r.length; b += 9) {
      const v = Cd(r, b);
      if (Math.abs(v) < 1e-9) continue;
      const k = g - r[b], A = y - r[b + 1], P = (k * (r[b + 7] - r[b + 1]) - (r[b + 6] - r[b]) * A) / v, C = ((r[b + 3] - r[b]) * A - k * (r[b + 4] - r[b + 1])) / v;
      if (!(P < 0 || C < 0 || P + C > 1) && !(r[b + 2] + P * (r[b + 5] - r[b + 2]) + C * (r[b + 8] - r[b + 2]) <= x)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / Ls;
}
function m3(e, t, n) {
  const i = Nd(e, t, n);
  if (i >= d3) return n;
  const [r, s, o] = n, a = [n, [-r, s, o], [-r, -s, o], [r, -s, o]], l = [i, ...a.slice(1).map((u) => Nd(e, t, u))], c = Math.max(...l);
  return c < i + f3 ? n : a[l.findIndex((u) => u >= c - h3)];
}
const Rs = 1e4, Ed = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), Pd = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function qm(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Re.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = Ed(n.count);
  for (let A = 0; A < n.count; A++) {
    const P = a[A] = Math.round(n.getX(A) * Rs), C = l[A] = Math.round(n.getY(A) * Rs), N = c[A] = Math.round(n.getZ(A) * Rs);
    let M = Pd(P, C, N) & u.length - 1;
    for (; u[M] >= 0; M = M + 1 & u.length - 1) {
      const T = u[M];
      if (a[T] === P && l[T] === C && c[T] === N) break;
    }
    u[M] < 0 && (u[M] = A), o[A] = u[M];
  }
  const d = Ed(r), f = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const x = (A, P) => {
    let C = Pd(o[A], o[P], 0) & d.length - 1;
    for (; d[C] >= 0; C = C + 1 & d.length - 1) {
      const N = d[C];
      if (o[f[N]] === o[A] && o[p[N]] === o[P]) break;
    }
    return C;
  }, b = [], v = (A, P) => b.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(P), n.getY(P), n.getZ(P)), k = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let X = 0; X < 3; X++) k[X] = i ? i.getX(A + X) : A + X;
    const [P, C, N] = k;
    if (o[P] === o[C] || o[C] === o[N] || o[N] === o[P]) continue;
    const [M, T, I] = [n.getX(N) - n.getX(C), n.getY(N) - n.getY(C), n.getZ(N) - n.getZ(C)], [F, V, se] = [n.getX(P) - n.getX(C), n.getY(P) - n.getY(C), n.getZ(P) - n.getZ(C)];
    let [ne, B, U] = [T * se - I * V, I * F - M * se, M * V - T * F];
    const _ = Math.sqrt(ne * ne + B * B + U * U);
    _ > 0 && ([ne, B, U] = [ne / _, B / _, U / _]);
    for (let X = 0; X < 3; X++) {
      const [ae, Ne] = [k[X], k[(X + 1) % 3]], ee = d[x(Ne, ae)];
      if (ee >= 0 && g[ee]) {
        ne * m[ee * 3] + B * m[ee * 3 + 1] + U * m[ee * 3 + 2] <= s && v(ae, Ne), g[ee] = 0;
        continue;
      }
      const wt = x(ae, Ne);
      d[wt] >= 0 || (d[wt] = y, f[y] = ae, p[y] = Ne, m.set([ne, B, U], y * 3), g[y++] = 1);
    }
  }
  for (let A = 0; A < y; A++) g[A] && v(f[A], p[A]);
  return new Float32Array(b);
}
class g3 extends yn {
  constructor() {
    super(), this.setIndex([0, 2, 1, 2, 3, 1]), this.setAttribute("position", new tl([-1, 2, 0, 1, 2, 0, -1, -1, 0, 1, -1, 0], 3)), this.deleteAttribute("uv");
  }
}
const Cn = (e, t, n) => {
  if (!e.includes(t)) throw new Error(`three's line shader has no ${t}`);
  return e.split(t).join(n);
};
class Km extends gn {
  constructor(t) {
    super(t);
    let n = Cn(this.vertexShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;");
    n = Cn(n, "vUv = uv;", ""), n = Cn(n, "dir = normalize( dir );", "span = length( dir ) * resolution.y / linewidth; dir = normalize( dir );"), this.vertexShader = Cn(n, "gl_Position = clip;", "clip.z += ( position.y < 0.5 ? ndcStart.z - ndcEnd.z : ndcEnd.z - ndcStart.z ) / max( span, 1.0 ) * clip.w; gl_Position = clip; at = vec3( position.x, position.y < 0.5 ? position.y : position.y - 1.0 + span, 1.0 ) * clip.w;");
    let i = Cn(this.fragmentShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;");
    i = Cn(i, "if ( abs( vUv.y ) > 1.0 ) {", "vec2 off = at.xy / at.z; off.y -= clamp( off.y, 0.0, span ); if ( dot( off, off ) > 1.0 && off.y != 0.0 ) discard; if ( false ) {"), this.fragmentShader = Cn(i, "vUv.", "at.");
  }
}
const ur = 256, y3 = ur * 8, Dd = /* @__PURE__ */ new WeakMap();
function x3(e) {
  const t = Dd.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (ur * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + ur * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return Dd.set(e, r), r;
}
function Ld(e, t, { origin: n, direction: i }) {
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
function w3(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < y3 * 3) return re.prototype.raycast.call(this, e, t);
  const r = x3(n), s = new Lg().copy(e.ray).applyMatrix4(new Ze().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!Ld(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && Ld(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * ur * 3, count: (l / 6 + 1 - c) * ur * 3 }, re.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Te = {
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
}, Ni = () => Ht() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Te.stage, gridMinor: Te.gridMinor, gridMajor: Te.gridMajor, gridBorder: Te.gridBorder }, b3 = { fail: 0.4, warn: 0.38 }, v3 = 0.62, k3 = 25, Ym = (e, t) => e === "fail" ? t.fail : t.warn, Ki = (e, t) => {
  const n = new yt();
  return n.setAttribute("position", new We(new Float32Array(e), 3)), new Ai(n, t);
};
function M3([e, t], n = 10) {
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
  ], d = Ni(), f = new me();
  return f.add(
    Ki(a, new Bt({ color: d.gridMinor, toneMapped: !1 })),
    Ki(l, new Bt({ color: d.gridMajor, toneMapped: !1 })),
    Ki(u, new Bt({ color: d.gridBorder, toneMapped: !1 })),
    Ki(c, new Bt({ color: Te.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function S3(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = Ni(), a = new me(), l = [new be(o.gridMinor), new be(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: p } = l[u % 5 === 0 ? 1 : 0], m = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const y = [g * s, (g + 1) * s], x = y.map((b) => Re.clamp((i - Math.hypot(m, b)) / (i - n), 0, 1));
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
function A3(e) {
  const t = new me(), n = new Ce({ color: Ni().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new re(new mr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
function T3([e, t, n, i, r]) {
  const s = Math.max(r, 1), o = new re(new jo(n - e, i - t, s), new Ce({ color: Ni().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return o.position.set((e + n) / 2, (t + i) / 2, s / 2), o;
}
const $r = 1.2;
function C3(e) {
  const t = new re(
    new jo(1, $r, $r),
    new Ce({ color: Te.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + $r * 2, $r / 2), t;
}
const Xm = (e) => {
  const t = e.getSize(new D());
  return Math.max(t.x, t.y, t.z) || 10;
}, Rd = [0.8, 0.64], Ro = new D(0.7, -0.75, 0.6), Zm = new D(-0.375, -0.927, 0.364), N3 = [0.84, 0.78];
function Qm(e, t, n, i, r = Zm, s = N3) {
  Sr(e, t, i, r), e.updateMatrixWorld();
  const o = [];
  for (const P of n) {
    if (!P.isMesh || !P.visible || P.name === "target") continue;
    const C = P.geometry.getAttribute("position"), N = Math.ceil(C.count / 600);
    for (let M = 0; M < C.count; M += N) o.push(P.localToWorld(new D().fromBufferAttribute(C, M)));
  }
  if (!o.length) return;
  const [a, l, c] = [0, 1, 2].map((P) => new D().setFromMatrixColumn(e.matrixWorld, P)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * s[0], u * s[1]], p = (P, C, N) => Math.max(...o.map((M) => N * M.dot(P) + C * M.dot(c))), [m, g, y, x] = [p(a, d, 1), p(a, d, -1), p(l, f, 1), p(l, f, -1)], b = (m - g) / 2, v = (y - x) / 2, k = Math.max((m + g) / 2 / d, (y + x) / 2 / f), A = i.getCenter(new D()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, b).addScaledVector(l, v).addScaledVector(c, A), e.position.copy(t.target).addScaledVector(c, k - A), t.update();
}
function Sr(e, t, n, i = Ro) {
  const r = n.getCenter(new D()), s = Xm(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new D().setFromMatrixColumn(e.matrixWorld, 0), l = new D().setFromMatrixColumn(e.matrixWorld, 1), c = new D().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new D();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const p = d.dot(c);
    u = Math.max(
      u,
      p + Math.abs(d.dot(a)) / (o * e.aspect * Rd[0]),
      p + Math.abs(d.dot(l)) / (o * Rd[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function E3(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Jm(e, t, n) {
  const i = Xm(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function e0(e, t) {
  return e.updateMatrixWorld(), new Vg().setFromProjectionMatrix(
    new Ze().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const P3 = /^color-([0-9a-f]{6})-/, D3 = /^piece-\d+-1$/, L3 = /^hardware-(brass|steel|rubber|bulb)$/, Ar = (e) => L3.test(e), ct = (e) => e === "context" || Ar(e);
function R3(e) {
  const t = P3.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Fa = (e) => e.userData.color, I3 = 1.15, O3 = (e) => new g3().setPositions(qm(e, k3)), ac = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, il).l < 0.2, V3 = 0.42;
function lo(e, t = V3) {
  const n = new be(e);
  return ac(n) ? n.lerp(new be(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function F3(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: c3(l.geometry, l.userData.placed) };
  }), s = u3(r), o = new me(), a = /* @__PURE__ */ new Map();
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
    m.raycast = w3;
    for (const y of [].concat(c.material)) y.dispose();
    m.name = u, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), d && (m.userData.piece = d), c.userData.placed && (m.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), o.add(m);
    const g = (y) => {
      a.has(f) || a.set(f, O3(f)), m.add(new Tt(a.get(f), new Km({ color: y, linewidth: I3, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Ar(u)) {
      const y = u === "hardware-bulb", x = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      p.color.setHex(x), p.roughness = u === "hardware-rubber" ? 0.8 : 0.45, y ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(lo(x));
      const b = new re(
        f,
        new Ce({ color: x, transparent: !0, opacity: 0.35, depthFunc: ah, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      b.renderOrder = 2, m.add(b);
    } else if (u === "context") {
      const y = mn(c);
      y?.color ? p.color.set(y.color) : p.color.setHex(n.context), y && (m.userData.look = y), !y || y.clear ? (p.transparent = !0, p.opacity = y ? za : _3) : m.castShadow = m.receiveShadow = !0, y?.clear && $a(m), y && !c.userData.sculpted && g(lo(p.color.getHex(), y.clear ? U3 : H3)), p.side = St;
    } else {
      const y = s[l], x = R3(u) ?? (u === "text" ? n.text : D3.test(u) ? n.pieceAlt : y ?? n.part);
      m.userData.color = x, p.color.setHex(x), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(lo(x)), mn(c)?.clear && (m.userData.look = mn(c), p.transparent = !0, p.opacity = za, $a(m));
    }
  }
  return o;
}
const z3 = 0.8, $3 = ({ turn: e }) => new mt().setFromRotationMatrix(new Ze().set(e[0], e[1], e[2], 0, e[3], e[4], e[5], 0, e[6], e[7], e[8], 0, 0, 0, 0, 1)), Id = (e, t) => t?.from ? new D(e.x * Math.sign(t.from[0] * Ro.x), e.y * Math.sign(t.from[1] * Ro.y), e.z) : e;
function B3(e, { clear: t, patch: n }) {
  for (const s of t ? e.children : [])
    s.name === "context" && !mn(s) && (s.material.opacity = za, $a(s));
  if (!n) return;
  const i = new yt();
  i.setAttribute("position", new tl(n.points.flat(), 3)), i.setIndex(n.faces.flat());
  const r = new re(i, new Ce({ color: n.color, transparent: !0, opacity: n.share, depthWrite: !1, toneMapped: !1 }));
  r.name = "context", r.userData.place = !0, r.raycast = () => {
  }, e.add(r);
}
function j3(e, t) {
  const n = new Ve();
  for (const r of Ii(e)) n.expandByObject(r);
  if (n.isEmpty()) return t;
  const i = n.getSize(new D());
  return n.clone().expandByScalar(Math.max(i.x, i.y, i.z) * z3 * 0.75).intersect(t);
}
const mn = (e) => e.userData.look, W3 = (e) => e.children.some((t) => t.name === "context" && !!mn(t));
function Od(e, t) {
  const n = e.children.filter((s) => s.isMesh && s.visible && s.name !== "target"), i = n.filter((s) => s.name === "context" && !mn(s)?.clear);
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
  return new D(...m3(r(n.filter((s) => s.name !== "context" && !mn(s)?.clear)), r(i), [t.x, t.y, t.z]));
}
const _3 = 0.9, za = 0.4, U3 = 0.3, H3 = 0.25;
function $a(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const G3 = 0.16;
function Is(e, t) {
  for (const n of Ii(e)) {
    const { material: i } = n;
    i.transparent === t || mn(n)?.clear || (i.transparent = t, i.opacity = t ? G3 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Tr = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !ct(t.name));
function q3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Tr(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function K3(e, t) {
  for (const n of Tr(e)) n.visible = !t.includes(n.userData.piece.index);
}
const dr = (e, t) => Tr(e).filter((n) => n.visible && n.userData.piece.index === t), Y3 = 0.06, X3 = 0.25, Br = 1e-3;
function Z3(e, t) {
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
const Q3 = (e, t) => e.lo[0] < t.hi[0] - Br && t.lo[0] < e.hi[0] - Br && e.lo[1] < t.hi[1] - Br && t.lo[1] < e.hi[1] - Br, Vd = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function t0(e, t, n = [0, 0, 1]) {
  const i = Tr(e), r = new D(...n).normalize(), s = new D().crossVectors(r, Math.abs(r.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), o = [s, new D().crossVectors(r, s), r], a = Z3(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), d = Y3 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, y], [x, b]) => y.lo[2] - b.lo[2] || Vd(b) - Vd(y) || g - x
  ), p = /* @__PURE__ */ new Map();
  for (const [g, y] of f) {
    let x = 0;
    for (const [b, v] of p) {
      const k = a.get(b);
      Q3(y, k) && (x = Math.max(x, k.hi[2] + v + d - y.lo[2]));
    }
    p.set(g, x);
  }
  const m = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, x = a.get(y), b = [0, 1].map((v) => ((x.lo[v] + x.hi[v]) / 2 - m[v]) * X3);
    g.position.copy(o[0]).multiplyScalar(b[0]).addScaledVector(o[1], b[1]).addScaledVector(r, p.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Fd(e, t, n, i) {
  const s = t.intersectObjects(Ii(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const J3 = 5592405, eM = 0.75;
function tM(e, t) {
  for (const n of Tr(e)) {
    const i = !!t && n.userData.piece.part === t, r = n.userData.closed?.material;
    for (const s of [].concat(n.material, r ?? [])) s.emissive.setHex(i ? J3 : 0);
    for (const s of n.children) s instanceof Tt && s.material.color.copy(lo(Fa(n), i ? eM : void 0));
  }
}
const Ii = (e) => e.children.filter((t) => t.isMesh && !ct(t.name) && t.name !== "target");
function nM(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Ve();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Ve();
  for (const a of Ii(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new D()), s = new D(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new mt()) : new mt();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Io(e, t = !1) {
  const n = new Ve(), i = new D();
  for (const r of Ii(e)) {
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
const zd = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Ig
};
function iM(e, t) {
  const n = new Ce({
    ...zd,
    clippingPlanes: [t],
    side: Rg,
    stencilFail: os,
    stencilZFail: os,
    stencilZPass: os
  }), i = new Ce({
    ...zd,
    clippingPlanes: [t],
    side: Og,
    stencilFail: ss,
    stencilZFail: ss,
    stencilZPass: ss
  });
  return [n, i].map((r) => new re(e.geometry, r));
}
function rM(e, t, n, i) {
  const r = new yt();
  r.setAttribute("position", new We(new Float32Array(e), 3));
  const s = new Ce({
    color: Ym(t, i),
    transparent: !0,
    opacity: b3[t],
    side: St,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new re(r, s);
}
function oM(e, t, n) {
  const i = new yt();
  i.setAttribute("position", new We(new Float32Array(e), 3));
  const r = new Ai(
    new nl(i, 1),
    new Bt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function sM(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new yt();
  o.setAttribute("position", new We(new Float32Array(s), 3));
  const a = new me(), l = new Ai(o, new Bt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Ai(
    o,
    new Bt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new re(new Hn(1, 12, 8), new Ce({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Os = { color: Te.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function aM(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new re(new Hn(1, 12, 8), new Ce({ ...Os, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new Tt(new yn().setPositions(l), new gn({ ...Os, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new yt();
  o.setAttribute("position", new We(e.slice(), 3));
  const a = new re(o, new Ce({ ...Os, opacity: s, side: St, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function $d(e, t, n) {
  const i = new me(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new Tt(new yn().setPositions(a), new gn({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, Ht() ? 10135221 : 4871523, 1.75, 1), r(o, Te.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Oo(e[a].toArray(), "fail", n, Te));
  return i;
}
function lM(e, t, n, i) {
  const r = new me();
  if (e.length === 0) return r;
  const s = new Hn(1, 12, 8), o = new Ce({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new re(s, o);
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
function Oo(e, t, n, i) {
  const r = new Ce({ color: Ym(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new re(new Hn(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const cM = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Se(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), cM(n.material));
  });
}
function Ba(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : e.run && !ct(t.name ?? "") ? e.pieces.indexOf(0) : -1;
}
function n0(e, t, n, i = new Ze()) {
  if ("axis" in e) {
    const r = new D(...e.origin);
    return i.makeRotationAxis(new D(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function uM(e, t) {
  const n = new Ze();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0 && ct(i.name)) continue;
    const r = t ? Ba(t.track, i) : -1;
    t && r >= 0 ? n0(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function ns(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function dM(e) {
  return e.run ? "s" : "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(ns) ? "mm" : "°";
}
function fM(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && ns(a)) {
    const l = a[0], c = a[a.length - 1], u = new D(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), p = new At((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new At(Math.min(260, s * 0.45), 0);
}
function hM(e, t) {
  const n = Bd(e, t.children.filter((i) => !ct(i.name)));
  return n.path.length ? n : Bd(e, t.children);
}
function Bd(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((p) => "axis" in e ? Ba(e, p) >= 0 : Ba(e, p) === o), l = a.flatMap((p) => {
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
      const p = e.matrices[o], m = p[i === n ? 0 : n], g = new D(m[3] - p[i][3], m[7] - p[i][7], m[11] - p[i][11]);
      ns(p) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((y, x) => x.distanceTo(c) > y.distanceTo(c) ? x : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((p, m) => u.clone().applyMatrix4(n0(e, m, o))), f = d.reduce((p, m, g) => g ? p + m.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function pM(e, t, n, i) {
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
const mM = (e) => "matrices" in e && e.matrices.every(ns), jr = (e) => Uint8Array.from(atob(e), (t) => t.charCodeAt(0)).buffer, gM = (e) => Array.prototype.reduce.call(e, (t, n) => Math.max(t, n), 0);
function yM(e) {
  const t = { points: new Float32Array(jr(e.points)), faces: new Uint32Array(jr(e.faces)), loads: e.loads.map((n) => ({ shift: new Float32Array(jr(n.shift)), pull: new Float32Array(jr(n.pull)) })), larger: 1, hardest: 1 };
  return i0([t]), t;
}
function i0(e) {
  let t = 0, n = 0, i = 0;
  for (const { points: a, loads: l } of e) {
    for (let c = 0; c < 3; c++) {
      let u = 1 / 0, d = -1 / 0;
      for (let f = c; f < a.length; f += 3)
        u = Math.min(u, a[f]), d = Math.max(d, a[f]);
      n = Math.max(n, d - u);
    }
    for (const { shift: c, pull: u } of l) {
      i = Math.max(i, gM(u));
      for (let d = 0; d < c.length; d += 3) t = Math.max(t, Math.hypot(c[d], c[d + 1], c[d + 2]));
    }
  }
  const r = t > 0 ? n / 10 / t : 1, s = 10 ** Math.floor(Math.log10(Math.max(r, 1))), o = Math.min([5, 2, 1].map((a) => a * s).find((a) => a <= r) ?? 1, 1e3);
  for (const a of e)
    a.larger = o, a.hardest = i || 1;
}
const ai = 30, xM = (e) => (2 * e - 1) * ai + 1;
function wM(e) {
  const t = new yt();
  t.setAttribute("position", new We(e.points.slice(), 3)), t.setAttribute("color", new We(new Float32Array(e.points.length), 3)), t.setIndex(new We(e.faces, 1));
  const n = new re(t, new Ut({ vertexColors: !0, roughness: 0.6, metalness: 0 }));
  return n.name = "bent", n.castShadow = n.receiveShadow = !0, n.raycast = () => {
  }, n;
}
const r0 = [Te.context, Te.warn, Te.fail].map((e) => new be(e)), q7 = `linear-gradient(90deg, ${r0.map((e) => `#${e.getHexString()}`).join(", ")})`;
function bM(e, { points: t, loads: n, larger: i, hardest: r }, s) {
  const { shift: o, pull: a } = n[Math.min(Math.floor(s / (2 * ai)), n.length - 1)], l = s % (2 * ai), c = (l <= ai ? l : 2 * ai - l) / ai, u = e.geometry.getAttribute("position"), d = e.geometry.getAttribute("color"), [f, p, m] = r0, g = new be();
  for (let y = 0; y < a.length; y++) {
    for (let b = 0; b < 3; b++) u.array[3 * y + b] = t[3 * y + b] + c * i * o[3 * y + b];
    const x = Math.min(Math.max(c * a[y] / r, 0), 1);
    x < 0.5 ? g.lerpColors(f, p, x * 2) : g.lerpColors(p, m, x * 2 - 1), g.toArray(d.array, 3 * y);
  }
  u.needsUpdate = d.needsUpdate = !0, e.geometry.computeVertexNormals(), e.geometry.computeBoundingSphere();
}
const o0 = 5813488;
function vM(e) {
  const t = new Float32Array(Uint8Array.from(atob(e.rows), (o) => o.charCodeAt(0)).buffer), { corner: n, side: i, tall: r, wide: s } = e;
  return { corner: n, side: i, tall: r, wide: s, level: t.subarray(0, r * s), deep: t.subarray(r * s) };
}
function kM({ corner: e, side: t, tall: n, wide: i, level: r }) {
  const s = new Int32Array(r.length).fill(-1), o = [], a = [];
  r.forEach((u, d) => {
    Number.isNaN(u) || (s[d] = o.length / 3, o.push(e[0] + d % i * t, e[1] + Math.floor(d / i) * t, u));
  });
  for (let u = 0; u + 1 < n; u++)
    for (let d = 0; d + 1 < i; d++) {
      const [f, p, m, g] = [u * i + d, u * i + d + 1, (u + 1) * i + d + 1, (u + 1) * i + d].map((b) => s[b]), y = [f, p, m, g];
      if (y.some((b) => b < 0)) continue;
      const x = y.map((b) => o[3 * b + 2]);
      Math.max(...x) - Math.min(...x) > t || a.push(f, p, m, f, m, g);
    }
  const l = new yt();
  l.setAttribute("position", new We(new Float32Array(o), 3)), l.setIndex(a), l.computeVertexNormals();
  const c = new re(l, new Ut({ color: o0, transparent: !0, opacity: 0.72, roughness: 0.15, metalness: 0, depthWrite: !1 }));
  return c.name = "water", c.raycast = () => {
  }, c;
}
function MM(e, { level: t, deep: n }, i) {
  const r = n.reduce((a, l) => l > a ? l : a, 0), s = e.geometry.getAttribute("position");
  let o = 0;
  t.forEach((a, l) => {
    Number.isNaN(a) || s.setZ(o++, a - Math.min((1 - i) * r, n[l] + 0.05));
  }), s.needsUpdate = !0;
}
function SM(e) {
  const t = Uint8Array.from(atob(e.rows), (l) => l.charCodeAt(0)), n = new Float32Array(t.buffer), i = e.things.length + e.pieces.length, r = e.bent && yM(e.bent), s = r ? xM(r.loads.length) : e.frames, o = e.pieces.map((l, c) => Array.from({ length: s }, (u, d) => {
    const f = (d * i + e.things.length + c) * 7;
    return new Ze().compose(new D(n[f], n[f + 1], n[f + 2]), new mt(n[f + 3], n[f + 4], n[f + 5], n[f + 6]), new D(1, 1, 1)).transpose().elements.slice(0, 12);
  })), a = Array.from({ length: s }, (l, c) => c / e.a_second);
  return {
    name: e.job,
    at: r || e.water || e.timeless ? a[s - 1] : 0,
    pieces: e.pieces,
    matrices: o,
    positions: a,
    states: a.map(() => "clear"),
    run: {
      job: e.job,
      goal: e.goal,
      which: e.which,
      count: e.count ?? void 0,
      things: e.things,
      rows: n,
      trail: e.trail,
      marks: e.marks,
      timeless: e.timeless,
      ...e.water ? { water: vM(e.water) } : null,
      ...r ? { bent: r } : null
    }
  };
}
function K7(e) {
  const t = e.map(SM);
  for (const n of new Set(t.map((i) => i.run.job))) i0(t.flatMap((i) => i.run.job === n && i.run.bent || []));
  return t;
}
const Y7 = (e) => !!e.run && !e.run.timeless && !e.run.water && !e.run.bent, AM = (e) => e.run.things.length + e.pieces.length;
function s0(e, t, n) {
  const i = (t * AM(e) + n) * 7;
  return Number.isNaN(e.run.rows[i]) ? void 0 : i;
}
function TM(e, t = 12) {
  const { rows: n, things: i } = e.run;
  return i.slice(0, t).map((r, s) => e.positions.flatMap((o, a) => {
    const l = s0(e, a, s);
    return l === void 0 ? [] : [new D(n[l], n[l + 1], n[l + 2])];
  }));
}
function CM([e, t, n]) {
  return e === "ball" ? new Hn(t[0], 32, 20) : e === "cylinder" ? new lh(t[0], t[0], t[1] * 2, 40).rotateX(Math.PI / 2) : e === "box" ? new jo(t[0] * 2, t[1] * 2, t[2] * 2) : new i1(n.map((i) => new D(...i)));
}
function NM(e, t) {
  const n = new me(), i = new Ut({ color: t, roughness: 0.35, metalness: 0.1 });
  for (const r of e.run.things) {
    const s = new me();
    for (const o of r.parts) {
      const a = new re(CM(o), i);
      a.position.set(...o[3]), a.quaternion.set(...o[4]), a.castShadow = a.receiveShadow = !0, a.raycast = () => {
      }, s.add(a);
    }
    n.add(s);
  }
  return e.run.water && (n.userData.water = kM(e.run.water)), n.userData.water && n.add(n.userData.water), e.run.bent && n.add(n.userData.bent = wM(e.run.bent)), n;
}
function jd(e, t, n) {
  const { rows: i } = t.run;
  e.userData.water && MM(e.userData.water, t.run.water, n / Math.max(t.positions.length - 1, 1)), e.userData.bent && bM(e.userData.bent, t.run.bent, n), e.children.slice(0, t.run.things.length).forEach((r, s) => {
    const o = s0(t, n, s);
    r.visible = o !== void 0, o !== void 0 && (r.position.set(i[o], i[o + 1], i[o + 2]), r.quaternion.set(i[o + 3], i[o + 4], i[o + 5], i[o + 6]));
  });
}
function EM({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = O({ handle: null, tag: null }), o = O(null), a = O(!1), [l, c] = z(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (b) => {
    s.current[x] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = mM(t), p = es(), m = dM(t), g = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
  return /* @__PURE__ */ S(q, { children: [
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
          !b || !v || (x.currentTarget.setPointerCapture(x.pointerId), o.current = { id: x.pointerId, dx: b.x - (x.clientX - v.left), dy: b.y - (x.clientY - v.top), frame: n }, c(!0));
        },
        onPointerMove: (x) => {
          x.stopPropagation();
          const b = o.current, v = x.currentTarget.offsetParent?.getBoundingClientRect();
          if (!b || b.id !== x.pointerId || !v) return;
          const k = pM(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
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
const lc = 5e3, Vs = 1e4, Fs = /* @__PURE__ */ new WeakMap();
function Oi(e) {
  if (Fs.has(e)) return Fs.get(e);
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
  return Fs.set(e, n), n;
}
function Ei(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const rt = (e, t) => new D(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function a0(e) {
  const t = e.length, n = e.reduce((m, g) => m + g[0], 0) / t, i = e.reduce((m, g) => m + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [m, g] of e) {
    const [y, x] = [m - n, g - i], b = y * y + x * x;
    r += y * y, s += y * x, o += x * x, a += y * b, l += x * b;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], f = Math.sqrt(u * u + d * d + (r + o) / t), p = Math.max(...e.map(([m, g]) => Math.abs(Math.hypot(m - n - u, g - i - d) - f)));
  return { x: u + n, y: d + i, r: f, off: p };
}
function PM(e) {
  const t = e.length / 9;
  if (t > lc) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let k = 0; k < t; k++) {
    const [A, P, C] = [rt(e, k * 3), rt(e, k * 3 + 1), rt(e, k * 3 + 2)], N = P.sub(A).cross(C.sub(A));
    r.push(N.length()), i = Math.max(i, r[k]), n.push(N.normalize());
  }
  const s = n.filter((k, A) => r[A] > i * 1e-3);
  let o = new D();
  for (const k of s) {
    const A = new D().crossVectors(s[0], k);
    A.lengthSq() > o.lengthSq() && (o = A);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((k) => Math.abs(k) > 1e-3) < 0 && o.negate(), s.some((k) => Math.abs(k.dot(o)) > 4e-3))) return null;
  const l = new D().crossVectors(o, Math.abs(o.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), c = new D().crossVectors(o, l), u = [];
  let [d, f] = [1 / 0, -1 / 0];
  for (let k = 0; k < t * 3; k++) {
    const A = rt(e, k);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(o)), f = Math.max(f, A.dot(o));
  }
  const p = a0(u);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(u.map(([k, A]) => Math.round(Math.atan2(A - p.y, k - p.x) * 18e3 / Math.PI) / 100))].sort((k, A) => k - A);
  if (m.length < 4) return null;
  const g = m.map((k, A) => (m[(A + 1) % m.length] - k + 360) % 360 || 360).sort((k, A) => A - k), y = g[0] < 60 && g[0] < g[1] * 1.8, x = rt(e, 0).add(rt(e, 1)).add(rt(e, 2)).divideScalar(3), b = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = x.sub(b);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: b, radius: p.r, hollow: n[0].dot(v) < 0, lo: d, hi: f, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function Pi(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > lc ? null : PM(Ei(e, t.faces[n]))), t.round.get(n);
}
const l0 = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, ut = (e) => [e.x, e.y, e.z], Rt = (e) => `${Math.round(e.x * Vs)},${Math.round(e.y * Vs)},${Math.round(e.z * Vs)}`;
function c0(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [rt(e, n * 3), rt(e, n * 3 + 1), rt(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(Rt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function ja([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function DM(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const p of f) n.set(Rt(p), [...n.get(Rt(p)) ?? [], f]);
  const i = (f, p) => {
    const m = (n.get(Rt(f)) ?? []).filter((x) => x !== p);
    if (m.length !== 1) return null;
    const [g, y] = m[0];
    return Rt(g) === Rt(f) ? [g, y] : [y, g];
  }, r = ([f, p]) => p.clone().sub(f).normalize(), s = (f, p) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(p))))) * 180 / Math.PI, o = ([f, p]) => f.distanceTo(p), a = ([f, p]) => [p, f], l = [t, a(t)].some((f) => {
    const p = i(f[1], t);
    return !!p && s(f, p) > 0.3 && s(f, p) < 25 && o(p) < o(f) * 3 && o(f) < o(p) * 3;
  }), c = (f) => {
    const p = [];
    let m = t, g = f;
    for (let y = 0; y < e.length; y++) {
      const x = (n.get(Rt(g[1])) ?? []).filter((k) => k !== m), b = i(g[1], m);
      if (!b || x[0] === t) break;
      const v = s(g, b);
      if (l ? v > 25 || o(b) > o(g) * 3 : v > 0.5) break;
      p.push(b[1]), m = x[0], g = b;
    }
    return p;
  }, u = c(t);
  return { points: l && u.length > 0 && Rt(u[u.length - 1]) === Rt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const li = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...ut(e[n]), ...ut(t), ...ut(t)]) : [0, 1, 2].flatMap(() => ut(e[0]))), Wd = (e) => e[0].distanceTo(e[e.length - 1]);
function fr(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: ut(n.clone().applyMatrix4(e.matrix)), normal: ut(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (x) => ut(x.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: li([n]) }), f = Oi(o);
  if (!f) return d();
  const p = f.of[t];
  if (p === void 0 || f.faces[p].length > lc) return d();
  const m = Ei(o, f.faces[p]);
  if (r > 0) {
    let x = null;
    f.border.has(p) || f.border.set(p, c0(m));
    const b = f.border.get(p);
    for (const v of b) {
      const k = ja(v, n).distanceTo(n);
      k <= r && (!x || k < x.far) && (x = { line: v, far: k });
    }
    if (x) {
      const { points: v, curved: k } = DM(b, x.line), A = [v[0], v[v.length - 1]].find((U) => U.distanceTo(n) <= r), P = Rt(v[0]) === Rt(v[v.length - 1]);
      if (A && !P && Wd(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: li([A]) };
      if (!k) return { feature: { ...c, kind: "edge", length: Wd(v) }, mesh: e, shape: li(v) };
      const [C, N, M] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], T = N.clone().sub(C).cross(M.clone().sub(C)).normalize(), I = N.clone().sub(C).normalize(), F = new D().crossVectors(T, I), V = T.lengthSq() ? a0(v.map((U) => [U.dot(I), U.dot(F)])) : null, se = v.every((U) => Math.abs(U.clone().sub(C).dot(T)) < 0.01), ne = Math.max(...v.slice(1).map((U, _) => U.distanceTo(v[_]))), B = v.slice(1).reduce((U, _, X) => U + _.distanceTo(v[X]), 0);
      if (V && se && V.off < 5e-3 + V.r * 5e-4) {
        const U = I.clone().multiplyScalar(V.x).addScaledVector(F, V.y).addScaledVector(T, C.dot(T)), _ = V.r - Math.sqrt(Math.max(0, V.r ** 2 - (ne / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: V.r * 2, axis: ut(T.transformDirection(e.matrix)), center: u(U), slack: _ },
          mesh: e,
          shape: li(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: ne / 8 }, mesh: e, shape: li(v) };
    }
  }
  const g = Pi(o, f, p);
  if (g) {
    const x = f.faces.flatMap((P, C) => {
      const N = Pi(o, f, C);
      return N && l0(g, N) && N.lo < g.hi - 0.01 && N.hi > g.lo + 0.01 ? [{ i: C, other: N }] : [];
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
      shape: x.length > 1 ? Ei(o, x.flatMap((P) => f.faces[P.i])) : m
    };
  }
  let y = !0;
  for (let x = 0; y && x < m.length / 3; x++) y = Math.abs(rt(m, x).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: m };
}
function LM({ feature: e, mesh: t }) {
  const n = new D(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: li([n]) };
}
function RM(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = Oi(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = Pi(o.geometry, l, u);
      if (!d?.hollow) return;
      const f = a.direction.dot(d.axis);
      if (Math.abs(f) < 0.05) return;
      const p = f < 0 ? d.hi : d.lo, m = (p - a.origin.dot(d.axis)) / f;
      if (m <= 0 || n && m >= n.far) return;
      a.at(m, new D()).sub(d.foot).addScaledVector(d.axis, -p).length() < d.radius && (n = { mesh: o, triangle: c[0], far: m });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new D()).applyMatrix4(i.mesh.matrix.clone().invert()), s = fr(i.mesh, i.triangle, r, new D(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: ut(e.direction.clone().negate()) } }, far: i.far } : null;
}
function IM(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = Oi(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : Pi(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = Ei(o.geometry, c.slice(0, 1)), p = rt(f, 0).add(rt(f, 1)).add(rt(f, 2)).divideScalar(3), m = fr(o, c[0], p, new D(0, 0, 1), 0);
      a.faces.forEach((y, x) => {
        const b = Pi(o.geometry, a, x);
        b && l0(d, b) && b.lo < d.hi - 0.01 && b.hi > d.lo + 0.01 && l.add(x);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && s.push(m);
    });
  }
  return s.length ? s : [e];
}
const OM = new D(), VM = new D();
function FM(e, t, n, i) {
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
function _d(e, t, n) {
  const i = n.getNormal(new D());
  if (!i.lengthSq()) return null;
  const [r, s] = [OM.copy(e).sub(n.a).dot(i), VM.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function zM(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...FM(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [_d(i[l], i[(l + 1) % 3], t), _d(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new D()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new D()), l);
  return s;
}
function Ud(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => rt(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new ch(r, s, o), lo: ut(a), hi: ut(l) };
  });
}
const Hd = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function $M(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Ud(e.shape, e.mesh.matrix), Ud(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Hd(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Hd(a, c) >= o.far ** 2 || (o = zM(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: ut(o.from), to: ut(o.to) };
}
function BM(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new D(...i.at).distanceTo(new D(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : $M(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new D(...i.axis);
    if (Math.abs(c.dot(new D(...r.axis))) > 0.9999) {
      const u = new D(...r.center).sub(new D(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const jM = 20, WM = 40, Gd = 1.8, _M = 60, zs = (e) => [e.x, e.y, e.z];
function qd(e, t, n, i) {
  const r = Oi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = Pi(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Ei(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new D().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function UM(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new D(), new D(), new D()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Oi(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((b, v) => b.fromBufferAttribute(u, c.getX(f * 3 + v)));
      const p = a.filter((b) => !o(b, r) && !o(b, s));
      if (p.length !== 1) continue;
      const m = r.clone().add(s).multiplyScalar(0.5), g = qd(t, n, i, m), y = qd(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? jM : WM) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function HM(e, t, n, i, r, s) {
  const o = Oi(t.geometry);
  if (!o) return null;
  const a = (m, g, y, x = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: m, at: zs(g), normal: zs(r), shown: zs(g.clone().applyMatrix4(t.matrix)), tight: x }
  }), l = fr(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, x] = [0, 3].map((k) => new D().fromArray(l.shape, g + k)), b = ja([y, x], i), v = b.distanceTo(i);
      (!m || v < m.far) && (m = { at: b, a: y, b: x, far: v });
    }
    if (m && UM(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = fr(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = c0(Ei(t.geometry, u)), f = (m) => d.reduce((g, y) => Math.min(g, ja(y, m).distanceTo(m)), 1 / 0);
  if (f(i) >= Gd) return a("hole", i.clone(), c);
  const p = Math.ceil(u.length / _M);
  for (let m = 0; m < u.length; m += p) {
    const [g, y, x] = [0, 3, 6].map((b) => new D().fromArray(c.shape, m * 9 + b));
    if (f(g.add(y).add(x).divideScalar(3)) >= Gd) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function X7(e, t, n) {
  const i = new ta().setFromQuaternion(new mt().setFromUnitVectors(new D(0, 0, 1), new D(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const GM = 2;
function qM(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new D(), new D(), new D()];
  for (const f of e) {
    f.updateMatrix();
    const p = f.geometry.getAttribute("position"), m = f.geometry.index, g = m ? m.count : p.count;
    for (let y = 0; y < g; y += 3) {
      let x = 0;
      for (let b = 0; b < 3; b++) {
        const v = l[b].fromBufferAttribute(p, m ? m.getX(y + b) : y + b).applyMatrix4(f.matrix).dot(r) - o;
        if (v > 0.02) return null;
        v > -0.02 && x++;
      }
      if (x === 3) for (const b of l) a.push(b.x, b.y, b.z);
    }
  }
  if (KM(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new D(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function KM(e, t) {
  if (!e.length) return !0;
  const n = new D().crossVectors(t, Math.abs(t.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), i = new D().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new D(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < GM) return !0;
  }
  return !1;
}
function Kd(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function YM(e, t, n) {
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
    const [g, y] = m.map(([b, v]) => ({ clientX: b * innerWidth, clientY: v * innerHeight }));
    if (p) {
      if (![g, y].every((b) => document.elementFromPoint(b.clientX, b.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const x = Kd(g, y);
    a && !p && l(a, x), a = x;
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
    const m = Kd(p[0], p[1]);
    s && f.type === "touchmove" && l(s, m), s = m;
  }
  function d(f) {
    if (f.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: p, clientY: m, scale: g } = f, y = { x: p, y: m, span: g };
    f.type === "gesturechange" && o && !s && l(o, y), o = f.type === "gestureend" ? null : y;
  }
  for (const f of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(f, u, r);
  for (const f of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(f, d, r);
  return () => i.abort();
}
const Yd = 0.22;
class XM extends r1 {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.enableDamping = !0, this.dampingFactor = Yd;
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
    this.dampingFactor = 1 - (1 - Yd) ** (t * 60 / 1e3);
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
const Xd = 0.9, Zd = 2.4, ZM = 1.6, QM = 1.5, Qd = 300, JM = 1e3, ci = [], e4 = [0, 0, 0, 0, 0, 0], u0 = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let lt = null, cc = -1 / 0, Jd = 0, d0 = -1 / 0;
const uc = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return ci.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, dc = () => performance.now() - d0 < JM || !!document.querySelector("dialog[open], [aria-modal='true']");
function ef(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (d0 = performance.now());
}
function Z7({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Jd;
  Jd = t, e.some((s) => s) && (cc = performance.now());
  const r = uc();
  if (!r || dc()) {
    lt = null;
    return;
  }
  lt = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** QM * n), steps: u0, at: performance.now() } : null, lt && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function Q7(e, t = 1) {
  cc = performance.now();
  const n = uc();
  if (!n || dc()) return;
  const i = (s) => (lt?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  lt = { axes: e4, steps: r, at: performance.now() }, n.wake();
}
function t4(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  ci.length || window.addEventListener("keydown", ef, !0), ci.push(i);
  const s = (o) => {
    performance.now() - cc > Qd || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!lt && !r) return !1;
      const o = performance.now();
      if (lt && (o - lt.at > Qd || dc()) && (lt = null), !lt || !t.enabled || uc() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: p } = lt;
      lt = { ...lt, steps: u0 };
      const m = t.domElement.clientHeight;
      return t.push(
        (l * Xd * a + p.right) * m,
        (u * Xd * a + p.sink) * m,
        -(f * Zd * a + p.twist),
        d * Zd * a + p.tip,
        Math.exp(c * ZM * a + p.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), ci.splice(ci.indexOf(i), 1), !ci.length && (window.removeEventListener("keydown", ef, !0), lt = null);
    }
  };
}
const cn = 8;
function n4(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (p) => Math.max(cn, Math.min(p, n.width - cn - t.width)), a = e.top - s - cn, l = n.height - e.bottom - s - cn, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(cn, n.height - e.top + s) } : { top: Math.max(cn, e.bottom + s) },
    maxWidth: n.width - 2 * cn,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * cn))
  };
}
function f0(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  it(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, p] = [d.maxWidth, d.maxHeight].map((y) => parseFloat(y) || 1 / 0), m = n4(
        u,
        // offsetWidth, because a panel fading in is drawn a few pixels off its place.
        { width: c.offsetWidth, height: c.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        { align: i, above: r, gap: s }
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
  }, [e, t, n, i, r, s, o]);
}
const i4 = he.out;
function fc({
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
  const [m, g] = z(!1), [y, x] = z(""), b = O(null), v = O(null), k = O(null), A = Ct(), P = O(f);
  P.current = f, $(() => {
    P.current?.(m), m || x("");
  }, [m]);
  const C = y.trim().toLowerCase(), N = C ? t.filter((M) => typeof M.label == "string" && M.label.toLowerCase().includes(C)) : t;
  return f0(v, k, m, { align: n, above: i, gap: r }), it(() => {
    const M = v.current, T = m && p ? M?.querySelector("[aria-checked=true]") : null;
    M && T && T.offsetTop + 3 * T.offsetHeight > M.clientHeight && (M.scrollTop = T.offsetTop - (M.clientHeight - T.offsetHeight) / 2);
  }, [m]), $(() => {
    if (!m) return;
    const M = (I) => {
      const F = I.target;
      !b.current?.contains(F) && !v.current?.contains(F) && g(!1);
    }, T = (I) => {
      I.key === "Escape" && (g(!1), k.current?.focus());
    };
    return document.addEventListener("pointerdown", M), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", M), document.removeEventListener("keydown", T);
    };
  }, [m]), /* @__PURE__ */ S("div", { ref: b, className: G("relative", s), children: [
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
        onClick: (M) => {
          M.preventDefault(), M.stopPropagation(), g((T) => !T);
        },
        onKeyDown: (M) => {
          if ((M.key !== "Escape" || m) && M.stopPropagation(), M.key === "Escape" && g(!1), M.key === "Tab" && !M.shiftKey && m) {
            const T = tf(v.current)[0];
            if (!T) return;
            M.preventDefault(), T.focus({ preventScroll: !0 });
          }
        },
        className: G(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(m) : /* @__PURE__ */ h(te, { name: "dots" })
      }
    ),
    m0(
      /* @__PURE__ */ h(st, { children: m ? /* @__PURE__ */ S(
        p0,
        {
          id: A,
          ref: v,
          onKeyDown: (M) => {
            const T = tf(v.current);
            if (M.key === "ArrowDown" || M.key === "ArrowUp") {
              M.preventDefault();
              const I = T.indexOf(document.activeElement);
              return T[(I + (M.key === "ArrowDown" ? 1 : -1) + T.length) % T.length]?.focus();
            }
            M.key === "Tab" && document.activeElement === (M.shiftKey ? T[0] : T[T.length - 1]) && (k.current?.focus({ preventScroll: !0 }), M.shiftKey ? M.preventDefault() : g(!1));
          },
          className: G(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            p ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            p ? /* @__PURE__ */ S("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ h(te, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: r4,
                  value: y,
                  onChange: (M) => x(M.target.value),
                  onKeyDown: (M) => {
                    M.key === "Enter" && N[0] && (N[0].onSelect(), g(!1));
                  },
                  placeholder: p,
                  "aria-label": p,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            p && N.length === 0 ? /* @__PURE__ */ h("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ h(
              Wa,
              {
                items: N,
                onPick: (M) => {
                  M.onSelect(), M.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              Wa,
              {
                items: c,
                onPick: (M) => {
                  M.onSelect(), g(!1);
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
function h0() {
  const [e, t] = z(null), [n, i] = z(), r = O(null), s = Ct();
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
    }, c = (d) => d.key === "Escape" && t(null), u = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", u), window.addEventListener("scroll", u, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", u), window.removeEventListener("scroll", u, !0);
    };
  }, [e]);
  const o = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = m0(
    /* @__PURE__ */ h(st, { children: e ? /* @__PURE__ */ h(
      p0,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          Wa,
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
function Wa({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(q, { children: e.map((i, r) => /* @__PURE__ */ S(Ja, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ S(q, { children: [
      r > 0 ? /* @__PURE__ */ h("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ h("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
    ] }) : null,
    /* @__PURE__ */ S(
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
          n ? /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ h(te, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ h(te, { name: i.icon }) : null,
          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ h("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function p0({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = Rb();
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
      transition: { duration: Q.tick, ease: i4 },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function r4(e) {
  e?.focus({ preventScroll: !0 });
}
const tf = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function m0(e) {
  return typeof document < "u" ? ol(e, document.body) : e;
}
const Xe = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, g0 = Object.keys(Xe);
function ti(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Xe[e].map((d, f) => d + a * n[f] + l * i[f]), u = g0.filter((d) => Xe[d].some((f, p) => f && f === c[p])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const o4 = [
  ti("Front", "rotateY(0deg)", Xe.Right, Xe.Top),
  ti("Right", "rotateY(90deg)", Xe.Back, Xe.Top),
  ti("Back", "rotateY(180deg)", Xe.Left, Xe.Top),
  ti("Left", "rotateY(-90deg)", Xe.Front, Xe.Top),
  ti("Top", "rotateX(90deg)", Xe.Right, Xe.Back),
  ti("Bottom", "rotateX(-90deg)", Xe.Right, Xe.Front)
];
function s4(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function a4({ onSave: e, onClose: t }) {
  const [n, i] = z(""), [r, s] = z(!1), [o, a] = z(null);
  return /* @__PURE__ */ S(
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
            ref: l4,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ S("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(Fe, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(Fe, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const l4 = (e) => e?.focus({ preventScroll: !0 });
function c4({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = z(""), [c, u] = z(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ S(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: o4.map(({ name: f, rotation: p, cells: m }) => /* @__PURE__ */ h(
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
        /* @__PURE__ */ S("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ h("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ h(
            fc,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ h(te, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((f) => ({ label: f.name, section: "Saved views", checked: f === d, onSelect: () => r?.(f) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && o ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  o(d.name);
                } }] : [],
                ...g0.map((f, p) => ({ label: f, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(Xe[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ h(a4, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const u4 = (e, t) => Math.min(e / 5, t / 110);
function d4(e, t, n) {
  const i = e.diameter / 2, r = u4(i, n);
  return [-1, 1].map((s) => {
    const o = new D().setComponent(e.axis, s), a = new re(
      new Fg(i - r / 2, i + r / 2, 96),
      new Ce({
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
    return a.position.set(...e.center).addScaledVector(o, e.depth / 2), a.quaternion.setFromUnitVectors(new D(0, 0, 1), o), a;
  });
}
const f4 = 5088255, _a = () => Ht() ? 7189503 : 2847945, Ua = 9226495, nf = 1.5, Nn = Math.PI / 180, h4 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function p4({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Hn(t / 2, 24, 16);
  if (e === "cylinder") return new lh(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new At(c, u));
    return new zg(l, 40).rotateX(Math.PI / 2);
  }
  return new jo(t, n, i);
}
function y0(e) {
  let t = [new D()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new D(...i), o)));
  return t;
}
function Ha(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new me(), r = new me(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Ce({ color: f4, opacity: n, ...s }), a = new gn({ color: t ? Ua : _a(), linewidth: nf, ...s }), l = new gn({ color: t ? Ua : _a(), linewidth: nf, ...s, opacity: 0.4 }), { motion: c } = e, u = new me();
  if (c?.kind === "hinge") {
    const d = new mt().setFromAxisAngle(new D(...h4[c.axis]), c.angle * Nn), f = new D(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new Ze().makeRotationFromEuler(new ta(d.rotate[0] * Nn, d.rotate[1] * Nn, d.rotate[2] * Nn, "XYZ")).multiply(new Ze().makeRotationFromEuler(new ta(f[0] * Nn, f[1] * Nn, f[2] * Nn))).setPosition(...d.at), m = p4(d).applyMatrix4(p), g = new yn().fromEdgesGeometry(new nl(m, 25));
    for (const y of y0(d)) {
      const x = new re(m, o), b = new Tt(g, a);
      if (x.position.copy(y), b.position.copy(y), x.renderOrder = 3, b.renderOrder = 4, r.add(x, b), c?.moves.includes(d.label)) {
        const v = new Tt(g, l);
        v.position.copy(y), v.renderOrder = 4, u.add(v);
      }
    }
  }
  return i.add(r, u), i;
}
function Vo(e) {
  return e.updateWorldMatrix(!0, !0), new Ve().setFromObject(e.children[0]);
}
function m4(e) {
  e.traverse((t) => {
    t instanceof Tt && t.material.color.getHex() !== Ua && t.material.color.setHex(_a());
  });
}
function g4(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => y0(o).map((a) => a.add(new D(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new D()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const y4 = ["x", "y", "z"], x4 = 0.25;
function x0(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new D());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function w4(e, t) {
  const n = [], i = new ch(), r = new D();
  for (const s of e.children) {
    if (!s.isMesh || ct(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (f) => a ? a.getX(c + f) : c + f;
      i.setFromAttributeAndIndices(o.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((f) => Math.abs(f.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const f of d) n.push(f.x, f.y, f.z);
    }
  }
  return n.length ? new yt().setAttribute("position", new We(new Float32Array(n), 3)) : null;
}
function b4(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = x0(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new D()).toArray(),
      at: l.getCenter(new D()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: y4[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new me().add(
    Ha({ shapes: i, motion: null }, !1, x4),
    Ha({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = w4(t, l);
    if (!u) continue;
    const d = new re(u, new Ce({ color: 5088255, opacity: 0.45, side: St, ...a })), f = new Tt(
      new yn().fromEdgesGeometry(new nl(u)),
      new gn({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const p of [d, f]) p.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
function v4(e, t, n) {
  const i = e.length / 3, r = /* @__PURE__ */ new Map(), s = new Int32Array(i), o = [];
  for (let g = 0; g < i; g++) {
    const y = [e[3 * g], e[3 * g + 1], e[3 * g + 2]], x = y.map((v) => Math.round(v * 100)).join(), b = r.get(x);
    s[g] = b ?? o.length, b === void 0 && (r.set(x, o.length), o.push(y));
  }
  const a = o.map(() => []), l = t ? t.length : i;
  for (let g = 0; g < l; g += 3) {
    const [y, x, b] = [0, 1, 2].map((v) => s[t ? t[g + v] : g + v]);
    for (const [v, k] of [[y, x], [x, b], [b, y]]) {
      const A = Math.hypot(o[v][0] - o[k][0], o[v][1] - o[k][1], o[v][2] - o[k][2]);
      a[v].push([k, A]), a[k].push([v, A]);
    }
  }
  const c = new Float64Array(o.length).fill(1 / 0);
  let u = 0;
  o.forEach((g, y) => {
    Math.hypot(g[0] - n[0], g[1] - n[1], g[2] - n[2]) < Math.hypot(o[u][0] - n[0], o[u][1] - n[1], o[u][2] - n[2]) && (u = y);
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
  return Float32Array.from(s, (g) => Math.min(c[g] / m, 1));
}
function k4(e, { piece: t, from: n }) {
  const i = dr(e, t), r = new Ve();
  for (const o of dr(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new D()));
      a.setAttribute("along", new We(v4(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new be(o0) }, u.vertexShader = `attribute float along;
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
const rf = 0.6, M4 = 0.8, of = 0.88, $s = 2;
function S4(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * $s;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale($s, $s), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function A4(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [s, o, a, l, c] = [0, 0, 0, 0, 0].map(() => new D()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, p, m] = [s, o, a].map((k, A) => k.fromArray(e, 3 * (t ? t[d + A] : d + A)));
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
    if (Math.abs(y - n) > rf || Math.abs(x - i) > rf || g < 0.7 * y * x) continue;
    const b = new D(-f.y, f.x, 0).normalize(), v = new D().crossVectors(f, b), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(b, (p[0] + m[0]) / 2).addScaledVector(v, (p[1] + m[1]) / 2), facing: f, high: x };
  }
  return null;
}
function T4(e, { piece: t, size: n, dots: i }) {
  const r = dr(e, t).flatMap((u) => {
    const d = A4(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? S4(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new $g(s);
  a.colorSpace = il;
  const l = new re(new mr(o.high * of, o.high * of), new Ce({ map: a, toneMapped: !1 })), c = new D(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new Ze().makeBasis(c, new D().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, M4))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const sf = 2.25;
class C4 {
  constructor() {
    this.mask = new Bg(1, 1, { samples: 4 }), this.flat = new Ce({ color: 16777215 }), this.pieces = new go(), this.screen = new go(), this.eye = new jg(-1, 1, 1, -1, 0, 1), this.ink = new uh({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new At() }, color: { value: new be() } },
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
    const s = t.getDrawingBufferSize(new At());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(sf * t.getPixelRatio() / s.x, sf * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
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
const N4 = 5857901, af = 0.03, E4 = 0.2, w0 = (e) => new ph(e.map(([t, n]) => new At(t, n)));
function lf(e, t, [n, i, r, s]) {
  const o = new hh(w0(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new tl(l, 2)), o;
}
function P4(e, t) {
  const n = new me();
  n.applyMatrix4(new Ze().fromArray(e.matrix));
  const i = new Ut({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new re(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(lf(e.board, af, e.picture), i);
  for (const s of e.blocks) {
    const o = new _g(w0(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new Ut({ color: s.side, metalness: 0, roughness: 0.6, side: St })), r(lf(s.outline, s.high + af, e.picture), i);
  }
  return n;
}
function D4(e, t, n) {
  const i = new me(), r = new Wg();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = il, o.anisotropy = 8, i.add(P4(s, o));
  }
  for (const s of e.cables) {
    const o = new dh(s.points.map((l) => new D(...l)), !1, "centripetal"), a = new re(new fh(o, s.points.length * 10, s.r, 12), new Ut({ color: Ht() && ac(new be(s.color)) ? N4 : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const b0 = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, L4 = (e, t) => e.children.filter((n) => n.name !== "context" && !Ar(n.name) && b0(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), R4 = 0.15, I4 = 0.75;
function O4(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = b0(i), s = r.map(
      ({ place: l, name: c }) => Ar(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const p = l.clone();
        return p.clippingPlanes = [...l.clippingPlanes ?? [], ...V4(i, t.faces.find((m) => m.piece === d))], p.visible = s[f] !== "gone", s[f] !== "case" || (p.transparent = !0, p.depthWrite = !1, p.side = St), p;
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
      l === "case" && (a[c].opacity = 1 + (R4 - 1) * n);
    }), !!o) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (I4 - 1) * n;
    }
  }
}
function V4(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new D(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new rl().setFromNormalAndCoplanarPoint(i, new D(n[12], n[13], n[14]).addScaledVector(i, E4)).applyMatrix4(e.matrixWorld)];
}
function F4(e) {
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
const cf = 22;
function z4(e, t, n, [i, r], s, o, a, l) {
  const c = (p) => {
    const m = t.localToWorld(new D(...p)).project(n);
    return [(m.x + 1) / 2 * i, (1 - m.y) / 2 * r, m.z];
  }, u = [], d = t && o ? [0, 1, 2, 3, 4, 5, 6, 7].map((p) => c([o[p & 1][0], o[p >> 1 & 1][1], o[p >> 2 & 1][2]])) : [], f = d.reduce((p, m) => p + m[0], 0) / (d.length || 1);
  e.forEach((p, m) => {
    const [g, y] = [a[m], l[m]];
    if (!g || !y) return;
    const [x, b] = t ? [c(p.from), c(p.to)] : [], v = !!x && !!b && x[2] <= 1 && b[2] <= 1;
    if (g.style.visibility = y.style.visibility = v ? "visible" : "hidden", !v) return;
    const k = g.querySelector("line");
    [["x1", x[0]], ["y1", x[1]], ["x2", b[0]], ["y2", b[1]]].forEach(([F, V]) => k.setAttribute(F, String(V))), g.querySelectorAll("circle").forEach((F, V) => {
      F.setAttribute("cx", String([x, b][V][0])), F.setAttribute("cy", String([x, b][V][1]));
    });
    const [A, P] = [y.offsetWidth, y.offsetHeight], C = (x[0] + b[0]) / 2, M = (Math.abs(C - f) < 12 ? u.some(([F]) => F < f) : C > f) ? Math.max(x[0], b[0]) + cf : Math.min(x[0], b[0]) - cf - A, T = Math.max(s.left + 8, Math.min(M, s.left + s.width - A - 8));
    let I = (x[1] + b[1]) / 2 - P / 2;
    for (const [F, V, se, ne] of [...u].sort((B, U) => B[1] - U[1])) T < se + 8 && F < T + A + 8 && I < ne + 8 && V < I + P + 8 && (I = ne + 8);
    I = Math.max(s.top + 8, Math.min(I, s.top + s.height - P - 8)), u.push([T, I, T + A, I + P]), y.style.transform = `translate(${Math.round(T)}px, ${Math.round(I)}px)`;
  });
}
const $4 = 0.42, B4 = 1.75, j4 = 2.28, W4 = new D(0.4, -0.9, 2.9).normalize();
class v0 {
  constructor(t, n = Ht) {
    this.scene = t, this.dark = n, this.lamp = new Ug(16777215, B4), this.ground = new re(
      new mr(1, 1),
      new Hg({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.even = new Gg(16777215, 0), this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = $4, t.add(this.lamp, this.lamp.target, this.ground, this.even), this.tint();
  }
  /** For a computer that is slow at drawing. */
  simple(t, { plain: n, shadow: i }) {
    this.even.intensity = n ? j4 : 0, this.lamp.castShadow = i, t.shadowMap.enabled = i, this.ground.receiveShadow = i;
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t, n = !0) {
    if (t.toneMapping = qg, t.shadowMap.enabled = !0, t.shadowMap.type = Kg, t.shadowMap.autoUpdate = !1, !n) return;
    const i = new Yg(t), r = new o1();
    this.room?.dispose(), this.room = i.fromScene(r, 0.04), this.scene.environment = this.room.texture, r.dispose(), i.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n, i = !0) {
    if (this.ground.visible = i && !n.isEmpty(), t.shadowMap.needsUpdate = !0, n.isEmpty()) return;
    const r = n.getCenter(new D()), s = n.getSize(new D()).length() / 2 || 1;
    this.lamp.target.position.copy(r), this.lamp.position.copy(r).addScaledVector(W4, s * 3);
    const { shadow: o } = this.lamp;
    Object.assign(o.camera, { left: -s, right: s, top: s, bottom: -s, near: s, far: s * 6 }), o.camera.updateProjectionMatrix(), o.normalBias = s / 250, this.ground.position.set(r.x, r.y, Math.min(0, n.min.z) - s / 1e3), this.ground.scale.setScalar(s * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(this.dark() ? 0 : 2046556), this.ground.material.opacity = this.dark() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let Fo = null;
const uf = /* @__PURE__ */ new WeakSet();
function k0(e = !0) {
  const t = Fo;
  if (Fo = null, t && uf.has(t) !== e && !t.getContext().isContextLost()) return t;
  t && S0(t);
  const n = document.createElement("canvas");
  n.addEventListener("webglcontextrestored", (r) => {
    const s = i.getContext();
    (!s.getShaderPrecisionFormat(s.VERTEX_SHADER, s.HIGH_FLOAT) || s.isContextLost()) && r.stopImmediatePropagation();
  });
  const i = new Xg({ canvas: n, antialias: e, stencil: !0 });
  return e || uf.add(i), i;
}
function M0(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Fo ? S0(e) : Fo = e;
}
function S0(e) {
  e.forceContextLoss(), e.dispose();
}
const df = { x: new D(1, 0, 0), y: new D(0, 1, 0), z: new D(0, 0, 1) }, _4 = 0.07, U4 = 0.32, ff = 2e-3;
function H4(e, t, n) {
  const i = new be(e), r = ac(i), s = new re(
    new mr(1, 1),
    new uh({
      side: St,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new be(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Zg,
      stencilFail: as,
      stencilZFail: as,
      stencilZPass: as
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class G4 {
  constructor(t) {
    this.plane = t, this.group = new me(), this.on = !1, this.away = new rl(), this.caps = [], this.drawn = [], this.frame = new Tt(new yn(), new gn({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Fa(o), [...n.get(Fa(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of iM(c, this.plane)) this.follow(d, c, r);
        this.follow(new re(c.geometry, new Ce({ color: o, opacity: _4, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof Tt);
        u && this.follow(new Tt(u.geometry, new Km({ color: u.material.color, linewidth: 1, opacity: U4, ...i })), c, 3);
      }
      const l = H4(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - ff, Math.max(ff, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(df[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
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
      const p = f.clone().project(t);
      return { x: (p.x + 1) / 2 * n, y: (1 - p.y) / 2 * i, z: p.z };
    }, o = this.corners(), a = o.map((f, p) => f.clone().lerp(o[(p + 1) % 4], 0.5)).map((f) => ({ p: f, at: s(f) })).filter(({ at: f }) => f.z <= 1).sort((f, p) => p.at.x - p.at.y / 2 - (f.at.x - f.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(df[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function q4({ ref: e, section: t, onSection: n, spot: i }) {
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
const A0 = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function K4(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * A0(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function T0(e, t, n) {
  const i = new D(...e.at), r = new D(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / A0(n))), target: t.localToWorld(i) };
}
const C0 = 1e6, hf = 10, Y4 = 42, X4 = 4e3, Z4 = Math.PI / 12, Q4 = [0.8, 0.83], pf = 1.8, J4 = 2, mf = 0.9, e6 = 320, qn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Cr(e, t) {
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
const gf = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, yf = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function t6(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? gf(t) : [], a = e ? gf(e) : [];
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
    d = !1, yf(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), yf(o));
  };
}
const n6 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), i6 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function hc(e, t, n) {
  if (!e.controls) return !1;
  const i = new D().fromArray(t.position), r = new D().fromArray(t.target);
  if (!Jm(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new D()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), e0(e.camera, n);
}
function N0(e, t) {
  return !e.controls || !Jm(e.camera.position, e.controls.target, t) ? !1 : e0(e.camera, t);
}
function En(e, t) {
  if (e.plate && (e.scene.remove(e.plate), Se(e.plate), e.plate = null), e.stands?.patch?.on === "wall") return void (e.plateSize = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? o6(e) : null, i = e.floorGrid && n === null ? t ?? s6(e) : null;
  e.plateSize = i, n !== null && (e.plate = S3(n, e.pitch), e.plate.position.z = e.part ? r6(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = M3(i, e.pitch), e.keptClear && e.plate.add(A3(e.keptClear)), e.tower && e.plate.add(T3(e.tower)), e.scene.add(e.plate));
}
function r6(e) {
  const t = new Ve();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function o6(e) {
  const { min: t, max: n } = e.part ? new Ve().setFromObject(e.part) : Vo(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function s6(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Ve().setFromObject(e.part) : Vo(e.sketch)).getSize(new D()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Bs(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && t0(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Vi(e), Ga(e);
}
function js(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Io(e.part, e.previewing) : null;
  uM(e.part, t), e.previewing = !!t && (!!t.track.run || t.track.positions[t.frame] !== t.track.at), e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  Vi(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Io(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    Rn(e, l), n.onSection?.(l);
  }
  e.render();
}
function co(e, t, n) {
  if (!t && !e.trail.children.length) return;
  const i = e.trail.userData.played;
  if (i && i.track === t?.track && (n || e.previewing) && !e.explode) {
    jd(i.things, i.track, t.frame);
    for (const c of e.trail.userData.pins) c.visible = t.frame === i.track.positions.length - 1;
    return e.render(!0);
  }
  if (e.trail.userData.played = void 0, Se(e.trail), e.trail.clear(), e.part && (e.part.visible = !0), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: r, frame: s } = t, o = Math.max(0.6, e.size / 90);
  if (e.trail.position.copy(e.part.position), r.run) {
    if (r.run.trail !== !1)
      for (const d of TM(r)) d.length > 1 && e.trail.add($d(d, [], o));
    const c = NM(r, Te.context);
    r.run.bent && (e.part.visible = !1), jd(c, r, s), e.trail.add(c);
    const u = (r.run.marks ?? []).map((d) => Oo(d, "fail", o * 1.2, Te));
    for (const d of u) d.visible = s === r.positions.length - 1;
    return u.length && e.trail.add(...u), e.trail.userData.pins = u, e.trail.userData.played = { track: r, things: c }, e.render(!0);
  }
  const { path: a } = pc(e, r);
  a.length && e.trail.add($d(a, r.states, o));
  const l = r.states[s];
  if (l === "overlap" || l === "catch") {
    const c = l === "catch" ? "catch" : "jam", u = r.positions[s], d = (r.marks ?? []).filter((f) => f.kind === c).sort((f, p) => Math.abs(f.at - u) - Math.abs(p.at - u))[0];
    d && e.trail.add(Oo(d.where, l === "catch" ? "warn" : "fail", o * 1.2, Te));
  }
  e.render(!0);
}
function pc(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, hM(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function E0(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), pc(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const _n = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function xf(e, t) {
  !e.controls || !e.part || (e.leaving = _n(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ..._n(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function wf(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? _n(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? T0(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new D(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Si(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const mc = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new me();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(aM(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function P0(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Se(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(mc(e, i));
      const n = t?.gap;
      n && e.ruler.add(lM([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Te));
    }
    e.render(!0);
  }
}
function a6(e) {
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
function D0(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Se(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of a6(e.chosen.found)) e.picks.add(mc(e, n));
    }
    e.render(!0);
  }
}
function Ln(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Se(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(mc(e, t, !0))), e.render(!0));
}
function bf(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, P0(e, null), D0(e, null), Ln(e, null), co(e, void 0, !1);
}
const l6 = 1.1;
function tr(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new D(), added: 0 };
}
function Ga(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, tr(e), e.explode) {
    const t = Io(e.part), n = t.getCenter(new D()).sub(e.box.getCenter(new D())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new e1()).radius / Math.sin(r) * l6, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const gc = (e) => !!(e.keptClear || e.tower);
function yc(e) {
  e.controls && (gc(e) && e.plateSize ? E3(e.camera, e.controls, e.plateSize) : L0(e));
}
function L0(e) {
  e.controls && (e.part && W3(e.part) ? Qm(e.camera, e.controls, e.part.children, e.box, Od(e.part, Id(Zm, e.stands))) : Sr(e.camera, e.controls, e.box, e.part ? Od(e.part, Id(Ro, e.stands)) : void 0));
}
function vf(e, t) {
  if (!e.part) return;
  tr(e), e.explode && t0(e.part, 0), e.box = nM(e.part, gc(e)), e.stands && (e.box = j3(e.part, e.box)), e.size = e.box.getSize(new D()).length(), e.quiet = !0, (e.framed ? N0(e, e.box) : t && hc(e, t, e.box)) || yc(e), e.quiet = !1, e.framed = !0;
}
function kf(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Sr(e.camera, e.controls, new Ve(new D(-50, -50, 0), new D(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function c6(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Vi(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Vo(e.sketch), i = n.getCenter(new D());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Vo(e.sketch), e.size = e.box.getSize(new D()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? N0(e, e.box) : t ? hc(e, t, e.box) : !1;
  o || Sr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Si(e, r);
}
function Ws(e, t, n) {
  e.sketch = t ? Ha(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), c6(e, n);
}
function _i(e, t) {
  e.change && (e.root.remove(e.change), Se(e.change)), e.change = t && e.part ? b4(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? x0(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Vi(e));
}
function Mf(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  Yi(e), uo(e);
  const r = !e.outside;
  e.outside ??= _n(e);
  const s = D4(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || qn() ? 1 : Math.min(1, (performance.now() - a) / (Q.settle * 1e3));
    O4(n, t, Cr(d, he.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = _n(e), u = new Ve(new D(...t.box[0]), new D(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, Qm(e.camera, i, L4(n, t), u, new D(...t.from), Q4), e.quiet = !1, Si(e, c);
}
function uo(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), Se(e.inside.group), e.inside = null, e.part && F4(e.part));
}
function u6(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function d6(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, u6(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, yc(e), e.quiet = !1), e.render();
  };
  if (i || qn()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Q.settle * 1e3));
    s(Cr(l, he.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Sf = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Si(e, t, n) {
  const i = e.controls;
  if (!i || qn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = Sf(t.position, t.target), o = Sf(r.position, r.target), a = Re.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), d = Cr(u, he.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, p = Re.lerp(s.tilt, o.tilt, d), m = new D(Math.cos(f) * Math.cos(p), Math.sin(f) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, Re.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function _s(e, t, n, i) {
  if (i || qn()) {
    if (!t) return;
    e.root.remove(t), Se(t);
    return;
  }
  const r = t ?? new me();
  e.fading = {
    group: r,
    cancel: t6(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Se(r), e.render();
      }
    })
  };
}
function Yi(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Se(t.group));
}
function f6(e) {
  const t = e.controls;
  if (!t || qn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new D(0, 0, 1), s = performance.now(), o = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Z4 * Cr(l, he.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function qa(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Se(e.purge), e.purge = null);
}
function h6(e) {
  if (!e.plate || !e.plateSize || qn()) return !1;
  const [t, n] = e.plateSize, i = C3(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * Cr(a / pf, he.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - pf - J4;
    if (r.opacity = c <= 0 ? mf : mf * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    qa(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function Af(e, t, n) {
  !t || n.current || (n.current = h6(e));
}
function p6(e, t, n, i) {
  return (e.localToWorld(new D().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function Rn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Ii(e.part)));
    const n = Io(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: p6(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(C0);
  e.render();
}
function Us(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Se(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...d4(r, e.plane, e.size));
    }
    e.render();
  }
}
function Ui(e, t, n, i) {
  for (const o of e.marks.children) Se(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = rM(o.face, o.severity, e.plane, Te);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = v3, c.add(oM(o.face, e.plane, Te))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Oo(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Te
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = sM(o.line, o.at, s, e.plane, Te);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function Tf(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Hs(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Vi(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Ar(n.name) && (n.visible = t);
}
function Gs(e, t, n) {
  K3(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Vi(e);
}
function m6(e) {
  const t = new Ve();
  for (const n of e.children) {
    if (!n.isMesh || ct(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const g6 = 10;
function hr(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function y6(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((I) => I !== o), l = t.min.toArray(), c = t.max.toArray(), u = (I) => {
    const F = e.localToWorld(new D(I[0], I[1], I[2])).project(i);
    return { x: (F.x + 1) / 2 * r, y: (1 - F.y) / 2 * s, z: F.z, world: e.localToWorld(new D(I[0], I[1], I[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const I of [l, c])
    for (const F of [l, c]) {
      const V = (_) => {
        const X = [0, 0, 0];
        return X[o] = _[o], X[a[0]] = I[a[0]], X[a[1]] = F[a[1]], X;
      }, se = u(V(l)), ne = u(V(c)), B = u(V(l.map((_, X) => (_ + c[X]) / 2)));
      if (B.z > 1) continue;
      const U = n === "z" ? B.x : F === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || U > f.score) && (f = { a: se, b: ne, mid: B, score: U, ends: [V(l), V(c)] });
    }
  if (!f) return null;
  const p = c[o] - l[o];
  let m = f.b.x - f.a.x, g = f.b.y - f.a.y;
  const y = Math.hypot(m, g);
  if (!p || y < 1) return null;
  m /= y, g /= y, (m < -0.2 || Math.abs(m) <= 0.2 && g > 0) && (m = -m, g = -g);
  const x = f.ends[0].map((I, F) => (I + f.ends[1][F]) / 2), b = (I) => {
    const F = [...x];
    F[I] += Math.sign(x[I] - (l[I] + c[I]) / 2) * p * 0.1;
    const V = u(F);
    return { k: I, away: Math.hypot(V.x - f.mid.x, V.y - f.mid.y), right: V.x - f.mid.x };
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(b).sort((I, F) => F.right - I.right)[0], A = Math.sign(x[k.k] - (l[k.k] + c[k.k]) / 2) * p * 0.1 * x6 / Math.max(k.away, 0.5), P = f.ends.map((I) => I.map((F, V) => V === k.k ? F + A : F)), C = [f.ends[0], P[0], P[1], f.ends[1]].map(u).map((I) => [I.x, I.y]);
  let N = f.mid.x - d.x, M = f.mid.y - d.y;
  const T = Math.hypot(N, M) || 1;
  return N /= T, M /= T, {
    edge: [f.mid.x, f.mid.y],
    out: [N, M],
    dir: [m, g],
    pxPerMm: y / p,
    line: C
  };
}
const x6 = 40, Wr = 14, R0 = 800;
function Cf(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new D();
  for (const m of dr(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / R0))
      m.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, y) => Math.max(g, Math.min(m, y)), u = l.left + l.width - n.offsetWidth, d = r + Wr <= u ? r + Wr : i - Wr - n.offsetWidth >= l.left ? i - Wr - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = hr(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function w6(e) {
  const t = new Ve();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function b6(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = hr(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const v6 = 4;
function k6(e, t, n, i) {
  const r = [], s = new D(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / R0);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let p = 0; p < f.count; p += o)
      d.localToWorld(s.fromBufferAttribute(f, p)).project(e.camera), r.push(new At((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Jg().setFromPoints(r).getCenter(new At()), l = new At(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + v6));
}
function M6(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? E0(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const T of [l.handle, l.tag]) T && (T.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: p, top: m, width: g, height: y } = e.free, x = (T, I, F, V) => hr(e.covers, Math.max(p, Math.min(T, p + g - F)), Math.max(m, Math.min(I, m + y - V)), F, V), b = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? b, k = k6(e, pc(e, c).meshes, f, v);
    let [A, P] = x(k.x - b / 2, k.y - b / 2, b, b);
    r && Math.hypot(A + b / 2 - r[0], P + b / 2 - r[1]) < b / 2 + 12 && (A = r[0] - b - 14);
    for (let T = 0; T < 6 && s.some(([I, F]) => Math.hypot(I - A, F - P) < b); T++) A += 12;
    s.push([A, P]);
    const C = u[Math.max(0, d - 1)], N = u[Math.min(u.length - 1, d + 1)], M = Math.atan2(N.y - C.y, N.x - C.x);
    if (l.handle.style.transform = `translate(${A}px, ${P}px) rotate(${Math.abs(M) > Math.PI / 2 ? M + Math.PI : M}rad)`, l.tag) {
      const T = P - l.tag.offsetHeight - 8, I = x(A + b / 2 - l.tag.offsetWidth / 2, T < m ? P + b + 8 : T, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(I[0])}px, ${Math.round(I[1])}px)`;
    }
  }
}
const qs = ({ scenery: e = !0, explode: t }) => e && !t;
function J7(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: p, className: m } = e, g = qs(e), [y, x] = z(!1), b = y || !!e.gridfinity, v = O(null), k = O(null), A = O(null), P = O(null), C = O(null), N = O(null), M = O(e);
  M.current = e;
  const T = O(!1), I = O([]), F = O([]), V = O(/* @__PURE__ */ new WeakSet()), se = O([]), ne = O(null), B = O(null), U = O(null), _ = O([]), [X, ae] = z(0), [Ne, ee] = z(null), wt = O([]), bn = O([]), Ft = O([]), J = Ot(() => g4(e.sketch), [e.sketch?.id]), ye = O(J);
  ye.current = J;
  const ce = e.anchors ?? [], Je = e.sizes ?? [];
  $(() => {
    for (const { current: w } of e.covers ?? [])
      !w || V.current.has(w) || !A.current?.watch || (V.current.add(w), A.current.watch(w));
  });
  const bt = [...ce.map((w) => `${w.key}@${w.point.join(",")}`), ...Je.map((w) => `${w.key}@${w.axis}`)].join("|");
  it(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), $(() => {
    A.current?.render();
  }, [bt]), $(() => {
    const w = k.current;
    if (!w) return;
    const L = new go();
    L.background = new be(Ni().stage);
    const R = new mh(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const H = new me(), Y = new me(), [j, Z, de, ue] = [new me(), new me(), new me(), new me()];
    H.add(Y, j, Z, de, ue), L.add(H);
    const we = new rl(new D(0, 0, -1), C0), He = new G4(we);
    L.add(He.group);
    const xe = new v0(L), E = {
      renderer: null,
      scene: L,
      camera: R,
      controls: null,
      plane: we,
      studio: xe,
      cut: He,
      shade: !0,
      root: H,
      stands: null,
      rims: new me(),
      marks: Y,
      ruler: j,
      picks: Z,
      hover: de,
      over: "",
      measured: [],
      chosen: null,
      trail: ue,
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
      pitch: hf,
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
      E.renderer = k0();
    } catch {
      w.setAttribute("data-nogl", "");
    }
    const Ge = E.renderer?.domElement ?? null;
    let sn, an;
    const $i = () => {
      xe.furnish(E.renderer), E.render();
    };
    if (E.renderer && Ge) {
      E.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), E.renderer.localClippingEnabled = !0, Ge.className = "block h-full w-full";
      const { renderer: pe } = E;
      xe.furnish(pe), Ge.addEventListener("webglcontextrestored", $i), w.appendChild(Ge), E.controls = new XM(R, Ge), sn = YM(Ge, E.controls, () => {
        P.current = C.current = null;
      }), an = t4(w, E.controls, { wake: () => E.render(!0), whole: yg });
    }
    let Ee = 0;
    const Er = (pe) => {
      if (E.raf = 0, !E.renderer || !E.controls) return;
      E.controls.settle(pe - Ee > 0 && pe - Ee < 50 ? pe - Ee : 1e3 / 60), Ee = pe;
      const ve = an.push(), qe = E.controls.update() || ve;
      qe || E.controls.stopMotion(), E.shade && (E.shade = !1, xe.cast(E.renderer, w6(E), E.stands?.patch?.on !== "wall")), E.renderer.render(L, R);
      const Ie = M.current.piece;
      Ie && E.part && E.loaded === E.generation && (E.outline ??= new C4(), E.outline.draw(E.renderer, R, dr(E.part, Ie.index), Ht() ? 15593974 : 1185825)), v.current && s4(v.current, R), E.place(), qe && E.render(!0);
    };
    E.place = () => {
      const pe = w.getBoundingClientRect();
      E.covers = (M.current.covers ?? []).flatMap(({ current: at }) => {
        const _e = at?.getBoundingClientRect();
        return _e?.width ? [[_e.left - pe.left, _e.top - pe.top, _e.bottom - pe.top]] : [];
      });
      const ve = E.part?.children.find((at) => at.isMesh && !ct(at.name));
      let qe = null;
      for (const [at, _e] of (M.current.anchors ?? []).entries()) {
        const oe = I.current[at];
        if (!oe) continue;
        const Ke = _e.asShown ? E.part : ve, Pe = Ke ? Ke.localToWorld(new D(..._e.point)).project(R) : null;
        if (!Pe || Pe.z > 1 || !_e.asShown && (E.explode || E.previewing) || E.loaded !== E.generation) {
          oe.style.visibility = "hidden";
          continue;
        }
        const vt = (Pe.x + 1) / 2 * E.lastW, kt = E.free.left + E.free.width, Ue = vt > kt - e6;
        oe.toggleAttribute("data-flip", Ue), oe.style.visibility = "visible";
        const Ye = (1 - Pe.y) / 2 * E.lastH;
        if (_e.asShown && (qe = [vt, Ye]), _e.keepVisible) {
          const ln = vt - (Ue ? oe.offsetWidth : 0), Mn = Math.max(E.free.left + 10, Math.min(ln, kt - oe.offsetWidth - 10)), Zn = E.free.top + E.free.height, Qn = Ye + oe.offsetHeight + 24 < Zn, Pr = ln === Mn ? 0 : Qn ? 20 : -oe.offsetHeight - 10, Dr = Math.max(E.free.top + 12, Math.min(Ye + Pr, Zn - oe.offsetHeight - 10));
          oe.style.setProperty("--pin-x", `${ln - Mn}px`), oe.style.setProperty("--pin-y", `${Ye - Dr}px`), oe.style.transform = `translate(${Mn}px, ${Dr}px)`;
        } else
          oe.style.transform = `translate(${vt}px, ${Ye}px)${Ue ? " translateX(-100%)" : ""}`;
      }
      for (const [at, _e] of (M.current.sizes ?? []).entries()) {
        const oe = F.current[at], Ke = se.current[at];
        if (Ke && (Ke.style.visibility = "hidden"), !oe) continue;
        const Pe = !ve || !E.localBox || E.explode ? null : y6(ve, E.changeBox ?? E.localBox, _e.axis, R, E.lastW, E.lastH);
        if (!Pe || Pe.edge[0] < 0 || Pe.edge[0] > E.lastW || Pe.edge[1] < 0 || Pe.edge[1] > E.lastH) {
          oe.style.visibility = "hidden";
          continue;
        }
        oe.style.visibility = "visible", oe.dataset.dx = String(Pe.dir[0]), oe.dataset.dy = String(Pe.dir[1]), oe.dataset.pxMm = String(Pe.pxPerMm);
        const [vt, kt] = Pe.out, Ue = oe.offsetWidth / 2, Ye = oe.offsetHeight / 2;
        if (_e.line && Ke) {
          const [wg, Jn, ei, bg] = Pe.line, [vg, kg, Mg] = Ke.querySelectorAll("line");
          for (const [Sn, ji, Fc] of [[vg, wg, Jn], [kg, Jn, ei], [Mg, ei, bg]])
            Sn.setAttribute("x1", String(ji[0])), Sn.setAttribute("y1", String(ji[1])), Sn.setAttribute("x2", String(Fc[0])), Sn.setAttribute("y2", String(Fc[1]));
          Ke.querySelectorAll("circle").forEach((Sn, ji) => {
            Sn.setAttribute("cx", String([Jn, ei][ji][0])), Sn.setAttribute("cy", String([Jn, ei][ji][1]));
          }), Ke.style.visibility = "visible";
          const { left: Ic, top: Oc, width: Sg, height: Ag } = E.free, Vc = hr(E.covers, Math.max(Ic + 4, Math.min((Jn[0] + ei[0]) / 2 - Ue, Ic + Sg - 2 * Ue - 4)), Math.max(Oc + 4, Math.min((Jn[1] + ei[1]) / 2 - Ye, Oc + Ag - 2 * Ye - 4)), 2 * Ue, 2 * Ye);
          oe.style.transform = `translate(${Vc[0]}px, ${Vc[1]}px)`;
          continue;
        }
        const ln = g6 + Math.min(vt ? Ue / Math.abs(vt) : 1 / 0, kt ? Ye / Math.abs(kt) : 1 / 0), Mn = Pe.edge[0] + vt * ln - Ue, Zn = Pe.edge[1] + kt * ln - Ye, { left: Qn, top: Pr, width: Dr, height: xg } = E.free, Rc = hr(E.covers, Math.max(Qn + 4, Math.min(Mn, Qn + Dr - 2 * Ue - 4)), Math.max(Pr + 4, Math.min(Zn, Pr + xg - 2 * Ye - 4)), 2 * Ue, 2 * Ye);
        oe.style.transform = `translate(${Rc[0]}px, ${Rc[1]}px)`;
      }
      z4(M.current.rulers ?? [], E.inside ? E.part : null, R, [E.lastW, E.lastH], E.free, typeof M.current.inside == "object" ? M.current.inside?.box ?? null : null, bn.current, Ft.current), Cf(E, M.current.piece?.index, B.current), b6(E, U.current), M6(E, M.current.playback, _.current, U.current, qe);
      const Ie = [];
      for (const [at, _e] of ye.current.entries()) {
        const oe = wt.current[at];
        if (!oe) continue;
        const Ke = E.sketch?.visible ? E.sketch.localToWorld(_e.point.clone()).project(R) : null, [Pe, vt] = [oe.offsetWidth, oe.offsetHeight], kt = Ke ? (Ke.x + 1) / 2 * E.lastW - Pe / 2 : 0, Ue = Ke ? (1 - Ke.y) / 2 * E.lastH - vt / 2 : 0, Ye = !!Ke && Ke.z <= 1 && Ie.every(([ln, Mn, Zn, Qn]) => kt > Zn || kt + Pe < ln || Ue > Qn || Ue + vt < Mn);
        oe.style.visibility = Ye ? "visible" : "hidden", Ye && (oe.style.transform = `translate(${kt}px, ${Ue}px)`, Ie.push([kt - 4, Ue - 4, kt + Pe + 4, Ue + vt + 4]));
      }
    }, E.render = (pe) => {
      pe || (E.shade = !0), !(!E.renderer || E.raf) && (E.raf = requestAnimationFrame(Er));
    };
    const Bi = (pe, ve) => {
      const qe = Math.floor(pe), Ie = Math.floor(ve);
      !qe || !Ie || qe === E.lastW && Ie === E.lastH || (E.lastW = qe, E.lastH = Ie, E.renderer?.setSize(qe, Ie, !1), vn(!0));
    }, vn = (pe) => {
      const ve = M.current.free?.current?.getBoundingClientRect(), qe = w.getBoundingClientRect(), Ie = ve?.width && ve.height ? { left: ve.left - qe.left, top: ve.top - qe.top, width: ve.width, height: ve.height } : { left: 0, top: 0, width: E.lastW, height: E.lastH }, at = (M.current.covers ?? []).flatMap(({ current: _e }) => {
        const oe = _e?.getBoundingClientRect();
        return oe?.width && oe.height > Ie.height * (E.beside ? 0.28 : 0.34) ? [oe.left - qe.left - 16 - Ie.left] : [];
      });
      E.beside = at.length > 0, ve && (Ie.width = Math.max(Ie.width / 2, Math.min(Ie.width, ...at))), ve && (w.style.setProperty("--free-left", `${Ie.left}px`), w.style.setProperty("--free-bottom", `${E.lastH - Ie.top - Ie.height}px`)), d6(E, Ie, !!M.current.camera || E.touched || !!E.nudgeRaf || !!E.before, pe || !E.free.width);
    }, nt = new ResizeObserver((pe) => {
      const ve = pe[pe.length - 1].contentRect;
      Bi(ve.width, ve.height);
    });
    nt.observe(w), Bi(w.clientWidth, w.clientHeight);
    const kn = M.current.free?.current, is = kn ? new ResizeObserver(() => {
      w.clientWidth === E.lastW && w.clientHeight === E.lastH && vn(!1);
    }) : null;
    kn && is?.observe(kn), E.watch = (pe) => is?.observe(pe);
    const Nc = E.report = () => {
      E.camTimer = null, E.controls && M.current.onCamera?.({
        position: E.camera.position.toArray(),
        target: E.controls.target.toArray()
      });
    }, rs = () => {
      E.before && (E.before = null, M.current.onTurned?.());
    }, Ec = () => {
      E.render(!0), !(E.quiet || !E.part && !E.sketch) && (E.touched = !0, ee(null), rs(), E.camTimer && clearTimeout(E.camTimer), E.camTimer = setTimeout(Nc, 250));
    };
    E.controls?.addEventListener("change", Ec);
    function yg(pe) {
      if (!E.controls || !(E.part || E.sketch)) return;
      const ve = _n(E), qe = ve.position.clone().sub(ve.target);
      E.controls.stopMotion(), E.quiet = !0, tr(E), pe && !gc(E) ? Sr(E.camera, E.controls, E.box, qe) : yc(E), Ga(E), E.quiet = !1, E.touched = !0, ee(null), rs(), Si(E, ve, E.report);
    }
    const Pc = () => {
      E.hand = !0, E.nudgeRaf && (cancelAnimationFrame(E.nudgeRaf), E.nudgeRaf = 0, E.quiet = !1, rs());
    }, Dc = () => {
      E.hand = !!E.controls?.hasPointer() || !!an?.holds();
    };
    E.controls?.addEventListener("start", Pc), E.controls?.addEventListener("end", Dc);
    const Lc = new MutationObserver(() => {
      L.background = new be(Ni().stage), E.plate && En(E, E.plateSize), E.sketch && m4(E.sketch), co(E, E.previewing || M.current.trail ? M.current.playback : void 0, M.current.trail), xe.tint(), E.render();
    });
    return Lc.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Lc.disconnect(), nt.disconnect(), is?.disconnect(), E.freeRaf && cancelAnimationFrame(E.freeRaf), E.outline?.dispose(), E.raf && cancelAnimationFrame(E.raf), E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.camTimer && (clearTimeout(E.camTimer), Nc()), E.generation++, E.targetGeneration++;
      for (const pe of [E.rims, E.ruler, E.picks, E.hover, E.trail]) Se(pe);
      E.controls?.removeEventListener("change", Ec), E.controls?.removeEventListener("start", Pc), E.controls?.removeEventListener("end", Dc), sn?.(), an?.leave(), E.controls?.dispose(), He.dispose(), xe.dispose(), qa(E);
      for (const pe of Y.children) Se(pe);
      Yi(E), uo(E), E.part && Se(E.part), E.sketch && Se(E.sketch), E.change && Se(E.change), E.ghost && (E.ghost.geometry.dispose(), E.ghost.material.dispose()), E.plate && Se(E.plate), Ge?.removeEventListener("webglcontextrestored", $i), E.renderer && M0(E.renderer), delete w.__nurbViewer, A.current = null;
    };
  }, []), $(() => {
    const w = A.current;
    if (!w || !w.controls) return;
    const L = ++w.generation;
    Yi(w);
    const R = () => {
      w.part && (w.root.remove(w.part), w.ghost && w.part.remove(w.ghost), Se(w.part), w.part = null, w.localBox = null);
    };
    if (!t && !e.comparison) {
      bf(w), R(), _i(w, null), on(w, null), w.pieces = 0, M.current.onPieces?.([]), En(w, M.current.bed), kf(w), w.cut.detach(), Ui(w, [], null, null), Rn(w, M.current.section);
      return;
    }
    const H = new zc();
    (e.comparison ? H.parseAsync(Uint8Array.from(atob(e.comparison.glb), (j) => j.charCodeAt(0)).buffer, "") : H.loadAsync(t)).then((j) => {
      if (L !== w.generation) {
        Se(j.scene);
        return;
      }
      const Z = F3(j.scene, w.plane, Te), de = w.stands;
      if (w.stands = M.current.inUse && j.asset?.extras?.stands || null, w.stands ? (B3(Z, w.stands), w.root.quaternion.copy($3(w.stands))) : de && w.root.quaternion.setFromUnitVectors(new D(...M.current.up ?? [0, 0, 1]).normalize(), new D(0, 0, 1)), w.root.updateMatrixWorld(!0), w.loaded = L, w.loadedUrl = t ?? void 0, !Z.children.length) {
        R(), Se(Z), w.cut.detach(), Ui(w, [], null, null), Rn(w, M.current.section);
        return;
      }
      bf(w);
      const ue = w.part;
      ue && w.ghost && ue.remove(w.ghost), w.ghost && Z.add(w.ghost), Hs(Z, qs(M.current)), M.current.comparison && Tf(Z, M.current.comparison.layer), w.hardware = M.current.hardware ?? !0, M.current.seeThrough && Is(Z, !0), w.root.add(Z, w.rims), w.part = Z, w.localBox = m6(Z), _i(w, null), on(w, null);
      const we = q3(Z);
      w.pieces = we.length, Gs(w, Z, M.current.hiddenPieces ?? []), vf(w, M.current.camera), Bs(w, M.current.explode ?? 0, M.current.up), w.posed = "", js(w, M.current.playback, { ...M.current, section: null }), co(w, M.current.playback, M.current.trail), M.current.onPieces?.(we), ae((Ge) => Ge + 1), En(w, M.current.bed), Af(w, M.current.purge, T), N.current = M.current.camera ?? null, _i(w, M.current.change), w.cut.detach(), Rn(w, M.current.section), Us(w, M.current), Ui(w, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges);
      const He = w.sketch;
      Ws(w, M.current.sketch, null);
      const xe = ue && He ? new me().add(ue, He) : ue ?? He;
      xe && (w.root.add(xe), _s(w, xe, Z, !!M.current.instantSwap));
      const { inside: E } = M.current;
      E && E !== "soon" ? Mf(w, E) : uo(w), M.current.follow && (xf(w, !0), wf(w, M.current.follow, M.current.onTurned)), w.render();
    }).catch((j) => {
      if (L !== w.generation) return;
      _i(w, M.current.change), M.current.comparison?.failed();
      const Z = w.sketch;
      Ws(w, M.current.sketch, null), _s(w, Z, w.sketch, !0), w.render(), console.warn(`ViewerIsland: could not load ${t}`, j);
    });
  }, [t, e.comparison?.glb]), $(() => {
    const w = A.current;
    !w || !e.comparison || (Tf(w.part, e.comparison.layer), w.render());
  }, [e.comparison?.layer]), $(() => {
    const w = A.current;
    if (!w) return;
    const { sketch: L } = M.current;
    if (t && w.loaded !== w.generation || !L && !w.sketch) return;
    Yi(w);
    const R = w.sketch;
    Ws(w, L, M.current.camera), w.part || En(w, M.current.bed), _s(w, R, w.sketch, !1), w.render();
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
    new zc().loadAsync(n).then((R) => {
      if (L !== w.targetGeneration) {
        Se(R.scene);
        return;
      }
      const H = i6(R.scene);
      if (!H) return;
      H.attributes.normal || H.computeVertexNormals();
      const Y = new re(
        H,
        new Ut({
          color: Te.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: St,
          clippingPlanes: [w.plane]
        })
      );
      Y.name = "target";
      const j = tt.split(",").map(Number);
      Y.position.set(j[0], j[1], j[2]), w.ghost = Y, w.part?.add(Y), w.render();
    }).catch(() => {
    });
  }, [n, tt]), it(() => {
    const w = A.current;
    w && Us(w, M.current);
  }, [t, e.holes, e.activeSize]), it(() => {
    P.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Nt = e.follow?.id;
  it(() => {
    const w = A.current;
    w && xf(w, !!Nt);
  }, [Nt]);
  const Et = O(e.posedBy);
  it(() => {
    const w = A.current;
    if (!w) return;
    const L = w.loadedUrl === t ? e.playback : void 0, R = Et.current !== e.posedBy;
    R && !Et.current && (w.recut = w.cut.keep()), R && !e.posedBy && (w.recut?.(), w.recut = null), Et.current = e.posedBy, js(w, L, R ? { ...M.current, section: null } : M.current), co(w, L, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), it(() => {
    const w = A.current;
    w && P0(w, e.measurement);
  }, [e.measurement]), it(() => {
    const w = A.current;
    w && D0(w, e.selected);
  }, [e.selected]), $(() => {
    const w = A.current;
    w && !e.measuring && Ln(w, null);
  }, [e.measuring]), $(() => {
    const w = A.current;
    !w || w.loaded !== w.generation || Ui(w, r ?? [], s, o);
  }, [r, s, o]), $(() => {
    const w = A.current;
    w && (Hs(w.part, g), w.render());
  }, [g]), $(() => A.current?.render(!0), [e.motionHandles]), $(() => {
    const w = A.current;
    w && (w.hardware = e.hardware ?? !0, Vi(w), w.render());
  }, [e.hardware]), $(() => {
    const w = A.current;
    w && (w.floorGrid = e.floorGrid ?? !0, w.openFloor = !!e.openFloor, w.keptClear = e.keptClear, w.tower = e.tower, w.floorGrid || qa(w), En(w, a), kf(w), w.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const Kn = !!e.seeThrough;
  $(() => {
    const w = A.current;
    w?.part && (Yi(w), Is(w.part, Kn), w.render());
  }, [Kn]);
  const Yn = typeof e.inside == "string" ? e.inside : e.inside?.id;
  $(() => {
    const w = A.current;
    if (!w || t && w.loaded !== w.generation) return;
    const { inside: L } = M.current;
    if (L && L !== "soon") return Mf(w, L);
    if (!(!w.controls || !w.inside && !w.outside)) {
      if (uo(w), w.part && (Is(w.part, !!M.current.seeThrough), Gs(w, w.part, M.current.hiddenPieces ?? []), Hs(w.part, qs(M.current))), w.outside && !L) {
        const R = _n(w);
        w.quiet = !0, w.camera.position.copy(w.outside.position), w.controls.target.copy(w.outside.target), w.controls.update(), w.quiet = !1, w.outside = null, Si(w, R);
      }
      w.render();
    }
  }, [Yn]);
  const ht = O(d);
  $(() => {
    const w = A.current, L = ht.current;
    ht.current = d, !(!w || d === void 0 || d === L || w.before) && f6(w);
  }, [d]), $(() => {
    const w = A.current;
    w && Af(w, f, T);
  }, [f, a?.[0], a?.[1]]), $(() => {
    let w = null;
    const L = () => {
      x(!0), w && clearTimeout(w), w = setTimeout(() => x(!1), X4);
    };
    return window.addEventListener("nurb:gridfinity", L), () => {
      window.removeEventListener("nurb:gridfinity", L), w && clearTimeout(w);
    };
  }, []), $(() => {
    const w = A.current;
    w && (w.pitch = b ? Y4 : hf, En(w, M.current.bed), w.render());
  }, [b]);
  const Fi = (l ?? [0, 0, 1]).join(",");
  $(() => {
    const w = A.current;
    if (!w) return;
    const L = new D(...Fi.split(",").map(Number)).normalize();
    w.root.quaternion.setFromUnitVectors(L, new D(0, 0, 1)), w.root.updateMatrixWorld(!0), w.part && (vf(w, M.current.camera), Bs(w, w.explode, M.current.up), En(w, M.current.bed), Rn(w, M.current.section), Us(w, M.current), Ui(w, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges)), w.render();
  }, [Fi]), $(() => {
    const w = A.current;
    if (w) {
      w.measured.length && w.explode !== (p ?? 0) && M.current.onMeasure?.(null), Bs(w, p ?? 0, M.current.up), !p && w.loadedUrl === t && js(w, M.current.playback, { ...M.current, section: null });
      for (const L of w.picks.children) L.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), $(() => {
    const w = A.current;
    w && Rn(w, c);
  }, [c]);
  const Xn = e.screen ? JSON.stringify(e.screen) : null;
  $(() => {
    const w = A.current, L = Xn && w?.part ? T4(w.part, JSON.parse(Xn)) : null;
    if (!(!w || !L))
      return w.render(!0), () => {
        L(), A.current === w && w.render(!0);
      };
  }, [Xn, X]);
  const Pt = e.flow ?? null;
  $(() => {
    const w = A.current, L = Pt && w?.part ? k4(w.part, Pt) : null;
    if (!w || !L || !Pt) return;
    let R = 0;
    const H = performance.now(), Y = qn(), j = () => {
      L(Y ? 1.01 : Math.min((performance.now() - H) / (Pt.seconds * 1e3), 1) * 1.01), w.render(), !Y && performance.now() - H < Pt.seconds * 1e3 && (R = requestAnimationFrame(j));
    };
    j();
    const Z = setTimeout(() => {
      L(0), w.render();
    }, Pt.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(R), clearTimeout(Z), L(0), A.current === w && w.render();
    };
  }, [Pt?.key]);
  const hg = (e.hiddenPieces ?? []).join(",");
  $(() => {
    const w = A.current;
    w?.part && (Gs(w, w.part, M.current.hiddenPieces ?? []), Rn(w, M.current.section));
  }, [hg]), $(() => {
    const w = A.current;
    w && wf(w, M.current.follow, M.current.onTurned);
  }, [Nt]), it(() => {
    const w = A.current;
    w && (Cf(w, e.piece?.index, B.current), w.render());
  }, [e.piece]);
  const Mc = !!e.onPick || !!e.measuring;
  $(() => {
    const w = A.current;
    w && Mc && on(w, null);
  }, [Mc]), $(() => {
    const w = A.current;
    if (!w || !(w.part || w.sketch) || !u || n6(u, N.current) || (N.current = u, w.before)) return;
    w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !0;
    const L = hc(w, u, w.box);
    w.quiet = !1, L && w.render();
  }, [u]);
  function pg(w) {
    const L = A.current;
    if (!(!L?.controls || !(L.part || L.sketch))) {
      if (L.nudgeRaf && cancelAnimationFrame(L.nudgeRaf), L.nudgeRaf = 0, L.quiet = !1, L.controls.stopMotion(), tr(L), w === "home")
        L0(L);
      else {
        const R = L.camera.position.distanceTo(L.controls.target);
        L.box.getCenter(L.controls.target), L.camera.position.fromArray(w), w[0] === 0 && w[1] === 0 && (L.camera.position.y = -1e-6), L.camera.position.setLength(R).add(L.controls.target), L.controls.update();
      }
      Ga(L);
    }
  }
  function mg(w) {
    const L = A.current;
    if (!L?.controls || !L.part) return;
    const R = { position: L.camera.position.clone(), target: L.controls.target.clone() };
    L.controls.stopMotion(), tr(L);
    const { position: H, target: Y } = T0(w, L.part, L.camera);
    L.quiet = !0, L.camera.position.copy(H), L.controls.target.copy(Y), L.controls.update(), L.quiet = !1, L.touched = !0, L.before && (L.before = null, M.current.onTurned?.()), Si(L, R, () => {
      ee(w.name), L.report();
    }), L.render(!0);
  }
  function Sc() {
    const w = A.current;
    w?.before && (w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !1, w.before = null, M.current.onTurned?.());
  }
  const zi = (w, L) => {
    const R = k.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const H = new Qg();
    return H.setFromCamera(
      new At((w.clientX - R.left) / R.width * 2 - 1, -((w.clientY - R.top) / R.height) * 2 + 1),
      L.camera
    ), H;
  };
  function Nr(w, L, R, H = !1, Y = R) {
    const j = (w.part?.children ?? []).filter((E) => E.isMesh && E.visible), Z = (E) => !w.cut.on || w.plane.distanceToPoint(E.point) >= 0, de = L.intersectObjects(j.filter((E) => !ct(E.name)), !1).find(Z), ue = Y ? L.intersectObjects(j.filter((E) => E.name === "context"), !1).find(Z) : void 0, we = ue && (!de || ue.distance < de.distance) ? ue : de, He = (E) => 2 * Math.tan(Re.degToRad(w.camera.fov / 2)) * E / (w.free.height || w.lastH || 1);
    if (w.part && !w.cut.on) {
      const E = RM(L.ray.clone().applyMatrix4(w.part.matrixWorld.clone().invert()), j.filter((sn) => !ct(sn.name)));
      if (E && (!we || we.distance > E.far && E.found.feature.across < He(E.far) * 40)) return E.found;
    }
    if (!we?.face || we.faceIndex == null) return null;
    const xe = He(w.camera.position.distanceTo(we.point));
    return fr(we.object, we.faceIndex, we.object.worldToLocal(we.point.clone()), we.face.normal, R ? xe * (H ? 14 : 7) : 0, we === de ? "part" : "object");
  }
  function Ac(w, L, R) {
    const H = R ?? Nr(w, L, !1, !1, !0);
    if (!H) return null;
    const Y = H.feature.on === "object" || ["spot", "curved"].includes(H.feature.kind), j = Y ? LM(H) : H, Z = Y ? [j] : IM(j, w.part.children.filter((ue) => ue.isMesh && !ct(ue.name))), de = `${j.mesh.uuid}:${j.shape.slice(0, 9).join()}`;
    return w.chosen = { id: de, found: Z }, { ...j.feature, id: de, count: Z.length };
  }
  function gg(w, L, R) {
    if (Nr(w, L, !1)?.feature.kind === "hole") return null;
    const H = (w.part?.children ?? []).filter((de) => de.isMesh && de.visible && !ct(de.name)), Y = (w.part?.children ?? []).filter((de) => de.isMesh && de.visible && de.name === "context"), j = L.intersectObjects([...H, ...Y], !1).find((de) => !w.cut.on || w.plane.distanceToPoint(de.point) >= 0);
    if (!j?.face || j.faceIndex == null || j.object.name === "context") return null;
    const Z = 2 * Math.tan(Re.degToRad(w.camera.fov / 2)) * w.camera.position.distanceTo(j.point) / (w.free.height || w.lastH || 1);
    return HM(H, j.object, j.faceIndex, j.object.worldToLocal(j.point.clone()), j.face.normal, Z * (R ? 14 : 7));
  }
  function Tc(w, L) {
    const R = (w.part?.children ?? []).filter((j) => j.isMesh && j.visible && !ct(j.name)), H = L.intersectObjects(R, !1)[0];
    if (!H?.face) return;
    const Y = H.object.userData.piece?.index;
    return qM(R.filter((j) => j.userData.piece?.index === Y), {
      mesh: H.object,
      point: H.object.worldToLocal(H.point.clone()),
      normal: H.face.normal
    });
  }
  function Cc(w, L) {
    const R = M.current.playback;
    if (!R || !L || !w.part || w.loadedUrl !== t || w.loaded !== w.generation) return;
    const H = L.intersectObjects(w.part.children.filter((Z) => Z.visible && Z.isMesh), !1).find((Z) => !w.cut.on || w.plane.distanceToPoint(Z.point) >= 0), Y = H?.object.userData.piece;
    if (!H || !Y) return;
    const j = R.tracks.findIndex((Z) => Z.pieces.includes(Y.index));
    if (j >= 0) return { index: j, piece: Y, point: H.point };
  }
  const on = (w, L, R, H = "") => {
    const Y = ne.current, j = k.current?.getBoundingClientRect();
    if (Y && j && L && R) {
      Y.textContent = oc(L) + H;
      const Z = Math.min(R.clientX - j.left + 14, j.width - Y.offsetWidth - 8), de = Math.min(R.clientY - j.top + 14, j.height - Y.offsetHeight - 8);
      Y.style.transform = `translate(${Z}px, ${de}px)`, Y.style.visibility = "visible";
    } else Y && (Y.style.visibility = "hidden");
    k.current && (k.current.style.cursor = L ? "pointer" : ""), !(L === w.lit || !w.part) && (w.lit = L, tM(w.part, L), w.render(!0));
  };
  return /* @__PURE__ */ S(
    "div",
    {
      ref: k,
      className: G("chrome relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onPointerDown: (w) => {
        const L = A.current, R = M.current.playback;
        if (P.current = null, C.current = w.isPrimary === !1 || L?.controls?.enabled === !1 ? null : [w.clientX, w.clientY], !C.current || !R || !L?.part || w.target !== L.renderer?.domElement || w.button !== 0 || w.shiftKey || w.ctrlKey || w.metaKey) return;
        const H = Cc(L, zi(w, L));
        if (!H) return;
        L.controls?.stopMotion();
        const Y = R.tracks[H.index], { width: j, height: Z } = w.currentTarget.getBoundingClientRect();
        P.current = {
          id: w.pointerId,
          origin: new At(w.clientX, w.clientY),
          index: H.index,
          active: !1,
          start: Y === R.track ? R.frame : Y.positions.indexOf(Y.at),
          path: fM(Y, H.piece.index, H.point, L.part, L.camera, j, Z)
        };
      },
      onLostPointerCapture: () => {
        P.current = null;
      },
      onPointerCancel: () => {
        P.current = C.current = null;
      },
      onPointerMove: (w) => {
        const L = A.current, R = P.current, { onPiece: H, onPick: Y, playback: j } = M.current;
        if (R && j && R.id === w.pointerId) {
          const ue = new At(w.clientX, w.clientY).sub(R.origin);
          if (!R.active) {
            if (ue.length() <= 5) return w.stopPropagation();
            if (C.current = null, L && on(L, null), Math.abs(ue.cross(R.path)) > Math.abs(ue.dot(R.path))) {
              P.current = null;
              return;
            }
            R.active = !0, w.currentTarget.style.cursor = "grabbing";
          }
          w.stopPropagation();
          const we = j.tracks[R.index], He = we.positions.length - 1, xe = Math.round(ue.dot(R.path) / R.path.lengthSq() * He);
          Sc(), j.seek(we, Math.max(0, Math.min(He, R.start + xe)), !0);
          return;
        }
        if (M.current.onSide) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const ue = zi(w, L);
          return Ln(L, ue && Tc(L, ue) || null);
        }
        if (M.current.measuring) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const ue = zi(w, L);
          return Ln(L, ue && Nr(L, ue, !0));
        }
        if (!L?.part || !L.pieces || !H && !j || Y || w.buttons) return;
        const Z = zi(w, L), de = Cc(L, Z);
        de ? (on(L, de.piece.part || null, w, " · Drag to move"), w.currentTarget.style.cursor = "grab") : on(L, Z && H && Fd(L.part, Z, L.plane, L.cut.on)?.part || null, w);
      },
      onPointerLeave: () => {
        const w = A.current;
        w && (on(w, null), Ln(w, null));
      },
      onPointerUp: (w) => {
        P.current && (w.currentTarget.style.cursor = ""), P.current = null;
        const L = C.current;
        C.current = null;
        const R = A.current, { onHighlight: H, onPick: Y, onPiece: j, measuring: Z, onMeasure: de, onSelect: ue, onSide: we, onHand: He } = M.current;
        if (!L || !R || !H && !Y && !j && !Z && !ue && !we || Math.hypot(w.clientX - L[0], w.clientY - L[1]) > 5) return;
        const xe = zi(w, R);
        if (!xe) return;
        if (we) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const Ee = Tc(R, xe);
          return Ee === void 0 ? void 0 : (Ln(R, null), we(Ee && { normal: Ee.feature.normal, piece: Ee.feature.piece }));
        }
        if (Z) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const Ee = Nr(R, xe, !0, w.pointerType === "touch");
          if (!Ee) return;
          R.measured = R.measured.length === 1 ? [R.measured[0], Ee] : [Ee], Ln(R, null), de?.(BM(R.measured[0], R.measured[1], R.explode > 0 || R.previewing));
          return;
        }
        if (Y) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const Ee = (R.part?.children ?? []).filter((nt) => nt.isMesh && nt.visible), Er = (nt) => !R.cut.on || R.plane.distanceToPoint(nt.point) >= 0, Bi = xe.intersectObjects(Ee.filter((nt) => !ct(nt.name)), !1).find(Er), vn = Bi ?? xe.intersectObjects(Ee.filter((nt) => nt.name === "context"), !1).find(Er);
          if (vn?.face) {
            const nt = vn.object.worldToLocal(vn.point.clone()), kn = vn.face.normal;
            Y({ point: [nt.x, nt.y, nt.z], normal: [kn.x, kn.y, kn.z], on: Bi ? "part" : "object" });
          }
          return;
        }
        const E = R.marks.visible ? xe.intersectObjects(R.glows, !1).find((Ee) => !R.cut.on || R.plane.distanceToPoint(Ee.point) >= 0) : void 0, Ge = w.shiftKey;
        if (E && !Ge) {
          H?.(E.object.userData.finding);
          return;
        }
        const sn = j && R.part ? Fd(R.part, xe, R.plane, R.cut.on) : null, an = He && w.button === 0 && R.loaded === R.generation ? gg(R, xe, w.pointerType === "touch") : null;
        He?.(!Ge && an?.spot || null, sn);
        const $i = an?.spot.kind === "round" ? an.found : void 0;
        if (sn && j && !Ge) {
          on(R, null), j(sn, R.loaded === R.generation ? Ac(R, xe, $i) : null);
          return;
        }
        if (j?.(null), ue && w.button === 0 && R.loaded === R.generation) {
          const Ee = Ac(R, xe, $i);
          (Ee || !Ge) && ue(Ee, Ge);
        }
        H?.(null);
      },
      children: [
        ce.map((w, L) => /* @__PURE__ */ h(
          "div",
          {
            ref: (R) => {
              I.current[L] = R;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            children: w.node
          },
          w.key
        )),
        Je.some((w) => w.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: Je.map((w, L) => /* @__PURE__ */ S("g", { ref: (R) => {
          se.current[L] = R;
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
            ref: (R) => {
              F.current[L] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            onWheel: (R) => k.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", R.nativeEvent)),
            children: w.node
          },
          w.key
        )),
        e.rulers?.length ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: e.rulers.map((w, L) => /* @__PURE__ */ S("g", { ref: (R) => {
          bn.current[L] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, w.key)) }) : null,
        e.rulers?.map((w, L) => /* @__PURE__ */ h("div", { ref: (R) => {
          Ft.current[L] = R;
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
            ref: (R) => {
              wt.current[L] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: w
          },
          w
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((w, L) => w.run ? null : /* @__PURE__ */ h(
          EM,
          {
            ref: (R) => {
              _.current[L] = R;
            },
            track: w,
            frame: w === e.playback.track ? e.playback.frame : w.positions.indexOf(w.at),
            path: () => A.current ? E0(A.current, w) : [],
            onSeek: (R) => {
              Sc(), M.current.playback?.seek(w, R, !0);
            }
          },
          L
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          q4,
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
        /* @__PURE__ */ S(
          "div",
          {
            className: G("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              b && e.floorGrid !== !1 && /* @__PURE__ */ h("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ S("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ h("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ h(
                c4,
                {
                  cube: v,
                  snap: pg,
                  views: e.views,
                  at: Ne,
                  onView: mg,
                  onSave: e.onSaveView && t ? async (w) => {
                    const L = A.current;
                    !L?.controls || !L.part || (await e.onSaveView?.(K4(w, L.part, L.camera, L.controls.target)), ee(w));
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
], [I0, S6] = [40, 120], A6 = /swiftshader|llvmpipe|softpipe|basic render|software/i;
let _r;
function T6() {
  if (_r !== void 0) return _r;
  const e = document.createElement("canvas").getContext("webgl2"), t = e?.getExtension("WEBGL_debug_renderer_info");
  return _r = !!t && A6.test(String(e.getParameter(t.UNMASKED_RENDERER_WEBGL))), e?.getExtension("WEBGL_lose_context")?.loseContext(), _r;
}
let Nf = 0;
const Ef = /* @__PURE__ */ new Map();
async function C6(e, t) {
  const n = Ef.get(e);
  if (n !== void 0) return In[n];
  const i = In.length - 1;
  for (let r = T6() ? i : Nf; r <= i; r++) {
    const s = await t(In[r]);
    if (s === null) return In[r];
    if (!(s > (r < i ? I0 : S6)))
      return Nf = r, Ef.set(e, r), In[r];
  }
  return null;
}
const ge = (e) => new D(e[0], e[1], e[2]);
function O0(e, t, n, i) {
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
const jt = O0(0.65, 0, 0.35, 1), ui = O0(0.23, 1, 0.32, 1), Ks = (e) => e, ie = (e, t, n) => Re.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class N6 {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = ge(t.about), this.rows = t.way.map(({ off: o, turn: a, give: l }) => ({ off: ge(o), turn: a ? new mt().setFromAxisAngle(ge(a).normalize(), a[3]) : new mt(), give: l ?? 0 }));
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
    const [o, a] = [n[Math.max(s - 1, 0)], n[s]], l = s ? ie(t, i[s - 1], i[s]) : 1, c = o.off.clone().lerp(a.off, l), u = o.turn.clone().slerp(a.turn, l);
    return r.pitch ? u.setFromAxisAngle(this.axis, 2 * Math.PI * Math.min(c.dot(this.axis), r.threaded ?? 0) / r.pitch) : r.kind === "screw" && r.held && u.setFromAxisAngle(this.axis, Math.min(c.length() / r.held, 1) * 6 * Math.PI), { off: c, turn: u, give: Re.lerp(o.give, a.give, l) };
  }
  /** When it is where: each stretch eased by itself, and the last bit by what holds it. One that somebody has `known` for a while is turned in quicker. */
  plan(t, n = !1) {
    const i = [];
    let r = 0;
    const s = (p, m, g, y = jt) => {
      i.push({ t0: r, t1: r += g, from: p, to: m, ease: y });
    }, o = (p) => Re.clamp(0.55 + 0.9 * p / t, 0.55, 1.35), { kind: a, held: l, threaded: c } = this.part, { rows: u, at: d, stops: f } = this;
    for (let p = 1; p < f.length; p++) {
      const [m, g] = [f[p - 1], f[p]];
      p > 1 && (r += 0.14);
      const y = Math.max(m, g - Math.max(l ?? 0, 0.03 * t));
      if (p < f.length - 1) s(m, g, o(g - m));
      else if (a === "screw")
        s(m, y, 0.4), r += 0.04, s(y, g, n ? 0.9 : 1.3, Ks);
      else if (a === "thread") {
        const x = Math.max(m, g - (c ?? 0));
        s(m, x, 0.7), r += 0.08, s(x, g, 1.6);
      } else if (a === "heat")
        s(m, y, 0.5), r += 0.2, s(y, g, 1.3, Ks);
      else if (a === "snap" && u.some((x) => x.give)) {
        const x = u.flatMap((k, A) => k.give ? [A] : []), [b, v] = [Math.max(m, d[Math.max(x[0] - 1, 0)]), d[Math.min(x[x.length - 1] + 1, d.length - 1)]];
        s(m, b, o(b - m)), r += 0.1, s(b, v, 0.75, Ks), s(v, g, 0.16, ui);
      } else a === "press" ? (s(m, y, o(y - m)), r += 0.14, s(y, g, 0.45)) : s(m, g, o(g - m));
    }
    return { legs: i, seconds: r || (a === "there" ? 0.9 : 0.5) };
  }
}
function E6(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Re.lerp(r.from, r.to, r.ease(ie(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const P6 = (e) => {
  const [t, n] = [ge(e.along), ge(e.out)];
  return { ...e, at: ge(e.at), along: t, out: n, side: new D().crossVectors(t, n) };
};
function D6(e, t, n) {
  const i = new D();
  for (const r of t) {
    i.copy(e).sub(r.at);
    const [s, o] = [r.deep * n, i.dot(r.along)];
    if (r.kind === "ring") {
      i.addScaledVector(r.along, -o);
      const u = i.length();
      Math.abs(u - r.long / 2) < 5 && e.addScaledVector(i, s * Re.clamp(1 - o / r.reach, 0, 1.3) / Math.max(u, 1e-9));
      continue;
    }
    const [a, l] = [i.dot(r.out), i.dot(r.side)];
    if (!(a > -r.thick - 0.06 && a < r.deep + 0.2 && Math.abs(l) < r.wide / 2 + 0.3)) continue;
    let c;
    if (r.kind === "bow") c = (1 - Math.min(Math.abs(o) / (r.long / 2), 1) ** 2) ** 2;
    else {
      if (o >= r.long * 1.5) continue;
      {
        const u = Re.clamp(o / r.long, 0, 1);
        c = u * u * (3 - u) / 2 + 1.5 * Math.max(o / r.long - 1, 0);
      }
    }
    e.addScaledVector(r.out, -c * s);
  }
  return e;
}
function L6(e, t) {
  if (!e) return 0.62;
  if (e.over !== t.over) return 1.2;
  const n = ({ box: s }) => ge(s[0]).add(ge(s[1])).multiplyScalar(0.5), i = ({ box: s }) => Math.max(ge(s[0]).distanceTo(ge(s[1])) / 2, 1e-6), r = Math.acos(Re.clamp(ge(e.toward).normalize().dot(ge(t.toward).normalize()), -1, 1));
  return Re.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
const R6 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), I6 = 4, Un = ["screw", "heat"];
function O6(e, t, n) {
  const i = e.looks.flatMap((f, p) => {
    const m = e.parts.filter(({ part: g }) => g.group === p).map((g) => ({ ...g, box: f.box }));
    return m.length ? [{ look: f, items: m }] : [];
  }), r = ({ look: f }) => ge(f.toward).normalize(), s = (f, p) => f.items[0].part.kind === p.items[0].part.kind && f.items[0].part.name === p.items[0].part.name && f.look.over === p.look.over, o = (f) => {
    const p = f.map((y) => f.filter((x) => r(y).dot(r(x)) > 0.9).length), { look: m } = f[p.indexOf(Math.max(...p))], g = (y, x) => [0, 1, 2].map((b) => x(...f.map((v) => v.look.box[y][b])));
    return { look: { ...m, box: [g(0, Math.min), g(1, Math.max)], pale: [...new Set(f.flatMap((y) => y.look.pale ?? []))] }, items: f.flatMap(({ items: y }) => y) };
  }, a = [];
  for (let f = 0; f < i.length; ) {
    let p = f + 1;
    for (; p < i.length && s(i[f], i[p]); ) p++;
    if (p - f <= I6) for (p = f + 1; p < i.length && s(i[f], i[p]) && r(i[f]).dot(r(i[p])) > 0.9; ) p++;
    a.push(p - f > 1 ? o(i.slice(f, p)) : i[f]), f = p;
  }
  if (!t) return a;
  const l = a.filter(({ items: f }) => f.every(({ part: p }) => Un.includes(p.kind))), c = a[a.indexOf(l[0]) - 1], u = n && !!c && a.slice(a.indexOf(c) + 1).every((f) => l.includes(f) && f.look.over === c.look.over && r(f).dot(r(c)) > 0);
  if (!l.length || !u && l.length < 2 && (!c || c.look.over === l[0].look.over)) return a;
  const d = !u && l.filter((f) => !c || f.look.over === c.look.over).sort((f, p) => p.items.length - f.items.length)[0];
  return d ? a.flatMap((f) => f === d ? [{ look: f.look, items: [...f.items, ...l.filter((p) => p !== d).flatMap(({ items: p }) => p)] }] : l.includes(f) ? [] : [f]) : a.flatMap((f) => f === c ? [{ look: f.look, items: [...f.items, ...l.flatMap(({ items: p }) => p.map((m) => ({ ...m, later: !0 })))] }] : l.includes(f) ? [] : [f]);
}
const fo = 0.7, V0 = 0.3, V6 = (e, t) => Un.includes(e.part.kind) && Un.includes(t.part.kind) && e.way.axis.dot(t.way.axis) > 0.999;
function F6(e, t, n, i, r = !1, s = !1) {
  let o = 0;
  const a = [];
  return O6(e, r, s).forEach(({ look: l, items: c }, u) => {
    const d = o, f = L6(n, l);
    n = l;
    const p = c.some(({ part: A }) => A.glue?.length) ? [d + f * 0.8, d + f * 0.8 + 0.6] : null, m = p ? p[1] + (i ? 0.2 : 1.2) : d + f + (i ? 0.2 : 0.5), g = new Set(c.filter(({ later: A }) => !A).map(({ part: A }) => A.group)).size > 1, x = g || c.length > 1 && ["screw", "heat", "press"].includes(c[0].part.kind) && !(e.first && u === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / c.length) : 0, b = [];
    let v = 0;
    const k = c.map(({ part: A, way: P, box: C, later: N }, M) => {
      const { legs: T, seconds: I } = P.plan(t, r && s), F = Math.max(m + M * (N ? 0.04 : x), N ? v + 0.1 : 0, ...b.filter((V) => V.part.group !== A.group && !R6(V.box, C) && !(r && V6(V, { part: A, way: P }))).map(({ end: V }) => V));
      return b.push({ box: C, part: A, way: P, end: F + I }), N || (v = Math.max(v, F + I)), { part: A, way: P, legs: T, shown: Math.max(d + f * (e.first && u === 0 ? 0.4 : 0.7) + M * Math.min(x, 0.06), g || N ? F - 0.4 : 0), start: F, end: F + I };
    });
    o = Math.max(...k.map(({ end: A }) => A)) + (i ? 0.1 : 0.3), a.push({ look: l, from: d, until: o, travel: f, items: k, glue: p });
  }), { phases: a, seconds: o + (i ? 0.1 : fo + V0) };
}
const [z6, pr, xc] = [90, 1.1, 4.2], [Ys, $6] = [1.15, 1.5], B6 = 1.6, j6 = 40, Pf = 28, Ur = (e) => e.reduce((t, n) => t + n, 0);
function W6(e, t = z6 - pr - xc) {
  const n = (o) => e.map(({ seconds: a, again: l }) => Math.max(a / (Ys + ($6 - Ys) * Math.min(Math.max(l ? o : o - 1, 0), 1)), Math.min(a / Ys, B6)));
  if (Ur(n(0)) <= t) return n(0);
  const i = n(2);
  if (Ur(i) > t) return i.map((o) => o * t / Ur(i));
  let [r, s] = [0, 2];
  for (let o = 0; o < 40; o++) {
    const a = (r + s) / 2;
    Ur(n(a)) > t ? r = a : s = a;
  }
  return n(s);
}
function _6(e) {
  const t = e.parts.map(({ part: o }) => o).filter(({ kind: o }) => !Un.includes(o)), n = t.filter(({ kind: o }) => o !== "stick"), i = [...new Set((n.length ? n : t).map(({ name: o }) => o.split(/[,(]/)[0].trim()))].filter((o) => o && o.length <= Pf && !/^Piece [A-Z]{1,2}$/.test(o)), r = i.join(" and ");
  return (i.length > 2 ? "" : r.length > Pf ? i[0] : r).replace(/^./, (o) => o.toUpperCase());
}
const Hr = Math.tan(Re.degToRad(12)), U6 = Math.tan(Re.degToRad(0.75)), Df = 0.3, Lf = 0.45, Xs = 2.2, H6 = 0.5, G6 = [0.589, -0.631, 0.505], { lerp: di, clamp: fi } = Re, Rf = /* @__PURE__ */ new WeakMap();
function q6(e) {
  const t = Rf.get(e);
  if (t) return t;
  const n = e.attributes.position, i = Array.from({ length: 60 }, (o, a) => {
    const l = 1 - (2 * a + 1) / 60, c = a * Math.PI * (3 - Math.sqrt(5));
    return [Math.sqrt(1 - l * l) * Math.cos(c), Math.sqrt(1 - l * l) * Math.sin(c), l];
  }), r = i.map(() => [-1 / 0, 0]);
  for (let o = 0, a = Math.max(1, Math.floor(n.count / 6e3)); o < n.count; o += a) {
    const [l, c, u] = [n.getX(o), n.getY(o), n.getZ(o)];
    i.forEach(([d, f, p], m) => {
      const g = d * l + f * c + p * u;
      g > r[m][0] && (r[m] = [g, o]);
    });
  }
  const s = [...new Set(r.map(([, o]) => o))].map((o) => new D().fromBufferAttribute(n, o));
  return Rf.set(e, s), s;
}
function Gr(e, t, n, i = 0) {
  const r = new mt().slerpQuaternions(new mt(), new mt().setFromUnitVectors(e.dir, t.dir), n), s = (c) => di(e.room[c], t.room[c], n), o = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (o * t.room.width), l = fi(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / o))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: di(e.over, t.over, n),
    low: di(e.low, t.low, n),
    lens: di(e.lens, t.lens, n),
    scale: Math.exp(di(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: s("left"), top: s("top"), width: s("width"), height: s("height") }
  };
}
function K6(e) {
  const t = () => e.film.map((o) => e.timeline(o, !0).seconds);
  t().reduce((o, a) => o + a, 0) > j6 && e.shorten();
  const n = t(), i = W6(e.film.map((o, a) => ({ seconds: n[a], again: e.again(o) })));
  let r = pr;
  const s = i.map((o) => {
    const a = r;
    return r += o, a;
  });
  return { rates: n.map((o, a) => o / i[a]), marks: s, end: r, seconds: r + xc };
}
async function e8(e, t, n) {
  let i = null;
  const r = (s) => i?.grade === s ? i : (i?.dispose(), i = t(s));
  try {
    const s = await C6(e, async (o) => n() ? r(o).takes() : null);
    if (s && n()) return r(s);
  } catch {
  }
  return i?.dispose(), null;
}
class Y6 {
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r, s = In[0], o = Math.min(window.devicePixelRatio || 1, 2)) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.grade = s, this.sharp = o, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new go(), this.lens = new mh(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.room = null, this.onLost = () => this.heard.lost(), this.cut = [!1, !1, !1, !1], this.frame = (c) => {
      this.raf = 0;
      const u = this.last ? Math.min((c - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = c, this.advance(u)) {
        const m = performance.now();
        this.draw(), this.spent.push(performance.now() - m), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: d, paused: f, mode: p } = this.state;
      p !== "off" && !this.raf && (d && !f || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
    }, this.film = K6(i), i.draw(s), this.renderer = k0(s.smooth), this.renderer.setClearColor(0, 0);
    const a = this.renderer.domElement;
    a.className = "block h-full w-full", a.addEventListener("webglcontextlost", this.onLost), t.appendChild(a), t.__nurbSteps = this, this.studio = new v0(this.scene, i.dark), this.studio.furnish(this.renderer, !s.plain), this.studio.simple(this.renderer, s), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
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
      this.thing.finish(Xs), this.renderer.shadowMap.needsUpdate = !0, this.eye = null, this.draw(this.whole());
      const s = t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE, 0);
      for (t.flush(); t.getSyncParameter(s, t.SYNC_STATUS) !== t.SIGNALED && !t.isContextLost(); ) await new Promise((o) => setTimeout(o, 1));
      if (t.deleteSync(s), i && (n = Math.min(n, performance.now() - r)), n <= I0) break;
    }
    return this.posed = !1, this.eye = null, document.hidden ? null : n;
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.domElement.style.opacity = "", this.renderer.setClearColor(0, 1), M0(this.renderer);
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
    const { w: t, h: n } = this.size, i = [1 / 0, 1 / 0, -1 / 0, -1 / 0], r = [1 / 0, 1 / 0, -1 / 0, -1 / 0], s = new D();
    this.scene.updateMatrixWorld();
    for (const u of this.thing.root.children)
      if (!(!(u instanceof re) || "isInstancedMesh" in u || !u.visible || u.material.opacity < 0.05))
        for (const d of q6(u.geometry)) {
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
    const o = fi(r.zoom * t, 0.5, 12), a = o / r.zoom, [l, c] = [s.room.left + s.room.width / 2, s.room.top + s.room.height / 2];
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
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? Df : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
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
      return i.t += t, i.t < Lf ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: s, mode: o, seen: a } = this.state;
    if (!r || s) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (o === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
    return this.t += t * (o === "step" && a > 1 ? H6 : 1), this.t > (o === "step" ? this.thing.timeline(this.step, !1).seconds : Xs) && this.say({ playing: !1, seen: a + 1 }), !0;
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
    const s = this.live(), o = Array.from({ length: 8 }, (g, y) => this.onTable(new D(n[y & 1][0], n[y >> 1 & 1][1], n[y >> 2 & 1][2]), i ? 1 : 0, r)), a = o.reduce((g, y) => g.add(y), new D()).multiplyScalar(1 / 8), l = ge(t).normalize(), c = new D(-l.y, l.x, 0).normalize(), u = new D().crossVectors(l, c), d = this.host.clientHeight || 1, [f, p] = [Hr * s.width / d, Hr * s.height / d];
    let m = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, p)));
    for (const g of o)
      g.sub(a), m = Math.max(m, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / p) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * m * Hr / d, room: s };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: G6, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
  }
  seenAs({ eye: t, room: n }) {
    const i = this.thing.box.min.z;
    return { dir: ge(t.toward).normalize(), at: this.onTable(ge(t.middle), 0, i), over: 0, low: i, lens: 0, scale: t.tall / n.height, room: n };
  }
  through(t, n, i, r) {
    let [s, o] = [r, r];
    const a = this.thing.timeline(t, i), l = this.whole().scale;
    for (const c of a.phases) {
      const u = jt(ie(n, c.from, c.from + c.travel));
      if (u <= 0) break;
      const d = this.seen(this.taken(t, c.look), this.thing.stood(t, a, c));
      s = u < 1 ? Gr(o, d, u, l) : d, o = d;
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
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return Gr(this.from, n.to, jt(ie(n.t, 0, Lf)));
    const s = (a) => ({ all: new Set(t.after(a)), fresh: new Set(a.parts.flatMap(({ part: l }) => l.objects)), wires: a.wires.after }), o = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), wires: t.told.laid ?? [], own: !0 };
    if (i.mode === "film") {
      const { marks: a, rates: l, end: c } = this.film, u = this.beatAt(this.at), d = t.film, f = (m, g) => ({ ...m, dir: m.dir.clone().applyAxisAngle(new D(0, 0, 1), g) });
      if (u < 0 || u >= d.length) {
        const m = u < 0 ? 99 : this.at - c;
        return r && t.finish(m, u < 0 ? null : s(d[u - 1])), this.there = o, u < 0 ? f(this.whole(), (1 - this.at / pr) * -0.25) : f(Gr(this.lastOf(d[u - 1]), this.whole(), jt(ie(m, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(m / xc, 1) * Math.PI)));
      }
      const p = (this.at - a[u]) * l[u];
      return r && t.pose(d[u], p, !0, 0, u ? s(d[u - 1]) : o), this.there = s(d[u]), this.through(d[u], p, !0, u ? this.lastOf(d[u - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / Df : 0, this.was), this.there = s(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? Xs : this.t, this.was), this.there = o, this.from ? Gr(this.from, this.whole(), jt(ie(this.t, 0, 1.1))) : this.whole());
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
    o.root.matrix.makeTranslation(-d.x, -d.y, -d.z), o.root.matrix.premultiply(new Ze().makeRotationX(c.over * Math.PI)).premultiply(new Ze().makeTranslation(0, 0, d.z - c.low + u)), o.root.matrixWorldNeedsUpdate = !0;
    const f = Math.asin(fi(c.dir.z, -1, 1)), p = r.pitch ? fi(f + r.pitch, -1.5, 1.5) : f;
    r.pitch && (r.pitch = p - f);
    const m = Math.atan2(c.dir.y, c.dir.x) + r.yaw, g = new D(Math.cos(p) * Math.cos(m), Math.cos(p) * Math.sin(m), Math.sin(p)), y = di(U6, Hr, c.lens), x = c.scale * l / (2 * y), b = o.told.whole;
    i.fov = Re.radToDeg(Math.atan(y) * 2), i.aspect = a / l, i.zoom = r.zoom, i.near = Math.max(x - b * 3, x * 0.02), i.far = x + b * 6, i.position.copy(c.at).addScaledVector(g, x), i.lookAt(c.at);
    const { room: v } = c;
    return i.setViewOffset(a, l, a / 2 - (v.left + v.width / 2 + r.x), l / 2 - (v.top + v.height / 2 + r.y), a, l), i.updateProjectionMatrix(), i.updateMatrixWorld(), !0;
  }
}
const zo = () => new Promise((e) => {
  const { port1: t, port2: n } = new MessageChannel();
  t.onmessage = () => {
    t.close(), e();
  }, n.postMessage(0);
}), X6 = Math.cos(0.5), Z6 = 0.05, Q6 = 0.012;
function J6(e, t) {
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
      for (const p of [l[f] * 2, l[f] * 2 + 1]) {
        const m = i.get(n[p]);
        m.length < 2 && (c = !1);
        for (let g = 0; g < 3; g++)
          u[g] = Math.min(u[g], e[p * 3 + g]), d[g] = Math.max(d[g], e[p * 3 + g]);
        for (const g of m) r.has(g) || (r.add(g), l.push(g));
      }
    Math.hypot(...d.map((f, p) => f - u[p])) > t * (c ? Q6 : Z6) && s.push(...l);
  }
  const o = new Float32Array(s.length * 6);
  return s.forEach((a, l) => o.set(e.subarray(a * 6, a * 6 + 6), l * 6)), o;
}
function If(e, t, n = !1) {
  const i = new Uint16Array(t, e.corners[0], e.corners[1] * 3), r = new Float32Array(i.length);
  for (let x = 0; x < i.length; x++) r[x] = i[x] / 65535 * e.size;
  const s = new (e.wide ? Uint32Array : Uint16Array)(t, e.triangles[0], e.triangles[1] * 3), o = s.length / 3, a = new Float32Array(s.length), l = new Uint32Array(r.length / 3 + 1);
  for (let x = 0; x < o; x++) {
    const [b, v, k] = [s[x * 3] * 3, s[x * 3 + 1] * 3, s[x * 3 + 2] * 3], [A, P, C] = [r[v] - r[b], r[v + 1] - r[b + 1], r[v + 2] - r[b + 2]], [N, M, T] = [r[k] - r[b], r[k + 1] - r[b + 1], r[k + 2] - r[b + 2]], [I, F, V] = [P * T - C * M, C * N - A * T, A * M - P * N], se = Math.hypot(I, F, V) || 1;
    a[x * 3] = I / se, a[x * 3 + 1] = F / se, a[x * 3 + 2] = V / se;
    for (let ne = 0; ne < 3; ne++) l[s[x * 3 + ne] + 1]++;
  }
  for (let x = 1; x < l.length; x++) l[x] += l[x - 1];
  const [c, u] = [l.slice(), new Uint32Array(s.length)];
  for (let x = 0; x < s.length; x++) u[c[s[x]]++] = Math.floor(x / 3);
  const [d, f] = [new Float32Array(s.length * 3), new Float32Array(s.length * 3)];
  for (let x = 0; x < s.length; x++) {
    const [b, v] = [s[x], Math.floor(x / 3) * 3];
    let [k, A, P] = [0, 0, 0];
    for (let N = l[b]; N < l[b + 1]; N++) {
      const M = u[N] * 3;
      a[v] * a[M] + a[v + 1] * a[M + 1] + a[v + 2] * a[M + 2] < X6 && v !== M || (k += a[M], A += a[M + 1], P += a[M + 2]);
    }
    const C = Math.hypot(k, A, P) || 1;
    d.set(r.subarray(b * 3, b * 3 + 3), x * 3), f[x * 3] = k / C, f[x * 3 + 1] = A / C, f[x * 3 + 2] = P / C;
  }
  const p = new yt();
  p.setAttribute("position", new We(d, 3)), p.setAttribute("normal", new We(f, 3));
  const m = new yt();
  m.setAttribute("position", new We(r, 3)), m.setIndex(new We(s, 1));
  const g = qm(m, 25), y = n ? J6(g, e.size) : g;
  return { mesh: p, edges: new yn().setPositions(y), lines: y };
}
const ho = 10726841, eS = 16183780, Of = 1.15, ni = 0.26, tS = 6, nS = 0.25, Vf = new D(0, 0, 1), Ff = 0.5, iS = 0.18, rS = { during: [], after: [] }, Zs = 0.3, ii = (e, t) => e.clone().multiplyScalar(t ? 0.45 : 0.62), zf = 6583435, oS = 0.2;
function sS(e) {
  if (!e) return new be(ho);
  const t = new be(e);
  if (t.getHex() === sc || t.getHex() === Lo) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new be(ho) : t.lerp(new be(ho), 0.55);
}
const aS = 2, Qs = (e) => e.parts.map(({ part: t }) => Un.includes(t.kind) ? "driven" : t.name.split(/[,(]/)[0].trim().replace(/ (?:[A-Z]{1,2}|\d+)$/, ""));
class lS {
  constructor(t, n, i, r = null, s = Ht) {
    this.told = t, this.numbers = n, this.dark = s, this.root = new me(), this.box = new Ve(), this.steps = [], this.film = [], this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.wires = [], this.glue = new t1(new Hn(1, 10, 8), new Ut({ color: eS, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.faint = 1, this.real = !1, this.grade = { thin: !1, plain: !1 }, this.short = !1, this.shapes = r && !r.gone ? r.shapes : { by: /* @__PURE__ */ new Map(), users: 0 }, this.shapes.users++;
    for (const o of t.shapes) if (o.corners[0] + o.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: o, at: a, color: l, soft: c, beside: u }) => {
      const { corners: d, size: f } = t.shapes[o], p = new Uint16Array(n, d[0], d[1] * 3), [m, g] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let x = 0; x < p.length; x++)
        p[x] < m[x % 3] && (m[x % 3] = p[x]), p[x] > g[x % 3] && (g[x % 3] = p[x]);
      const y = ge(a);
      return { at: y, box: new Ve(ge(m).multiplyScalar(f / 65535).add(y), ge(g).multiplyScalar(f / 65535).add(y)), color: new be(u === "place" ? zf : l ?? dn), calm: u ? new be(u === "place" ? zf : l) : sS(l), soft: !!c, beside: u, drawn: null };
    });
    for (const o of i) {
      const a = t.steps[o];
      if (!a || !("parts" in a)) continue;
      const { before: l } = a, c = a.parts.filter(({ objects: d }) => d.length);
      for (const { gives: d } of c) for (const { objects: f, springs: p } of d ?? []) for (const m of f) this.bends.set(m, p.map(P6));
      const u = {
        id: o,
        before: l,
        parts: c.map((d) => ({ part: d, way: new N6(d, this.around(d.objects).getSize(new D()).length() / 2) })),
        looks: a.looks.map((d, f) => this.placed(d, c, f, l)),
        first: !l.length,
        wires: a.wires ?? rS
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
    const s = n.filter((u) => !Un.includes(u.kind)).flatMap(({ objects: u }) => u), { min: o, max: a } = this.around(s.length ? s : r.length ? r : this.end), l = new Ve(ge(t.box[0]), ge(t.box[1])), c = l.getCenter(new D());
    return l.expandByPoint(new D(...[0, 1, 2].map((u) => (Math.abs(o.getComponent(u) - c.getComponent(u)) < Math.abs(a.getComponent(u) - c.getComponent(u)) ? o : a).getComponent(u)))), l.expandByVector(l.getSize(new D()).multiplyScalar(-0.5).addScalar(this.told.whole * iS).max(new D())), { ...t, box: [l.min.toArray(), l.max.toArray()] };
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
    for (const i of t.looks) n.union(new Ve(ge(i.box[0]), ge(i.box[1])));
    return [n.min.toArray(), n.max.toArray()];
  }
  around(t) {
    return t.reduce((n, i) => n.union(this.pieces[i].box), new Ve());
  }
  timeline(t, n) {
    const i = `${t.id}`;
    if (!this.lines.has(i)) {
      const r = (o) => {
        const a = o.indexOf(t);
        return a > 0 ? o[a - 1].looks.at(-1) ?? null : null;
      }, s = (o, a) => F6(t, this.told.whole, r(o), a, a && this.short, this.film.slice(0, this.film.indexOf(t)).filter((l) => Qs(l).includes("driven")).length >= aS);
      this.lines.set(i, { slow: s(this.steps, !1), brisk: s(this.film, !0) });
    }
    return this.lines.get(i)[n ? "brisk" : "slow"];
  }
  /** Whether steps before it showed all of its kinds of pieces already. */
  again(t) {
    const n = new Set(this.film.slice(0, this.film.indexOf(t)).flatMap(Qs));
    return Qs(t).every((i) => n.has(i));
  }
  /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
   * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
  wearOwn() {
    const t = ({ box: r }) => {
      const { x: s, y: o, z: a } = r.getSize(new D());
      return s * o + o * a + a * s;
    }, [n, i] = this.end.reduce(([r, s], o) => {
      const [a, { color: l }] = [t(this.pieces[o]), this.told.objects[o]];
      return [r + a, s + (l && ![sc, Lo, dn].includes(new be(l).getHex()) ? a : 0)];
    }, [0, 0]);
    if (this.real = i > n * nS, this.real) for (const r of this.pieces) r.calm = r.color.clone();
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
        if (performance.now() - i > tS) {
          if (await zo(), this.gone || !n()) return !1;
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
    return this.grade.plain ? new n1(n) : new Ut({ metalness: 0, roughness: t, ...n });
  }
  edged(t) {
    return this.grade.thin ? (t.thin ??= new yt().setAttribute("position", new We(t.lines.slice(), 3)), new Ai(t.thin, new Bt({ toneMapped: !1 }))) : new Tt(t.edges, new gn({ linewidth: Of, toneMapped: !1 }));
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
    let s = this.shapes.by.get(this.named(i));
    s || this.shapes.by.set(this.named(i), s = If(this.told.shapes[i], this.numbers, this.real));
    const o = r ? If(this.told.shapes[i], this.numbers, this.real) : s, a = new re(o.mesh, this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = o.lines.length && !n.soft && n.beside !== "place" ? this.edged(o) : null, c = new re(s.mesh, new Ce({ transparent: !0, depthWrite: !1, toneMapped: !1, color: dn, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    n.beside === "place" && (a.receiveShadow = !1), a.userData.beside = n.beside, (this.real || n.beside) && c.material.color.copy(n.color);
    const u = new re(o.mesh, new Ce({ transparent: !0, depthWrite: !1, depthFunc: ah, toneMapped: !1, color: this.real || n.beside ? n.color : dn }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: o.mesh.attributes.position.array.slice(), lines: o.lines, shape: o, bent: 0 } : null };
  }
  /** Makes a wire, a round line along its points. */
  lead(t) {
    const { color: n, r: i, points: r } = this.told.wires[t], s = new dh(r.map(ge)), o = new be(n), a = new re(new fh(s, Math.max(r.length - 1, 2), i, 8), this.lit(0.7, { side: St }));
    a.castShadow = a.receiveShadow = !0, a.visible = !1, this.root.add(a), this.wires[t] = { mesh: a, color: o, calm: this.real ? o : o.clone().lerp(new be(ho), 0.5), high: r.reduce((l, [, , c]) => l + c, 0) / r.length };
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
      const d = new ph(), [f, p] = [0.13, 0.62];
      (s === "hex" ? Array.from({ length: 6 }, (g, y) => [0.55 * Math.cos(y * Math.PI / 3), 0.55 * Math.sin(y * Math.PI / 3)]) : s === "slot" ? [[-p, -f], [p, -f], [p, f], [-p, f]] : [[-f, -p], [f, -p], [f, -f], [p, -f], [p, f], [f, f], [f, p], [-f, p], [-f, f], [-p, f], [-p, -f], [-f, -f]]).forEach(([g, y], x) => x ? d.lineTo(g, y) : d.moveTo(g, y)), this.marks.set(s, new hh(d));
    }
    const { box: o, at: a } = this.pieces[t], l = o.getSize(new D()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new re(this.marks.get(s), new Ce({ toneMapped: !1, side: St, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(o.getCenter(new D()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new mt().setFromUnitVectors(Vf, i), new D(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, s) {
    const { phases: o } = this.timeline(t, i);
    if (this.faint = 1, s?.own && t.first) {
      const b = Math.min(...o[0].items.map(({ shown: v }) => v));
      if (n < b) {
        this.finish(99), this.faint = 1 - ui(ie(n, 0, Math.min(ni, b)));
        return;
      }
      s = null;
    }
    const a = new Set(t.before), l = this.isFor(t), c = /* @__PURE__ */ new Map();
    for (const b of o) for (const v of b.items) for (const k of v.part.objects) c.set(k, [v, b]);
    this.pieces.forEach((b, v) => {
      if (!b.drawn) return;
      const k = c.get(v);
      if (k) return this.move(v, k[0], n, i, k[1] === o[0] ? r : 0);
      let A = 0, P = ii(b.calm, this.dark());
      const C = b.calm.clone();
      if (a.has(v)) {
        A = !s || s.all.has(v) ? 1 : ui(ie(n, 0, ni)), s?.fresh.has(v) && !this.real && (P = new be(dn).lerp(P, ie(n, 0, ni)));
        for (const N of o) {
          const M = Math.min(ie(n, N.from + N.travel * 0.5, N.from + N.travel), 1 - ie(n, N.until - 0.1, N.until + 0.25));
          N.look.pale?.includes(v) && (A = Math.min(A, Re.lerp(1, 0.16, M)));
          const T = N.items.find(({ part: I }) => I.aside?.includes(v));
          T && (A = Math.min(A, 1 - Math.min(ie(n, N.from, N.from + 0.3), 1 - ie(n, T.end, T.end + 0.3))));
        }
      } else s?.all.has(v) && (A = 1 - ie(n, 0, ni));
      if (l)
        C.lerp(b.color, s?.own ? 1 : ie(n, 0, ni)), P = ii(C, this.dark());
      else if (s?.own) {
        const N = a.has(v) ? ie(n, 0, ni) : 0;
        C.lerp(b.color, 1 - N), P = ii(C, this.dark());
      }
      this.wear(v, { color: C, edge: P, alpha: A, veil: A < 0.996 });
    }), this.glueOn(o, n);
    const u = o.flatMap((b) => b.items), [d, f] = [Math.min(...u.map(({ start: b }) => b)), Math.max(...u.map(({ end: b }) => b)) + (i ? 0 : fo)], p = i ? 0.2 : Zs, [m, g] = [ie(n, 0, Math.min(p, d)), ie(n, f, f + p)], { during: y, after: x } = t.wires;
    this.laid((b) => {
      const v = y.includes(b) ? !s || s.wires.includes(b) ? 1 : m : s?.wires.includes(b) ? 1 - m : 0;
      return Re.lerp(v, x.includes(b) ? 1 : 0, g);
    }, () => s?.own ? 1 - m : 0);
  }
  /** Whether a step only puts what the finished thing is for in its place. */
  isFor(t) {
    return t.parts.length > 0 && t.parts.every(({ part: n }) => n.objects.every((i) => this.pieces[i].beside));
  }
  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t, n = null) {
    this.faint = 1;
    const i = new Set(this.end), r = Math.max(this.box.max.z - this.box.min.z, 1), s = this.film.at(-1), o = (l) => s && this.isFor(s) ? 1 : jt(ie(t, 0.35 + l * 0.8, 0.95 + l * 0.8)), a = this.told.laid ?? [];
    this.laid((l) => a.includes(l) ? !n || n.wires.includes(l) ? 1 : ie(t, 0, Zs) : n?.wires.includes(l) ? 1 - ie(t, 0, Zs) : 0, (l) => o((l - this.box.min.z) / r)), this.pieces.forEach((l, c) => {
      if (!l.drawn) return;
      const u = (l.box.min.z / 2 + l.box.max.z / 2 - this.box.min.z) / r, d = l.calm.clone().lerp(l.color, o(u));
      this.wear(c, { color: d, edge: ii(d, this.dark()), alpha: i.has(c) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: s, start: o, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, p = n.kind === "there", m = Math.max(ui(u), p ? jt(ie(l, s, s + Ff)) : ui(ie(l, s, s + 0.24))), { off: g, turn: y, give: x } = i.pose(E6(r, l - o, i.long)), b = p ? ie(l, s + Ff, a + 0.2) : c ? ie(l, a, a + 0.2) : ie(l, a + fo, a + fo + V0), v = this.real || !!d.beside, k = v ? d.color : new be(dn);
    this.wear(t, { color: k.clone().lerp(d.calm, b), edge: v ? ii(k, this.dark()) : ii(k, this.dark()).lerp(k, b), alpha: m, veil: !1, heavy: b > 0.5 && !v, through: 0.35 * (1 - b) * m, ghost: i.long ? m * (1 - ie(ie(l, o, a), 0.55, 0.95)) * (this.dark() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new Ze().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new Ze().makeRotationFromQuaternion(y)), f.matrix.premultiply(new Ze().makeTranslation(i.about.clone().add(g)));
    for (const { objects: A } of n.gives ?? []) for (const P of A) this.bend(P, x);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: s, heavy: o = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u, beside: d } = this.pieces[t], { mesh: f, line: p, mark: m, ghost: g, through: y } = u;
    if (d === "place" && (r *= oS), f.visible = r > 4e-3, g.visible = l > 0.01, !f.visible) return;
    f.matrix.makeTranslation(c);
    const x = r < 0.996 || a > 0.01;
    for (const b of [f.material, p?.material])
      b && (b.opacity = r, b.transparent !== x && (b.transparent = x, b.needsUpdate = !0), b.depthWrite = !s);
    f.material.color.copy(n), f.renderOrder = s ? 0.5 : x ? 2 : 0, f.castShadow = r > 0.6, p && (p.renderOrder = f.renderOrder, p.material.color.copy(i), this.grade.thin || (p.material.linewidth = o ? 2 : Of)), y.visible = a > 0.01, y.material.opacity = a, g.material.opacity = l, m && (m.visible = r > 0.5, m.material.color.copy(i).multiplyScalar(0.6));
  }
  /** Draws a piece with its springs pushed back. */
  bend(t, n) {
    const { at: i, drawn: r } = this.pieces[t], [s, o] = [r?.rest, this.bends.get(t)];
    if (!s || !o || s.bent === n) return;
    s.bent = n;
    const a = new D(), l = (d, f) => {
      for (let p = 0; p < d.length; p += 3)
        D6(a.set(d[p], d[p + 1], d[p + 2]).add(i), o, n).sub(i), f[p] = a.x, f[p + 1] = a.y, f[p + 2] = a.z;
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
        const f = u / d.length * 0.7, p = o * ui(ie(ie(n, ...r), f, f + 0.3)), m = ie(n, l - 0.35, l), g = p * (1 + 0.9 * m);
        p > 0 && m < 1 && i < 1600 && this.glue.setMatrixAt(i++, new Ze().compose(ge(c), new mt().setFromUnitVectors(Vf, this.faces(a, ge(c))), new D(g, g, p * 0.1 * (1 - 0.8 * m))));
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
function t8(e, t, n) {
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
const F0 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Hi = 0.1, cS = 0.5, $f = [0.9, 0.94], uS = 0.96, Js = (e, [t, n, i]) => {
  const [r, s] = [e.width * Math.exp(i), e.height * Math.exp(i)];
  return { left: t - r / 2, top: n - s / 2, width: r, height: s };
};
function z0(e, t) {
  const [n, i] = [e.left + e.width / 2, e.top + e.height / 2];
  return Math.max(0, Math.log(Math.max(2 * Math.max(n - t.left, t.left + t.width - n) / (e.width * uS), 2 * Math.max(i - t.top, t.top + t.height - i) / e.height)) || 0);
}
function dS(e, t, n) {
  const i = Math.exp(-z0(e, n));
  if (!(i > 0 && i < 1)) return t;
  const [r, s] = [e.left + e.width / 2, e.top + e.height / 2];
  return { left: r + (t.left - r) * i, top: s + (t.top - s) * i, width: t.width * i, height: t.height * i };
}
async function fS(e, t, n, i) {
  const r = [t.left + t.width / 2, t.top + t.height / 2], s = Math.ceil(e / Hi) + 1, o = [];
  for (let g = 0; g < s; g++) {
    let y = o[g - 1] ?? [...r, 0], x = null;
    for (let b = 0; b < (g ? 3 : 5); b++) {
      const v = n(Math.min(g * Hi, e), Js(t, y));
      if (x && x.grows > 0.02 && Math.log(v.width / x.width) < x.grows / 2) {
        y = x.eye;
        break;
      }
      const k = Math.log(Math.min(t.width * $f[0] / v.width, t.height * $f[1] / v.height));
      if (!Number.isFinite(k)) break;
      x = { eye: y, width: v.width, grows: k };
      const A = Math.exp(k);
      y = [r[0] + (y[0] - v.left - v.width / 2) * A, r[1] + (y[1] - v.top - v.height / 2) * A, y[2] + k];
    }
    o.push(y), g % 8 === 7 && await i();
  }
  const a = Math.round(cS / Hi), l = (g) => Array.from({ length: a * 2 + 1 }, (y, x) => Math.max(0, Math.min(s - 1, g + x - a))), c = o.map((g, y) => Math.min(...l(y).map((x) => o[x][2]))), u = l(0).map((g, y) => 1 + Math.cos((y - a) / (a + 1) * Math.PI)), d = u.reduce((g, y) => g + y, 0), f = o.map((g, y) => {
    const x = l(y), b = (P) => x.reduce((C, N, M) => C + P(N) * u[M], 0) / d, v = b((P) => c[P]), [k, A] = [0, 1].map((P) => r[P] + b((C) => (o[C][P] - r[P]) / Math.exp(o[C][2])) * Math.exp(v));
    return [k, A, v];
  }), p = [];
  for (let g = 0; g < s; g++) {
    const y = n(Math.min(g * Hi, e), Js(t, f[g]));
    p.push(z0(t, y)), g % 8 === 7 && await i();
  }
  const m = p.map((g, y) => Math.max(...l(y).map((x) => p[x])));
  return m.forEach((g, y) => {
    const x = l(y).reduce((A, P, C) => A + m[P] * u[C], 0) / d, [b, v, k] = f[y];
    f[y] = [r[0] + (b - r[0]) * Math.exp(-x), r[1] + (v - r[1]) * Math.exp(-x), k - x];
  }), (g) => {
    const y = Math.min(Math.max(g / Hi, 0), s - 1), [x, b] = [f[Math.floor(y)], f[Math.ceil(y)]];
    return Js(t, x.map((v, k) => v + (b[k] - v) * (y % 1)));
  };
}
const pn = 30, hi = (e) => Uint8Array.from(e, (t) => t.charCodeAt(0)), qt = (...e) => e.flatMap((t) => [t >> 8 & 255, t & 255]), Oe = (...e) => e.flatMap((t) => [t >>> 24, t >> 16 & 255, t >> 8 & 255, t & 255]), Pn = (e) => new Array(e).fill(0), Bf = Oe(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824);
function ke(e, ...t) {
  const n = t.reduce((s, o) => s + o.length, 8), i = new Uint8Array(n);
  i.set(Oe(n)), i.set(hi(e), 4);
  let r = 8;
  for (const s of t)
    i.set(s, r), r += s.length;
  return i;
}
function hS(e, t, n, i, r, s, { curve: o, matrix: a }) {
  const l = r.length, c = ke("avcC", [1, n[1], n[2], n[3], 255, 225, ...qt(n.length)], n, [1, ...qt(i.length)], i, n[1] === 100 ? [253, 248, 248, 0] : []), u = ke("avc1", Pn(6), qt(1), Pn(16), qt(e, t), Oe(4718592, 4718592, 0), qt(1), Pn(32), qt(24, 65535), c, ke("colr", hi("nclx"), qt(1, o, a), [0])), d = (y) => ke("stbl", ke("stsd", Oe(0, 1), u), ke("stts", Oe(0, 1, l, 1)), ke("stss", Oe(0, s.length, ...s)), ke("stsc", Oe(0, 1, 1, l, 1)), ke("stsz", Oe(0, 0, l, ...r)), ke("stco", Oe(0, 1, y))), f = (y) => ke(
    "moov",
    ke("mvhd", Oe(0, 0, 0, pn, l, 65536), qt(256), Pn(10), Bf, Pn(24), Oe(2)),
    ke(
      "trak",
      ke("tkhd", Oe(3, 0, 0, 1, 0, l), Pn(16), Bf, Oe(e * 65536, t * 65536)),
      ke(
        "mdia",
        ke("mdhd", Oe(0, 0, 0, pn, l), qt(21956, 0)),
        ke("hdlr", Oe(0, 0), hi("vide"), Pn(13)),
        ke("minf", ke("vmhd", Oe(1, 0, 0)), ke("dinf", ke("dref", Oe(0, 1), ke("url ", Oe(1)))), d(y))
      )
    )
  ), p = ke("ftyp", hi("isom"), Oe(512), hi("isomiso2avc1mp41")), m = p.length + f(0).length + 8, g = new Uint8Array(m);
  return g.set(p), g.set(f(m), p.length), g.set(Oe(r.reduce((y, x) => y + x, 8)), m - 8), g.set(hi("mdat"), m - 4), g;
}
function pS(e) {
  const t = (r) => e[r] << 8 | e[r + 1], n = e.slice(8, 8 + t(6)), i = 8 + n.length;
  if ((e[5] & 31) !== 1 || e[i] !== 1) throw new Error("the video has more than one set of parameters");
  return [n, e.slice(i + 3, i + 3 + t(i + 1))];
}
function mS(e, t, n = 1) {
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
function gS(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [];
  let i = !1;
  for (let s = 0; s < e.length; ) {
    const o = s + 4 + t.getUint32(s), a = e[s + 4] & 31;
    (a === 1 || a === 5) && n.push(e.subarray(s, o)), i ||= a === 5, s = o;
  }
  const r = new Uint8Array(n.reduce((s, o) => s + o.length, 0));
  return n.reduce((s, o) => (r.set(o, s), s + o.length), 0), { data: r, key: i };
}
const Ka = {
  wide: { w: 960, h: 540, room: { left: 0, top: 78, width: 960, height: 410 }, words: [44, 60], letters: 30, mark: { size: 15, low: 512, right: !0 } },
  // A phone's own buttons lie over the top 120 and the bottom 170.
  upright: { w: 540, h: 960, room: { left: 0, top: 186, width: 540, height: 580 }, words: [36, 160], letters: 40, mark: { size: 20, low: 806, right: !1 } },
  square: { w: 540, h: 540, room: { left: 0, top: 72, width: 540, height: 408 }, words: [32, 52], letters: 27, mark: { size: 15, low: 514, right: !0 } }
}, $0 = { 1080: 4e6, 720: 2e6 }, yS = 1e6, xS = 2, wS = "avc1.640028", bS = 4, Ya = 0.15, vS = 'Satoshi, "Instrument Sans", system-ui, sans-serif', B0 = (e, t, n, i = !1) => ({ codec: wS, width: Ka[e].w * t / 540, height: Ka[e].h * t / 540, bitrate: n, framerate: pn, latencyMode: i ? "realtime" : "quality", avc: { format: "avc" } }), kS = 2e4;
let MS = null;
const n8 = () => MS ??= SS().catch(() => !1);
async function SS() {
  if (typeof VideoEncoder > "u") return !1;
  typeof MediaRecorder > "u" ? document.createElement("video").canPlayType("video/mp4") : MediaRecorder.isTypeSupported("video/mp4");
  const e = B0("upright", 1080, $0[1080]);
  if (!(await VideoEncoder.isConfigSupported(e)).supported) return !1;
  const t = Object.assign(document.createElement("canvas"), { width: e.width, height: e.height }), n = t.getContext("2d", { alpha: !1 });
  return new Promise((i) => {
    let [r, s] = [0, !1];
    const o = new VideoEncoder({
      output: (c, u) => {
        r++, s ||= !!u?.decoderConfig?.description;
      },
      error: () => l(!1)
    }), a = setTimeout(() => l(!1), kS), l = (c) => {
      clearTimeout(a), o.state !== "closed" && o.close(), i(c);
    };
    try {
      o.configure(e);
      for (let c = 0; c < 3; c++) {
        n.fillStyle = ["#e5f0fb", "#fe4f2d", "#141a22"][c], n.fillRect(0, 0, t.width, t.height);
        const u = new VideoFrame(t, { timestamp: $o(c), duration: $o(1) });
        o.encode(u, { keyFrame: c === 0 }), u.close();
      }
      o.flush().then(() => l(s && r === 3), () => l(!1));
    } catch {
      l(!1);
    }
  });
}
const $o = (e) => Math.round(e * 1e6 / pn);
async function AS(e, t, n, { shape: i, title: r, made: s, size: o = 1080, most: a, dark: l, signal: c, progress: u }) {
  const d = o / 540, f = l ?? Ht(), { w: p, h: m, room: g, words: y, letters: x, mark: b } = Ka[i], v = new lS(e, t, n, null, () => f);
  v.wearOwn();
  const k = document.createElement("div");
  k.style.cssText = `position:fixed;left:-9999px;top:0;width:${p}px;height:${m}px`;
  let A = null, P = !1;
  const C = () => {
    A?.dispose(), v.dispose(), k.remove();
  };
  try {
    await v.prepare([.../* @__PURE__ */ new Set([...v.needs(), ...v.film.flatMap((J) => v.needs(J))])]), c?.throwIfAborted(), document.body.append(k);
    const N = A = new Y6(k, () => k, v, { state: () => {
    }, film: () => {
    }, lost: () => P = !0 }, In[0], a ? 2 : d);
    await zo(), c?.throwIfAborted();
    const { marks: M, end: T } = N.film, I = a ? T + xS : N.film.seconds, F = (J) => J >= T ? M.length : M.filter((ye) => J >= ye).length - 1, V = v.film.map(_6), se = getComputedStyle(document.documentElement), ne = (J, ye, ce) => (f !== Ht() ? "" : se.getPropertyValue(`--color-${J}`).trim()) || (f ? ce : ye), [B, U, _] = [a ? f ? "#141a22" : "#e5f0fb" : ne("stage", "#e5f0fb", "#0e1218"), ne("ink", "#121821", "#edf1f6"), ne("on-stage-muted", "#556174", "#8f9bad")], X = new Image();
    X.src = `data:image/svg+xml,${encodeURIComponent(F0.replace('fill="#121821"', `fill="${U}"`))}`, await Promise.all([X.decode(), document.fonts.load("700 30px Satoshi"), document.fonts.load('500 15px "Instrument Sans"')]);
    const ae = await fS(I, g, (J, ye) => (u?.(J / I * Ya), N.still(J, ye, !1), N.reach()), async () => {
      await zo(), c?.throwIfAborted();
    }), Ne = document.createElement("canvas");
    Ne.width = p * d, Ne.height = m * d;
    const ee = Ne.getContext("2d", { alpha: !1 }), wt = (J, ye, ce = 0) => {
      !J || ye <= 0 || (ee.globalAlpha = ye, ee.fillStyle = U, ee.font = `700 ${x}px ${vS}`, ee.fillText(J, y[0], y[1] + ce, p - y[0] * 2), ee.globalAlpha = 1);
    }, bn = ({ left: J, top: ye, width: ce, height: Je }, bt) => {
      const et = Math.min(ce, Je) * 0.14;
      [[J, 0, J + et, 0, 0, J + et], [0, ye, 0, ye + et, 0, ye + et], [J + ce, 0, J + ce - et, 0, J + ce - et, p], [0, ye + Je, 0, ye + Je - et, ye + Je - et, m]].forEach(([Nt, Et, Kn, Yn, ht, Fi], Xn) => {
        if (!bt[Xn]) return;
        const Pt = ee.createLinearGradient(Nt, Et, Kn, Yn);
        Pt.addColorStop(0, B), Pt.addColorStop(1, `${B}00`), ee.fillStyle = Pt, Xn % 2 ? ee.fillRect(0, ht, p, Fi - ht) : ee.fillRect(ht, 0, Fi - ht, m);
      });
    };
    return { canvas: Ne, seconds: I, draw: (J, ye = s) => {
      if (N.still(J, ae(J), !1), N.still(J, dS(g, ae(J), N.reach())), P) throw new Error("the graphics chip was taken away");
      ee.setTransform(d, 0, 0, d, 0, 0), ee.fillStyle = B, ee.fillRect(0, 0, p, m), ee.globalAlpha = N.faint, ee.drawImage(N.canvas, 0, 0, p, m), ee.globalAlpha = 1, bn(N.reach(), N.cut);
      const ce = F(J);
      if (ce < 0) wt(r, 1 - ie(J, pr - 0.2, pr));
      else if (ce < M.length) {
        const Et = V[ce - 1] === V[ce] ? 1 : jt(ie(J, M[ce] + 0.05, M[ce] + 0.3));
        wt(V[ce], Math.min(Et, V[ce + 1] === V[ce] ? 1 : 1 - ie(J, (M[ce + 1] ?? T) - 0.12, M[ce + 1] ?? T)), (1 - Et) * 8);
      } else wt(r, jt(ie(J, T + 0.5, T + 0.95)));
      if (!ye || ce < M.length) return;
      const Je = "Made with";
      ee.globalAlpha = jt(ie(J, T + 1.1, T + 1.6)), ee.font = `500 ${b.size}px "Instrument Sans", system-ui, sans-serif`, ee.fillStyle = _;
      const [bt, et] = [b.size * 4.8, b.size * 0.55], tt = ee.measureText(Je).width + et + bt, Nt = b.right ? p - y[0] - tt : y[0];
      ee.fillText(Je, Nt, b.low), ee.drawImage(X, Nt + tt - bt, b.low - bt * 0.2, bt, bt * 46 / 166), ee.globalAlpha = 1;
    }, says: V, reach: () => N.reach(), dispose: C };
  } catch (N) {
    throw C(), N;
  }
}
async function i8(e, t, n, i) {
  const { signal: r, progress: s, shape: o, size: a = 1080, most: l } = i, c = await AS(e, t, n, i), u = Math.round(c.seconds * pn), d = async (f, p) => {
    const m = [], g = [];
    let y = null, x, b = null, v = !1;
    const k = new VideoEncoder({
      output: (I, F) => {
        try {
          const V = F?.decoderConfig?.description;
          V && (y ??= pS(ArrayBuffer.isView(V) ? new Uint8Array(V.buffer, V.byteOffset, V.byteLength) : new Uint8Array(V))), x ??= F?.decoderConfig?.colorSpace?.matrix, v ||= Math.round(I.timestamp * pn / 1e6) !== m.length;
          const se = new Uint8Array(I.byteLength);
          I.copyTo(se);
          const { data: ne, key: B } = gS(se);
          m.push(ne), B && g.push(m.length);
        } catch (V) {
          b ??= V;
        }
      },
      error: (I) => {
        b ??= I;
      }
    });
    try {
      k.configure(B0(o, a, f, p));
      for (let I = 0; I < u; I++) {
        c.draw(I / pn);
        const F = new VideoFrame(c.canvas, { timestamp: $o(I), duration: $o(1) });
        k.encode(F, { keyFrame: I % (pn * (l ? 10 : 2)) === 0 }), F.close();
        do
          if (await zo(), r?.throwIfAborted(), b) throw b;
        while (k.encodeQueueSize > bS);
        s?.(Ya + (1 - Ya) * (I + 1) / u);
      }
      if (await k.flush(), b) throw b;
      if (!y || m.length !== u) throw new Error(`the encoder gave ${m.length} of ${u} pictures${y ? "" : " and no parameters"}`);
    } finally {
      k.state !== "closed" && k.close();
    }
    if (v) return null;
    const [A, P] = y, C = l ? 13 : 1, { sps: N, matrix: M } = mS(A, C, x === "smpte170m" ? 6 : 1), T = hS(c.canvas.width, c.canvas.height, N, P, m.map((I) => I.length), g, { curve: C, matrix: M });
    return new Blob([T, ...m], { type: "video/mp4" });
  };
  try {
    let f = l ? yS : $0[a];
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
const TS = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function CS(e, t) {
  return `${ym(e, t)} ${t ?? "mm"}`;
}
function j0(e) {
  const t = typeof e == "string" ? e : e.path;
  return t.split("/").pop() ?? t;
}
function NS(e) {
  const t = e.map(j0);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function r8({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ S("div", { className: "flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(jf, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(jf, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ S("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${TS[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ h(Fe, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ S("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        NS(e.meshes)
      ] })
    ) : null,
    e.meshes?.map((l) => typeof l == "string" ? null : /* @__PURE__ */ S("span", { className: "text-xs leading-4", children: [
      e.meshes.length > 1 ? `${j0(l)}: ` : null,
      l.mended
    ] }, l.path))
  ] });
}
function jf({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ S("span", { className: G("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: CS(t, n) })
  ] });
}
const W0 = el(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = O(null);
  return sh(l, () => c.current), f0(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : ol(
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
}), _0 = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], U0 = "nurb.exportFormat";
function ES() {
  try {
    const e = localStorage.getItem(U0);
    if (_0.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function o8({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = z(ES), [c, u] = z(!1), [d, f] = z(null), [p, m] = z(null), g = O(null), y = O(null), x = O(null), b = O(null), v = O(0);
  sh(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => x.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = O({ partId: t, revision: r, runId: s });
  $(() => {
    const N = k.current;
    N.partId === t && Object.is(N.revision, r) && Object.is(N.runId, s) || (k.current = { partId: t, revision: r, runId: s }, v.current += 1, f(null), m(null));
  }, [t, r, s]), $(() => {
    if (!c) return;
    const N = (T) => {
      const I = T.target;
      g.current?.contains(I) || b.current?.contains(I) || u(!1);
    }, M = (T) => {
      if (T.key === "Escape") {
        u(!1), y.current?.focus();
        return;
      }
      if (T.key !== "ArrowDown" && T.key !== "ArrowUp") return;
      const I = Array.from(x.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (I.length === 0) return;
      T.preventDefault();
      const F = T.key === "ArrowDown" ? 1 : -1, V = I.indexOf(document.activeElement), se = V === -1 ? F === 1 ? 0 : I.length - 1 : (V + F + I.length) % I.length;
      I[se].focus();
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", M), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", M);
    };
  }, [c]);
  const A = async (N, M) => {
    const T = ++v.current;
    f(N), m(null);
    try {
      await M(), T === v.current && u(!1);
    } catch (I) {
      if (T !== v.current) return;
      m(I instanceof Error ? I.message : "The download did not finish."), u(!0);
    } finally {
      T === v.current && f(null);
    }
  }, P = (N) => A(N, () => n(N)), C = (N) => {
    l(N);
    try {
      localStorage.setItem(U0, N);
    } catch {
    }
    P(N);
  };
  return /* @__PURE__ */ S("div", { ref: g, className: "relative flex-1", children: [
    /* @__PURE__ */ S("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-on-accent has-[button:disabled:last-child]:bg-raised has-[button:disabled:last-child]:text-muted", children: [
      /* @__PURE__ */ S(
        "button",
        {
          type: "button",
          disabled: i || d !== null,
          title: o ? `Saves a 3MF to Downloads and opens it in ${o.name}` : void 0,
          onClick: () => {
            o ? A("slicer", o.open) : P(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ h(te, { name: "download" }),
            d ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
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
    c ? /* @__PURE__ */ S(
      W0,
      {
        ref: b,
        anchor: y,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ h("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: Zl(r) }) : null
          ] }),
          p ? /* @__PURE__ */ S("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ h("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ h("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ S(
            "div",
            {
              ref: x,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                _0.map((N) => {
                  const M = d === N.format, T = !o && a === N.format;
                  return /* @__PURE__ */ S(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": T || void 0,
                      onClick: () => C(N.format),
                      className: G(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        T && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ S("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ h("span", { className: "text-label text-ink", children: N.format.toUpperCase() }),
                          T ? /* @__PURE__ */ h(te, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          M ? /* @__PURE__ */ S("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
                /* @__PURE__ */ S(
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
                      /* @__PURE__ */ S("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ h("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        d === "gif" ? /* @__PURE__ */ S("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
function s8({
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
  }, [l, a]), /* @__PURE__ */ S(
    W0,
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
        /* @__PURE__ */ S("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
          /* @__PURE__ */ h("span", { children: "Print on" }),
          /* @__PURE__ */ h("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((u) => {
          const d = u.name === n;
          return /* @__PURE__ */ S(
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
                /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ h(te, { name: "check" }) : null }),
                /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: u.label }),
                u.name === i ? /* @__PURE__ */ h("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
              ]
            },
            u.name
          );
        }),
        /* @__PURE__ */ h("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ S(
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
        o ? /* @__PURE__ */ S(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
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
function H0({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ S(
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
const Wf = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", ri = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", qr = "text-caption text-muted";
function a8({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const a = Mh(), [l, c] = z("catalog"), [u, d] = z(""), [f, p] = z(null), [m, g] = z(""), [y, x] = z("256"), [b, v] = z("256"), [k, A] = z("256"), [P, C] = z(""), [N, M] = z(""), [T, I] = z(null);
  $(() => {
    const B = (U) => {
      U.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const F = Ot(() => {
    const B = u.trim().toLowerCase(), U = B ? e.filter(
      (ae) => ae.label.toLowerCase().includes(B) || ae.brand.toLowerCase().includes(B) || Wf(ae.bed).toLowerCase().includes(B)
    ) : e, _ = [], X = /* @__PURE__ */ new Map();
    for (const ae of U)
      X.has(ae.brand) || (X.set(ae.brand, []), _.push(ae.brand)), X.get(ae.brand).push(ae);
    return _.map((ae) => ({ brand: ae, rows: X.get(ae) }));
  }, [e, u]), V = (B) => {
    B && !m.trim() && g(B.trim()), I(null), c("custom");
  }, se = () => {
    if (!s) return;
    const B = m.trim();
    if (!B) {
      I("Give this printer a name.");
      return;
    }
    const U = [Number(y), Number(b), Number(k)];
    if (U.some((_) => !Number.isFinite(_) || _ < 10 || _ > 2e3)) {
      I("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    I(null), s({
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
        onClick: (B) => B.target === B.currentTarget && o(),
        children: /* @__PURE__ */ S(
          "div",
          {
            className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "Add a printer",
            children: [
              /* @__PURE__ */ h(
                H0,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ h(ts, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ S("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ S("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  s ? /* @__PURE__ */ h(
                    Va,
                    {
                      label: "Printer source",
                      options: [
                        { value: "catalog", label: "Catalog" },
                        { value: "custom", label: "Custom" }
                      ],
                      value: l,
                      onValueChange: (B) => {
                        I(null), c(B);
                      },
                      className: "shrink-0"
                    }
                  ) : null
                ] }),
                l === "catalog" ? /* @__PURE__ */ S("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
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
              l === "catalog" ? /* @__PURE__ */ S(q, { children: [
                /* @__PURE__ */ h("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: F.length === 0 ? /* @__PURE__ */ S("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                  /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                  s ? /* @__PURE__ */ S(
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
                ] }) : F.map((B) => /* @__PURE__ */ S("div", { className: "flex flex-col", children: [
                  /* @__PURE__ */ h("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: B.brand }),
                  B.rows.map((U) => {
                    const _ = f === U.name;
                    return /* @__PURE__ */ S(
                      "button",
                      {
                        type: "button",
                        disabled: n,
                        "aria-pressed": _,
                        onClick: () => p(U.name),
                        className: G(
                          "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                          _ ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                        ),
                        children: [
                          /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: _ ? /* @__PURE__ */ h(te, { name: "check" }) : null }),
                          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: U.label }),
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Wf(U.bed) })
                        ]
                      },
                      U.name
                    );
                  })
                ] }, B.brand)) }),
                ne ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ne }) : null,
                /* @__PURE__ */ S("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                  s ? /* @__PURE__ */ S("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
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
                  /* @__PURE__ */ h(Fe, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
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
              ] }) : /* @__PURE__ */ S(
                "form",
                {
                  className: "flex min-h-0 flex-1 flex-col",
                  onSubmit: (B) => {
                    B.preventDefault(), se();
                  },
                  children: [
                    /* @__PURE__ */ S("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: qr, children: "Printer name" }),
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
                      /* @__PURE__ */ S("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: qr, children: "Build volume (mm)" }),
                        /* @__PURE__ */ S("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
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
                          /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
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
                          /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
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
                      t && t.length > 0 ? /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: qr, children: "Preferred slicer" }),
                        /* @__PURE__ */ S(
                          "select",
                          {
                            name: "slicer-app",
                            className: ri,
                            value: N,
                            onChange: (B) => M(B.target.value),
                            children: [
                              /* @__PURE__ */ h("option", { value: "", children: "Automatic" }),
                              t.map((B) => /* @__PURE__ */ h("option", { value: B.name, children: B.label }, B.name))
                            ]
                          }
                        )
                      ] }) : null,
                      /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: qr, children: "Slicer machine profile (optional)" }),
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
                    /* @__PURE__ */ S("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ h(Fe, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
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
function PS(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -DS(e));
  return { lo: _f(Math.floor(n / r) * r, r), hi: _f(Math.ceil(i / r) * r, r), step: r };
}
function l8(e, t) {
  const n = PS(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function G0(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Xa = 25.4;
function po(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? G0(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Xa);
}
function wc(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Xa, s = i === "int" ? 1 : (t === "mm" ? 1 : Xa / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? Yo(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && po(l, t) === po(a(c), t),
    read: (l) => {
      const c = o(po(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function c8(e, t) {
  const n = wc(e);
  if (n) return n.read(t);
  const i = G0(t);
  return Number.isFinite(i) || K0(e) || Y0(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +po(t, "mm").toFixed(6);
}
function u8(e, t) {
  const n = e && wc(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function DS(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function _f(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const LS = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function q0(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : LS.has(e.kind);
}
function d8(e, t) {
  const n = {};
  for (const i of e) {
    if (!q0(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function f8(e, t, n, i) {
  const r = e.filter(q0), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const RS = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, K0 = (e) => e.kind === "int" && !RS.test(e.name);
function h8(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const IS = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, OS = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, VS = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function Y0(e) {
  const t = wc(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return VS.test(n) || n.endsWith("_mm") ? "mm" : IS.test(n) ? "°" : OS.test(n) ? "" : "mm";
}
const p8 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !K0(e) && ["mm", "in"].includes(Y0(e)), FS = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, m8 = (e) => Mt(FS(e)), zS = [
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
function X0(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const $S = zS.map(([e, t]) => ({ name: e, at: X0(t) }));
function g8(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = X0(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return $S.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const BS = "" + new URL("nurb-lockup.svg", import.meta.url).href, jS = "" + new URL("nurb-mark-16.svg", import.meta.url).href, WS = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, _S = "" + new URL("nurb-mark-small.svg", import.meta.url).href, US = "" + new URL("favicon.svg", import.meta.url).href, HS = "" + new URL("auth-plane.svg", import.meta.url).href, GS = "" + new URL("ghost-bracket.svg", import.meta.url).href, qS = "" + new URL("404-squiggle.svg", import.meta.url).href, bc = { lockup: BS, mark: jS, markOutline: WS, markSmall: _S, favicon: US, authPlane: HS, ghostBracket: GS, squiggle: qS }, vc = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Gi = 240, Kr = 148;
function un(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Z0({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((T) => T / s), c = [
    un(0, 0, 0),
    un(o, 0, 0),
    un(o, a, 0),
    un(0, a, 0),
    un(0, 0, l),
    un(o, 0, l),
    un(o, a, l),
    un(0, a, l)
  ], u = c.map((T) => T[0]), d = c.map((T) => T[1]), f = Math.min(...u), p = Math.max(...u), m = Math.min(...d), g = Math.max(...d), y = Math.min((Gi - 60) / (p - f), (Kr - 40) / (g - m)), x = Gi / 2 - (f + p) / 2 * y, b = Kr / 2 - (m + g) / 2 * y, v = (T) => `${(c[T][0] * y + x).toFixed(1)},${(c[T][1] * y + b).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, A = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, P = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = Gi / 2, N = Math.max(...c.map((T) => T[1])) * y + b + 6, M = (p - f) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${Gi} ${Kr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ S("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: k }),
    /* @__PURE__ */ h("polygon", { points: A }),
    /* @__PURE__ */ h("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ S("svg", { viewBox: `0 0 ${Gi} ${Kr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: C, cy: N, rx: M, ry: M * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ S("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Q0 = he.out, J0 = 2.5, Yr = 20, KS = 10;
function YS({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = z(0), [s, o] = z("idle"), a = O("idle"), l = O(!1), c = O(0), u = O(0), d = O(0), f = O(null), p = O(e);
  p.current = e;
  const m = De((v) => {
    a.current = v, o(v);
  }, []), g = De(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), m("idle");
  }, [m]), y = De(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = v ?? null, l.current = !0, m("holding"), Ti("press"), d.current)) return;
      u.current = performance.now();
      const k = (A) => {
        const P = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? P : -P * J0, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(Yr), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(Yr, Math.floor(c.current / t * Yr));
        r((N) => N === C ? N : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, m]
  ), x = De(() => {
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
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > KS && x();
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
  }, phase: s, progress: i / Yr, reset: g };
}
function XS({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = YS({ onConfirm: i, holdMs: n, disabled: s }), u = Ae(), d = Ct(), f = l === "committed", p = Math.round(n / 100) / 10, m = No(0), g = so(m, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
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
    const x = Mi(m, 0, { duration: n * y / J0 / 1e3, ease: Q0 });
    return () => x.stop();
  }, [l, n, u, m]), /* @__PURE__ */ S(
    Fe,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(Uf, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(Uf, { committed: f, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ S("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f ? t : "" })
      ]
    }
  );
}
function Uf({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: Q0 };
  return /* @__PURE__ */ S("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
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
    /* @__PURE__ */ S(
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
function y8({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = Mh(), a = O(null);
  return $(() => {
    a.current?.focus();
  }, []), /* @__PURE__ */ S(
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
        /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ h("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ S("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ h(Fe, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ h(XS, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(Fe, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const ZS = F0.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function x8({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: ZS }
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
const QS = he.out, JS = { duration: 0 }, eA = typeof window > "u" ? $ : it;
function tA({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = O(null), [r, s] = z({ status: "loading", instant: !1 }), o = O(t);
  o.current = t;
  const a = O(n);
  return a.current = n, eA(() => {
    const l = i.current, c = (m, g) => s((y) => y.status === m && y.instant === g ? y : { status: m, instant: g });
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
function nA({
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
  const d = Ae() === !0, { ref: f, status: p, instant: m } = tA({ src: e, onReady: l, onError: c }), g = p === "ready", y = d || m, x = y ? JS : { duration: Q.arrive, ease: QS };
  return /* @__PURE__ */ S(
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
              y ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: x
          }
        ),
        p === "error" ? /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ h(te, { name: "image" }) }) : null
      ]
    }
  );
}
const iA = he.out;
function kc({ draw: e = !1, size: t = 12, className: n }) {
  const i = Ae() === !0;
  return /* @__PURE__ */ h("svg", { "aria-hidden": !0, "data-drawn": e && !i ? "" : void 0, width: t, height: t, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: n, children: /* @__PURE__ */ h(K.path, { d: "m1.76,7.004l2.25,3L10.24,1.746", initial: e && !i ? { pathLength: 0 } : !1, animate: { pathLength: 1 }, transition: { duration: Q.arrive, ease: iA } }) });
}
const rA = [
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
], oA = [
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
], sA = 0.12, aA = 0.05;
function lA(e) {
  if (e?.length !== 3) return null;
  const t = [...e].sort((o, a) => a - o), n = ([, ...o]) => Math.max(...o.map((a, l) => Math.abs(t[l] - a) / a)), i = (o, a) => o.filter((l) => n(l) <= a).sort((l, c) => n(l) - n(c))[0]?.[0], r = i(rA, sA);
  if (r) return `About as big as ${r}`;
  const s = i(oA, aA);
  return s ? `About as long as ${s}` : null;
}
const Hf = 3e4;
function cA(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = z(() => Date.now());
  return $(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + Hf - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Hf : !1;
}
const eg = (e) => e ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2";
function tg({ says: e, seen: t }) {
  return /* @__PURE__ */ S("span", { title: e, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${t ? "text-ink" : ""}`, children: [
    t ? /* @__PURE__ */ h(te, { name: "eye", className: "shrink-0" }) : null,
    /* @__PURE__ */ h("span", { className: "truncate", children: e })
  ] });
}
function w8({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = ym(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = gm(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = cA(c, e.buildingSince), [f, p] = z(e.status !== "built");
  $(() => {
    e.status !== "built" && p(!0);
  }, [e.status]);
  const m = e.pieces ? null : lA(e.bbox), g = h0(), y = wh(), x = e.thumbnailUrl && y ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ S(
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
                nA,
                {
                  src: x,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(Z0, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          fc,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ S("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(uA, { name: e.name, onDone: (b) => r?.(b) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ h("span", { className: "text-warn", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : c ? /* @__PURE__ */ h(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : e.status === "built" && e.printed === void 0 ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(kc, { draw: f }) }) : null
          ] }),
          /* @__PURE__ */ S("div", { className: "text-caption relative text-muted normal-case", children: [
            /* @__PURE__ */ h("p", { className: `truncate transition-opacity ${m ? "group-focus-within:opacity-0 group-hover:opacity-0" : ""}`, children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " }),
            m ? /* @__PURE__ */ h("p", { className: "absolute inset-0 truncate opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100", children: m }) : null
          ] })
        ] }),
        /* @__PURE__ */ S("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${eg(!!e.mark && !l)}`, children: [
          e.printed !== void 0 && !u && !l ? /* @__PURE__ */ S("span", { className: `flex items-center gap-1.5 normal-case ${e.printed ? "text-pass" : ""}`, children: [
            e.printed ? /* @__PURE__ */ h(te, { name: "check" }) : null,
            e.printed ? "Printed" : "Not printed"
          ] }) : u ? /* @__PURE__ */ S("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ h(tg, { ...e.mark }) : /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u || e.printed !== void 0 ? "" : Zl(e.revision)) })
        ] })
      ]
    }
  );
}
function uA({ name: e, onDone: t }) {
  const [n, i] = z(e), r = O(!1), s = (o) => {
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
function b8({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = h0(), r = wh(), s = gm(e.builtAt), o = e.pictures.slice(0, 4), { system: a } = e, l = a?.parts ?? e.parts;
  return /* @__PURE__ */ S("div", { onContextMenu: (c) => i.open(c, n), className: "chrome group relative", children: [
    i.menu,
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ S("div", { className: "relative flex h-full flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
          className: G(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ h("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ h(te, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...o, ...o.length === 3 ? [null] : []].map((c, u) => /* @__PURE__ */ h("div", { className: "min-h-0 bg-ground", children: c ? c.thumbnailUrl ? /* @__PURE__ */ h(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${c.thumbnailUrl}&theme=dark` : c.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ h(Z0, { bbox: c.bbox, ghost: !c.bbox, className: "size-full" }) : null }, u))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        fc,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ S("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ h("span", { className: "text-muted", children: /* @__PURE__ */ h(te, { name: "folder" }) }),
          /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ h("p", { className: "text-caption truncate text-muted normal-case", children: a ? a.says : `${l} ${l === 1 ? "part" : "parts"}` })
      ] }),
      /* @__PURE__ */ S("div", { className: G("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", eg(!!e.mark)), children: [
        /* @__PURE__ */ S("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : a ? `${l} ${l === 1 ? "part" : "parts"}${a.printed ? `, ${a.printed} printed` : ""}` : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        e.mark ? /* @__PURE__ */ h(tg, { ...e.mark }) : /* @__PURE__ */ h("span", { children: a ? "System" : "Project" })
      ] })
    ] })
  ] });
}
function v8({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ S("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: vc(bc.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(Fe, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(Fe, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function k8({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ S("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: vc(bc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const dA = 300, ng = "nurb.odd-drawer", Gf = 40, ig = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function fA() {
  try {
    return localStorage.getItem(ng) !== ig();
  } catch {
    return !1;
  }
}
function M8({ query: e, onAsk: t }) {
  const [n, i] = z(null), [r] = z(fA), s = n !== null;
  $(() => {
    const l = setTimeout(() => i(e.trim()), dA);
    return () => clearTimeout(l);
  }, [e]), $(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(ng, ig());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > Gf ? `${o.slice(0, Gf).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ h(hA, {}) : null,
    /* @__PURE__ */ S("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ h(Fe, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ S("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const hn = "#2B3748", rg = "#CBD3DE", Xr = "#8E6D3C", qf = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function Zr({ shaft: e, head: [t, n], slot: i, color: r = rg }) {
  return /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: hn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: hn }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: hn, strokeWidth: "0.9" }) : null
  ] });
}
function hA() {
  return /* @__PURE__ */ S("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ S("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: Xr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(Zr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(Zr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: hn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: rg, stroke: hn }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: Xr, stroke: hn }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: hn }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: Xr, stroke: hn }),
    /* @__PURE__ */ h("path", { d: qf, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: qf, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: Xr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(Zr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(Zr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
    /* @__PURE__ */ S("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "16.6,36.8 115.3,83.7 111.5,85.5 12.8,38.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "180.8,48.9 184.6,50.7 115.3,83.7 111.5,81.9", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "12.8,56.8 111.5,103.7 111.5,85.5 12.8,38.6", fill: "#D5AC6C" }),
      /* @__PURE__ */ h("polygon", { points: "184.6,68.9 111.5,103.7 111.5,85.5 184.6,50.7", fill: "#B28B4E" })
    ] }),
    /* @__PURE__ */ S("g", { stroke: "#A32409", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "49.4,61.2 73.3,72.5 67.5,75.2 43.7,63.9", fill: "#FF7050" }),
      /* @__PURE__ */ h("polygon", { points: "43.7,71.8 67.5,83.1 67.5,75.2 43.7,63.9", fill: "#F0421F" }),
      /* @__PURE__ */ h("polygon", { points: "73.3,80.4 67.5,83.1 67.5,75.2 73.3,72.5", fill: "#C42D12" })
    ] })
  ] });
}
function S8({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ S(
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
function pA({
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
function A8({ children: e, className: t }) {
  return /* @__PURE__ */ h(pA, { className: G("items-center justify-center", t), children: e });
}
const Kf = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, og = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function sg(e, t) {
  return og.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const T8 = (e, t) => og.has(e.kind) && sg(e, t), mA = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function gA({ count: e, used: t = !1, done: n = !1 }) {
  return n ? /* @__PURE__ */ S("span", { title: "All used", className: "flex h-[18px] shrink-0 items-center text-pass", children: [
    /* @__PURE__ */ h(kc, { draw: !0 }),
    /* @__PURE__ */ h("span", { className: "sr-only", children: "All used" })
  ] }) : e ? /* @__PURE__ */ S("span", { className: `text-label shrink-0 text-ink ${t ? "font-semibold" : ""}`, children: [
    "×",
    e
  ] }) : null;
}
function C8({ items: e, saved: t, onManage: n, plain: i, using: r, done: s, places: o }) {
  return /* @__PURE__ */ S("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((a) => {
      const l = !!t?.length && !sg(a, t);
      return /* @__PURE__ */ S("li", { "aria-current": r?.includes(a.name) ? "step" : void 0, className: i ? mA(!!r?.includes(a.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: a.kind === "oring" ? { border: `2px solid ${Kf.oring}` } : { backgroundColor: Kf[a.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ S("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ h("span", { className: "text-[13px] leading-[18px]", children: a.name }),
          a.note ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: a.note }) : null,
          o?.[a.name] ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: o[a.name] }) : null,
          l ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        i ? /* @__PURE__ */ h(gA, { count: a.count, used: r?.includes(a.name), done: s?.includes(a.name) }) : /* @__PURE__ */ S("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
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
function N8(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function E8({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ S(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ S(q, { children: [
          /* @__PURE__ */ h("div", { className: r ? "min-w-12 flex-1" : "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function P8() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function yA({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center px-4", t), children: e });
}
function D8({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(yA, { className: n, children: /* @__PURE__ */ S("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function L8({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center gap-1 px-3", t), children: e });
}
const xA = tn(null);
function R8({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Le(xA);
  return /* @__PURE__ */ S("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      H0,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ S("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(ts, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const wA = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function I8({ hand: e, problem: t, print: n, actions: i, after: r, beside: s, printRef: o, handRef: a, besideRef: l }) {
  return /* @__PURE__ */ S("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col justify-end gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: a, "aria-label": "Change by hand", className: "panel mb-auto flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    s ? /* @__PURE__ */ h("div", { ref: l, className: "flex w-full shrink-0 flex-col gap-4 empty:hidden", children: s }) : null,
    /* @__PURE__ */ S("section", { ref: o, "aria-label": "Print", className: `panel min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ S("div", { className: "min-h-0 overflow-y-auto", style: wA, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null,
      i ? r : null
    ] })
  ] });
}
function O8({ children: e, plain: t }) {
  return /* @__PURE__ */ S("div", { className: "panel flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const Yf = he.out;
function V8({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(st, { children: e ? /* @__PURE__ */ h(bA, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function bA({ expected: e, label: t, onStop: n }) {
  const i = Ae(), [r] = z(() => performance.now()), [s, o] = z(0), [a, l] = z(!1);
  return $(() => {
    const c = setInterval(() => o((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ S(
    K.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: Yf, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: Yf },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Ri(s) }),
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
const vA = he.out, kA = he.inOut, fn = 31, mo = 226, Za = mo - fn, MA = 700, SA = 7;
function AA(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Za / e * i >= SA) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: fn - 1 + (r + 1) * n * Za / e, long: (r + 1) % 5 === 0 }));
}
function TA({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = Ae() === !0, o = Ct(), a = No(fn), l = No(0), c = O(r);
  c.current = r;
  const [u, d] = z(t), f = fn + Za * Math.min(1, Math.max(0, e / t)), p = O({ to: f, total: t });
  p.current = { to: f, total: t };
  const m = O(fn), g = O(void 0);
  $(() => {
    if (i) return;
    const v = (k) => {
      clearTimeout(g.current), g.current = void 0, m.current = p.current.to, d(p.current.total), s ? a.jump(m.current) : Mi(a, m.current, k ? { duration: Q.arrive, ease: kA } : { duration: Q.settle, ease: vA });
    };
    f >= m.current ? v(!1) : g.current ??= setTimeout(() => v(!0), MA);
  }, [f, t, i, s]), $(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), $(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, m.current = fn, s) return c.current?.();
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
  }, [i, s]);
  const y = so(a, (v) => Math.min(v + 4, mo)), x = so(a, (v) => Math.max(0, v - 24)), b = so(a, (v) => v > fn + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ S("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ S("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(K.line, { x1: y, x2: mo, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${mo} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: o, children: /* @__PURE__ */ h(K.rect, { x: "24", y: "0", width: x, height: "30" }) }),
    /* @__PURE__ */ S(K.g, { style: { opacity: b }, children: [
      /* @__PURE__ */ h(K.rect, { x: "24", y: "17", width: x, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: AA(u).map(({ at: v, long: k }) => `M${v.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
    ] }),
    /* @__PURE__ */ S(K.g, { style: { x: a }, children: [
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#2B3748", strokeWidth: "3.4" }),
      /* @__PURE__ */ h("path", { d: "M0 16V28.5", stroke: "#CBD3DE", strokeWidth: "1.4" })
    ] }),
    /* @__PURE__ */ S(K.g, { style: { x: l }, stroke: "#A32409", strokeWidth: "1.1", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("path", { d: "M1 8.5A7 7 0 0 1 8 1.5H20A9 9 0 0 1 29 10.5V27.5H3A2 2 0 0 1 1 25.5Z", fill: "#F0421F" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "7", fill: "#FF7050" }),
      /* @__PURE__ */ h("circle", { cx: "14.5", cy: "14", r: "2", fill: "#A32409", stroke: "none" })
    ] })
  ] }) });
}
const CA = 12, NA = 700;
function F8({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(st, { children: e ? /* @__PURE__ */ h(EA, { ...t }, "waiting") : null });
}
function EA({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = ql(), [a] = z(() => performance.now()), [l, c] = z(0);
  $(() => {
    const b = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(b);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = z(null), [p, m] = z(!1);
  $(() => {
    if (u)
      return f({ done: n, total: i }), m(!1);
    const b = setTimeout(() => m(!0), NA);
    return () => clearTimeout(b);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, y = O(!1), x = () => {
    if (!s) return o();
    y.current = !0, f(null);
  };
  return $(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ S("div", { "aria-hidden": s ? void 0 : !0, className: G("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: vc(bc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ S("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ S("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ S("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(TA, { ...g, label: e, over: !s || p && !u, onGone: x }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ S(K.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Q.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Ri(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= CA ? r : null })
    ] })
  ] });
}
const ag = he.out, PA = 3e3;
function z8({ on: e }) {
  const t = Ae();
  return /* @__PURE__ */ h(st, { children: e ? /* @__PURE__ */ h(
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
function $8({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = Ae(), a = O(e), [l, c] = z(!1), [u, d] = z(!1), f = u || r;
  $(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), PA);
    return () => clearTimeout(y);
  }, [e]);
  const p = e ? "working" : l ? "finished" : null, m = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Q.settle, ease: ag }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(st, { mode: "popLayout", initial: !1, children: p ? /* @__PURE__ */ h(
    K.div,
    {
      ...m,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: p === "working" ? /* @__PURE__ */ S(q, { children: [
        /* @__PURE__ */ h(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ S("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
          e,
          " is working"
        ] }),
        t ? /* @__PURE__ */ S(q, { children: [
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
        s ? /* @__PURE__ */ S(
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
      ] }) : /* @__PURE__ */ S(q, { children: [
        /* @__PURE__ */ h(kc, { draw: !0, className: "text-pass" }),
        /* @__PURE__ */ h("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    p
  ) : null }) });
}
const DA = he.out;
function B8({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = Ae() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ S(
    K.div,
    {
      ...o,
      transition: { duration: s ? 0 : Q.settle, ease: DA },
      className: G("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ S("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ S("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ S("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ h(Fe, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(Fe, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const LA = he.out, RA = { duration: Q.settle, ease: LA }, IA = { duration: 0 };
function OA({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = z("idle"), r = O("idle"), s = O(0), o = O(null), a = O(!0), l = O(e);
  l.current = e;
  const c = De(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), u = De(() => {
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
  return $(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: u, pending: n === "pending" };
}
function VA({ still: e }) {
  return /* @__PURE__ */ S(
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
function Xf({ d: e, extra: t }) {
  return /* @__PURE__ */ S(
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
function j8({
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
  const c = Ae(), { status: u, run: d, pending: f } = OA({ action: r, resetAfter: s }), p = c ? IA : RA, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(VA, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(Xf, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(Xf, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((y) => y.key === u) ?? m[0];
  return /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h(
      Fe,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (Ti("press"), d());
        },
        children: /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((y) => /* @__PURE__ */ S(
          K.span,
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
const Zf = he.out;
function FA(e, t = 900) {
  const [n, i] = z({ direction: null, from: e, changeId: 0, flashing: !1 }), r = O(e), s = O(null);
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
function W8({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = FA(e, i), l = Ae(), c = t ? t(e) : String(e), [u, d] = z(c);
  $(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const f = { duration: l ? 0 : Q.settle, ease: Zf }, p = { duration: l ? 0 : Q.tick * 2, ease: Zf };
  return /* @__PURE__ */ S(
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(st, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(st, { initial: !1, children: o && s ? /* @__PURE__ */ h(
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
const zA = he.out, Qf = [100, 93, 97, 88, 95, 91];
function $A(e, t) {
  return t > 1 && e === t - 1 ? 62 : Qf[(e * 7 + 3) % Qf.length];
}
function BA({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = z(!1), s = O(0);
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
function _8({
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
  const { showSkeleton: c } = BA({ loading: e, delay: s, minVisible: o }), u = Ae(), d = O(null), f = O(null), [p, m] = z(!1), g = r ?? n * i, y = { duration: u ? 0 : Q.settle, ease: zA };
  return $(() => {
    const x = d.current;
    if (!x || typeof ResizeObserver > "u") return;
    const b = () => m(x.scrollHeight - x.clientHeight > 1);
    b();
    const v = new ResizeObserver(b);
    return v.observe(x), f.current && v.observe(f.current), () => v.disconnect();
  }, []), /* @__PURE__ */ S(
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
            transition: y,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ h(st, { initial: !1, children: c ? /* @__PURE__ */ h(
          K.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (x, b) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${$A(b, n)}%` } }) }, b))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Jf = he.out, eh = 0.35, jA = 2200;
function U8({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = Ae(), l = Ct(), [c, u] = z(0), d = e === null;
  $(() => {
    if (!d || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function A() {
      const P = eh * (1 - Math.exp(-(performance.now() - v) / jA));
      u((C) => Math.max(C, P)), eh - P > 2e-3 && (k = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, f), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), y = !d && m >= 1, x = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, b = { duration: a ? 0 : Q.settle, ease: Jf };
  return /* @__PURE__ */ S("div", { className: G("w-full", o), children: [
    /* @__PURE__ */ S("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ h("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ S("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ h(
          K.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: b,
            children: r
          }
        ),
        /* @__PURE__ */ S(
          K.span,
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
          K.span,
          {
            "data-lit": k < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: k < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: Jf }
          },
          k
        )) }) : /* @__PURE__ */ h(
          K.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: b
          }
        )
      }
    ),
    /* @__PURE__ */ h("span", { "aria-live": "polite", className: "sr-only", children: y ? s : d ? r : "" })
  ] });
}
const ea = he.out, th = { duration: 0 }, nh = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function WA({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = z(t), o = e ?? r, a = O(n);
  a.current = n;
  const l = O(i);
  l.current = i;
  const c = De((m) => {
    s(m), a.current?.(m);
  }, []), u = De(() => c("folded"), [c]), d = De(() => c("open"), [c]), f = De(() => c(o === "open" ? "folded" : "open"), [c, o]), p = De(() => {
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
function H8({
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
  const f = Ae() === !0, p = Ct(), m = `${p}-body`, g = `${p}-title`, { state: y, open: x, dismissed: b, toggle: v, fold: k, dismiss: A } = WA({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: f ? 0 : Q.settle, ease: ea };
  return /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h(
      K.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: b ? 0 : "auto", opacity: b ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ S(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: G("rounded-[12px] border", nh[r].surface, d),
            children: [
              /* @__PURE__ */ S("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0", nh[r].mark), children: /* @__PURE__ */ h(te, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ S(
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
                        K.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: x ? 180 : 0 },
                          transition: f ? th : { duration: Q.tick, ease: ea },
                          children: /* @__PURE__ */ h(te, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(ts, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              P ? /* @__PURE__ */ h(
                K.div,
                {
                  id: m,
                  inert: !x,
                  initial: !1,
                  animate: { height: x ? "auto" : 0, opacity: x ? 1 : 0 },
                  transition: f ? th : { height: C, opacity: { duration: Q.tick, ease: ea, delay: x ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ S("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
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
const _A = he.out, lg = { duration: 0 }, UA = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function G8({ linger: e = 2e3 } = {}) {
  const [t, n] = z(null), i = O(0), r = O(null), s = De(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = De(
    (d) => {
      s(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [s]
  ), a = De((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = De(() => {
    s(), n(null);
  }, [s]), c = De(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), u = De(
    (d) => {
      s(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [s]
  );
  return $(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function q8({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = Ae() === !0, s = HA(e, r ? 0 : Q.settle * 1e3), o = !e && s !== null, [a, l] = z(""), c = O(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
  return $(() => {
    if (!e) return;
    const d = `${e.id}:${u}`;
    c.current.has(d) || (c.current.add(d), l(
      u === "working" ? `${e.title} started.` : u === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, u]), /* @__PURE__ */ S("div", { role: "region", "aria-label": n, className: G("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ S(
      K.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? lg : { duration: Q.settle, ease: _A },
        style: { transformOrigin: "50% 0%" },
        className: G(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(GA, { tone: u, reduced: r }),
          /* @__PURE__ */ S("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ h("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ h(
              "span",
              {
                className: G(
                  "block",
                  u === "fail" ? "text-[12px] leading-4 break-words text-ink-soft" : "text-caption truncate text-muted"
                ),
                children: s.detail
              }
            ) : null
          ] }),
          t && u !== "working" ? /* @__PURE__ */ h(ts, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function HA(e, t) {
  const [n, i] = z(e);
  return e && e !== n && i(e), $(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function GA({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(te, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : /* @__PURE__ */ h(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? lg : UA,
      children: /* @__PURE__ */ h(te, { name: "loader" })
    }
  );
}
const qA = he.out, ih = { duration: 0 }, KA = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function K8({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = KA,
  className: r
}) {
  const s = Ae() === !0, [o, a] = z(0);
  $(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const u = setTimeout(() => a(e), 700);
    return () => clearTimeout(u);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ S(
    "div",
    {
      className: G(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ h(st, { initial: !1, children: e > 0 ? /* @__PURE__ */ S(
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: ih } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? ih : { duration: Q.settle, ease: qA },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ h(te, { name: "arrow-up" }) }),
              /* @__PURE__ */ h("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const cg = he.out, pi = { duration: 0 };
function YA({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function XA({ reduced: e }) {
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
function ZA() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function QA({ reduced: e }) {
  return /* @__PURE__ */ S(
    K.svg,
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
const JA = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function Y8({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = YA({ steps: e, current: t, failed: n }), l = Ae() === !0, [c, u] = z("");
  $(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Q.settle, ease: cg };
  return /* @__PURE__ */ S("div", { className: G("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ S(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ h("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ h(st, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pi },
              transition: d,
              children: /* @__PURE__ */ h(XA, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pi },
              transition: d,
              children: /* @__PURE__ */ h(ZA, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pi },
              transition: d,
              children: /* @__PURE__ */ h(QA, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: pi },
              transition: pi
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ h("span", { className: G("text-caption min-w-0 flex-1 truncate transition-colors", JA[f.status]), children: f.label }),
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
const e7 = he.out, ug = /-?\d*\.?\d+/g, t7 = "12", n7 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function i7(e) {
  const t = e.match(ug);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function r7(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(ug, t7);
    return { key: s, d: l, visible: !i7(l) };
  });
}
function X8({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = n7[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ot(() => r7(o, a), [o, a]), u = Ae() ? { duration: 0 } : { duration: Q.settle, ease: e7 };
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
const dg = he.out;
function o7({ value: e }) {
  const t = Ae() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(st, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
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
function Z8({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = z(0), s = O(!1), o = e.length;
  $(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, Ti("scan"));
  }, [o]);
  const a = Ql(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((p) => p + 1), t(l.id, f);
  };
  return /* @__PURE__ */ S("div", { className: G("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ S("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ S("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(o7, { value: u }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ S("span", { className: "sr-only", children: [
        "Question ",
        u,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ h(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(st, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ S(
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
          /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ h(Fe, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const s7 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function a7(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function rh(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(s7);
  if (!n) return t;
  for (const i of a7(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function l7(e, t) {
  const n = rh(e), i = rh(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function c7(e, t) {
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
function u7(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const oh = 12;
function Q8({ input: e, className: t }) {
  const [n, i] = z(null), [r, s] = z(!1), o = Ql(n !== null), a = u7(e), l = a?.before !== void 0 ? l7(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = c7(a.before ?? "", a.after), d = r ? u : u.slice(0, oh);
  return /* @__PURE__ */ S("div", { className: G("flex flex-col gap-1.5", t), children: [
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
    /* @__PURE__ */ h(K.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ S("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((f, p) => /* @__PURE__ */ S(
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
      !r && u.length > oh ? /* @__PURE__ */ h(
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
const fg = he.out;
function J8({ active: e, label: t = "Drop the photo here" }) {
  const n = Ae() === !0;
  return /* @__PURE__ */ h(st, { initial: !1, children: e ? /* @__PURE__ */ h(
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
function eT({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = z(0), o = Ae() === !0;
  return $(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(st, { initial: !1, children: /* @__PURE__ */ h(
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
function tT(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Uk as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  a8 as AddPrinterDialog,
  Z8 as ApprovalCard,
  V7 as AssistantMarkdown,
  nA as BlurUpImage,
  O7 as BuildCard,
  Fe as Button,
  R8 as ChatPanel,
  H8 as CollapsibleBanner,
  y8 as ConfirmDialog,
  eT as CyclingPlaceholder,
  W7 as DesignsCard,
  kc as DrawnCheck,
  J8 as DropHint,
  Q8 as EditChips,
  k8 as EmptyProject,
  v8 as EmptyShelf,
  o8 as ExportMenu,
  W0 as Floating,
  E8 as FloatingHeader,
  xA as FoldChatContext,
  C8 as HardwareList,
  yA as HeaderCell,
  P8 as HeaderDivider,
  L8 as HeaderIcons,
  D8 as HeaderStack,
  XS as HoldToConfirm,
  te as Icon,
  ts as IconButton,
  X8 as IconMorph,
  Z0 as IsoBox,
  q8 as LiveActivity,
  j8 as LoadingButton,
  x8 as Lockup,
  B7 as MeasurementCard,
  fc as Menu,
  Gk as MessageLink,
  Hk as MessageLinks,
  K8 as NewItemsPill,
  M8 as NothingMatches,
  H7 as PRINTER,
  H0 as PanelStrip,
  w8 as PartCard,
  I8 as PartRail,
  r8 as PartSize,
  gA as PlainCount,
  s8 as PrinterMenu,
  U8 as ProgressBar,
  b8 as ProjectCard,
  Va as SegmentedControl,
  U7 as SizeCard,
  _8 as SkeletonSwap,
  $7 as SpecCard,
  S8 as Stage,
  V8 as StageBuilding,
  pA as StageColumn,
  A8 as StageEmpty,
  O8 as StageNotice,
  F8 as StageWaiting,
  $8 as StageWorking,
  Y6 as StepStage,
  Y8 as TaskSteps,
  lS as Thing,
  bm as ToolStepCard,
  hv as ToolStepGroup,
  Zk as UnitContext,
  B8 as UpdateCard,
  W8 as ValueFlash,
  J7 as ViewerIsland,
  z8 as WorkingFrame,
  _7 as askedSizes,
  Wf as bedLine,
  bc as brand,
  n8 as canMakeVideo,
  c7 as changedLines,
  i3 as changedSize,
  mm as clock,
  g8 as colorName,
  h8 as countName,
  Ti as cue,
  f8 as currentVariant,
  DS as decimals,
  l7 as diffDefaults,
  t3 as dimensionSource,
  d8 as dirtyValues,
  Q as duration,
  he as ease,
  Ri as elapsedLabel,
  ym as formatBbox,
  t8 as handOn,
  po as heardMm,
  Yo as inches,
  I7 as initials,
  K0 as isCount,
  Ht as isDark,
  p8 as isLength,
  rh as keywordDefaults,
  i8 as makeVideo,
  dM as motionUnit,
  E7 as onSelection,
  T8 as owned,
  m8 as paramWords,
  F7 as partInside,
  oc as partWords,
  tT as photoDescription,
  mA as plainRow,
  K7 as playedTracks,
  X7 as plug,
  q7 as pulledColors,
  l8 as rangeFor,
  c8 as readSize,
  S7 as readSoundPrefs,
  v1 as readThemeChoice,
  gm as relativeTime,
  Zl as rev,
  wc as saidIn,
  A7 as setSoundEnabled,
  T7 as setSoundVolume,
  C7 as setThemeChoice,
  j7 as settledDesigns,
  ov as sizeIn,
  z7 as sizeName,
  u8 as sizeSaid,
  u7 as sourceEdit,
  R7 as stackLabel,
  e8 as stageFor,
  P7 as startSelecting,
  N7 as startTheme,
  Z7 as steer,
  Q7 as step,
  _f as tidy,
  Y7 as timed,
  G7 as toolUnits,
  N8 as totalHardware,
  G0 as typedNumber,
  Y0 as unitOf,
  OA as useAsyncAction,
  Ql as useAutoHeight,
  f0 as useBeside,
  tA as useBlurUpImage,
  WA as useCollapsibleBanner,
  h0 as useContextMenu,
  D7 as useCopyToClipboard,
  YS as useHoldToConfirm,
  wh as useIsDark,
  G8 as useLiveActivity,
  Mh as useModal,
  es as useSizeSaid,
  BA as useSkeletonSwap,
  YA as useTaskSteps,
  Qk as useUnit,
  FA as useValueFlash,
  AS as videoOf,
  Mt as words
};
