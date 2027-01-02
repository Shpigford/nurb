import * as Vs from "react";
import { useSyncExternalStore as hg, useRef as O, useLayoutEffect as tt, useState as z, useEffect as $, useCallback as Ee, createContext as en, useId as Tt, useContext as De, useInsertionEffect as Ka, useMemo as It, Children as pg, isValidElement as mg, Fragment as Ya, createElement as gg, forwardRef as Xa, Component as yg, useImperativeHandle as th } from "react";
import { jsx as h, jsxs as S, Fragment as q } from "react/jsx-runtime";
import G from "clsx";
import xg from "react-markdown";
import { MathUtils as Le, Float32BufferAttribute as Za, Mesh as ae, Ray as wg, Matrix4 as it, Vector3 as D, Group as xe, MeshStandardMaterial as Bn, MeshBasicMaterial as Te, GreaterDepth as nh, DoubleSide as kt, BufferGeometry as Ot, Quaternion as Mt, IncrementWrapStencilOp as eo, BackSide as bg, AlwaysStencilFunc as vg, DecrementWrapStencilOp as to, FrontSide as kg, Color as Ae, LineBasicMaterial as Bt, BufferAttribute as ct, PlaneGeometry as pr, BoxGeometry as Qa, SphereGeometry as Pi, LineSegments as Mi, EdgesGeometry as Ja, Box3 as Oe, Frustum as Mg, SRGBColorSpace as el, Vector2 as St, Triangle as ih, Euler as Zo, RingGeometry as Sg, CylinderGeometry as Ag, LatheGeometry as Tg, CanvasTexture as Cg, WebGLRenderTarget as Ng, Scene as hs, OrthographicCamera as Pg, ShaderMaterial as rh, TextureLoader as Eg, CatmullRomCurve3 as sh, TubeGeometry as oh, ExtrudeGeometry as Dg, ShapeGeometry as ah, Shape as lh, Plane as tl, DirectionalLight as Lg, ShadowMaterial as Rg, AmbientLight as Ig, NeutralToneMapping as Og, PCFShadowMap as Vg, PMREMGenerator as Fg, WebGLRenderer as zg, ReplaceStencilOp as no, NotEqualStencilFunc as $g, PerspectiveCamera as ch, Raycaster as Bg, Box2 as jg, Sphere as Wg, InstancedMesh as _g, MeshLambertMaterial as Ug } from "three";
import { LineMaterial as mn } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as At } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as gn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as Hg } from "three/addons/controls/OrbitControls.js";
import { createPortal as nl } from "react-dom";
import { GLTFLoader as Vc } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as Gg } from "three/addons/environments/RoomEnvironment.js";
const uh = {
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
function qg(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(uh, e);
}
const il = 0.05, Kg = 0.05, Yg = 1e-3, Xg = 4;
function Zg(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + il);
}
function Qg(e, t, n, i) {
  const r = n.attack + n.decay + il, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let d = 0; d < o; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function Jg(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function e1(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + il));
}
function t1(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Yg) / Math.log(e.feedback)));
}
let io = null;
function n1(e) {
  if (io)
    return io;
  const t = e.createGain();
  t.gain.value = Xg;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), io = t, t;
}
function Fc(e, t, n) {
  const i = e.currentTime, r = n1(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Jg(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Zg(e, o, l, c) : Qg(e, o, l, c);
  }
  const a = (e1(t) + t1(t.shimmer) + Kg) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Dr = null, Qo = !0, Jo = 1;
function dh(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function i1(e) {
  typeof e == "boolean" && (Qo = e);
}
function r1(e) {
  Jo = dh(e, Jo);
}
function s1() {
  if (Dr)
    return Dr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Dr = new e();
  } catch {
    return null;
  }
  return Dr;
}
function o1(e = "chime", t) {
  if (!Qo || !qg(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Jo * dh(t?.volume, 1);
  if (n === 0)
    return;
  const i = s1();
  if (!i)
    return;
  const r = uh[e];
  if (i.state === "running")
    Fc(i, r, n);
  else
    try {
      i.resume().then(() => {
        Qo && i.state === "running" && Fc(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const xi = "nurb-sound-enabled", rl = "nurb-sound-volume", zc = "nurb-completion-sound", sl = 0.6;
function In(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function ps(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function ol(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : sl;
}
function JA() {
  const e = In(zc);
  e !== null && (e === "off" && In(xi) === null && ps(xi, "off"), ps(zc, null));
  const t = In(xi) !== "off", n = In(rl), i = n === null ? sl : ol(Number(n));
  return al(t, i), { enabled: t, volume: i };
}
function e7(e) {
  ps(xi, e ? null : "off"), al(e, a1());
}
function t7(e) {
  const t = ol(e);
  ps(rl, String(t)), al(In(xi) !== "off", t);
}
function a1() {
  const e = In(rl);
  return e === null ? sl : ol(Number(e));
}
function al(e, t) {
  try {
    i1(e), r1(t);
  } catch {
  }
}
function Si(e, t) {
  if (!(typeof window > "u") && In(xi) !== "off")
    try {
      o1(e, t);
    } catch {
    }
}
const ea = "nurb-theme", fh = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function l1() {
  let e = null;
  try {
    e = localStorage.getItem(ea);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ta() {
  const e = l1(), t = e === "dark" || e === "system" && !!fh?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function n7(e) {
  try {
    e === "system" ? localStorage.removeItem(ea) : localStorage.setItem(ea, e);
  } catch {
  }
  ta();
}
function i7() {
  ta(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), fh?.addEventListener("change", ta);
}
const Ut = () => document.documentElement.dataset.theme === "dark", c1 = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, hh = () => hg(c1, Ut, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, he = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, u1 = 140;
function ph() {
  const e = O(null);
  return tt(() => {
    const t = e.current;
    return t instanceof HTMLDialogElement && t.showModal(), () => {
      const n = d1() ? f1(t) : void 0;
      t instanceof HTMLDialogElement && t.close?.(), n?.box.width && queueMicrotask(() => {
        t.isConnected || h1(t, n);
      });
    };
  }, []), e;
}
const d1 = () => typeof Element.prototype.animate == "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function f1(e) {
  return {
    box: e.getBoundingClientRect(),
    scrim: e instanceof HTMLDialogElement ? getComputedStyle(e, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [e, ...e.querySelectorAll("*")].filter((t) => t.scrollTop || t.scrollLeft).map((t) => [t, t.scrollTop, t.scrollLeft])
  };
}
function h1(e, { box: t, scrim: n, scrolled: i }) {
  const r = document.createElement("div");
  r.inert = !0, r.ariaHidden = "true", Object.assign(r.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: n }), Object.assign(e.style, { position: "fixed", margin: "0", left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" }), e instanceof HTMLDialogElement && e.setAttribute("open", ""), r.append(e), ([...document.querySelectorAll("dialog:modal")].pop() ?? document.body).append(r);
  for (const [a, l, c] of i) a.scrollTo({ top: l, left: c, behavior: "instant" });
  const s = () => r.remove();
  r.animate({ opacity: [1, 0] }, { duration: u1, easing: "ease-out", fill: "forwards" }).finished.then(s, s);
}
function r7({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = z("idle"), o = O(null);
  $(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = Ee(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Ee(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!p1(l)) throw new Error("clipboard unavailable");
        Si("success"), t?.(l), s("copied");
      } catch (c) {
        Si("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function p1(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const m1 = {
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
      children: m1[e]
    }
  );
}
const ll = en({});
function mr(e) {
  const t = O(null);
  return t.current === null && (t.current = e()), t.current;
}
const g1 = typeof window < "u", tr = g1 ? tt : $, gr = /* @__PURE__ */ en(null);
function cl(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function jn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Vt = (e, t, n) => n > t ? t : n < e ? e : n;
function na(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Hn = () => {
}, mt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Hn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(na(t, n));
}, mt = (e, t, n) => {
  if (!e)
    throw new Error(na(t, n));
});
const Xt = {}, ul = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), dl = (e) => typeof e == "object" && e !== null, fl = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function mh(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Rt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, yr = (...e) => e.reduce((t, n) => (i) => n(t(i))), Ai = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class ms {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return cl(this.subscriptions, t), () => this.remove(t);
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
const ut = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ht = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, gh = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, $c = /* @__PURE__ */ new Set();
function Fs(e, t, n) {
  e || $c.has(t) || (console.warn(na(t, n)), $c.add(t));
}
const y1 = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, yh = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, x1 = 1e-7, w1 = 12;
function b1(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = yh(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > x1 && ++a < w1);
  return s;
}
// @__NO_SIDE_EFFECTS__
function xr(e, t, n, i) {
  if (e === t && n === i)
    return Rt;
  const r = (o) => b1(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : yh(r(o), t, i);
}
const xh = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, hl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), wh = /* @__PURE__ */ xr(0.33, 1.53, 0.69, 0.99), pl = /* @__PURE__ */ hl(wh), bh = /* @__PURE__ */ xh(pl), vh = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * pl(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ml = (e) => 1 - Math.sin(Math.acos(e)), kh = /* @__PURE__ */ hl(ml), Mh = /* @__PURE__ */ xh(ml), v1 = /* @__PURE__ */ xr(0.42, 0, 1, 1), k1 = /* @__PURE__ */ xr(0, 0, 0.58, 1), Sh = /* @__PURE__ */ xr(0.42, 0, 0.58, 1), Ah = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Th(e, t) {
  return /* @__PURE__ */ Ah(e) ? e[y1(0, e.length, t)] : e;
}
const Ch = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Bc = {
  linear: Rt,
  easeIn: v1,
  easeInOut: Sh,
  easeOut: k1,
  circIn: ml,
  circInOut: Mh,
  circOut: kh,
  backIn: pl,
  backInOut: bh,
  backOut: wh,
  anticipate: vh
}, M1 = (e) => typeof e == "string", jc = (e) => {
  if (/* @__PURE__ */ Ch(e)) {
    mt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ xr(t, n, i, r);
  } else if (M1(e))
    return mt(Bc[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Bc[e];
  return e;
}, Lr = [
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
function S1(e) {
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
const A1 = 40;
function Nh(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Lr.reduce((v, k) => (v[k] = S1(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: p, postRender: m } = s, g = () => {
    const v = Xt.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, A1), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Lr.reduce((v, k) => {
    const A = s[k];
    return v[k] = (E, C = !1, N = !1) => (n || y(), A.schedule(E, C, N)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < Lr.length; k++)
      s[Lr[k]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: le, cancel: Zt, state: ze, steps: ro } = /* @__PURE__ */ Nh(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Rt, !0);
let Xr;
function T1() {
  Xr = void 0;
}
const Xe = {
  now: () => (Xr === void 0 && Xe.set(ze.isProcessing || Xt.useManualTiming ? ze.timestamp : performance.now()), Xr),
  set: (e) => {
    Xr = e, queueMicrotask(T1);
  }
}, wi = (e) => Math.round(e * 1e5) / 1e5, Ph = (e) => (t) => typeof t == "string" && t.startsWith(e), Eh = /* @__PURE__ */ Ph("--"), C1 = /* @__PURE__ */ Ph("var(--"), gl = (e) => C1(e) ? N1.test(e.split("/*")[0].trim()) : !1, N1 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Wc(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Ei = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, nr = {
  ...Ei,
  transform: (e) => Vt(0, 1, e)
}, Rr = {
  ...Ei,
  default: 1
}, yl = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function P1(e) {
  return e == null;
}
const E1 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, xl = (e, t) => (n) => !!(typeof n == "string" && E1.test(n) && n.startsWith(e) || t && !P1(n) && Object.prototype.hasOwnProperty.call(n, t)), Dh = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(yl);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, D1 = (e) => Vt(0, 255, e), so = {
  ...Ei,
  transform: (e) => Math.round(D1(e))
}, On = {
  test: /* @__PURE__ */ xl("rgb", "red"),
  parse: /* @__PURE__ */ Dh("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + so.transform(e) + ", " + so.transform(t) + ", " + so.transform(n) + ", " + wi(nr.transform(i)) + ")"
};
function L1(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ia = {
  test: /* @__PURE__ */ xl("#"),
  parse: L1,
  transform: On.transform
}, wr = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), qt = /* @__PURE__ */ wr("deg"), Wt = /* @__PURE__ */ wr("%"), W = /* @__PURE__ */ wr("px"), R1 = /* @__PURE__ */ wr("vh"), I1 = /* @__PURE__ */ wr("vw"), _c = {
  ...Wt,
  parse: (e) => Wt.parse(e) / 100,
  transform: (e) => Wt.transform(e * 100)
}, hi = {
  test: /* @__PURE__ */ xl("hsl", "hue"),
  parse: /* @__PURE__ */ Dh("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Wt.transform(wi(t)) + ", " + Wt.transform(wi(n)) + ", " + wi(nr.transform(i)) + ")"
}, $e = {
  test: (e) => On.test(e) || ia.test(e) || hi.test(e),
  parse: (e) => On.test(e) ? On.parse(e) : hi.test(e) ? hi.parse(e) : ia.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? On.transform(e) : hi.transform(e),
  getAnimatableNone: (e) => {
    const t = $e.parse(e);
    return t.alpha = 0, $e.transform(t);
  }
}, O1 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Lh = /* @__PURE__ */ new RegExp(yl.source), Rh = /* @__PURE__ */ new RegExp(O1.source, "i");
function V1(e) {
  return isNaN(e) && typeof e == "string" && (Lh.test(e) || Rh.test(e));
}
const Ih = "number", Oh = "color", F1 = "var", z1 = "var(", Uc = "${}", $1 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function B1(e) {
  const t = e.toString();
  return Lh.test(t) || Rh.test(t);
}
function ir(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace($1, (l) => ($e.test(l) ? (i.color.push(o), r.push(Oh), n.push($e.parse(l))) : l.startsWith(z1) ? (i.var.push(o), r.push(F1), n.push(l)) : (i.number.push(o), r.push(Ih), n.push(parseFloat(l))), ++o, Uc)).split(Uc);
  return { values: n, split: a, indexes: i, types: r };
}
function j1(e) {
  return ir(e).values;
}
function Vh({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Ih ? r += wi(i[o]) : s === Oh ? r += $e.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function W1(e) {
  return Vh(ir(e));
}
const _1 = (e) => typeof e == "number" ? 0 : $e.test(e) ? $e.getAnimatableNone(e) : e, U1 = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : _1(e);
function H1(e) {
  const t = ir(e);
  return Vh(t)(t.values.map((i, r) => U1(i, t.split[r])));
}
const pt = {
  test: V1,
  parse: j1,
  createTransformer: W1,
  getAnimatableNone: H1
};
function oo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function G1({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = oo(l, a, e + 1 / 3), o = oo(l, a, e), s = oo(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function gs(e, t) {
  return (n) => n > 0 ? t : e;
}
const fe = (e, t, n) => e + (t - e) * n, ao = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, q1 = [ia, On, hi], K1 = (e) => q1.find((t) => t.test(e));
function Hc(e) {
  const t = K1(e);
  if (!t)
    return Hn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === hi && (n = G1(n)), n;
}
const Gc = (e, t) => {
  const n = Hc(e), i = Hc(t);
  if (!n || !i)
    return gs(e, t);
  const r = { ...n };
  return (o) => (r.red = ao(n.red, i.red, o), r.green = ao(n.green, i.green, o), r.blue = ao(n.blue, i.blue, o), r.alpha = fe(n.alpha, i.alpha, o), On.transform(r));
}, ra = /* @__PURE__ */ new Set(["none", "hidden"]);
function Y1(e, t) {
  return ra.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function X1(e, t) {
  return (n) => fe(e, t, n);
}
function wl(e) {
  return typeof e == "number" ? X1 : typeof e == "string" ? gl(e) ? gs : $e.test(e) ? Gc : J1 : Array.isArray(e) ? Fh : typeof e == "object" ? $e.test(e) ? Gc : Z1 : gs;
}
function Fh(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => wl(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Z1(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = wl(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function Q1(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const J1 = (e, t) => {
  const n = pt.createTransformer(t), i = ir(e), r = ir(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? ra.has(e) && !r.values.length || ra.has(t) && !i.values.length ? Y1(e, t) : yr(Fh(Q1(i, r), r.values), n) : (Hn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), gs(e, t));
}, qc = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function ey(e, t) {
  const n = qc.exec(e);
  if (!n)
    return;
  const i = qc.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => wi(fe(o, s, a)) + r;
}
function bl(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return fe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = ey(e, t);
    if (r)
      return r;
  }
  return wl(e)(e, t);
}
const ty = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => le.update(t, n),
    stop: () => Zt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ze.isProcessing ? ze.timestamp : Xe.now()
  };
}, zh = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, vl = 2e4;
function kl(e, t = 50, n = vl, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function $h(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(kl(i), vl);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ ht(r)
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
function sa(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const ny = 12;
function iy(e, t, n) {
  let i = n;
  for (let r = 1; r < ny; r++)
    i = i - e(i) / t(i);
  return i;
}
const lo = 1e-3;
function ry({ duration: e = ke.duration, bounce: t = ke.bounce, velocity: n = ke.velocity, mass: i = ke.mass }) {
  let r, o;
  Hn(e <= /* @__PURE__ */ ut(ke.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Vt(ke.minDamping, ke.maxDamping, s), e = Vt(ke.minDuration, ke.maxDuration, /* @__PURE__ */ ht(e)), s < 1 ? (r = (c) => {
    const u = c * s, d = u * e, f = u - n, p = sa(c, s), m = Math.exp(-d);
    return lo - f / p * m;
  }, o = (c) => {
    const d = c * s * e, f = d * n + n, p = s * s * c * c * e, m = Math.exp(-d), g = sa(c * c, s);
    return (-r(c) + lo > 0 ? -1 : 1) * ((f - p) * m) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -lo + u * d;
  }, o = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = iy(r, o, a);
  if (e = /* @__PURE__ */ ut(e), isNaN(l))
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
const Bh = ["duration", "bounce"], jh = ["stiffness", "damping", "mass"];
function ys(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function sy(e) {
  let t = {
    velocity: ke.velocity,
    stiffness: ke.stiffness,
    damping: ke.damping,
    mass: ke.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!ys(e, jh) && ys(e, Bh))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Vt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ke.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = ry({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ke.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function rr(e = ke.visualDuration, t = ke.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = sy({
    ...n,
    velocity: -/* @__PURE__ */ ht(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ ht(Math.sqrt(s / l)), m = f * p, g = {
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
    const C = sa(p, f), N = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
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
  const k = !ys(n, jh) && ys(n, Bh), A = d && c || null, E = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, N) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ ht(N), n.restSpeed && n.restDelta || y(), E.calculatedDuration = A, o.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ ut(b(C)),
    next: (C) => {
      const N = x(C);
      if (d)
        o.done = C >= c;
      else {
        const M = /* @__PURE__ */ ut(b(C));
        o.done = Math.abs(M) <= g.restSpeed && Math.abs(g.target - N) <= g.restDelta;
      }
      return o.value = o.done ? g.target : N, o;
    },
    toString: () => {
      const C = Math.min(kl(E), vl), N = zh((M) => E.next(C * M).value, C, 30);
      return C + "ms " + N;
    },
    toTransition: () => {
    }
  };
  return E;
}
rr.applyToOptions = (e) => {
  const t = $h(e, 100, rr);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ ut(t.duration), e.type = "keyframes", e;
};
function oa({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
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
  const E = (C) => {
    p(f.value) && (k = C, A = rr({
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
  return E(0), {
    calculatedDuration: null,
    next: (C) => {
      let N = !1;
      return !A && k === void 0 && (N = !0, v(C), E(C)), k !== void 0 && C >= k ? A.next(C - k) : (!N && v(C), f);
    }
  };
}
function oy(e, t, n) {
  const i = [], r = n || Xt.mix || bl, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || Rt : t;
      a = yr(l, a);
    }
    i.push(a);
  }
  return i;
}
function Wh(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (mt(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = oy(t, i, r), l = a.length, c = (u) => {
    if (s && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ Ai(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(Vt(e[0], e[o - 1], u)) : c;
}
function _h(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Ai(0, t, i);
    e.push(fe(n, 1, r));
  }
}
function Uh(e) {
  const t = [0];
  return _h(t, e.length - 1), t;
}
function ay(e, t) {
  return e.map((n) => n * t);
}
function ly(e, t) {
  return e.map(() => t || Sh).splice(0, e.length - 1);
}
function pi({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Ah(i) ? i.map(jc) : jc(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Xt.mix || bl)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (o.value = u ? u(r(e > 0 ? Vt(0, 1, d / e) : 1)) : c, o.done = d >= e, o)
    };
  }
  const s = ay(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Uh(t),
    e
  ), a = Wh(s, t, {
    ease: Array.isArray(r) ? r : ly(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const cy = 5;
function uy(e, t, n) {
  const i = Math.max(t - cy, 0);
  return /* @__PURE__ */ gh(n - e(i), t - i);
}
function dy(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : uy((i) => e.next(i).value, t, e.next(t).value);
}
const fy = (e) => e !== null;
function zs(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(fy), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const hy = {
  decay: oa,
  inertia: oa,
  tween: pi,
  keyframes: pi,
  spring: rr
};
function Hh(e) {
  typeof e.type == "string" && (e.type = hy[e.type]);
}
function Gh(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Xe.now(),
    frameTimestamp: ze.timestamp,
    frameIsProcessing: ze.isProcessing
  };
}
function qh(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Gh("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function py(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Gh("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Ml {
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
const my = (e) => e / 100;
class xs extends Ml {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Xe.now() && this.tick(Xe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), qh(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Hh(t);
    const { type: n = pi, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || pi;
    process.env.NODE_ENV !== "production" && l !== pi && mt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== pi && typeof a[0] != "number" && (this.mixKeyframes = yr(my, bl(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = kl(c));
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
      let M = Math.floor(N), T = N % 1;
      !T && N >= 1 && (T = 1), T === 1 && M--, M = Math.min(M, d + 1), M % 2 && (f === "reverse" ? (T = 1 - T, p && (T -= p / a)) : f === "mirror" && (k = s)), v = Vt(0, 1, T) * a;
    }
    let A;
    b ? (this.delayState.value = u[0], A = this.delayState) : A = k.next(v), o && !b && (A.value = o(A.value));
    let { done: E } = A;
    !b && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return C && m !== oa && (A.value = zs(u, this.options, y, this.speed)), g && g(A.value), C && this.finish(), A;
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
    return /* @__PURE__ */ ht(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ht(t);
  }
  get time() {
    return /* @__PURE__ */ ht(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ ut(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return dy(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Xe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ ht(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = ty, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(Xe.now()), this.holdTime = this.currentTime;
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
const gy = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function yy(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(yl) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = gy.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const xy = /\b([a-z-]*)\(.*?\)/gu, aa = {
  ...pt,
  getAnimatableNone: (e) => {
    const t = e.match(xy);
    return t ? t.map(yy).join(" ") : e;
  }
}, la = {
  ...pt,
  getAnimatableNone: (e) => {
    const t = pt.parse(e);
    return pt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Kc = {
  ...Ei,
  transform: Math.round
}, ca = {
  rotate: qt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: qt,
  rotateX: qt,
  rotateY: qt,
  rotateZ: qt,
  scale: Rr,
  scaleX: Rr,
  scaleY: Rr,
  scaleZ: Rr,
  skew: qt,
  skewX: qt,
  skewY: qt,
  distance: W,
  translateX: W,
  translateY: W,
  translateZ: W,
  x: W,
  y: W,
  z: W,
  perspective: W,
  transformPerspective: W,
  opacity: nr,
  originX: _c,
  originY: _c,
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
  ...ca,
  zIndex: Kc,
  // SVG
  fillOpacity: nr,
  strokeOpacity: nr,
  numOctaves: Kc
}, wy = {
  ..._t,
  // Color props
  color: $e,
  backgroundColor: $e,
  outlineColor: $e,
  fill: $e,
  stroke: $e,
  // Border props
  borderColor: $e,
  borderTopColor: $e,
  borderRightColor: $e,
  borderBottomColor: $e,
  borderLeftColor: $e,
  filter: aa,
  WebkitFilter: aa,
  mask: la,
  WebkitMask: la
}, Kh = (e) => wy[e], by = /* @__PURE__ */ new Set([aa, la]);
function Sl(e, t) {
  let n = Kh(e);
  return by.has(n) || (n = pt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function vy(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Vn = (e) => e * 180 / Math.PI, ua = (e) => {
  const t = Vn(Math.atan2(e[1], e[0]));
  return da(t);
}, ky = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: ua,
  rotateZ: ua,
  skewX: (e) => Vn(Math.atan(e[1])),
  skewY: (e) => Vn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, da = (e) => (e = e % 360, e < 0 && (e += 360), e), Yc = ua, Xc = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Zc = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), My = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Xc,
  scaleY: Zc,
  scale: (e) => (Xc(e) + Zc(e)) / 2,
  rotateX: (e) => da(Vn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => da(Vn(Math.atan2(-e[2], e[0]))),
  rotateZ: Yc,
  rotate: Yc,
  skewX: (e) => Vn(Math.atan(e[4])),
  skewY: (e) => Vn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function fa(e) {
  return e.includes("scale") ? 1 : 0;
}
function ha(e, t) {
  if (!e || e === "none")
    return fa(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = My, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = ky, r = a;
  }
  if (!r)
    return fa(t);
  const o = i[t], s = r[1].split(",").map(Sy);
  return typeof o == "function" ? o(s) : s[o];
}
const Yh = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ha(n, t);
};
function Sy(e) {
  return parseFloat(e.trim());
}
const yn = [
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
], tn = /* @__PURE__ */ new Set([...yn, "pathRotation"]), Qc = (e) => e === Ei || e === W, Ay = /* @__PURE__ */ new Set(["x", "y", "z"]), Ty = yn.filter((e) => !Ay.has(e));
function Cy(e) {
  const t = [];
  return Ty.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Ny = /* @__PURE__ */ new Set(["bottom", "right"]);
function Jc(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Fn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Jc(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Jc(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ha(e, "x"),
  y: ({ transform: e }) => ha(e, "y")
};
Fn.translateX = Fn.x;
Fn.translateY = Fn.y;
const zn = /* @__PURE__ */ new Set();
let pa = !1, ma = !1, ga = !1;
function Xh() {
  if (ma) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    zn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Ny.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = Cy(r);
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
  ma = !1, pa = !1, zn.forEach((e) => e.complete(ga)), zn.clear();
}
function Zh() {
  zn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (ma = !0);
  });
}
function Py() {
  ga = !0, Zh(), Xh(), ga = !1;
}
function Ey(e, t, n) {
  if (typeof e == "string") {
    if (ul(e) || fl(e))
      return parseFloat(e);
    if (!pt.test(e) && pt.test(n))
      return Sl(t, n);
  }
  return e ?? void 0;
}
class Al {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (zn.add(this), pa || (pa = !0, le.read(Zh), le.resolveKeyframes(Xh))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Ey(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    vy(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), zn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (zn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Tl = (e) => e.startsWith("--");
function Qh(e, t, n) {
  Tl(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Dy = {};
function Jh(e, t) {
  const n = /* @__PURE__ */ mh(e);
  return () => Dy[t] ?? n();
}
const Ly = /* @__PURE__ */ Jh(() => window.ScrollTimeline !== void 0, "scrollTimeline"), ep = /* @__PURE__ */ Jh(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Gi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, eu = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Gi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Gi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Gi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Gi([0.33, 1.53, 0.69, 0.99])
};
function tp(e, t) {
  if (e)
    return typeof e == "function" ? ep() ? zh(e, t) : "ease-out" : /* @__PURE__ */ Ch(e) ? Gi(e) : Array.isArray(e) ? e.map((n) => tp(n, t) || eu.easeOut) : eu[e];
}
function Ry(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = tp(a, r);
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
function Cl(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Iy({ type: e, ...t }) {
  return Cl(e) && ep() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class np extends Ml {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, mt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Iy(t);
    this.animation = Ry(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const u = zs(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), Qh(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, qh(this, t, c);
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
    return /* @__PURE__ */ ht(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ ht(t);
  }
  get time() {
    return /* @__PURE__ */ ht(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ ut(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Ly() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Rt) : r(this);
  }
}
const ip = {
  anticipate: vh,
  backInOut: bh,
  circInOut: Mh
};
function Oy(e) {
  return e in ip;
}
function Vy(e) {
  typeof e.ease == "string" && Oy(e.ease) && (e.ease = ip[e.ease]);
}
const co = 10;
class Fy extends np {
  constructor(t) {
    Vy(t), Hh(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new xs({
      ...s,
      autoplay: !1
    }), l = Math.max(co, Xe.now() - this.startTime), c = Vt(0, co, l - co), u = a.sample(l).value, { name: d } = this.options;
    o && d && Qh(o, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const tu = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(pt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function zy(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function $y(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = tu(r, t), a = tu(o, t);
  return !s || !a ? (s !== a && Hn(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : zy(e) || (n === "spring" || Cl(n)) && i;
}
function ya(e) {
  e.duration = 0, e.type = "keyframes";
}
const xa = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), By = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function jy(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && By.test(e[t]))
      return !0;
  return !1;
}
const nu = /* @__PURE__ */ new Set([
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
]), Wy = /* @__PURE__ */ mh(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function _y(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(xa.has(n) || nu.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return Wy() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (xa.has(n) || nu.has(n) && jy(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Uy = 40;
class Hy extends Ml {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Xe.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Al;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, s, !u), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = Xe.now();
    let d = !0;
    $y(t, o, s, a) || (d = !1, (Xt.instantAnimations || !l) && u?.(zs(t, i, n)), t[0] = t[t.length - 1], ya(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Uy ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && _y(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Fy(i);
      } catch {
        g = new xs(i);
      }
    } else
      g = new xs(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Py()), this._animation;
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
class Gy {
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
    return iu(this.animations, "duration");
  }
  get iterationDuration() {
    return iu(this.animations, "iterationDuration");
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
function iu(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class qy extends Gy {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function rp(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const ru = 30, Ky = (e) => !isNaN(parseFloat(e)), Yi = {
  current: void 0
};
class Xi {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Xe.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Xe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Ky(this.current));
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
    return process.env.NODE_ENV !== "production" && Fs(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new ms())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new ms(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return Yi.current && Yi.current.push(this), this.current;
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
    const t = Xe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > ru)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, ru);
    return /* @__PURE__ */ gh(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Qt(e, t) {
  return new Xi(e, t);
}
function sp(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Nl(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? sp(n, e) : n;
}
const Yy = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Xy = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Zy = {
  type: "keyframes",
  duration: 0.8
}, Qy = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Jy = (e, { keyframes: t }) => t.length > 2 ? Zy : tn.has(e) ? e.startsWith("scale") ? Xy(t[1]) : Yy : Qy, ex = /* @__PURE__ */ new Set([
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
function tx(e) {
  for (const t in e)
    if (!ex.has(t))
      return !0;
  return !1;
}
const $s = (e, t, n, i = {}, r, o) => (s) => {
  const a = Nl(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ ut(l);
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
  tx(a) || Object.assign(u, Jy(e, u)), u.duration && (u.duration = /* @__PURE__ */ ut(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ ut(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (ya(u), u.delay === 0 && (d = !0)), (Xt.instantAnimations || Xt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, ya(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !o && t.get() !== void 0) {
    const f = zs(u.keyframes, a);
    if (f !== void 0) {
      le.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new xs(u) : new Hy(u);
}, nx = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function ix(e) {
  const t = nx.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const rx = 4;
function op(e, t, n = 1) {
  mt(n <= rx, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = ix(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return ul(s) ? parseFloat(s) : s;
  }
  return gl(r) ? op(r, t, n + 1) : r;
}
function su(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Pl(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = su(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = su(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function $n(e, t, n) {
  const i = e.getProps();
  return Pl(i, t, n !== void 0 ? n : i.custom, e);
}
const El = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...yn
]), wa = (e) => Array.isArray(e);
function sx(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Qt(n));
}
function ox(e) {
  return wa(e) ? e[e.length - 1] || 0 : e;
}
function ax(e, t) {
  const n = $n(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = ox(o[s]);
    sx(e, s, a);
  }
}
const Be = (e) => !!(e && e.getVelocity);
function lx(e) {
  return !!(Be(e) && e.add);
}
function ba(e, t) {
  const n = e.getValue("willChange");
  if (lx(n))
    return n.add(t);
  if (!n && Xt.WillChange) {
    const i = new Xt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function br(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const cx = "framerAppearId", ap = "data-" + br(cx);
function lp(e) {
  return e.props[ap];
}
const ux = typeof window < "u";
function dx({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function cp(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? sp(o, l) : l;
  const c = o?.reduceMotion, u = o?.skipAnimations;
  i && (o = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, d);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), y = a[m];
    if (y === void 0 || f && dx(f, m))
      continue;
    const x = {
      delay: n,
      ...Nl(o || {}, m)
    };
    u && (x.skipAnimations = !0);
    const b = g.get();
    if (b !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === b && !x.velocity) {
      le.update(() => g.set(y));
      continue;
    }
    let v = !1;
    if (ux && window.MotionHandoffAnimation) {
      const E = lp(e);
      if (E) {
        const C = window.MotionHandoffAnimation(E, m, le);
        C !== null && (x.startTime = C, v = !0);
      }
    }
    ba(e, m);
    const k = c ?? e.shouldReduceMotion;
    g.start($s(m, g, y, k && El.has(m) ? { type: !1 } : x, e, v));
    const A = g.animation;
    A && d.push(A);
  }
  if (s) {
    const m = () => le.update(() => {
      s && ax(e, s);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function va(e, t, n = {}) {
  const i = $n(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(cp(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return fx(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function fx(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(va(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + rp(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function hx(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => va(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = va(e, t, n);
  else {
    const r = typeof t == "function" ? $n(e, t, n.custom) : t;
    i = Promise.all(cp(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const px = {
  test: (e) => e === "auto",
  parse: (e) => e
}, mx = (e) => (t) => t.test(e), gx = [Ei, W, Wt, qt, I1, R1, px], ou = (e) => gx.find(mx(e));
function yx(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || fl(e) : !0;
}
const xx = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function wx(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !xx.has(o) && B1(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Sl(n, r));
}
class up extends Al {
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
      if (typeof d == "string" && (d = d.trim(), gl(d))) {
        const f = op(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !El.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = ou(r), a = ou(o), l = Wc(r), c = Wc(o);
    if (l !== c && Fn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Qc(s) && Qc(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else Fn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || yx(t[r])) && i.push(r);
    i.length && wx(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Fn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Dl = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Ll = [];
function bx(e) {
  mt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), dp(e), Ll.unshift(e);
}
function dp(e) {
  jn(Ll, e);
}
function vx(e) {
  return Ll.find((t) => t.test(e));
}
function fp(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const u = e(l), d = u.get();
    if (d !== void 0 && !u.isAnimating() && !Array.isArray(c) && c === d && !o) {
      le.update(() => u.set(c));
      continue;
    }
    u.start($s(l, u, c, s && El.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function hp(e, t, n, i, r) {
  return fp((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = kx(l) ?? e.read(t, o, l), mt(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = Qt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function kx(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function bi(e) {
  return dl(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Di(e) {
  return dl(e) && "ownerSVGElement" in e;
}
const Jt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Rl(e, t, n) {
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
class Mx {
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
function Il(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Mx(t);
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
const Sx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, au = {};
function Ax(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (au[s] || (au[s] = (Sx[s] || s) + "(")) + Jt(a, ca[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Jt(r, ca.pathRotation) + ")"), t || "none";
}
const Tx = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), uo = (e, t) => Jt(e.get(t)?.get(), _t[t]), Ol = (e, t, n, i) => {
  let r, o;
  if (tn.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => yn.indexOf(a) - yn.indexOf(l)));
    }
    t.get("transform") || (!bi(e) && !t.get("transformBox") && Ol(e, t, "transformBox", new Xi("fill-box")), t.set("transform", new Xi("none"), () => {
      e.style.transform = Ax(t);
    })), o = t.get("transform");
  } else Tx.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Xi(""), () => {
    const s = uo(t, "originX") ?? "50%", a = uo(t, "originY") ?? "50%", l = uo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Tl(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Jt(i.get(), _t[n]);
  };
  return t.set(n, i, r, o);
}, Cx = (e) => bi(e) || Di(e), pp = (e, t) => {
  if (tn.has(t))
    return Yh(e, t);
  const n = getComputedStyle(e), i = Tl(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Nx = /* @__PURE__ */ Il(Ol, {
  test: Cx,
  read: pp
}), Px = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Ex = yn.length;
function Dx(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Ex; s++) {
    const a = yn[s], l = e[a];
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
      const u = Jt(l, _t[a]);
      if (!c) {
        r = !1;
        const d = Px[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Jt(o, _t.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Vl(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (tn.has(l)) {
      s = !0;
      continue;
    } else if (Eh(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Jt(c, _t[l]);
      l.startsWith("origin") ? (a = !0, o[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (s || n ? i.transform = Dx(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = o;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const Lx = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Rx = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Ix(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Lx : Rx;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Fl = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function mp(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (Vl(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const p of Fl)
    d[p] !== void 0 && (f[p] = d[p], delete d[p]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && Ix(d, r, o, s, !1);
}
function Ox(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const lu = (e, t, n, i, r = n) => {
  const o = Ox(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = br(r));
  const s = _t[n] || _t[r], a = o ? () => {
    e[r] = Jt(i.get(), _t[n]);
  } : () => {
    const l = Jt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Vx(e, t, n, i) {
  return le.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Xi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Fx = (e, t, n, i) => n.startsWith("path") ? Vx(e, t, n, i) : n.startsWith("attr") ? lu(e, t, n, i, gp(n)) : (n in e.style ? Ol : lu)(e, t, n, i), zx = (e, t) => tn.has(t) ? _t[t]?.default || 0 : Fl.includes(t) ? pp(e, t) : (t = gp(t), e.getAttribute(br(t)) ?? e.getAttribute(t) ?? void 0), $x = /* @__PURE__ */ Il(Fx, {
  test: Di,
  read: zx
});
function gp(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function yp({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Bx({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function jx(e, t) {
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
function fo(e) {
  return e === void 0 || e === 1;
}
function ka({ scale: e, scaleX: t, scaleY: n }) {
  return !fo(e) || !fo(t) || !fo(n);
}
function En(e) {
  return ka(e) || xp(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function xp(e) {
  return cu(e.x) || cu(e.y);
}
function cu(e) {
  return e && e !== "0%";
}
function ws(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function uu(e, t, n, i, r) {
  return r !== void 0 && (e = ws(e, r, i)), ws(e, n, i) + t;
}
function Ma(e, t = 0, n = 1, i, r) {
  e.min = uu(e.min, t, n, i, r), e.max = uu(e.max, t, n, i, r);
}
function wp(e, { x: t, y: n }) {
  Ma(e.x, t.translate, t.scale, t.originPoint), Ma(e.y, n.translate, n.scale, n.originPoint);
}
const du = 0.999999999999, fu = 1.0000000000001;
function Wx(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && ($t(e.x, -o.scroll.offset.x), $t(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, wp(e, s)), i && En(o.latestValues) && Zr(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < fu && t.x > du && (t.x = 1), t.y < fu && t.y > du && (t.y = 1);
}
function $t(e, t) {
  e.min += t, e.max += t;
}
function hu(e, t, n, i, r = 0.5) {
  const o = fe(e.min, e.max, r);
  Ma(e, t, n, o, i);
}
function pu(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Zr(e, t, n) {
  const i = n ?? e;
  hu(e.x, pu(t.x, i.x), t.scaleX, t.scale, t.originX), hu(e.y, pu(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function zl(e, t) {
  return yp(jx(e.getBoundingClientRect(), t));
}
function _x(e, t, n) {
  const i = zl(e, n), { scroll: r } = t;
  return r && ($t(i.x, r.offset.x), $t(i.y, r.offset.y)), i;
}
const Ux = {}, Hx = (e) => Di(e) ? $x : Nx;
class Gx {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = up;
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
    return zl(this.current);
  }
  getProps() {
    return Ux;
  }
}
function qx(e, t, n, i) {
  if (i)
    return fp((o) => i.getValue(o, null), t, n, i);
  const r = Hx(e);
  return hp(r, e, t, n, new Gx(r, e));
}
const Kx = /* @__PURE__ */ Il((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => dl(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: $l } = /* @__PURE__ */ Nh(queueMicrotask, !1), Dt = {
  x: !1,
  y: !1
};
function bp() {
  return Dt.x || Dt.y;
}
function Yx(e) {
  return e === "x" || e === "y" ? Dt[e] ? null : (Dt[e] = !0, () => {
    Dt[e] = !1;
  }) : Dt.x || Dt.y ? null : (Dt.x = Dt.y = !0, () => {
    Dt.x = Dt.y = !1;
  });
}
function vp(e, t) {
  const n = Rl(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Xx(e) {
  return !(e.pointerType === "touch" || bp());
}
function Zx(e, t, n = {}) {
  const [i, r, o] = vp(e, n);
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
      if (!Xx(y))
        return;
      l = !1;
      const x = t(s, y);
      typeof x == "function" && (c = x, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const kp = (e, t) => t ? e === t ? !0 : kp(e, t.parentElement) : !1, Bl = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Qx = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Jx(e) {
  return Qx.has(e.tagName) || e.isContentEditable === !0;
}
const ew = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function tw(e) {
  return ew.has(e.tagName) || e.isContentEditable === !0;
}
const Qr = /* @__PURE__ */ new WeakSet();
function mu(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function ho(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const nw = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = mu(() => {
    if (Qr.has(n))
      return;
    ho(n, "down");
    const r = mu(() => {
      ho(n, "up");
    }), o = () => ho(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function gu(e) {
  return Bl(e) && !bp();
}
const yu = /* @__PURE__ */ new WeakSet();
function iw(e, t, n = {}) {
  const [i, r, o] = vp(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!gu(a) || yu.has(a))
      return;
    Qr.add(l), n.stopPropagation && yu.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (m, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", p, u), Qr.has(l) && Qr.delete(l), gu(m) && typeof c == "function" && c(m, { success: g });
    }, f = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || kp(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", p, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), bi(a) && (a.addEventListener("focus", (c) => nw(c, r)), !Jx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Jr = /* @__PURE__ */ new WeakMap();
let es;
const Mp = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Di(i) && "getBBox" in i ? i.getBBox()[t] : i[n], rw = /* @__PURE__ */ Mp("inline", "width", "offsetWidth"), sw = /* @__PURE__ */ Mp("block", "height", "offsetHeight");
function ow({ target: e, borderBoxSize: t }) {
  Jr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return rw(e, t);
      },
      get height() {
        return sw(e, t);
      }
    });
  });
}
function aw(e) {
  e.forEach(ow);
}
function lw() {
  typeof ResizeObserver > "u" || (es = new ResizeObserver(aw));
}
function cw(e, t) {
  es || lw();
  const n = Rl(e);
  return n.forEach((i) => {
    let r = Jr.get(i);
    r || (r = /* @__PURE__ */ new Set(), Jr.set(i, r)), r.add(t), es?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Jr.get(i);
      r?.delete(t), r?.size || es?.unobserve(i);
    });
  };
}
const ts = /* @__PURE__ */ new Set();
let mi;
function uw() {
  mi = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    ts.forEach((t) => t(e));
  }, window.addEventListener("resize", mi);
}
function dw(e) {
  return ts.add(e), mi || uw(), () => {
    ts.delete(e), !ts.size && typeof mi == "function" && (window.removeEventListener("resize", mi), mi = void 0);
  };
}
function xu(e, t) {
  return typeof e == "function" ? dw(e) : cw(e, t);
}
function fw(e) {
  return Di(e) && e.tagName === "svg";
}
function hw(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Wh(r, o, s);
  return t ? a(i) : a;
}
const wu = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), gi = () => ({
  x: wu(),
  y: wu()
}), bu = () => ({ min: 0, max: 0 }), Fe = () => ({
  x: bu(),
  y: bu()
}), Sp = /* @__PURE__ */ new WeakMap();
function Bs(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function sr(e) {
  return typeof e == "string" || Array.isArray(e);
}
const jl = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], bs = ["initial", ...jl];
function js(e) {
  if (Bs(e.animate))
    return !0;
  for (let t = 0; t < bs.length; t++)
    if (sr(e[bs[t]]))
      return !0;
  return !1;
}
function Ap(e) {
  return !!(js(e) || e.variants);
}
function pw(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (Be(r))
      e.addValue(i, r);
    else if (Be(o))
      e.addValue(i, Qt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, Qt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const vs = { current: null }, Wl = { current: !1 }, mw = typeof window < "u";
function Tp() {
  if (Wl.current = !0, !!mw)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => vs.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      vs.current = !1;
}
const vu = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let ks = {};
function Cp(e) {
  ks = e;
}
function gw() {
  return ks;
}
class yw {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Al, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Xe.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, le.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = js(n), this.isVariantNode = Ap(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in f) {
      const m = f[p];
      c[p] !== void 0 && Be(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, Sp.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Wl.current || Tp(), this.shouldReduceMotion = vs.current), process.env.NODE_ENV !== "production" && Fs(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Zt(this.notifyUpdate), Zt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && xa.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new np({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ ut(u)
      }), f = s(d);
      this.valueSubscriptions.set(t, () => {
        f(), d.cancel();
      });
      return;
    }
    const i = tn.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && le.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in ks) {
      const n = ks[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Fe();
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
    for (let i = 0; i < vu.length; i++) {
      const r = vu[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = pw(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Qt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (ul(i) || fl(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !pt.test(i) && pt.test(n) && (i = Sl(t, n))
    ), this.setBaseTarget(t, Be(i) ? i.get() : i)), Be(i) ? i.get() : i;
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
      const o = Pl(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Be(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new ms()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    $l.render(this.render);
  }
}
class Np extends yw {
  constructor() {
    super(...arguments), this.KeyframeResolver = up;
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
    Be(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class xn {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Pp(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function ku(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const ji = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = ku(e, t.target.x), i = ku(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, xw = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = pt.parse(e);
    if (r.length > 5)
      return i;
    const o = pt.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = fe(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Sa = {
  borderRadius: {
    ...ji,
    applyTo: [...Dl]
  },
  borderTopLeftRadius: ji,
  borderTopRightRadius: ji,
  borderBottomLeftRadius: ji,
  borderBottomRightRadius: ji,
  boxShadow: xw
};
function Ep(e, { layout: t, layoutId: n }) {
  return tn.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Sa[e] || e === "opacity");
}
function _l(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (Be(i[s]) || r && Be(r[s]) || Ep(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function ww(e) {
  return window.getComputedStyle(e);
}
class bw extends Np {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Pp;
  }
  mount(t) {
    mt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (tn.has(n))
      return this.projection?.isProjecting ? fa(n) : Yh(t, n);
    {
      const i = ww(t), r = (Eh(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return zl(t, n);
  }
  build(t, n, i) {
    Vl(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return _l(t, n, i);
  }
}
const Dp = /* @__PURE__ */ new Set([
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
]), Lp = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function vw(e, t, n, i) {
  Pp(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Dp.has(r) ? r : br(r), t.attrs[r]);
}
function Rp(e, t, n) {
  const i = _l(e, t, n);
  for (const r in e)
    if (Be(e[r]) || Be(t[r])) {
      const o = yn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class kw extends Np {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Fe;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (tn.has(n)) {
      const i = Kh(n);
      return i && i.default || 0;
    }
    if (Fl.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Dp.has(n) ? n : br(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Rp(t, n, i);
  }
  build(t, n, i) {
    mp(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    vw(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Lp(t.tagName), super.mount(t);
  }
}
const Mw = bs.length;
function Ip(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Ip(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Mw; n++) {
    const i = bs[n], r = e.props[i];
    (sr(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Op(e, t) {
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
const Sw = [...jl].reverse(), Aw = jl.length;
function Tw(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => hx(e, n, i)));
}
function Cw(e) {
  let t = Tw(e), n = Mu(), i = !0, r = !1;
  const o = (c) => (u, d) => {
    const f = $n(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: u } = e, d = Ip(e.parent) || {}, f = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let x = 0; x < Aw; x++) {
      const b = Sw[x], v = n[b], k = u[b] !== void 0 ? u[b] : d[b], A = sr(k), E = b === c ? v.isActive : null;
      E === !1 && (g = x);
      let C = k === d[b] && k !== u[b] && A;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      Bs(k) || typeof k == "boolean")
        continue;
      if (b === "exit" && v.isActive && E !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const N = Nw(v.prevProp, k);
      let M = N || // If we're making this variant active, we want to always make it active
      b === c && v.isActive && !C && A || // If we removed a higher-priority variant (i is in reverse order)
      x > g && A, T = !1;
      const I = Array.isArray(k) ? k : [k];
      let F = I.reduce(o(b), {});
      E === !1 && (F = {});
      const { prevResolvedValues: V = {} } = v, se = {
        ...V,
        ...F
      }, ne = (_) => {
        M = !0, p.has(_) && (T = !0, p.delete(_)), v.needsAnimating[_] = !0;
        const X = e.getValue(_);
        X && (X.liveStyle = !1);
      };
      for (const _ in se) {
        const X = F[_], oe = V[_];
        if (m.hasOwnProperty(_))
          continue;
        let Ce = !1;
        wa(X) && wa(oe) ? Ce = !Op(X, oe) || N : Ce = X !== oe, Ce ? X != null ? ne(_) : p.add(_) : X !== void 0 && p.has(_) ? ne(_) : v.protectedKeys[_] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = F, v.isActive && (m = { ...m, ...F }), (i || r) && e.blockInitialAnimation && (M = !1);
      const B = C && N;
      M && (!B || T) && f.push(...I.map((_) => {
        const X = { type: b };
        if (typeof _ == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: oe } = e, Ce = $n(oe, _);
          if (oe.enteringChildren && Ce) {
            const { delayChildren: ee } = Ce.transition || {};
            X.delay = rp(oe.enteringChildren, e, ee);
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
        const b = $n(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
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
      n = Mu(), r = !0;
    }
  };
}
function Nw(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Op(t, e) : !1;
}
function Sn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Mu() {
  return {
    animate: Sn(!0),
    whileInView: Sn(),
    whileHover: Sn(),
    whileTap: Sn(),
    whileDrag: Sn(),
    whileFocus: Sn(),
    exit: Sn()
  };
}
function Aa(e, t) {
  e.min = t.min, e.max = t.max;
}
function Et(e, t) {
  Aa(e.x, t.x), Aa(e.y, t.y);
}
function Su(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Vp = 1e-4, Pw = 1 - Vp, Ew = 1 + Vp, Fp = 0.01, Dw = 0 - Fp, Lw = 0 + Fp;
function rt(e) {
  return e.max - e.min;
}
function Rw(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Au(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = fe(t.min, t.max, e.origin), e.scale = rt(n) / rt(t), e.translate = fe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Pw && e.scale <= Ew || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Dw && e.translate <= Lw || isNaN(e.translate)) && (e.translate = 0);
}
function Zi(e, t, n, i) {
  Au(e.x, t.x, n.x, i ? i.originX : void 0), Au(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Tu(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + rt(t);
}
function Iw(e, t, n, i) {
  Tu(e.x, t.x, n.x, i?.x), Tu(e.y, t.y, n.y, i?.y);
}
function Cu(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + rt(t);
}
function Ms(e, t, n, i) {
  Cu(e.x, t.x, n.x, i?.x), Cu(e.y, t.y, n.y, i?.y);
}
function Nu(e, t, n, i, r) {
  return e -= t, e = ws(e, 1 / n, i), r !== void 0 && (e = ws(e, 1 / r, i)), e;
}
function Ow(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (Wt.test(t) && (t = parseFloat(t), t = fe(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = fe(o.min, o.max, i);
  e === o && (a -= t), e.min = Nu(e.min, t, n, a, r), e.max = Nu(e.max, t, n, a, r);
}
function Pu(e, t, [n, i, r], o, s) {
  Ow(e, t[n], t[i], t[r], t.scale, o, s);
}
const Vw = ["x", "scaleX", "originX"], Fw = ["y", "scaleY", "originY"];
function Eu(e, t, n, i) {
  Pu(e.x, t, Vw, n ? n.x : void 0, i ? i.x : void 0), Pu(e.y, t, Fw, n ? n.y : void 0, i ? i.y : void 0);
}
function Du(e) {
  return e.translate === 0 && e.scale === 1;
}
function zp(e) {
  return Du(e.x) && Du(e.y);
}
function Lu(e, t) {
  return e.min === t.min && e.max === t.max;
}
function zw(e, t) {
  return Lu(e.x, t.x) && Lu(e.y, t.y);
}
function Ru(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function $p(e, t) {
  return Ru(e.x, t.x) && Ru(e.y, t.y);
}
function Iu(e) {
  return rt(e.x) / rt(e.y);
}
function Ou(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function zt(e) {
  return [e("x"), e("y")];
}
function $w(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Bw = Dl.length, Vu = (e) => typeof e == "string" ? parseFloat(e) : e, Fu = (e) => typeof e == "number" || W.test(e);
function jw(e, t, n, i, r, o) {
  r ? (e.opacity = fe(0, n.opacity ?? 1, Ww(i)), e.opacityExit = fe(t.opacity ?? 1, 0, _w(i))) : o && (e.opacity = fe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < Bw; s++) {
    const a = Dl[s];
    let l = zu(t, a), c = zu(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Fu(l) === Fu(c) ? (e[a] = Math.max(fe(Vu(l), Vu(c), i), 0), (Wt.test(c) || Wt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = fe(t.rotate || 0, n.rotate || 0, i));
}
function zu(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Ww = /* @__PURE__ */ Bp(0, 0.5, kh), _w = /* @__PURE__ */ Bp(0.5, 0.95, Rt);
function Bp(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Ai(e, t, i));
}
function jp(e, t, n) {
  const i = Be(e) ? e : Qt(e);
  return i.start($s("", i, t, n)), i.animation;
}
function or(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Uw = (e, t) => e.depth - t.depth;
class Hw {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    cl(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    jn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Uw), this.isDirty = !1, this.children.forEach(t);
  }
}
function Gw(e, t) {
  const n = Xe.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (Zt(i), e(o - t));
  };
  return le.setup(i, !0), () => Zt(i);
}
function ns(e) {
  return Be(e) ? e.get() : e;
}
class qw {
  constructor() {
    this.members = [];
  }
  add(t) {
    cl(this.members, t);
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
const is = {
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
}, po = ["", "X", "Y", "Z"], Kw = 1e3;
let Yw = 0;
function mo(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Wp(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = lp(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", le, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Wp(i);
}
function _p({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = Yw++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Qw), this.nodes.forEach(rb), this.nodes.forEach(sb), this.nodes.forEach(Jw);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Hw());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new ms()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = Di(s) && !fw(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        le.read(() => {
          d = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, u && u(), u = Gw(f, 250), is.hasAnimatedSinceResize && (is.hasAnimatedSinceResize = !1, this.nodes.forEach(ju)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || ub, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), x = !this.targetLayout || !$p(this.targetLayout, p), b = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || b || d && (x || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...Nl(m, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(u, b, v.path);
        } else
          d || ju(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Zt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(ob), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Wp(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(tb), this.nodes.forEach($u);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Bu);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(nb), this.nodes.forEach(ib), this.nodes.forEach(Xw), this.nodes.forEach(Zw)) : this.nodes.forEach(Bu), this.clearAllSnapshots();
      const a = Xe.now();
      ze.delta = Vt(0, 1e3 / 60, a - ze.timestamp), ze.timestamp = a, ze.isProcessing = !0, ro.update.process(ze), ro.preRender.process(ze), ro.render.process(ze), ze.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, $l.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(eb), this.sharedNodes.forEach(ab);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !rt(this.snapshot.measuredBox.x) && !rt(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Fe()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !zp(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || En(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), db(l), {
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
        return Fe();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(fb))) {
        const { scroll: c } = this.root;
        c && ($t(a.x, c.offset.x), $t(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = Fe();
      if (Et(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && Et(a, s), $t(a.x, u.offset.x), $t(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || Fe();
      Et(c, s);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && ($t(c.x, -d.scroll.offset.x), $t(c.y, -d.scroll.offset.y)), En(d.latestValues) && Zr(c, d.latestValues, d.layout?.layoutBox);
      }
      return En(this.latestValues) && Zr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = Fe();
      Et(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!En(c.latestValues))
          continue;
        let u;
        c.instance && (ka(c.latestValues) && c.updateSnapshot(), u = Fe(), Et(u, c.measurePageBox())), Eu(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return En(this.latestValues) && Eu(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ze.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = ze.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Fe(), this.targetWithTransforms = Fe()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Iw(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Et(this.target, this.layout.layoutBox), wp(this.target, this.targetDelta)) : Et(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || ka(this.parent.latestValues) || xp(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Fe(), this.relativeTargetOrigin = Fe(), Ms(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Et(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ze.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      Et(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      Wx(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = Fe());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Su(this.prevProjectionDelta.x, this.projectionDelta.x), Su(this.prevProjectionDelta.y, this.projectionDelta.y)), Zi(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !Ou(this.projectionDelta.x, this.prevProjectionDelta.x) || !Ou(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = gi(), this.projectionDelta = gi(), this.projectionDeltaWithTransform = gi();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = gi();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Fe(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = m !== g, x = this.getStack(), b = !x || x.members.length <= 1, v = !!(y && !b && this.options.crossfade === !0 && !this.path.some(cb));
      this.animationProgress = 0;
      let k;
      const A = l?.interpolateProjection(s);
      this.mixTargetDelta = (E) => {
        const C = E / 1e3, N = A?.(C);
        N ? (f.x.translate = N.x, f.x.scale = fe(s.x.scale, 1, C), f.x.origin = s.x.origin, f.x.originPoint = s.x.originPoint, f.y.translate = N.y, f.y.scale = fe(s.y.scale, 1, C), f.y.origin = s.y.origin, f.y.originPoint = s.y.originPoint) : (Wu(f.x, s.x, C), Wu(f.y, s.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Ms(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), lb(this.relativeTarget, this.relativeTargetOrigin, p, C), k && zw(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = Fe()), Et(k, this.relativeTarget)), y && (this.animationValues = d, jw(d, u, this.latestValues, C, v, b)), N && N.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = N.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Zt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = le.update(() => {
        is.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Qt(0)), this.motionValue.jump(0, !1), this.currentAnimation = jp(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), py(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Kw), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: u } = s;
      if (!(!a || !u || !l)) {
        if (this !== s && this.layout && l && Up(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || Fe();
          const d = rt(this.layout.layoutBox.x);
          u.x.min = s.target.x.min, u.x.max = u.x.min + d;
          const f = rt(this.layout.layoutBox.y);
          u.y.min = s.target.y.min, u.y.max = u.y.min + f;
        }
        Et(a, u), Zr(a, c), Zi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new qw()), this.sharedNodes.get(s).add(a);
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
      l.z && mo("z", s, c, this.animationValues);
      for (let u = 0; u < po.length; u++)
        mo(`rotate${po[u]}`, s, c, this.animationValues), mo(`skew${po[u]}`, s, c, this.animationValues);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = ns(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = ns(a?.pointerEvents) || ""), this.hasProjected && !En(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = $w(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), s.transform = d;
      const { x: f, y: p } = this.projectionDelta;
      s.transformOrigin = `${f.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : s.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const m in Sa) {
        if (u[m] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: x } = Sa[m], b = d === "none" ? u[m] : g(u[m], c);
        if (y) {
          const v = y.length;
          for (let k = 0; k < v; k++)
            s[y[k]] = b;
        } else
          x ? this.options.visualElement.renderState.vars[m] = b : s[m] = b;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? ns(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach($u), this.root.sharedNodes.clear();
    }
  };
}
function Xw(e) {
  e.updateLayout();
}
function Zw(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      zt((u) => {
        const d = o ? t.measuredBox[u] : t.layoutBox[u], f = rt(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      Aa(o ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else Up(r, t.layoutBox, n) && zt((u) => {
      const d = o ? t.measuredBox[u] : t.layoutBox[u], f = rt(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const s = gi();
    Zi(s, n, t.layoutBox);
    const a = gi();
    o ? Zi(a, e.applyTransform(i, !0), t.measuredBox) : Zi(a, n, t.layoutBox);
    const l = !zp(s);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const p = e.options.layoutAnchor || void 0, m = Fe();
          Ms(m, t.layoutBox, d.layoutBox, p);
          const g = Fe();
          Ms(g, n, f.layoutBox, p), $p(m, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = u);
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
function Qw(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Jw(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function eb(e) {
  e.clearSnapshot();
}
function $u(e) {
  e.clearMeasurements();
}
function tb(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Bu(e) {
  e.isLayoutDirty = !1;
}
function nb(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function ib(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function ju(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function rb(e) {
  e.resolveTargetDelta();
}
function sb(e) {
  e.calcProjection();
}
function ob(e) {
  e.resetSkewAndRotation();
}
function ab(e) {
  e.removeLeadSnapshot();
}
function Wu(e, t, n) {
  e.translate = fe(t.translate, 0, n), e.scale = fe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function _u(e, t, n, i) {
  e.min = fe(t.min, n.min, i), e.max = fe(t.max, n.max, i);
}
function lb(e, t, n, i) {
  _u(e.x, t.x, n.x, i), _u(e.y, t.y, n.y, i);
}
function cb(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const ub = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Uu = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Hu = Uu("applewebkit/") && !Uu("chrome/") ? Math.round : Rt;
function Gu(e) {
  e.min = Hu(e.min), e.max = Hu(e.max);
}
function db(e) {
  Gu(e.x), Gu(e.y);
}
function Up(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Rw(Iu(t), Iu(n), 0.2);
}
function fb(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const hb = _p({
  attachResizeListener: (e, t) => or(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), go = {
  current: void 0
}, Hp = _p({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!go.current) {
      const e = new hb({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), go.current = e;
    }
    return go.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Ws = en({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function qu(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function pb(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = qu(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : qu(e[r], null);
        }
      };
  };
}
function mb(...e) {
  return Vs.useCallback(pb(...e), e);
}
class gb extends Vs.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (bi(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = bi(i) && i.offsetWidth || 0, o = bi(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function yb({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Tt(), a = O(null), l = O({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = De(Ws), u = o !== !1 ? e.props?.ref ?? e?.ref : void 0, d = mb(a, u);
  return Ka(() => {
    const { width: f, height: p, top: m, left: g, right: y, bottom: x, direction: b } = l.current;
    if (t || o === !1 || !a.current || !f || !p)
      return;
    const v = b === "rtl", k = n === "left" ? v ? `right: ${y}` : `left: ${g}` : v ? `left: ${g}` : `right: ${y}`, A = i === "bottom" ? `bottom: ${x}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const E = document.createElement("style");
    c && (E.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${p}px !important;
            ${k}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(E) && C.removeChild(E);
    };
  }, [t]), h(gb, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Vs.cloneElement(e, { ref: d }) });
}
const xb = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const u = mr(wb), d = Tt(), f = O(n), p = O(i);
  tr(() => {
    f.current = n, p.current = i;
  });
  let m = !0, g = It(() => (m = !1, {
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
  return o && m && (g = { ...g }), It(() => {
    u.forEach((y, x) => u.set(x, !1));
  }, [n]), Vs.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(yb, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(gr.Provider, { value: g, children: e });
};
function wb() {
  return /* @__PURE__ */ new Map();
}
function Ul(e = !0) {
  const t = De(gr);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Tt();
  $(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = Ee(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function bb() {
  return vb(De(gr));
}
function vb(e) {
  return e === null ? !0 : e.isPresent;
}
const Ir = (e) => e.key || "";
function Ku(e) {
  const t = [];
  return pg.forEach(e, (n) => {
    mg(n) && t.push(n);
  }), t;
}
const st = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Ul(s), f = It(() => Ku(e), [e]), p = s && !u ? [] : f.map(Ir), m = O(!0), g = O(f), y = mr(() => /* @__PURE__ */ new Map()), x = O(/* @__PURE__ */ new Set()), [b, v] = z(f), [k, A] = z(f);
  tr(() => {
    s && !u && !k.length && d?.();
  }, [u, s, k.length, d]), tr(() => {
    m.current = !1, g.current = f;
    for (let N = 0; N < k.length; N++) {
      const M = Ir(k[N]);
      p.includes(M) ? (y.delete(M), x.current.delete(M)) : y.get(M) !== !0 && y.set(M, !1);
    }
  }, [k, p.length, p.join("-")]);
  const E = [];
  if (f !== b) {
    let N = [...f], M = 0;
    for (const T of k) {
      const I = p.indexOf(Ir(T));
      I === -1 ? (N.splice(M++, 0, T), E.push(T)) : M = I + E.length + 1;
    }
    return o === "wait" && E.length && (N = E), A(Ku(N)), v(f), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = De(ll);
  return h(q, { children: k.map((N) => {
    const M = Ir(N), T = s && !u ? !1 : f === k || p.includes(M), I = () => {
      if (x.current.has(M))
        return;
      if (y.has(M))
        x.current.add(M), y.set(M, !0);
      else
        return;
      let F = !0;
      y.forEach((V) => {
        V || (F = !1);
      }), F && (C?.(), A(g.current), s && d?.(), i && i());
    };
    return h(xb, { isPresent: T, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: T ? void 0 : I, anchorX: a, anchorY: l, children: N }, M);
  }) });
}, Gp = en({ strict: !1 }), Yu = {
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
let Xu = !1;
function kb() {
  if (Xu)
    return;
  const e = {};
  for (const t in Yu)
    e[t] = {
      isEnabled: (n) => Yu[t].some((i) => !!n[i])
    };
  Cp(e), Xu = !0;
}
function qp() {
  return kb(), gw();
}
function Mb(e) {
  const t = qp();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Cp(t);
}
const _s = /* @__PURE__ */ en({});
function Sb(e, t) {
  if (js(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || sr(n) ? n : void 0,
      animate: sr(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Ab(e) {
  const { initial: t, animate: n } = Sb(e, De(_s));
  return It(() => ({ initial: t, animate: n }), [Zu(t), Zu(n)]);
}
function Zu(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Hl = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Kp(e, t, n) {
  for (const i in t)
    !Be(t[i]) && !Ep(i, n) && (e[i] = t[i]);
}
function Tb({ transformTemplate: e }, t) {
  return It(() => {
    const n = Hl();
    return Vl(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Cb(e, t) {
  const n = e.style || {}, i = {};
  return Kp(i, n, e), Object.assign(i, Tb(e, t)), i;
}
function Nb(e, t) {
  const n = {}, i = Cb(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Yp = () => ({
  ...Hl(),
  attrs: {}
});
function Pb(e, t, n, i) {
  const r = It(() => {
    const o = Yp();
    return mp(o, t, Lp(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Kp(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const Eb = /* @__PURE__ */ new Set([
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
function Ss(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Eb.has(e);
}
function Db(e, t) {
  return e.startsWith("on") ? !Ss(e) : t?.(e) ?? !Ss(e);
}
function Lb(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || Be(e[o]) || (Db(o, i) || n === !0 && Ss(o) || !t && !Ss(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const Rb = [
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
function Gl(e) {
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
      !!(Rb.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Ib(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? Gl(e) ? Pb : Nb)(t, i, r, e), u = Lb(t, typeof e == "string", o, a), d = e !== Ya ? { ...u, ...c, ref: n } : {}, { children: f } = t, p = It(() => Be(f) ? f.get() : f, [f]);
  return gg(e, {
    ...d,
    children: p
  });
}
function Ob({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Vb(n, i, r, e),
    renderState: t()
  };
}
function Vb(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const f in o)
    r[f] = ns(o[f]);
  let { initial: s, animate: a } = e;
  const l = js(e), c = Ap(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || s === !1;
  const d = u ? a : s;
  if (d && typeof d != "boolean" && !Bs(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let p = 0; p < f.length; p++) {
      const m = Pl(e, f[p]);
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
const Xp = (e) => (t, n) => {
  const i = De(_s), r = De(gr), o = () => Ob(e, t, i, r);
  return n ? o() : mr(o);
}, Fb = /* @__PURE__ */ Xp({
  scrapeMotionValuesFromProps: _l,
  createRenderState: Hl
}), zb = /* @__PURE__ */ Xp({
  scrapeMotionValuesFromProps: Rp,
  createRenderState: Yp
}), $b = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Bb(e, t, n) {
  const i = O(n);
  Ka(() => {
    i.current = n;
  });
  const r = O(null);
  return Ee((o) => {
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
const Zp = en({});
function ri(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function jb(e, t, n, i, r, o) {
  const { visualElement: s } = De(_s), a = De(Gp), l = De(gr), c = De(Ws), u = c.reducedMotion, d = c.skipAnimations, f = O(null), p = O(!1);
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
  const m = f.current, g = De(Zp);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Wb(f.current, n, r, g);
  const y = O(!1);
  Ka(() => {
    m && y.current && m.update(n, l);
  });
  const x = n[ap], b = O(!!x && typeof window < "u" && !window.MotionHandoffIsComplete?.(x) && window.MotionHasOptimisedAnimation?.(x));
  return tr(() => {
    p.current = !0, m && (y.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), b.current && m.animationState && m.animationState.animateChanges());
  }), $(() => {
    m && (!b.current && m.animationState && m.animationState.animateChanges(), b.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(x);
    }), b.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Wb(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Qp(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && ri(a),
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
function Qp(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Qp(e.parent);
}
function yo(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Mb(i);
  const o = n ? n === "svg" : Gl(e), s = o ? zb : Fb;
  function a(c, u) {
    let d;
    const f = {
      ...De(Ws),
      ...c,
      layoutId: _b(c)
    }, { isStatic: p, isValidProp: m } = f, g = Ab(c), y = s(c, p);
    if (!p && typeof window < "u") {
      Ub(f, i);
      const x = Hb(f);
      d = x.MeasureLayout, g.visualElement = jb(e, y, f, r, x.ProjectionNode, o);
    }
    return S(_s.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, Ib(e, c, Bb(y, g.visualElement, u), y, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Xa(a);
  return l[$b] = e, l;
}
function _b({ layoutId: e }) {
  const t = De(ll).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Ub(e, t) {
  const n = De(Gp).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Hn(!1, i, "lazy-strict-mode") : mt(!1, i, "lazy-strict-mode");
  }
}
function Hb(e) {
  const t = qp(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Gb(e, t) {
  if (typeof Proxy > "u")
    return yo;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => yo(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && Fs(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, yo(s, void 0, e, t)), n.get(s))
  });
}
const qb = (e, t) => t.isSVG ?? Gl(e) ? new kw(t) : new bw(t, {
  allowProjection: e !== Ya
});
class Kb extends xn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Cw(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Bs(t) && (this.unmountControls = t.subscribe(this.node));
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
let Yb = 0;
class Xb extends xn {
  constructor() {
    super(...arguments), this.id = Yb++, this.isExitComplete = !1;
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
          const a = $n(this.node, o, s);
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
const Zb = {
  animation: {
    Feature: Kb
  },
  exit: {
    Feature: Xb
  }
};
function vr(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const Qb = (e) => (t) => Bl(t) && e(t, vr(t));
function Qi(e, t, n, i) {
  return or(e, t, Qb(n), i);
}
const Jp = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Qu = (e, t) => Math.abs(e - t);
function Jb(e, t) {
  const n = Qu(e.x, t.x), i = Qu(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Ju = /* @__PURE__ */ new Set(["auto", "scroll"]);
class em {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Or(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = xo(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = Jb(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: x } = m, { timestamp: b } = ze;
      this.history.push({ ...x, timestamp: b });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Or(g, this.transformPagePoint), le.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: x, resumeAnimation: b } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && b && b(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = xo(m.type === "pointercancel" ? this.lastMoveEventInfo : Or(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(m, v), x && x(m, v);
    }, !Bl(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = vr(t), c = Or(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = ze;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, xo(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = yr(Qi(this.contextWindow, "pointermove", this.handlePointerMove, p), Qi(this.contextWindow, "pointerup", this.handlePointerUp, p), Qi(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Ju.has(i.overflowX) || Ju.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), le.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Zt(this.updatePoint);
  }
}
function Or(e, t) {
  return t ? { point: t(e.point) } : e;
}
function ed(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function xo({ point: e }, t) {
  return {
    point: e,
    delta: ed(e, tm(t)),
    offset: ed(e, e2(t)),
    velocity: t2(t, 0.1)
  };
}
function e2(e) {
  return e[0];
}
function tm(e) {
  return e[e.length - 1];
}
function t2(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = tm(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ ut(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ ut(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ ht(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function n2(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? fe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? fe(n, e, i.max) : Math.min(e, n)), e;
}
function td(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function i2(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: td(e.x, n, r),
    y: td(e.y, t, i)
  };
}
function nd(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function r2(e, t) {
  return {
    x: nd(e.x, t.x),
    y: nd(e.y, t.y)
  };
}
function s2(e, t) {
  let n = 0.5;
  const i = rt(e), r = rt(t);
  return r > i ? n = /* @__PURE__ */ Ai(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Ai(e.min, e.max - r, t.min)), Vt(0, 1, n);
}
function o2(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ta = 0.35;
function a2(e = Ta) {
  return e === !1 ? e = 0 : e === !0 && (e = Ta), {
    x: id(e, "left", "right"),
    y: id(e, "top", "bottom")
  };
}
function id(e, t, n) {
  return {
    min: rd(e, t),
    max: rd(e, n)
  };
}
function rd(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const l2 = /* @__PURE__ */ new WeakMap();
class c2 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Fe(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (d) => {
      n && this.snapToCursor(vr(d).point), this.stopAnimation();
    }, s = (d, f) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = Yx(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), zt((x) => {
        let b = this.getAxisMotionValue(x).get() || 0;
        if (Wt.test(b)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[x];
            k && (b = rt(k) * (parseFloat(b) / 100));
          }
        }
        this.originPoint[x] = b;
      }), g && le.update(() => g(d, f), !1, !0), ba(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: x } = f;
      if (m && this.currentDirection === null) {
        this.currentDirection = d2(x), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, x), this.updateAxis("y", f.point, x), this.visualElement.render(), y && le.update(() => y(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new em(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Jp(this.visualElement),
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
    if (!i || !Vr(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = n2(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && ri(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = i2(i.layoutBox, t) : this.constraints = !1, this.elastic = a2(n), r !== this.constraints && !ri(t) && i && this.constraints && !this.hasMutatedConstraints && zt((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = o2(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !ri(t))
      return !1;
    const i = t.current;
    mt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = _x(i, r.root, this.visualElement.getTransformPagePoint());
    let s = r2(r.layout.layoutBox, o);
    if (n) {
      const a = n(Bx(s));
      this.hasMutatedConstraints = !!a, a && (s = yp(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = zt((u) => {
      if (!Vr(u, n, this.currentDirection))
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
    return ba(this.visualElement, t), i.start($s(t, i, 0, n, this.visualElement, !1));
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
      if (!Vr(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - fe(s, a, 0.5) + l);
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
    if (!ri(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    zt((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = s2({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), zt((s) => {
      if (!Vr(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(fe(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    l2.set(this.visualElement, this);
    const t = this.visualElement.current, n = Qi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, p = f !== t && tw(f);
      u && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      ri(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = u2(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), le.read(r);
    const a = or(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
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
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Ta, dragMomentum: a = !0 } = t;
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
function sd(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function u2(e, t, n) {
  const i = xu(e, sd(n)), r = xu(t, sd(n));
  return () => {
    i(), r();
  };
}
function Vr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function d2(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class f2 extends xn {
  constructor(t) {
    super(t), this.removeGroupControls = Rt, this.removeListeners = Rt, this.controls = new c2(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Rt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const wo = (e) => (t, n) => {
  e && le.update(() => e(t, n), !1, !0);
};
class h2 extends xn {
  constructor() {
    super(...arguments), this.removePointerDownListener = Rt;
  }
  onPointerDown(t) {
    this.session = new em(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Jp(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: wo(t),
      onStart: wo(n),
      onMove: wo(i),
      onEnd: (o, s) => {
        delete this.session, r && le.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Qi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let bo = !1;
class p2 extends yg {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), bo && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), is.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), bo = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || le.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), $l.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    bo = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function nm(e) {
  const [t, n] = Ul(), i = De(ll);
  return h(p2, { ...e, layoutGroup: i, switchLayoutGroup: De(Zp), isPresent: t, safeToRemove: n });
}
const m2 = {
  pan: {
    Feature: h2
  },
  drag: {
    Feature: f2,
    ProjectionNode: Hp,
    MeasureLayout: nm
  }
};
function od(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && le.postRender(() => o(t, vr(t)));
}
class g2 extends xn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Zx(t, (n, i) => (od(this.node, i, "Start"), (r) => od(this.node, r, "End"))));
  }
  unmount() {
  }
}
class y2 extends xn {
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
    this.unmount = yr(or(this.node.current, "focus", () => this.onFocus()), or(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function ad(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && le.postRender(() => o(t, vr(t)));
}
class x2 extends xn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = iw(t, (r, o) => (ad(this.node, o, "Start"), (s, { success: a }) => ad(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Ca = /* @__PURE__ */ new WeakMap(), vo = /* @__PURE__ */ new WeakMap(), w2 = (e) => {
  const t = Ca.get(e.target);
  t && t(e);
}, b2 = (e) => {
  e.forEach(w2);
};
function v2({ root: e, ...t }) {
  const n = e || document;
  vo.has(n) || vo.set(n, {});
  const i = vo.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(b2, { root: e, ...t })), i[r];
}
function k2(e, t, n) {
  const i = v2(t);
  return Ca.set(e, n), i.observe(e), () => {
    Ca.delete(e), i.unobserve(e);
  };
}
const M2 = {
  some: 0,
  all: 1
};
class S2 extends xn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : M2[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = k2(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(A2(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function A2({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const T2 = {
  inView: {
    Feature: S2
  },
  tap: {
    Feature: x2
  },
  focus: {
    Feature: y2
  },
  hover: {
    Feature: g2
  }
}, C2 = {
  layout: {
    ProjectionNode: Hp,
    MeasureLayout: nm
  }
}, N2 = {
  ...Zb,
  ...T2,
  ...m2,
  ...C2
}, P2 = /* @__PURE__ */ Gb(N2, qb);
function As(e) {
  const t = mr(() => Qt(e)), { isStatic: n } = De(Ws);
  if (n) {
    const [, i] = z(e);
    $(() => t.on("change", i), []);
  }
  return t;
}
function im(e, t) {
  const n = As(t()), i = () => n.set(t());
  return i(), tr(() => {
    const r = () => le.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), Zt(i);
    };
  }), n;
}
function E2(e) {
  Yi.current = [], e();
  const t = im(Yi.current, e);
  return Yi.current = void 0, t;
}
function rs(e, t, n, i) {
  if (typeof e == "function")
    return E2(e);
  const o = typeof t == "function" ? t : hw(t, n, i), s = Array.isArray(e) ? ld(e, o) : ld([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function ld(e, t) {
  const n = mr(() => []);
  return im(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function Se() {
  !Wl.current && Tp();
  const [e] = z(vs.current);
  return process.env.NODE_ENV !== "production" && Fs(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function ql(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function rm(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && ql(t) ? Rl(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function D2(e, t, n) {
  return e * (t + 1) + n * t;
}
function cd(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function L2(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (jn(e, r), i--);
  }
}
function R2(e, t, n, i, r, o) {
  L2(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: fe(r, o, i[s]),
      easing: /* @__PURE__ */ Th(n, s)
    });
}
function I2(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function O2(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const V2 = "easeInOut", ko = 20;
function F2(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, cd(d, m.at, u, c));
      continue;
    }
    let [g, y, x = {}] = m;
    x.at !== void 0 && (d = cd(d, x.at, u, c));
    let b = 0;
    const v = (k, A, E, C = 0, N = 0) => {
      const M = z2(k), { delay: T = 0, times: I = Uh(M), type: F = t.type || "keyframes", repeat: V, repeatType: se, repeatDelay: ne = 0, ...B } = A;
      let { ease: U = t.ease || "easeOut", duration: _ } = A;
      const X = typeof T == "function" ? T(C, N) : T, oe = M.length, Ce = Cl(F) ? F : r?.[F || "keyframes"];
      if (oe <= 2 && Ce) {
        let Ft = 100;
        if (oe === 2 && j2(M)) {
          const ce = M[1] - M[0];
          Ft = Math.abs(ce);
        }
        const J = {
          ...t,
          ...B
        };
        _ !== void 0 && (J.duration = /* @__PURE__ */ ut(_));
        const ge = $h(J, Ft, Ce);
        U = ge.ease, _ = ge.duration;
      }
      _ ?? (_ = o);
      const ee = d + X;
      I.length === 1 && I[0] === 0 && (I[1] = 1);
      const gt = I.length - M.length;
      if (gt > 0 && _h(I, gt), M.length === 1 && M.unshift(null), V && Hn(V < ko, `Sequence segments can't repeat ${V} times — ignoring repeat option. Use a value below ${ko} or apply repeat at the sequence level instead.`), V && V < ko) {
        const Ft = _ > 0 ? ne / _ : 0;
        _ = D2(_, V, ne);
        const J = [...M], ge = [...I];
        U = Array.isArray(U) ? [...U] : [U];
        const ce = [...U], Ze = se === "reverse" || se === "mirror";
        let yt = J, Qe = ce;
        Ze && (yt = [...J].reverse(), se === "reverse" && (Qe = [...ce].reverse().map((Je) => typeof Je == "function" ? /* @__PURE__ */ hl(Je) : Je)));
        for (let Je = 0; Je < V; Je++) {
          const Ct = Ze && Je % 2 === 0, Nt = Ct ? yt : J, qn = Ct ? Qe : ce, Kn = (Je + 1) * (1 + Ft);
          Ft > 0 && (M.push(M[M.length - 1]), I.push(Kn), U.push("linear")), M.push(...Nt);
          for (let ft = 0; ft < Nt.length; ft++)
            I.push(ge[ft] + Kn), U.push(ft === 0 ? "linear" : /* @__PURE__ */ Th(qn, ft - 1));
        }
        I2(I, V, Ft);
      }
      const wn = ee + _;
      R2(E, M, U, I, ee, wn), b = Math.max(X + _, b), f = Math.max(wn, f);
    };
    if (Be(g)) {
      const k = ud(g, a);
      v(y, x, dd("default", k));
    } else {
      const k = rm(g, y, i, l), A = k.length;
      for (let E = 0; E < A; E++) {
        y = y, x = x;
        const C = k[E], N = ud(C, a);
        for (const M in y)
          v(y[M], $2(x, M), dd(M, N), E, A);
      }
    }
    u = d, d += b;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const y = p[g];
      y.sort(O2);
      const x = [], b = [], v = [];
      for (let C = 0; C < y.length; C++) {
        const { at: N, value: M, easing: T } = y[C];
        x.push(M), b.push(/* @__PURE__ */ Ai(0, f, N)), v.push(T || "easeOut");
      }
      b[0] !== 0 && (b.unshift(0), x.unshift(x[0]), v.unshift(V2)), b[b.length - 1] !== 1 && (b.push(1), x.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const k = s.get(m);
      k.keyframes[g] = x;
      const { type: A, ...E } = t;
      k.transition[g] = {
        ...E,
        duration: f,
        ease: v,
        times: b,
        ...n
      };
    }
  }), s;
}
function ud(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function dd(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function z2(e) {
  return Array.isArray(e) ? e : [e];
}
function $2(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const B2 = (e) => typeof e == "number", j2 = (e) => e.every(B2);
function W2(e, t) {
  return Be(e) || typeof e == "number" || typeof e == "string" && !ql(t);
}
function sm(e, t, n, i) {
  const r = [];
  if (W2(e, t))
    r.push(jp(e, ql(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = rm(e, t, i), s = o.length;
    mt(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...qx(l, t, c, Sp.get(l))) : r.push(...hp(vx(l) ?? Kx, l, t, c));
    }
  }
  return r;
}
function _2(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = Qt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return F2(r, t, n, { spring: rr }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...sm(l, s, a));
  }), i;
}
function U2(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function H2(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), U2(o)) {
      const { onComplete: f, ...p } = s || {};
      typeof f == "function" && (c = f), l = _2(o, { ...u, ...p }, t);
    } else {
      const { onComplete: f, ...p } = a || {};
      typeof f == "function" && (c = f), l = sm(o, s, { ...u, ...p }, t);
    }
    const d = new qy(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      jn(t.animations, d);
    })), d;
  }
  return r;
}
const vi = Object.assign(H2(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: bx,
  removeEffect: dp
}), K = P2;
function Kl(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function o7(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function om(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Li(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : om(t);
}
function am(e, t = Date.now()) {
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
function Us(e, t = !1) {
  if (e < 0) return `-${Us(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [o, s] = [Math.round(n * i) - r * i, i];
  for (; o && o % 2 === 0; ) [o, s] = [o / 2, s / 2];
  return [r || !o ? r : null, o ? `${o}/${s}` : null].filter((a) => a !== null).join("-");
}
function G2(e, t, n = 1) {
  return t === "in" ? `${Us(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function lm(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Us(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function a7(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function vt(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const q2 = typeof window > "u" ? $ : tt, K2 = he.out;
function Yl(e) {
  const t = O(null), [n, i] = z(0), [r, o] = z(!1), [s, a] = z(e), l = O(e);
  l.current !== e && (l.current = e, s && a(!1)), q2(() => {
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
    transition: { duration: c ? 0 : Q.settle, ease: K2 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Y2 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Ts(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function X2({ startedAt: e, className: t }) {
  const [n, i] = z(() => Date.now());
  $(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: Li(r) });
}
function cm({ open: e }) {
  const t = Se() === !0;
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
function um({ open: e, id: t, className: n, children: i }) {
  const r = Yl(e);
  return /* @__PURE__ */ h(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Z2(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Ts(e, Date.now()))} seconds`;
  const n = Ts(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function dm({ step: e, defaultOpen: t }) {
  const [n, i] = z(t ?? e.status === "failed");
  $(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Tt(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(te, { name: Y2[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("text-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ h(X2, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Li(Ts(e, Date.now())) }),
          c ? /* @__PURE__ */ h(cm, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: Z2(e) })
        ]
      }
    ),
    /* @__PURE__ */ S(um, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function Q2(e) {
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
function J2({ steps: e, defaultCollapsed: t }) {
  const [n, i] = z(!t), r = Tt();
  $(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + Ts(a, Date.now()), 0);
  return /* @__PURE__ */ S("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ S(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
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
            Li(o)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(cm, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(um, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ h(dm, { step: s }, s.id)) })
  ] });
}
function ev({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: Q2(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(J2, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(dm, { step: n.step }, n.step.id)
  ) });
}
function tv({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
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
    r.map((o, s) => /* @__PURE__ */ S("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ h("span", { className: G("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ h(te, { name: "warning" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-ink-soft", children: o.label || o.rule }),
      /* @__PURE__ */ h("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function nv({ startedAt: e }) {
  const [t, n] = z(() => Date.now());
  return $(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(q, { children: Li(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function l7({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error || "Something broke on my end." : null, s = [
    e.revision != null ? Kl(e.revision) : null,
    n ? /* @__PURE__ */ h(nv, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? om(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ S("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ S("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(te, { name: "check" }) }) : n ? null : /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(te, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: s.map((a, l) => /* @__PURE__ */ S("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ S("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ h(ev, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(tv, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function fd(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const ar = Gs(/[A-Za-z]/), Xl = Gs(/[\dA-Za-z]/);
function iv(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function yi(e) {
  return e !== null && e < -2;
}
function dt(e) {
  return e !== null && (e < 0 || e === 32);
}
function Kt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Hs = Gs(new RegExp("\\p{P}|\\p{S}", "u")), Wn = Gs(/\s/);
function Gs(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function rv(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const qs = (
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
      return lv;
    if (typeof e == "function")
      return Ks(e);
    if (typeof e == "object")
      return Array.isArray(e) ? sv(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        ov(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return av(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function sv(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = qs(e[n]);
  return Ks(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function ov(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Ks(n);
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
function av(e) {
  return Ks(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Ks(e) {
  return t;
  function t(n, i, r) {
    return !!(cv(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function lv() {
  return !0;
}
function cv(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const fm = [], uv = !0, Ji = !1, Na = "skip";
function hm(e, t, n, i) {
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
  const c = qs(o), u = r ? 1 : -1;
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
      let b = fm;
      if (a && x && (b = hd(a(f, m, p)), b[0] === Ji))
        return b;
      if ("children" in f && f.children) {
        const v = (
          /** @type {UnistParent} */
          f
        );
        if (v.children && b[0] !== Na) {
          let k = (r ? -1 : v.children.length) + u;
          const A = [...m, v];
          for (; k > -1 && k < v.children.length; ) {
            const E = v.children[k], C = d(E, k, A)();
            if (C[0] === Ji)
              return C;
            k = typeof C[1] == "number" ? C[1] : k + u;
          }
        }
      }
      if (l && x) {
        const v = hd(l(f, m, p));
        if (v[0] === Na)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === Ji || typeof v[1] == "number")
          return v;
      }
      return b;
    }
  }
}
function hd(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [uv, e] : e == null ? fm : [e];
}
function dv(e, t, n) {
  const r = qs((n || {}).ignore || []), o = fv(t);
  let s = -1;
  for (; ++s < o.length; )
    hm(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Na;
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
      let E = m(...b, A);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        p.lastIndex = k + 1;
      else {
        if (g !== k && v({ type: "text", value: c.value.slice(g, k) }), Array.isArray(E))
          for (const C of E) v(C);
        else E && v(E);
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
function fv(e) {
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
    t.push([hv(r[0]), pv(r[1])]);
  }
  return t;
}
function hv(e) {
  return typeof e == "string" ? new RegExp(rv(e), "g") : e;
}
function pv(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Mo = "phrasing", So = ["autolink", "link", "image", "label"];
function mv() {
  return {
    transforms: [kv],
    enter: {
      literalAutolink: yv,
      literalAutolinkEmail: Ao,
      literalAutolinkHttp: Ao,
      literalAutolinkWww: Ao
    },
    exit: {
      literalAutolink: vv,
      literalAutolinkEmail: bv,
      literalAutolinkHttp: xv,
      literalAutolinkWww: wv
    }
  };
}
function gv() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Mo,
        notInConstruct: So
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Mo,
        notInConstruct: So
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Mo,
        notInConstruct: So
      }
    ]
  };
}
function yv(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Ao(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function xv(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function wv(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function bv(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function vv(e) {
  this.exit(e);
}
function kv(e) {
  dv(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Mv],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Sv]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function Mv(e, t, n, i, r) {
  let o = "";
  if (!pm(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !Av(n)))
    return !1;
  const s = Tv(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function Sv(e, t, n, i) {
  return (
    // Not an expected previous character.
    !pm(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function Av(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Tv(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = fd(e, "(");
  let o = fd(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function pm(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Wn(n) || Hs(n)) && (!t || n !== 47);
}
function kr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
mm.peek = Ov;
function Cv() {
  this.buffer();
}
function Nv(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Pv() {
  this.buffer();
}
function Ev(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Dv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = kr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Lv(e) {
  this.exit(e);
}
function Rv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = kr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Iv(e) {
  this.exit(e);
}
function Ov() {
  return "[";
}
function mm(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function Vv() {
  return {
    enter: {
      gfmFootnoteCallString: Cv,
      gfmFootnoteCall: Nv,
      gfmFootnoteDefinitionLabelString: Pv,
      gfmFootnoteDefinition: Ev
    },
    exit: {
      gfmFootnoteCallString: Dv,
      gfmFootnoteCall: Lv,
      gfmFootnoteDefinitionLabelString: Rv,
      gfmFootnoteDefinition: Iv
    }
  };
}
function Fv(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: mm },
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
        t ? gm : zv
      )
    )), c(), l;
  }
}
function zv(e, t, n) {
  return t === 0 ? e : gm(e, t, n);
}
function gm(e, t, n) {
  return (n ? "" : "    ") + e;
}
const $v = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Zl.attention = Uv;
Zl.peek = Hv;
function Bv() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Wv },
    exit: { strikethrough: _v }
  };
}
function jv() {
  return {
    handlers: { delete: Zl },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: $v
      }
    ]
  };
}
function Wv(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function _v(e) {
  this.exit(e);
}
function Zl(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function Uv() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Hv() {
  return "~";
}
function Gv(e) {
  return e.length;
}
function qv(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Gv, o = [], s = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], y = [];
    let x = -1;
    for (e[u].length > c && (c = e[u].length); ++x < e[u].length; ) {
      const b = Kv(e[u][x]);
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
      o[d] = pd(i[d]);
  else {
    const g = pd(i);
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
        const E = l[d] - (y[d] || 0), C = o[d];
        if (C === 114)
          k = " ".repeat(E);
        else if (C === 99) {
          const N = E / 2;
          E % 2 ? (k = " ".repeat(N + 0.5), A = " ".repeat(N - 0.5)) : (k = " ".repeat(N), A = k);
        } else
          A = " ".repeat(E);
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
function Kv(e) {
  return e == null ? "" : String(e);
}
function pd(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Yv(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    Xv
  );
  return r(), s;
}
function Xv(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Zv(e, t) {
  return md(e, t.inConstruct, !0) && !md(e, t.notInConstruct, !1);
}
function md(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function gd(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Zv(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Qv(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function Jv(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function e5(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function t5(e, t, n, i) {
  const r = e5(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (Jv(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(o, n5);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Qv(o, r) + 1, 3)), c = n.enter("codeFenced");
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
function n5(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ql(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function i5(e, t, n, i) {
  const r = Ql(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function r5(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function lr(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Cs(e) {
  if (e === null || dt(e) || Wn(e))
    return 1;
  if (Hs(e))
    return 2;
}
function Ns(e, t, n) {
  const i = Cs(e), r = Cs(t);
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
ym.peek = s5;
function ym(e, t, n, i) {
  const r = r5(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), u = Ns(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = lr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Ns(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + lr(d));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function s5(e, t, n) {
  return n.options.emphasis || "*";
}
function xm(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), hm(e, o, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return s(l, d, u);
  }
}
const o5 = {};
function Jl(e, t) {
  const n = o5, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return wm(e, i, r);
}
function wm(e, t, n) {
  if (a5(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return yd(e.children, t, n);
  }
  return Array.isArray(e) ? yd(e, t, n) : "";
}
function yd(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = wm(e[r], t, n);
  return i.join("");
}
function a5(e) {
  return !!(e && typeof e == "object");
}
function l5(e, t) {
  let n = !1;
  return xm(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Ji;
  }), !!((!e.depth || e.depth < 3) && Jl(e) && (t.options.setext || n));
}
function c5(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (l5(e, n)) {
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
  return /^[\t ]/.test(c) && (c = lr(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
bm.peek = u5;
function bm(e) {
  return e.value || "";
}
function u5() {
  return "<";
}
vm.peek = d5;
function vm(e, t, n, i) {
  const r = Ql(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function d5() {
  return "!";
}
km.peek = f5;
function km(e, t, n, i) {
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
function f5() {
  return "!";
}
Mm.peek = h5;
function Mm(e, t, n) {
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
function h5() {
  return "`";
}
function Sm(e, t) {
  const n = Jl(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Am.peek = p5;
function Am(e, t, n, i) {
  const r = Ql(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (Sm(e, n)) {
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
function p5(e, t, n) {
  return Sm(e, n) ? "<" : "[";
}
Tm.peek = m5;
function Tm(e, t, n, i) {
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
function m5() {
  return "[";
}
function ec(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function g5(e) {
  const t = ec(e), n = e.options.bulletOther;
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
function y5(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Cm(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function x5(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? y5(n) : ec(n);
  const a = e.ordered ? s === "." ? ")" : "." : g5(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Cm(n) === s && u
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
function w5(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function b5(e, t, n, i) {
  const r = w5(n);
  let o = n.bulletCurrent || ec(n);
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
function v5(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const k5 = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  qs([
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
function M5(e, t, n, i) {
  return (e.children.some(function(s) {
    return k5(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function S5(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Nm.peek = A5;
function Nm(e, t, n, i) {
  const r = S5(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), u = Ns(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = lr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Ns(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + lr(d));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function A5(e, t, n) {
  return n.options.strong || "*";
}
function T5(e, t, n, i) {
  return n.safe(e.value, i);
}
function C5(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function N5(e, t, n) {
  const i = (Cm(n) + (n.options.ruleSpaces ? " " : "")).repeat(C5(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Pa = {
  blockquote: Yv,
  break: gd,
  code: t5,
  definition: i5,
  emphasis: ym,
  hardBreak: gd,
  heading: c5,
  html: bm,
  image: vm,
  imageReference: km,
  inlineCode: Mm,
  link: Am,
  linkReference: Tm,
  list: x5,
  listItem: b5,
  paragraph: v5,
  root: M5,
  strong: Nm,
  text: T5,
  thematicBreak: N5
};
function P5() {
  return {
    enter: {
      table: E5,
      tableData: xd,
      tableHeader: xd,
      tableRow: L5
    },
    exit: {
      codeText: R5,
      table: D5,
      tableData: To,
      tableHeader: To,
      tableRow: To
    }
  };
}
function E5(e) {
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
function D5(e) {
  this.exit(e), this.data.inTable = void 0;
}
function L5(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function To(e) {
  this.exit(e);
}
function xd(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function R5(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, I5));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function I5(e, t) {
  return t === "|" ? t : e;
}
function O5(e) {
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
    join: [V5],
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
    return qv(p, {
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
    const y = Pa.inlineCode(p, m, g);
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
function V5(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && F5(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function F5(e, t) {
  let n = !1;
  return xm(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Ji;
  }), !!((!e.depth || e.depth < 3) && Jl(e) && (t.options.setext || n));
}
function z5() {
  return {
    exit: {
      taskListCheckValueChecked: wd,
      taskListCheckValueUnchecked: wd,
      paragraph: B5
    }
  };
}
function $5() {
  return {
    handlers: { paragraph: j5 },
    join: [W5]
  };
}
function wd(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function B5(e) {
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
function j5(e, t, n, i) {
  if (!t || t.type !== "listItem" || Pm(t) !== e)
    return Pa.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Pa.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function W5(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Pm(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Pm(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function _5() {
  return [
    mv(),
    Vv(),
    Bv(),
    P5(),
    z5()
  ];
}
function U5(e) {
  return {
    extensions: [
      gv(),
      Fv(e),
      jv(),
      O5(e),
      $5()
    ]
  };
}
function ss(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const bd = {}.hasOwnProperty;
function H5(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    G5(t, e[n]);
  return t;
}
function G5(e, t) {
  let n;
  for (n in t) {
    const r = (bd.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        bd.call(r, s) || (r[s] = []);
        const a = o[s];
        q5(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function q5(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  ss(e, 0, 0, i);
}
const K5 = {
  tokenize: ek,
  partial: !0
}, Em = {
  tokenize: tk,
  partial: !0
}, Dm = {
  tokenize: nk,
  partial: !0
}, Lm = {
  tokenize: ik,
  partial: !0
}, Y5 = {
  tokenize: rk,
  partial: !0
}, Rm = {
  name: "wwwAutolink",
  tokenize: Q5,
  previous: Om
}, Im = {
  name: "protocolAutolink",
  tokenize: J5,
  previous: Vm
}, nn = {
  name: "emailAutolink",
  tokenize: Z5,
  previous: Fm
}, Ht = {};
function X5() {
  return {
    text: Ht
  };
}
let An = 48;
for (; An < 123; )
  Ht[An] = nn, An++, An === 58 ? An = 65 : An === 91 && (An = 97);
Ht[43] = nn;
Ht[45] = nn;
Ht[46] = nn;
Ht[95] = nn;
Ht[72] = [nn, Im];
Ht[104] = [nn, Im];
Ht[87] = [nn, Rm];
Ht[119] = [nn, Rm];
function Z5(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(d) {
    return !Ea(d) || !Fm.call(i, i.previous) || tc(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Ea(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(Y5, u, c)(d) : d === 45 || d === 95 || Xl(d) ? (o = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return o && r && ar(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function Q5(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Om.call(i, i.previous) || tc(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(K5, e.attempt(Em, e.attempt(Dm, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function J5(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(d) {
    return (d === 72 || d === 104) && Vm.call(i, i.previous) && !tc(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (ar(d) && r.length < 5)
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
    return d === null || iv(d) || dt(d) || Wn(d) || Hs(d) ? n(d) : e.attempt(Em, e.attempt(Dm, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function ek(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function tk(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(Lm, l, a)(c) : c === null || dt(c) || Wn(c) || c !== 45 && Hs(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function nk(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Lm, t, o)(s) : s === null || dt(s) || Wn(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function ik(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || dt(a) || Wn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || dt(a) || Wn(a) ? t(a) : i(a);
  }
  function o(a) {
    return ar(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : ar(a) ? (e.consume(a), s) : n(a);
  }
}
function rk(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return Xl(o) ? n(o) : t(o);
  }
}
function Om(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || dt(e);
}
function Vm(e) {
  return !ar(e);
}
function Fm(e) {
  return !(e === 47 || Ea(e));
}
function Ea(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Xl(e);
}
function tc(e) {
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
function sk(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Yt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return Kt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Kt(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const ok = {
  partial: !0,
  tokenize: ak
};
function ak(e, t, n) {
  return i;
  function i(o) {
    return Kt(o) ? Yt(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || yi(o) ? t(o) : n(o);
  }
}
const lk = {
  tokenize: gk,
  partial: !0
};
function ck() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: hk,
        continuation: {
          tokenize: pk
        },
        exit: mk
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: fk
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: uk,
        resolveTo: dk
      }
    }
  };
}
function uk(e, t, n) {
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
    const c = kr(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function dk(e, t) {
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
function fk(e, t, n) {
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
      d === null || d === 91 || dt(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(kr(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return dt(d) || (s = !0), o++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), o++, c) : c(d);
  }
}
function hk(e, t, n) {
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
      m === null || m === 91 || dt(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return o = kr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return dt(m) || (a = !0), s++, e.consume(m), m === 92 ? d : u;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, u) : u(m);
  }
  function f(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), Yt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function pk(e, t, n) {
  return e.check(ok, t, e.attempt(lk, t, n));
}
function mk(e) {
  e.exit("gfmFootnoteDefinition");
}
function gk(e, t, n) {
  const i = this;
  return Yt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function yk(e) {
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
            p && ss(f, f.length, 0, sk(p, s.slice(c + 1, l), a)), ss(f, f.length, 0, [["exit", d, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", u, a]]), ss(s, c - 1, l - c + 3, f), l = c + f.length - 2;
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
      const g = Cs(c);
      if (m === 126)
        return d > 1 ? l(m) : (s.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const y = s.exit("strikethroughSequenceTemporary"), x = Cs(m);
      return y._open = !x || x === 2 && !!g, y._close = !g || g === 2 && !!x, a(m);
    }
  }
}
class xk {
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
    wk(this, t, n, i);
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
function wk(e, t, n, i) {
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
function bk(e, t) {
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
function vk() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: kk,
        resolveAll: Mk
      }
    }
  };
}
function kk(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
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
    const F = I > -1 ? i.events[I][1].type : null, V = F === "tableHead" || F === "tableRow" ? E : l;
    return V === E && i.parser.lazy[i.now().line] ? n(T) : V(T);
  }
  function l(T) {
    return e.enter("tableHead"), e.enter("tableRow"), c(T);
  }
  function c(T) {
    return T === 124 || (s = !0, o += 1), u(T);
  }
  function u(T) {
    return T === null ? n(T) : yi(T) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), p) : n(T) : Kt(T) ? Yt(e, u, "whitespace")(T) : (o += 1, s && (s = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), s = !0, u) : (e.enter("data"), d(T)));
  }
  function d(T) {
    return T === null || T === 124 || dt(T) ? (e.exit("data"), u(T)) : (e.consume(T), T === 92 ? f : d);
  }
  function f(T) {
    return T === 92 || T === 124 ? (e.consume(T), d) : d(T);
  }
  function p(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), s = !1, Kt(T) ? Yt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : m(T));
  }
  function m(T) {
    return T === 45 || T === 58 ? y(T) : T === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : A(T);
  }
  function g(T) {
    return Kt(T) ? Yt(e, y, "whitespace")(T) : y(T);
  }
  function y(T) {
    return T === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), x) : T === 45 ? (o += 1, x(T)) : T === null || yi(T) ? k(T) : A(T);
  }
  function x(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), b(T)) : A(T);
  }
  function b(T) {
    return T === 45 ? (e.consume(T), b) : T === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(T));
  }
  function v(T) {
    return Kt(T) ? Yt(e, k, "whitespace")(T) : k(T);
  }
  function k(T) {
    return T === 124 ? m(T) : T === null || yi(T) ? !s || r !== o ? A(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : A(T);
  }
  function A(T) {
    return n(T);
  }
  function E(T) {
    return e.enter("tableRow"), C(T);
  }
  function C(T) {
    return T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), C) : T === null || yi(T) ? (e.exit("tableRow"), t(T)) : Kt(T) ? Yt(e, C, "whitespace")(T) : (e.enter("data"), N(T));
  }
  function N(T) {
    return T === null || T === 124 || dt(T) ? (e.exit("data"), C(T)) : (e.consume(T), T === 92 ? M : N);
  }
  function M(T) {
    return T === 92 || T === 124 ? (e.consume(T), N) : N(T);
  }
}
function Mk(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new xk();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (vd(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", u, t]])), r = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], d = Fr(f, t, o, r, void 0, d), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], d = Fr(f, t, o, r, void 0, d)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], d = Fr(f, t, o, r, n, d)) : s[1] !== 0 && (d = Fr(f, t, s, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && vd(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = bk(t.events, n));
  }
  return e;
}
function Fr(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, si(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = si(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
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
  return r !== void 0 && (o.end = Object.assign({}, si(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function vd(e, t, n, i, r) {
  const o = [], s = si(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function si(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Sk = {
  name: "tasklistCheck",
  tokenize: Tk
};
function Ak() {
  return {
    text: {
      91: Sk
    }
  };
}
function Tk(e, t, n) {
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
    return dt(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return yi(l) ? t(l) : Kt(l) ? e.check({
      tokenize: Ck
    }, t, n)(l) : n(l);
  }
}
function Ck(e, t, n) {
  return Yt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Nk(e) {
  return H5([
    X5(),
    ck(),
    yk(e),
    vk(),
    Ak()
  ]);
}
const Pk = {};
function Ek(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Pk, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Nk(n)), o.push(_5()), s.push(U5(n));
}
const Dk = ["img"], Lk = en(() => {
});
function Rk({ number: e, children: t }) {
  const n = De(Lk)(e);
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
const Da = "#message-", Ik = (e) => e?.startsWith(Da) ? Number(e.slice(Da.length)) : void 0;
function Ok() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: Da + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
    })));
  };
  return e;
}
const Vk = {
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
    const n = Ik(t.href);
    return n ? /* @__PURE__ */ h(Rk, { number: n, children: t.children }) : /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t });
  }
}, Fk = [Ek, Ok];
function c7({ content: e, streaming: t = !1 }) {
  const n = It(
    () => /* @__PURE__ */ h(
      xg,
      {
        skipHtml: !0,
        remarkPlugins: Fk,
        disallowedElements: Dk,
        components: Vk,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: G(t && "md-streaming"), children: n });
}
const zk = en(void 0), $k = () => De(zk);
function Ys() {
  const e = $k();
  return (t, n = 3) => G2(t, e, n);
}
const Bk = new Set("ac aa aaa abs ams asa cd cnc cpu dc din diy dvd esp gpu gps hdd hdmi ht ir lcd led nfc nvme oled pc pcb petg pla psu pvc qr rfid rgb sd ssd tpu tv ups usb vesa vhb wifi xl xxl".split(" "));
function nc(e) {
  const t = e.split("_").filter(Boolean).map((n) => n === "wifi" ? "Wi-Fi" : Bk.has(n) || /^m\d+$/.test(n) ? n.toUpperCase() : n).join(" ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const u7 = (e) => nc(e).replace(/^[A-Z](?=[a-z]|\s|$)(?!i-)/, (t) => t.toLowerCase()), d7 = (e) => /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(e) ? nc(e) : e, jk = {
  standard: "Published",
  found: "Found",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Wk(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function _k({ children: e }) {
  return /* @__PURE__ */ S("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function f7({ spec: e }) {
  const t = Ys();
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
            vt(n.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ S("details", { className: "group", children: [
            /* @__PURE__ */ S("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: vt(n.name) }),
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
                vt(i.view),
                " view · ",
                i.label,
                i.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, n.name);
        const r = Wk(n);
        return /* @__PURE__ */ S(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: n.provisional ? `${n.how} · a best guess until it is measured` : n.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: vt(n.name) }),
              /* @__PURE__ */ S("dd", { className: "mono-value text-ink", children: [
                n.provisional ? "~" : "",
                t(n.value_mm)
              ] }),
              /* @__PURE__ */ h("dd", { className: r === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: jk[r] })
            ]
          },
          n.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(_k, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((n, i) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: n.criterion }, i)) })
      ] }) : null
    ] })
  ] });
}
function Uk(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function h7({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Uk(e), c = Ys(), u = e.provisional && n;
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
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: vt(e.name) }),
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
            disabled: o,
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft disabled:opacity-60",
            children: o ? "Rebuilding…" : "Rebuild"
          }
        ) : null
      ] }) : null
    ] })
  ] });
}
function p7(e) {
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
function m7({ designs: e, onChoose: t }) {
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
const Hk = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Gk = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Ve = Xa(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ S(
    "button",
    {
      ref: c,
      type: a,
      className: G(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        Hk[t],
        t !== "accent" && "disabled:opacity-50",
        Gk[n],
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
function Xs({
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
const qk = he.out;
function La({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: o = !1,
  className: s
}) {
  const a = Tt(), l = Se(), c = O([]), [u, d] = z(null), f = e.findIndex((x) => x.value === n), p = f < 0 && n ? 0 : f, m = u ?? Math.max(p, 0), g = (x) => {
    const b = (x + e.length) % e.length;
    c.current[b]?.focus();
  }, y = (x) => {
    x !== n && (Si("toggle"), i(x));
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
        s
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
            o ? "h-[30px]" : "h-6",
            o ? "px-[11px]" : r ? "px-2" : "px-2.5",
            b === p ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === p ? /* @__PURE__ */ h(
              K.span,
              {
                layoutId: a,
                "aria-hidden": !0,
                transition: { duration: l ? 0 : Q.settle, ease: qk },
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
const Kk = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Yk = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function g7(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function y7({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const r = Ys(), [o, s] = z(""), [a, l] = z(null), [c, u] = z(""), [d, f] = z(null), [p, m] = z(null), g = e.filter((C) => C.state !== "open"), y = e.find((C) => C.state === "open"), [x, b] = z(y?.id);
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
  }, E = (C) => {
    C.preventDefault(), o.trim() && A({ size: o.trim(), unit: v, how: c || void 0 });
  };
  return /* @__PURE__ */ S("section", { "aria-label": `Size needed: ${vt(y.name)}`, className: "flex flex-col gap-3", children: [
    g.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: g.map((C) => /* @__PURE__ */ S("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: vt(C.name) }),
      /* @__PURE__ */ S("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        r(C.value_mm ?? 0)
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ S("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: vt(y.name) }),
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
              "aria-label": `Skip ${vt(y.name)}`,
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
          y.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${y.diagram}`, alt: `Where to measure ${vt(y.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: y.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: y.why })
        ] }),
        t ? /* @__PURE__ */ S(q, { children: [
          /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ S("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ h(
                "input",
                {
                  "aria-label": `${vt(y.name)} in ${v === "in" ? "inches" : "millimeters"}`,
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
                  className: G(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ h(La, { label: "Unit", options: Kk, value: v, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ h("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ h(La, { label: "Measured with", options: Yk, value: c, onValueChange: u }),
          /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(Ve, { type: "submit", variant: "accent", size: "md", disabled: k || !o.trim(), children: "Use this size" }),
            /* @__PURE__ */ S("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ S(Ve, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                A({ guess: !0 });
              }, children: [
                "I don't know, use ",
                r(y.guess_mm)
              ] }),
              n ? /* @__PURE__ */ h(Ve, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(y), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, y.id)
  ] });
}
const x7 = "3D printer";
function w7(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const un = 16732720, ic = 7306123, Ps = 14015200, kd = 0.3, Co = 0.01;
function Xk(e, t) {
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
function Zk(e) {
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
    const l = i.find((c) => c.part === s && (s || Math.abs(c.surface - a) <= Co * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(o)) : i.push({ part: s, surface: a, places: [o] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((o, s) => r.set(o, s % 2 ? Ps : un));
  else if (i.length) {
    const o = Math.max(...i.map((u) => u.surface)), s = i.find((u) => u.surface >= o * (1 - Co)), a = i.filter((u) => u !== s), l = Math.min(...a.map((u) => u.surface)), c = l < o * kd ? a.filter((u) => u.surface < o * kd) : a.filter((u) => u.surface <= l * (1 + Co)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === s ? ic : c.includes(u) ? un : Ps);
  }
  return e.map((o) => {
    const s = t(o);
    return s !== null && /^(part$|body-)/.test(o.paint) ? r.get(s) ?? null : null;
  });
}
const No = 120, Qk = 0.35, Jk = 0.25, e3 = 0.1, t3 = 0.5;
function Md(e, [t, n, i]) {
  const r = Math.hypot(t, n), o = Math.hypot(r, i), s = new Float64Array(e.length);
  for (let a = 0; a < s.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    s[a] = (e[a + 1] * t - e[a] * n) / r, s[a + 1] = (e[a + 2] * r - l * i) / o, s[a + 2] = (l * r + e[a + 2] * i) / o;
  }
  return s;
}
const Sd = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function Ad(e, t, n) {
  const i = Md(e, n), r = Md(t, n), o = [], s = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = Sd(i, c);
    u <= 0 || (o.push(c), s.push(a += u));
  }
  if (!o.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < No; c++) {
    for (; u < o.length - 1 && s[u] < (c + 0.5) / No * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const p = o[u], m = (b) => i[p + b] + d * (i[p + 3 + b] - i[p + b]) + f * (i[p + 6 + b] - i[p + b]), [g, y, x] = [m(0), m(1), m(2) + t3];
    for (let b = 0; b < r.length; b += 9) {
      const v = Sd(r, b);
      if (Math.abs(v) < 1e-9) continue;
      const k = g - r[b], A = y - r[b + 1], E = (k * (r[b + 7] - r[b + 1]) - (r[b + 6] - r[b]) * A) / v, C = ((r[b + 3] - r[b]) * A - k * (r[b + 4] - r[b + 1])) / v;
      if (!(E < 0 || C < 0 || E + C > 1) && !(r[b + 2] + E * (r[b + 5] - r[b + 2]) + C * (r[b + 8] - r[b + 2]) <= x)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / No;
}
function n3(e, t, n) {
  const i = Ad(e, t, n);
  if (i >= Qk) return n;
  const [r, o, s] = n, a = [n, [-r, o, s], [-r, -o, s], [r, -o, s]], l = [i, ...a.slice(1).map((u) => Ad(e, t, u))], c = Math.max(...l);
  return c < i + Jk ? n : a[l.findIndex((u) => u >= c - e3)];
}
const Po = 1e4, Td = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), Cd = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function zm(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, o = Math.cos(Le.DEG2RAD * t), s = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = Td(n.count);
  for (let A = 0; A < n.count; A++) {
    const E = a[A] = Math.round(n.getX(A) * Po), C = l[A] = Math.round(n.getY(A) * Po), N = c[A] = Math.round(n.getZ(A) * Po);
    let M = Cd(E, C, N) & u.length - 1;
    for (; u[M] >= 0; M = M + 1 & u.length - 1) {
      const T = u[M];
      if (a[T] === E && l[T] === C && c[T] === N) break;
    }
    u[M] < 0 && (u[M] = A), s[A] = u[M];
  }
  const d = Td(r), f = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const x = (A, E) => {
    let C = Cd(s[A], s[E], 0) & d.length - 1;
    for (; d[C] >= 0; C = C + 1 & d.length - 1) {
      const N = d[C];
      if (s[f[N]] === s[A] && s[p[N]] === s[E]) break;
    }
    return C;
  }, b = [], v = (A, E) => b.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(E), n.getY(E), n.getZ(E)), k = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let X = 0; X < 3; X++) k[X] = i ? i.getX(A + X) : A + X;
    const [E, C, N] = k;
    if (s[E] === s[C] || s[C] === s[N] || s[N] === s[E]) continue;
    const [M, T, I] = [n.getX(N) - n.getX(C), n.getY(N) - n.getY(C), n.getZ(N) - n.getZ(C)], [F, V, se] = [n.getX(E) - n.getX(C), n.getY(E) - n.getY(C), n.getZ(E) - n.getZ(C)];
    let [ne, B, U] = [T * se - I * V, I * F - M * se, M * V - T * F];
    const _ = Math.sqrt(ne * ne + B * B + U * U);
    _ > 0 && ([ne, B, U] = [ne / _, B / _, U / _]);
    for (let X = 0; X < 3; X++) {
      const [oe, Ce] = [k[X], k[(X + 1) % 3]], ee = d[x(Ce, oe)];
      if (ee >= 0 && g[ee]) {
        ne * m[ee * 3] + B * m[ee * 3 + 1] + U * m[ee * 3 + 2] <= o && v(oe, Ce), g[ee] = 0;
        continue;
      }
      const gt = x(oe, Ce);
      d[gt] >= 0 || (d[gt] = y, f[y] = oe, p[y] = Ce, m.set([ne, B, U], y * 3), g[y++] = 1);
    }
  }
  for (let A = 0; A < y; A++) g[A] && v(f[A], p[A]);
  return new Float32Array(b);
}
class i3 extends gn {
  constructor() {
    super(), this.setIndex([0, 2, 1, 2, 3, 1]), this.setAttribute("position", new Za([-1, 2, 0, 1, 2, 0, -1, -1, 0, 1, -1, 0], 3)), this.deleteAttribute("uv");
  }
}
const Tn = (e, t, n) => {
  if (!e.includes(t)) throw new Error(`three's line shader has no ${t}`);
  return e.split(t).join(n);
};
class $m extends mn {
  constructor(t) {
    super(t);
    let n = Tn(this.vertexShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;");
    n = Tn(n, "vUv = uv;", ""), n = Tn(n, "dir = normalize( dir );", "span = length( dir ) * resolution.y / linewidth; dir = normalize( dir );"), this.vertexShader = Tn(n, "gl_Position = clip;", "clip.z += ( position.y < 0.5 ? ndcStart.z - ndcEnd.z : ndcEnd.z - ndcStart.z ) / max( span, 1.0 ) * clip.w; gl_Position = clip; at = vec3( position.x, position.y < 0.5 ? position.y : position.y - 1.0 + span, 1.0 ) * clip.w;");
    let i = Tn(this.fragmentShader, "varying vec2 vUv;", "varying vec3 at; flat varying float span;");
    i = Tn(i, "if ( abs( vUv.y ) > 1.0 ) {", "vec2 off = at.xy / at.z; off.y -= clamp( off.y, 0.0, span ); if ( dot( off, off ) > 1.0 && off.y != 0.0 ) discard; if ( false ) {"), this.fragmentShader = Tn(i, "vUv.", "at.");
  }
}
const cr = 256, r3 = cr * 8, Nd = /* @__PURE__ */ new WeakMap();
function s3(e) {
  const t = Nd.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (cr * 3)) * 6);
  for (let o = 0, s = 0; s < i.count; o += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(s + cr * 3, i.count); s < c; s++) {
      const u = i.getX(s);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[o + c] = a[c] - 1e-3, r[o + 3 + c] = l[c] + 1e-3;
  }
  return Nd.set(e, r), r;
}
function Pd(e, t, { origin: n, direction: i }) {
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
function o3(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < r3 * 3) return ae.prototype.raycast.call(this, e, t);
  const r = s3(n), o = new wg().copy(e.ray).applyMatrix4(new it().copy(this.matrixWorld).invert()), { start: s, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!Pd(r, l, o)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && Pd(r, l + 6, o); ) l += 6;
      n.drawRange = { start: c * cr * 3, count: (l / 6 + 1 - c) * cr * 3 }, ae.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: s, count: a };
  }
}
const _e = {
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
}, Ti = () => Ut() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: _e.stage, gridMinor: _e.gridMinor, gridMajor: _e.gridMajor, gridBorder: _e.gridBorder }, a3 = { fail: 0.4, warn: 0.38 }, l3 = 0.62, c3 = 25, Bm = (e, t) => e === "fail" ? t.fail : t.warn, qi = (e, t) => {
  const n = new Ot();
  return n.setAttribute("position", new ct(new Float32Array(e), 3)), new Mi(n, t);
};
function u3([e, t], n = 10) {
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
  ], d = Ti(), f = new xe();
  return f.add(
    qi(a, new Bt({ color: d.gridMinor, toneMapped: !1 })),
    qi(l, new Bt({ color: d.gridMajor, toneMapped: !1 })),
    qi(u, new Bt({ color: d.gridBorder, toneMapped: !1 })),
    qi(c, new Bt({ color: _e.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function d3(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), o = r / 2, s = Ti(), a = new xe(), l = [new Ae(s.gridMinor), new Ae(s.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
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
    const f = qi(u, new Bt({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new ct(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function f3(e) {
  const t = new xe(), n = new Te({ color: Ti().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, o, s] of e) {
    const a = new ae(new pr(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
function h3([e, t, n, i, r]) {
  const o = Math.max(r, 1), s = new ae(new Qa(n - e, i - t, o), new Te({ color: Ti().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return s.position.set((e + n) / 2, (t + i) / 2, o / 2), s;
}
const zr = 1.2;
function p3(e) {
  const t = new ae(
    new Qa(1, zr, zr),
    new Te({ color: _e.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + zr * 2, zr / 2), t;
}
const jm = (e) => {
  const t = e.getSize(new D());
  return Math.max(t.x, t.y, t.z) || 10;
}, Ed = [0.8, 0.64], Es = new D(0.7, -0.75, 0.6), Wm = new D(-0.375, -0.927, 0.364), m3 = [0.84, 0.78];
function _m(e, t, n, i, r = Wm, o = m3) {
  Mr(e, t, i, r), e.updateMatrixWorld();
  const s = [];
  for (const E of n) {
    if (!E.isMesh || !E.visible || E.name === "target") continue;
    const C = E.geometry.getAttribute("position"), N = Math.ceil(C.count / 600);
    for (let M = 0; M < C.count; M += N) s.push(E.localToWorld(new D().fromBufferAttribute(C, M)));
  }
  if (!s.length) return;
  const [a, l, c] = [0, 1, 2].map((E) => new D().setFromMatrixColumn(e.matrixWorld, E)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * o[0], u * o[1]], p = (E, C, N) => Math.max(...s.map((M) => N * M.dot(E) + C * M.dot(c))), [m, g, y, x] = [p(a, d, 1), p(a, d, -1), p(l, f, 1), p(l, f, -1)], b = (m - g) / 2, v = (y - x) / 2, k = Math.max((m + g) / 2 / d, (y + x) / 2 / f), A = i.getCenter(new D()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, b).addScaledVector(l, v).addScaledVector(c, A), e.position.copy(t.target).addScaledVector(c, k - A), t.update();
}
function Mr(e, t, n, i = Es) {
  const r = n.getCenter(new D()), o = jm(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const s = Math.tan(e.fov * Math.PI / 180 / 2), a = new D().setFromMatrixColumn(e.matrixWorld, 0), l = new D().setFromMatrixColumn(e.matrixWorld, 1), c = new D().setFromMatrixColumn(e.matrixWorld, 2);
  let u = o / 2;
  const d = new D();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const p = d.dot(c);
    u = Math.max(
      u,
      p + Math.abs(d.dot(a)) / (s * e.aspect * Ed[0]),
      p + Math.abs(d.dot(l)) / (s * Ed[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = o / 100, e.far = o * 100, e.updateProjectionMatrix(), t.update();
}
function g3(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Um(e, t, n) {
  const i = jm(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Hm(e, t) {
  return e.updateMatrixWorld(), new Mg().setFromProjectionMatrix(
    new it().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const y3 = /^color-([0-9a-f]{6})-/, x3 = /^piece-\d+-1$/, w3 = /^hardware-(brass|steel|rubber|bulb)$/, Sr = (e) => w3.test(e), bt = (e) => e === "context" || Sr(e);
function b3(e) {
  const t = y3.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Ra = (e) => e.userData.color, v3 = 1.15, k3 = (e) => new i3().setPositions(zm(e, c3)), rc = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, el).l < 0.2, M3 = 0.42;
function os(e, t = M3) {
  const n = new Ae(e);
  return rc(n) ? n.lerp(new Ae(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function S3(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: Xk(l.geometry, l.userData.placed) };
  }), o = Zk(r), s = new xe(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const p = new Bn({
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
    const m = new ae(f, p);
    m.raycast = o3;
    for (const y of [].concat(c.material)) y.dispose();
    m.name = u, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), d && (m.userData.piece = d), c.userData.placed && (m.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), s.add(m);
    const g = (y) => {
      a.has(f) || a.set(f, k3(f)), m.add(new At(a.get(f), new $m({ color: y, linewidth: v3, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (Sr(u)) {
      const y = u === "hardware-bulb", x = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      p.color.setHex(x), p.roughness = u === "hardware-rubber" ? 0.8 : 0.45, y ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(os(x));
      const b = new ae(
        f,
        new Te({ color: x, transparent: !0, opacity: 0.35, depthFunc: nh, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      b.renderOrder = 2, m.add(b);
    } else if (u === "context") {
      const y = pn(c);
      y?.color ? p.color.set(y.color) : p.color.setHex(n.context), y && (m.userData.look = y), !y || y.clear ? (p.transparent = !0, p.opacity = y ? Ia : E3) : m.castShadow = m.receiveShadow = !0, y?.clear && Oa(m), y && !c.userData.sculpted && g(os(p.color.getHex(), y.clear ? D3 : L3)), p.side = kt;
    } else {
      const y = o[l], x = b3(u) ?? (u === "text" ? n.text : x3.test(u) ? n.pieceAlt : y ?? n.part);
      m.userData.color = x, p.color.setHex(x), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(os(x)), pn(c)?.clear && (m.userData.look = pn(c), p.transparent = !0, p.opacity = Ia, Oa(m));
    }
  }
  return s;
}
const A3 = 0.8, T3 = ({ turn: e }) => new Mt().setFromRotationMatrix(new it().set(e[0], e[1], e[2], 0, e[3], e[4], e[5], 0, e[6], e[7], e[8], 0, 0, 0, 0, 1)), Dd = (e, t) => t?.from ? new D(e.x * Math.sign(t.from[0] * Es.x), e.y * Math.sign(t.from[1] * Es.y), e.z) : e;
function C3(e, { clear: t, patch: n }) {
  for (const o of t ? e.children : [])
    o.name === "context" && !pn(o) && (o.material.opacity = Ia, Oa(o));
  if (!n) return;
  const i = new Ot();
  i.setAttribute("position", new Za(n.points.flat(), 3)), i.setIndex(n.faces.flat());
  const r = new ae(i, new Te({ color: n.color, transparent: !0, opacity: n.share, depthWrite: !1, toneMapped: !1 }));
  r.name = "context", r.userData.place = !0, r.raycast = () => {
  }, e.add(r);
}
function N3(e, t) {
  const n = new Oe();
  for (const r of Ri(e)) n.expandByObject(r);
  if (n.isEmpty()) return t;
  const i = n.getSize(new D());
  return n.clone().expandByScalar(Math.max(i.x, i.y, i.z) * A3 * 0.75).intersect(t);
}
const pn = (e) => e.userData.look, P3 = (e) => e.children.some((t) => t.name === "context" && !!pn(t));
function Ld(e, t) {
  const n = e.children.filter((o) => o.isMesh && o.visible && o.name !== "target"), i = n.filter((o) => o.name === "context" && !pn(o)?.clear);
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
  return new D(...n3(r(n.filter((o) => o.name !== "context" && !pn(o)?.clear)), r(i), [t.x, t.y, t.z]));
}
const E3 = 0.9, Ia = 0.4, D3 = 0.3, L3 = 0.25;
function Oa(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const R3 = 0.16;
function Eo(e, t) {
  for (const n of Ri(e)) {
    const { material: i } = n;
    i.transparent === t || pn(n)?.clear || (i.transparent = t, i.opacity = t ? R3 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Ar = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !bt(t.name));
function I3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Ar(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function O3(e, t) {
  for (const n of Ar(e)) n.visible = !t.includes(n.userData.piece.index);
}
const ur = (e, t) => Ar(e).filter((n) => n.visible && n.userData.piece.index === t), V3 = 0.06, F3 = 0.25, $r = 1e-3;
function z3(e, t) {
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
const $3 = (e, t) => e.lo[0] < t.hi[0] - $r && t.lo[0] < e.hi[0] - $r && e.lo[1] < t.hi[1] - $r && t.lo[1] < e.hi[1] - $r, Rd = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Gm(e, t, n = [0, 0, 1]) {
  const i = Ar(e), r = new D(...n).normalize(), o = new D().crossVectors(r, Math.abs(r.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), s = [o, new D().crossVectors(r, o), r], a = z3(i, s), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), d = V3 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, y], [x, b]) => y.lo[2] - b.lo[2] || Rd(b) - Rd(y) || g - x
  ), p = /* @__PURE__ */ new Map();
  for (const [g, y] of f) {
    let x = 0;
    for (const [b, v] of p) {
      const k = a.get(b);
      $3(y, k) && (x = Math.max(x, k.hi[2] + v + d - y.lo[2]));
    }
    p.set(g, x);
  }
  const m = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, x = a.get(y), b = [0, 1].map((v) => ((x.lo[v] + x.hi[v]) / 2 - m[v]) * F3);
    g.position.copy(s[0]).multiplyScalar(b[0]).addScaledVector(s[1], b[1]).addScaledVector(r, p.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Id(e, t, n, i) {
  const o = t.intersectObjects(Ri(e).filter((s) => s.visible), !1).find((s) => !i || n.distanceToPoint(s.point) >= 0)?.object.userData.piece;
  return o?.part ? o : null;
}
const B3 = 5592405, j3 = 0.75;
function W3(e, t) {
  for (const n of Ar(e)) {
    const i = !!t && n.userData.piece.part === t, r = n.userData.closed?.material;
    for (const o of [].concat(n.material, r ?? [])) o.emissive.setHex(i ? B3 : 0);
    for (const o of n.children) o instanceof At && o.material.color.copy(os(Ra(n), i ? j3 : void 0));
  }
}
const Ri = (e) => e.children.filter((t) => t.isMesh && !bt(t.name) && t.name !== "target");
function _3(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Oe();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Oe();
  for (const a of Ri(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new D()), o = new D(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new Mt()) : new Mt();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function Ds(e, t = !1) {
  const n = new Oe(), i = new D();
  for (const r of Ri(e)) {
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
const Od = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: vg
};
function U3(e, t) {
  const n = new Te({
    ...Od,
    clippingPlanes: [t],
    side: bg,
    stencilFail: eo,
    stencilZFail: eo,
    stencilZPass: eo
  }), i = new Te({
    ...Od,
    clippingPlanes: [t],
    side: kg,
    stencilFail: to,
    stencilZFail: to,
    stencilZPass: to
  });
  return [n, i].map((r) => new ae(e.geometry, r));
}
function H3(e, t, n, i) {
  const r = new Ot();
  r.setAttribute("position", new ct(new Float32Array(e), 3));
  const o = new Te({
    color: Bm(t, i),
    transparent: !0,
    opacity: a3[t],
    side: kt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new ae(r, o);
}
function G3(e, t, n) {
  const i = new Ot();
  i.setAttribute("position", new ct(new Float32Array(e), 3));
  const r = new Mi(
    new Ja(i, 1),
    new Bt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function q3(e, t, n, i, r) {
  const o = [];
  for (let d = 0; d + 5 < e.length; d += 3) o.push(...e.slice(d, d + 6));
  const s = new Ot();
  s.setAttribute("position", new ct(new Float32Array(o), 3));
  const a = new xe(), l = new Mi(s, new Bt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Mi(
    s,
    new Bt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new ae(new Pi(1, 12, 8), new Te({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Do = { color: _e.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function K3(e, t, n, i, r = !1) {
  const o = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new ae(new Pi(1, 12, 8), new Te({ ...Do, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new At(new gn().setPositions(l), new mn({ ...Do, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const s = new Ot();
  s.setAttribute("position", new ct(e.slice(), 3));
  const a = new ae(s, new Te({ ...Do, opacity: o, side: kt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function Y3(e, t, n) {
  const i = new xe(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new At(new gn().setPositions(a), new mn({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, o = [], s = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? s : o).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(o, Ut() ? 10135221 : 4871523, 1.75, 1), r(s, _e.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(sc(e[a].toArray(), "fail", n, _e));
  return i;
}
function X3(e, t, n, i) {
  const r = new xe();
  if (e.length === 0) return r;
  const o = new Pi(1, 12, 8), s = new Te({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new ae(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Ot();
    c.setAttribute("position", new ct(new Float32Array([...a, ...l]), 3));
    const u = new Mi(
      c,
      new Bt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function sc(e, t, n, i) {
  const r = new Te({ color: Bm(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), o = new ae(new Pi(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const Z3 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Z3(n.material));
  });
}
function Va(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function qm(e, t, n, i = new it()) {
  if ("axis" in e) {
    const r = new D(...e.origin);
    return i.makeRotationAxis(new D(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function Q3(e, t) {
  const n = new it();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Va(t.track, i) : -1;
    t && r >= 0 ? qm(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Zs(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function J3(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Zs) ? "mm" : "°";
}
function eM(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Zs(a)) {
    const l = a[0], c = a[a.length - 1], u = new D(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), p = new St((d.x - f.x) * o / 2, (f.y - d.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new St(Math.min(260, o * 0.45), 0);
}
function tM(e, t) {
  const n = Vd(e, t.children.filter((i) => !bt(i.name)));
  return n.path.length ? n : Vd(e, t.children);
}
function Vd(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const o = "matrices" in e ? e.matrices.length : 1;
  for (let s = 0; s < o; s++) {
    const a = t.filter((p) => "axis" in e ? Va(e, p) >= 0 : Va(e, p) === s), l = a.flatMap((p) => {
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
      Zs(p) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((y, x) => x.distanceTo(c) > y.distanceTo(c) ? x : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((p, m) => u.clone().applyMatrix4(qm(e, m, s))), f = d.reduce((p, m, g) => g ? p + m.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function nM(e, t, n, i) {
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
const iM = (e) => "matrices" in e && e.matrices.every(Zs);
function rM({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const o = O({ handle: null, tag: null }), s = O(null), a = O(!1), [l, c] = z(!1), u = () => {
    s.current = null, c(!1);
  }, d = (x) => (b) => {
    o.current[x] = b, typeof e == "function" ? e(o.current) : e && (e.current = o.current);
  }, f = iM(t), p = Ys(), m = J3(t), g = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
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
          !b || !v || (x.currentTarget.setPointerCapture(x.pointerId), s.current = { id: x.pointerId, dx: b.x - (x.clientX - v.left), dy: b.y - (x.clientY - v.top), frame: n }, c(!0));
        },
        onPointerMove: (x) => {
          x.stopPropagation();
          const b = s.current, v = x.currentTarget.offsetParent?.getBoundingClientRect();
          if (!b || b.id !== x.pointerId || !v) return;
          const k = nM(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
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
const oc = 5e3, Lo = 1e4, Ro = /* @__PURE__ */ new WeakMap();
function Ii(e) {
  if (Ro.has(e)) return Ro.get(e);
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
  return Ro.set(e, n), n;
}
function Ci(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((o, s) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(o * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], s * 9 + a * 3);
    }
  }), r;
}
const nt = (e, t) => new D(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function Km(e) {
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
function sM(e) {
  const t = e.length / 9;
  if (t > oc) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let k = 0; k < t; k++) {
    const [A, E, C] = [nt(e, k * 3), nt(e, k * 3 + 1), nt(e, k * 3 + 2)], N = E.sub(A).cross(C.sub(A));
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
    const A = nt(e, k);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(s)), f = Math.max(f, A.dot(s));
  }
  const p = Km(u);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(u.map(([k, A]) => Math.round(Math.atan2(A - p.y, k - p.x) * 18e3 / Math.PI) / 100))].sort((k, A) => k - A);
  if (m.length < 4) return null;
  const g = m.map((k, A) => (m[(A + 1) % m.length] - k + 360) % 360 || 360).sort((k, A) => A - k), y = g[0] < 60 && g[0] < g[1] * 1.8, x = nt(e, 0).add(nt(e, 1)).add(nt(e, 2)).divideScalar(3), b = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = x.sub(b);
  return v.addScaledVector(s, -v.dot(s)), { axis: s, foot: b, radius: p.r, hollow: n[0].dot(v) < 0, lo: d, hi: f, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function Ni(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > oc ? null : sM(Ci(e, t.faces[n]))), t.round.get(n);
}
const Ym = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, lt = (e) => [e.x, e.y, e.z], Lt = (e) => `${Math.round(e.x * Lo)},${Math.round(e.y * Lo)},${Math.round(e.z * Lo)}`;
function Xm(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [nt(e, n * 3), nt(e, n * 3 + 1), nt(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const o = [i[r], i[(r + 1) % 3]], [s, a] = o.map(Lt);
      if (s === a) continue;
      const l = s < a ? `${s}|${a}` : `${a}|${s}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: o, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Fa([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function oM(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const p of f) n.set(Lt(p), [...n.get(Lt(p)) ?? [], f]);
  const i = (f, p) => {
    const m = (n.get(Lt(f)) ?? []).filter((x) => x !== p);
    if (m.length !== 1) return null;
    const [g, y] = m[0];
    return Lt(g) === Lt(f) ? [g, y] : [y, g];
  }, r = ([f, p]) => p.clone().sub(f).normalize(), o = (f, p) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(p))))) * 180 / Math.PI, s = ([f, p]) => f.distanceTo(p), a = ([f, p]) => [p, f], l = [t, a(t)].some((f) => {
    const p = i(f[1], t);
    return !!p && o(f, p) > 0.3 && o(f, p) < 25 && s(p) < s(f) * 3 && s(f) < s(p) * 3;
  }), c = (f) => {
    const p = [];
    let m = t, g = f;
    for (let y = 0; y < e.length; y++) {
      const x = (n.get(Lt(g[1])) ?? []).filter((k) => k !== m), b = i(g[1], m);
      if (!b || x[0] === t) break;
      const v = o(g, b);
      if (l ? v > 25 || s(b) > s(g) * 3 : v > 0.5) break;
      p.push(b[1]), m = x[0], g = b;
    }
    return p;
  }, u = c(t);
  return { points: l && u.length > 0 && Lt(u[u.length - 1]) === Lt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const oi = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...lt(e[n]), ...lt(t), ...lt(t)]) : [0, 1, 2].flatMap(() => lt(e[0]))), Fd = (e) => e[0].distanceTo(e[e.length - 1]);
function dr(e, t, n, i, r, o = "part") {
  const { geometry: s } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: lt(n.clone().applyMatrix4(e.matrix)), normal: lt(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: o }, u = (x) => lt(x.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: oi([n]) }), f = Ii(s);
  if (!f) return d();
  const p = f.of[t];
  if (p === void 0 || f.faces[p].length > oc) return d();
  const m = Ci(s, f.faces[p]);
  if (r > 0) {
    let x = null;
    f.border.has(p) || f.border.set(p, Xm(m));
    const b = f.border.get(p);
    for (const v of b) {
      const k = Fa(v, n).distanceTo(n);
      k <= r && (!x || k < x.far) && (x = { line: v, far: k });
    }
    if (x) {
      const { points: v, curved: k } = oM(b, x.line), A = [v[0], v[v.length - 1]].find((U) => U.distanceTo(n) <= r), E = Lt(v[0]) === Lt(v[v.length - 1]);
      if (A && !E && Fd(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: oi([A]) };
      if (!k) return { feature: { ...c, kind: "edge", length: Fd(v) }, mesh: e, shape: oi(v) };
      const [C, N, M] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], T = N.clone().sub(C).cross(M.clone().sub(C)).normalize(), I = N.clone().sub(C).normalize(), F = new D().crossVectors(T, I), V = T.lengthSq() ? Km(v.map((U) => [U.dot(I), U.dot(F)])) : null, se = v.every((U) => Math.abs(U.clone().sub(C).dot(T)) < 0.01), ne = Math.max(...v.slice(1).map((U, _) => U.distanceTo(v[_]))), B = v.slice(1).reduce((U, _, X) => U + _.distanceTo(v[X]), 0);
      if (V && se && V.off < 5e-3 + V.r * 5e-4) {
        const U = I.clone().multiplyScalar(V.x).addScaledVector(F, V.y).addScaledVector(T, C.dot(T)), _ = V.r - Math.sqrt(Math.max(0, V.r ** 2 - (ne / 2) ** 2));
        return {
          feature: { ...c, kind: E ? "rim" : "arc", across: V.r * 2, axis: lt(T.transformDirection(e.matrix)), center: u(U), slack: _ },
          mesh: e,
          shape: oi(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: ne / 8 }, mesh: e, shape: oi(v) };
    }
  }
  const g = Ni(s, f, p);
  if (g) {
    const x = f.faces.flatMap((E, C) => {
      const N = Ni(s, f, C);
      return N && Ym(g, N) && N.lo < g.hi - 0.01 && N.hi > g.lo + 0.01 ? [{ i: C, other: N }] : [];
    }), v = Math.min(360, x.reduce((E, C) => E + C.other.turn, 0)) > 350, [k, A] = [Math.min(...x.map((E) => E.other.lo)), Math.max(...x.map((E) => E.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: A - k,
        axis: lt(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (k + A) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: x.length > 1 ? Ci(s, x.flatMap((E) => f.faces[E.i])) : m
    };
  }
  let y = !0;
  for (let x = 0; y && x < m.length / 3; x++) y = Math.abs(nt(m, x).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: m };
}
function aM({ feature: e, mesh: t }) {
  const n = new D(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: oi([n]) };
}
function lM(e, t) {
  let n = null;
  for (const s of t) {
    s.updateMatrix();
    const a = e.clone().applyMatrix4(s.matrix.clone().invert());
    if (s.geometry.boundingBox || s.geometry.computeBoundingBox(), !a.intersectsBox(s.geometry.boundingBox)) continue;
    const l = Ii(s.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = Ni(s.geometry, l, u);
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
  const r = e.at(i.far, new D()).applyMatrix4(i.mesh.matrix.clone().invert()), o = dr(i.mesh, i.triangle, r, new D(0, 0, 1), 0);
  return o.feature.kind === "hole" ? { found: { ...o, feature: { ...o.feature, normal: lt(e.direction.clone().negate()) } }, far: i.far } : null;
}
function cM(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const o = [];
  for (const s of t) {
    const a = Ii(s.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : Ni(s.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = Ci(s.geometry, c.slice(0, 1)), p = nt(f, 0).add(nt(f, 1)).add(nt(f, 2)).divideScalar(3), m = dr(s, c[0], p, new D(0, 0, 1), 0);
      a.faces.forEach((y, x) => {
        const b = Ni(s.geometry, a, x);
        b && Ym(d, b) && b.lo < d.hi - 0.01 && b.hi > d.lo + 0.01 && l.add(x);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && o.push(m);
    });
  }
  return o.length ? o : [e];
}
const uM = new D(), dM = new D();
function fM(e, t, n, i) {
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
function zd(e, t, n) {
  const i = n.getNormal(new D());
  if (!i.lengthSq()) return null;
  const [r, o] = [uM.copy(e).sub(n.a).dot(i), dM.copy(t).sub(n.a).dot(i)];
  if (r * o > 0 || r === o) return null;
  const s = e.clone().lerp(t, r / (r - o));
  return n.containsPoint(s) ? s : null;
}
function hM(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let o = null;
  const s = (l, c) => {
    const u = l.distanceTo(c);
    u < (o?.far ?? n) && (o = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) s(...fM(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [zd(i[l], i[(l + 1) % 3], t), zd(r[l], r[(l + 1) % 3], e)];
    c && s(c, c), u && s(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) s(l, t.closestPointToPoint(l, new D()));
  if (!a(e)) for (const l of r) s(e.closestPointToPoint(l, new D()), l);
  return o;
}
function $d(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, o, s] = [0, 1, 2].map((c) => nt(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(o).min(s), l = r.clone().max(o).max(s);
    return { tri: new ih(r, o, s), lo: lt(a), hi: lt(l) };
  });
}
const Bd = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function pM(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [$d(e.shape, e.mesh.matrix), $d(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, o = n.map((a) => ({ a, far: Bd(a, r) })).sort((a, l) => a.far - l.far);
  let s = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of o) {
    if (l >= s.far ** 2) break;
    for (const c of i)
      Bd(a, c) >= s.far ** 2 || (s = hM(a.tri, c.tri, s.far) ?? s);
  }
  return { mm: s.far, from: lt(s.from), to: lt(s.to) };
}
function mM(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], o = new D(...i.at).distanceTo(new D(...r.at)), s = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = s ? { mm: o, from: i.at, to: r.at } : pM(e, t), l = { first: i, second: r, spots: o, gap: { ...a, about: !s && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !s) {
    const c = new D(...i.axis);
    if (Math.abs(c.dot(new D(...r.axis))) > 0.9999) {
      const u = new D(...r.center).sub(new D(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const gM = 20, yM = 40, jd = 1.8, xM = 60, Io = (e) => [e.x, e.y, e.z];
function Wd(e, t, n, i) {
  const r = Ii(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const o = r.of[t], s = Ni(e.geometry, r, o);
  if (s) {
    const l = i.clone().sub(s.foot);
    return l.addScaledVector(s.axis, -l.dot(s.axis)).normalize(), { normal: s.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Ci(e.geometry, r.faces[o].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new D().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function wM(e, t, n, i, r, o) {
  const s = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new D(), new D(), new D()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Ii(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((b, v) => b.fromBufferAttribute(u, c.getX(f * 3 + v)));
      const p = a.filter((b) => !s(b, r) && !s(b, o));
      if (p.length !== 1) continue;
      const m = r.clone().add(o).multiplyScalar(0.5), g = Wd(t, n, i, m), y = Wd(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? gM : yM) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function bM(e, t, n, i, r, o) {
  const s = Ii(t.geometry);
  if (!s) return null;
  const a = (m, g, y, x = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: m, at: Io(g), normal: Io(r), shown: Io(g.clone().applyMatrix4(t.matrix)), tight: x }
  }), l = dr(t, n, i, r, o);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, x] = [0, 3].map((k) => new D().fromArray(l.shape, g + k)), b = Fa([y, x], i), v = b.distanceTo(i);
      (!m || v < m.far) && (m = { at: b, a: y, b: x, far: v });
    }
    if (m && wM(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = dr(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = s.faces[s.of[n]], d = Xm(Ci(t.geometry, u)), f = (m) => d.reduce((g, y) => Math.min(g, Fa(y, m).distanceTo(m)), 1 / 0);
  if (f(i) >= jd) return a("hole", i.clone(), c);
  const p = Math.ceil(u.length / xM);
  for (let m = 0; m < u.length; m += p) {
    const [g, y, x] = [0, 3, 6].map((b) => new D().fromArray(c.shape, m * 9 + b));
    if (f(g.add(y).add(x).divideScalar(3)) >= jd) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function b7(e, t, n) {
  const i = new Zo().setFromQuaternion(new Mt().setFromUnitVectors(new D(0, 0, 1), new D(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((o) => o * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const vM = 2;
function kM(e, t) {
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
  if (MM(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new D(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [o.x, o.y, o.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function MM(e, t) {
  if (!e.length) return !0;
  const n = new D().crossVectors(t, Math.abs(t.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), i = new D().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [o, s] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new D(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * o + u.dot(i) * s;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < vM) return !0;
  }
  return !1;
}
function _d(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function SM(e, t, n) {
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
    const x = _d(g, y);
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
    const m = _d(p[0], p[1]);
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
const Ud = 0.22;
class AM extends Hg {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.enableDamping = !0, this.dampingFactor = Ud;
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
    this.dampingFactor = 1 - (1 - Ud) ** (t * 60 / 1e3);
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
const Hd = 0.9, Gd = 2.4, TM = 1.6, CM = 1.5, qd = 300, NM = 1e3, ai = [], PM = [0, 0, 0, 0, 0, 0], Zm = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let at = null, ac = -1 / 0, Kd = 0, Qm = -1 / 0;
const lc = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return ai.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, cc = () => performance.now() - Qm < NM || !!document.querySelector("dialog[open], [aria-modal='true']");
function Yd(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (Qm = performance.now());
}
function v7({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Kd;
  Kd = t, e.some((o) => o) && (ac = performance.now());
  const r = lc();
  if (!r || cc()) {
    at = null;
    return;
  }
  at = e.some((o) => o) ? { axes: e.map((o) => Math.sign(o) * Math.abs(o) ** CM * n), steps: Zm, at: performance.now() } : null, at && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function k7(e, t = 1) {
  ac = performance.now();
  const n = lc();
  if (!n || cc()) return;
  const i = (o) => (at?.steps[o] ?? 0) + e[o] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  at = { axes: PM, steps: r, at: performance.now() }, n.wake();
}
function EM(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  ai.length || window.addEventListener("keydown", Yd, !0), ai.push(i);
  const o = (s) => {
    performance.now() - ac > qd || (s.preventDefault(), s.stopPropagation());
  };
  return e.addEventListener("wheel", o, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!at && !r) return !1;
      const s = performance.now();
      if (at && (s - at.at > qd || cc()) && (at = null), !at || !t.enabled || lc() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(s - r, 50) / 1e3 : 1 / 60;
      r = s;
      const { axes: [l, c, u, d, , f], steps: p } = at;
      at = { ...at, steps: Zm };
      const m = t.domElement.clientHeight;
      return t.push(
        (l * Hd * a + p.right) * m,
        (u * Hd * a + p.sink) * m,
        -(f * Gd * a + p.twist),
        d * Gd * a + p.tip,
        Math.exp(c * TM * a + p.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", o, { capture: !0 }), ai.splice(ai.indexOf(i), 1), !ai.length && (window.removeEventListener("keydown", Yd, !0), at = null);
    }
  };
}
const ln = 8;
function DM(e, t, n, { align: i = "right", above: r = !1, gap: o = 4 } = {}) {
  const s = (p) => Math.max(ln, Math.min(p, n.width - ln - t.width)), a = e.top - o - ln, l = n.height - e.bottom - o - ln, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: s(n.width - e.right) } : { left: s(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(ln, n.height - e.top + o) } : { top: Math.max(ln, e.bottom + o) },
    maxWidth: n.width - 2 * ln,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * ln))
  };
}
function Jm(e, t, n, { align: i, above: r, gap: o } = {}, s) {
  tt(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, p] = [d.maxWidth, d.maxHeight].map((y) => parseFloat(y) || 1 / 0), m = DM(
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
const LM = he.out;
function uc({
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
  const [m, g] = z(!1), [y, x] = z(""), b = O(null), v = O(null), k = O(null), A = Tt(), E = O(f);
  E.current = f, $(() => {
    E.current?.(m), m || x("");
  }, [m]);
  const C = y.trim().toLowerCase(), N = C ? t.filter((M) => typeof M.label == "string" && M.label.toLowerCase().includes(C)) : t;
  return Jm(v, k, m, { align: n, above: i, gap: r }), tt(() => {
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
  }, [m]), /* @__PURE__ */ S("div", { ref: b, className: G("relative", o), children: [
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
            const T = Xd(v.current)[0];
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
    n0(
      /* @__PURE__ */ h(st, { children: m ? /* @__PURE__ */ S(
        t0,
        {
          id: A,
          ref: v,
          onKeyDown: (M) => {
            const T = Xd(v.current);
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
            s
          ),
          children: [
            p ? /* @__PURE__ */ S("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ h(te, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: RM,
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
              za,
              {
                items: N,
                onPick: (M) => {
                  M.onSelect(), M.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              za,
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
function e0() {
  const [e, t] = z(null), [n, i] = z(), r = O(null), o = Tt();
  tt(() => {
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
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = n0(
    /* @__PURE__ */ h(st, { children: e ? /* @__PURE__ */ h(
      t0,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          za,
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
function za({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(q, { children: e.map((i, r) => /* @__PURE__ */ S(Ya, { children: [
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
        onClick: (o) => {
          o.preventDefault(), o.stopPropagation(), t(i);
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
function t0({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: o
}) {
  const s = bb();
  return /* @__PURE__ */ h(
    K.div,
    {
      id: e,
      ref: t,
      role: s ? "menu" : "presentation",
      "aria-hidden": s ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: LM },
      style: n,
      className: i,
      onKeyDown: r,
      children: o
    }
  );
}
function RM(e) {
  e?.focus({ preventScroll: !0 });
}
const Xd = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function n0(e) {
  return typeof document < "u" ? nl(e, document.body) : e;
}
const Ye = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, i0 = Object.keys(Ye);
function ei(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = Ye[e].map((d, f) => d + a * n[f] + l * i[f]), u = i0.filter((d) => Ye[d].some((f, p) => f && f === c[p])).join(" ");
    return { direction: c, label: u, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const IM = [
  ei("Front", "rotateY(0deg)", Ye.Right, Ye.Top),
  ei("Right", "rotateY(90deg)", Ye.Back, Ye.Top),
  ei("Back", "rotateY(180deg)", Ye.Left, Ye.Top),
  ei("Left", "rotateY(-90deg)", Ye.Front, Ye.Top),
  ei("Top", "rotateX(90deg)", Ye.Right, Ye.Back),
  ei("Bottom", "rotateX(-90deg)", Ye.Right, Ye.Front)
];
function OM(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function VM({ onSave: e, onClose: t }) {
  const [n, i] = z(""), [r, o] = z(!1), [s, a] = z(null);
  return /* @__PURE__ */ S(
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
            ref: FM,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        s ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: s }) : null,
        /* @__PURE__ */ S("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(Ve, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(Ve, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const FM = (e) => e?.focus({ preventScroll: !0 });
function zM({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: o, onRemove: s }) {
  const [a, l] = z(""), [c, u] = z(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ S(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: IM.map(({ name: f, rotation: p, cells: m }) => /* @__PURE__ */ h(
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
            uc,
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
                ...i0.map((f, p) => ({ label: f, separated: p === 0 && (n.length > 0 || !!o), onSelect: () => t(Ye[f]) }))
              ]
            }
          )
        ] }),
        c && o ? /* @__PURE__ */ h(VM, { onSave: o, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const $M = (e, t) => Math.min(e / 5, t / 110);
function BM(e, t, n) {
  const i = e.diameter / 2, r = $M(i, n);
  return [-1, 1].map((o) => {
    const s = new D().setComponent(e.axis, o), a = new ae(
      new Sg(i - r / 2, i + r / 2, 96),
      new Te({
        toneMapped: !1,
        color: 1517367,
        side: kt,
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
const jM = 5088255, $a = () => Ut() ? 7189503 : 2847945, Ba = 9226495, Zd = 1.5, Cn = Math.PI / 180, WM = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function _M({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Pi(t / 2, 24, 16);
  if (e === "cylinder") return new Ag(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [o, s, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[o, -a], [s, -a], [s, a], [o, a], [o, -a]].map(([c, u]) => new St(c, u));
    return new Tg(l, 40).rotateX(Math.PI / 2);
  }
  return new Qa(t, n, i);
}
function r0(e) {
  let t = [new D()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (o, s) => r.clone().addScaledVector(new D(...i), s)));
  return t;
}
function ja(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new xe(), r = new xe(), o = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, s = new Te({ color: jM, opacity: n, ...o }), a = new mn({ color: t ? Ba : $a(), linewidth: Zd, ...o }), l = new mn({ color: t ? Ba : $a(), linewidth: Zd, ...o, opacity: 0.4 }), { motion: c } = e, u = new xe();
  if (c?.kind === "hinge") {
    const d = new Mt().setFromAxisAngle(new D(...WM[c.axis]), c.angle * Cn), f = new D(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new it().makeRotationFromEuler(new Zo(d.rotate[0] * Cn, d.rotate[1] * Cn, d.rotate[2] * Cn, "XYZ")).multiply(new it().makeRotationFromEuler(new Zo(f[0] * Cn, f[1] * Cn, f[2] * Cn))).setPosition(...d.at), m = _M(d).applyMatrix4(p), g = new gn().fromEdgesGeometry(new Ja(m, 25));
    for (const y of r0(d)) {
      const x = new ae(m, s), b = new At(g, a);
      if (x.position.copy(y), b.position.copy(y), x.renderOrder = 3, b.renderOrder = 4, r.add(x, b), c?.moves.includes(d.label)) {
        const v = new At(g, l);
        v.position.copy(y), v.renderOrder = 4, u.add(v);
      }
    }
  }
  return i.add(r, u), i;
}
function Ls(e) {
  return e.updateWorldMatrix(!0, !0), new Oe().setFromObject(e.children[0]);
}
function UM(e) {
  e.traverse((t) => {
    t instanceof At && t.material.color.getHex() !== Ba && t.material.color.setHex($a());
  });
}
function HM(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((s) => r0(s).map((a) => a.add(new D(...s.at)))), o = i.length === 1 ? r.length : 1;
    return { text: o > 1 ? `${n} × ${o}` : n, count: o, point: r.reduce((s, a) => s.add(a), new D()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const GM = ["x", "y", "z"], qM = 0.25;
function s0(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new D());
  for (const r of ["x", "y"]) {
    const o = t[r];
    o !== void 0 && (n.min[r] = i[r] - o / 2, n.max[r] = i[r] + o / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function KM(e, t) {
  const n = [], i = new ih(), r = new D();
  for (const o of e.children) {
    if (!o.isMesh || bt(o.name) || o.name === "target") continue;
    const { attributes: s, index: a } = o.geometry, l = a?.count ?? s.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (f) => a ? a.getX(c + f) : c + f;
      i.setFromAttributeAndIndices(s.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((f) => Math.abs(f.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const f of d) n.push(f.x, f.y, f.z);
    }
  }
  return n.length ? new Ot().setAttribute("position", new ct(new Float32Array(n), 3)) : null;
}
function YM(e, t, n) {
  const i = [], r = [], o = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = s0(n, e.outline);
    i.push({
      ...o,
      kind: "box",
      axis: "z",
      size: l.getSize(new D()).toArray(),
      at: l.getCenter(new D()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...o, kind: "cylinder", axis: GM[l.axis], size: [c, c, l.depth], at: l.center });
  const s = new xe().add(
    ja({ shapes: i, motion: null }, !1, qM),
    ja({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = KM(t, l);
    if (!u) continue;
    const d = new ae(u, new Te({ color: 5088255, opacity: 0.45, side: kt, ...a })), f = new At(
      new gn().fromEdgesGeometry(new Ja(u)),
      new mn({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const p of [d, f]) p.position.setComponent(l.axis, c * l.travel);
    s.add(d, f);
  }
  return s;
}
const XM = 5813488;
function ZM(e, t, n) {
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
function QM(e, { piece: t, from: n }) {
  const i = ur(e, t), r = new Oe();
  for (const s of ur(e, n)) r.expandByObject(s);
  if (!i.length || r.isEmpty()) return null;
  const o = i.map((s) => {
    const a = s.geometry;
    if (!a.getAttribute("along")) {
      const u = s.worldToLocal(r.getCenter(new D()));
      a.setAttribute("along", new ct(ZM(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = s.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new Ae(XM) }, u.vertexShader = `attribute float along;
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
const Qd = 0.6, JM = 0.8, Jd = 0.88, Oo = 2;
function e4(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * Oo;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(Oo, Oo), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function t4(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [o, s, a, l, c] = [0, 0, 0, 0, 0].map(() => new D()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, p, m] = [o, s, a].map((k, A) => k.fromArray(e, 3 * (t ? t[d + A] : d + A)));
    c.subVectors(p, f).cross(l.subVectors(m, f));
    const g = c.length() / 2;
    if (g < 1e-6 || Math.abs(c.normalize().z) > 0.3) continue;
    const y = new D(-c.y, c.x, 0).normalize(), x = new D().crossVectors(c, y), b = [c.x, c.y, c.z, c.dot(f)].map((k) => Math.round(k * 50)).join(), v = r.get(b) ?? { facing: c.clone(), low: [1 / 0, 1 / 0], top: [-1 / 0, -1 / 0], area: 0 };
    for (const k of [f, p, m]) [k.dot(y), k.dot(x)].forEach((A, E) => {
      v.low[E] = Math.min(v.low[E], A), v.top[E] = Math.max(v.top[E], A);
    });
    v.area += g, r.set(b, v);
  }
  for (const [d, { facing: f, low: p, top: m, area: g }] of r) {
    const [y, x] = [m[0] - p[0], m[1] - p[1]];
    if (Math.abs(y - n) > Qd || Math.abs(x - i) > Qd || g < 0.7 * y * x) continue;
    const b = new D(-f.y, f.x, 0).normalize(), v = new D().crossVectors(f, b), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(b, (p[0] + m[0]) / 2).addScaledVector(v, (p[1] + m[1]) / 2), facing: f, high: x };
  }
  return null;
}
function n4(e, { piece: t, size: n, dots: i }) {
  const r = ur(e, t).flatMap((u) => {
    const d = t4(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), o = r.length ? e4(i) : null, s = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!o || !s) return null;
  const a = new Cg(o);
  a.colorSpace = el;
  const l = new ae(new pr(s.high * Jd, s.high * Jd), new Te({ map: a, toneMapped: !1 })), c = new D(-s.facing.y, s.facing.x, 0).normalize();
  return l.applyMatrix4(new it().makeBasis(c, new D().crossVectors(s.facing, c), s.facing).setPosition(s.middle.clone().addScaledVector(s.facing, JM))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, s.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const ef = 2.25;
class i4 {
  constructor() {
    this.mask = new Ng(1, 1, { samples: 4 }), this.flat = new Te({ color: 16777215 }), this.pieces = new hs(), this.screen = new hs(), this.eye = new Pg(-1, 1, 1, -1, 0, 1), this.ink = new rh({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new St() }, color: { value: new Ae() } },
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
    }), this.screen.add(new ae(new pr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const o = t.getDrawingBufferSize(new St());
    this.mask.setSize(o.x, o.y), this.ink.uniforms.reach.value.set(ef * t.getPixelRatio() / o.x, ef * t.getPixelRatio() / o.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const s of i) {
      const a = new ae(s.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(s.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const r4 = 5857901, tf = 0.03, s4 = 0.2, o0 = (e) => new lh(e.map(([t, n]) => new St(t, n)));
function nf(e, t, [n, i, r, o]) {
  const s = new ah(o0(e)), a = s.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / o), a.setZ(c, t);
  return s.setAttribute("uv", new Za(l, 2)), s;
}
function o4(e, t) {
  const n = new xe();
  n.applyMatrix4(new it().fromArray(e.matrix));
  const i = new Bn({ map: t, metalness: 0, roughness: 0.7 }), r = (o, s) => {
    const a = new ae(o, s);
    a.castShadow = !0, n.add(a);
  };
  r(nf(e.board, tf, e.picture), i);
  for (const o of e.blocks) {
    const s = new Dg(o0(o.outline), { depth: o.high - o.low, bevelEnabled: !1 });
    s.translate(0, 0, o.low), r(s, new Bn({ color: o.side, metalness: 0, roughness: 0.6, side: kt })), r(nf(o.outline, o.high + tf, e.picture), i);
  }
  return n;
}
function a4(e, t, n) {
  const i = new xe(), r = new Eg();
  for (const o of e.faces) {
    const s = r.load(t(o.picture_url), n);
    s.colorSpace = el, s.anisotropy = 8, i.add(o4(o, s));
  }
  for (const o of e.cables) {
    const s = new sh(o.points.map((l) => new D(...l)), !1, "centripetal"), a = new ae(new oh(s, o.points.length * 10, o.r, 12), new Bn({ color: Ut() && rc(new Ae(o.color)) ? r4 : o.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const a0 = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, l4 = (e, t) => e.children.filter((n) => n.name !== "context" && !Sr(n.name) && a0(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), c4 = 0.15, u4 = 0.75;
function d4(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = a0(i), o = r.map(
      ({ place: l, name: c }) => Sr(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = o.some((l) => l !== "gone"), !i.visible) continue;
    const s = o.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const p = l.clone();
        return p.clippingPlanes = [...l.clippingPlanes ?? [], ...f4(i, t.faces.find((m) => m.piece === d))], p.visible = o[f] !== "gone", o[f] !== "case" || (p.transparent = !0, p.depthWrite = !1, p.side = kt), p;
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
      l === "case" && (a[c].opacity = 1 + (c4 - 1) * n);
    }), !!s) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (u4 - 1) * n;
    }
  }
}
function f4(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new D(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new tl().setFromNormalAndCoplanarPoint(i, new D(n[12], n[13], n[14]).addScaledVector(i, s4)).applyMatrix4(e.matrixWorld)];
}
function h4(e) {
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
const rf = 22;
function p4(e, t, n, [i, r], o, s, a, l) {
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
    const [A, E] = [y.offsetWidth, y.offsetHeight], C = (x[0] + b[0]) / 2, M = (Math.abs(C - f) < 12 ? u.some(([F]) => F < f) : C > f) ? Math.max(x[0], b[0]) + rf : Math.min(x[0], b[0]) - rf - A, T = Math.max(o.left + 8, Math.min(M, o.left + o.width - A - 8));
    let I = (x[1] + b[1]) / 2 - E / 2;
    for (const [F, V, se, ne] of [...u].sort((B, U) => B[1] - U[1])) T < se + 8 && F < T + A + 8 && I < ne + 8 && V < I + E + 8 && (I = ne + 8);
    I = Math.max(o.top + 8, Math.min(I, o.top + o.height - E - 8)), u.push([T, I, T + A, I + E]), y.style.transform = `translate(${Math.round(T)}px, ${Math.round(I)}px)`;
  });
}
const m4 = 0.42, g4 = 1.75, y4 = 2.28, x4 = new D(0.4, -0.9, 2.9).normalize();
class l0 {
  constructor(t, n = Ut) {
    this.scene = t, this.dark = n, this.lamp = new Lg(16777215, g4), this.ground = new ae(
      new pr(1, 1),
      new Rg({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.even = new Ig(16777215, 0), this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = m4, t.add(this.lamp, this.lamp.target, this.ground, this.even), this.tint();
  }
  /** For a computer that is slow at drawing. */
  simple(t, { plain: n, shadow: i }) {
    this.even.intensity = n ? y4 : 0, this.lamp.castShadow = i, t.shadowMap.enabled = i, this.ground.receiveShadow = i;
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t, n = !0) {
    if (t.toneMapping = Og, t.shadowMap.enabled = !0, t.shadowMap.type = Vg, t.shadowMap.autoUpdate = !1, !n) return;
    const i = new Fg(t), r = new Gg();
    this.room?.dispose(), this.room = i.fromScene(r, 0.04), this.scene.environment = this.room.texture, r.dispose(), i.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n, i = !0) {
    if (this.ground.visible = i && !n.isEmpty(), t.shadowMap.needsUpdate = !0, n.isEmpty()) return;
    const r = n.getCenter(new D()), o = n.getSize(new D()).length() / 2 || 1;
    this.lamp.target.position.copy(r), this.lamp.position.copy(r).addScaledVector(x4, o * 3);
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
let Rs = null;
const sf = /* @__PURE__ */ new WeakSet();
function c0(e = !0) {
  const t = Rs;
  if (Rs = null, t && sf.has(t) !== e && !t.getContext().isContextLost()) return t;
  t && d0(t);
  const n = document.createElement("canvas");
  n.addEventListener("webglcontextrestored", (r) => {
    const o = i.getContext();
    (!o.getShaderPrecisionFormat(o.VERTEX_SHADER, o.HIGH_FLOAT) || o.isContextLost()) && r.stopImmediatePropagation();
  });
  const i = new zg({ canvas: n, antialias: e, stencil: !0 });
  return e || sf.add(i), i;
}
function u0(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Rs ? d0(e) : Rs = e;
}
function d0(e) {
  e.forceContextLoss(), e.dispose();
}
const of = { x: new D(1, 0, 0), y: new D(0, 1, 0), z: new D(0, 0, 1) }, w4 = 0.07, b4 = 0.32, af = 2e-3;
function v4(e, t, n) {
  const i = new Ae(e), r = rc(i), o = new ae(
    new pr(1, 1),
    new rh({
      side: kt,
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
      stencilFunc: $g,
      stencilFail: no,
      stencilZFail: no,
      stencilZPass: no
    })
  );
  return o.renderOrder = t, o.onAfterRender = (s) => s.clearStencil(), o;
}
class k4 {
  constructor(t) {
    this.plane = t, this.group = new xe(), this.on = !1, this.away = new tl(), this.caps = [], this.drawn = [], this.frame = new At(new gn(), new mn({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const s of t) n.set(Ra(s), [...n.get(Ra(s)) ?? [], s]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, o = 1;
    for (const [s, a] of n) {
      for (const c of a) {
        for (const d of U3(c, this.plane)) this.follow(d, c, r);
        this.follow(new ae(c.geometry, new Te({ color: s, opacity: w4, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof At);
        u && this.follow(new At(u.geometry, new $m({ color: u.material.color, linewidth: 1, opacity: b4, ...i })), c, 3);
      }
      const l = v4(s, r + 5e-3, o);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= o + s / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = o + s * Math.min(1 - af, Math.max(af, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(of[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new D()).length(), c = n.getCenter(new D());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new gn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
    const l = o(a.p.clone().addScaledVector(of[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function M4({ ref: e, section: t, onSection: n, spot: i }) {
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
const f0 = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function S4(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), o = t.worldToLocal(n.position.clone()).sub(r), s = o.length() * f0(n);
  return { name: e, at: r.toArray(), from: o.normalize().toArray(), across: s };
}
function h0(e, t, n) {
  const i = new D(...e.at), r = new D(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / f0(n))), target: t.localToWorld(i) };
}
const p0 = 1e6, lf = 10, A4 = 42, T4 = 4e3, C4 = Math.PI / 12, N4 = [0.8, 0.83], cf = 1.8, P4 = 2, uf = 0.9, E4 = 320, Gn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Tr(e, t) {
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
const df = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, ff = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function D4(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? df(t) : [], a = e ? df(e) : [];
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
    d = !1, ff(s), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && o(u), ff(s));
  };
}
const L4 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), R4 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function dc(e, t, n) {
  if (!e.controls) return !1;
  const i = new D().fromArray(t.position), r = new D().fromArray(t.target);
  if (!Um(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new D()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Hm(e.camera, n);
}
function m0(e, t) {
  return !e.controls || !Um(e.camera.position, e.controls.target, t) ? !1 : Hm(e.camera, t);
}
function Nn(e, t) {
  if (e.plate && (e.scene.remove(e.plate), Me(e.plate), e.plate = null), e.stands?.patch?.on === "wall") return void (e.plateSize = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? O4(e) : null, i = e.floorGrid && n === null ? t ?? V4(e) : null;
  e.plateSize = i, n !== null && (e.plate = d3(n, e.pitch), e.plate.position.z = e.part ? I4(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = u3(i, e.pitch), e.keptClear && e.plate.add(f3(e.keptClear)), e.tower && e.plate.add(h3(e.tower)), e.scene.add(e.plate));
}
function I4(e) {
  const t = new Oe();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function O4(e) {
  const { min: t, max: n } = e.part ? new Oe().setFromObject(e.part) : Ls(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function V4(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Oe().setFromObject(e.part) : Ls(e.sketch)).getSize(new D()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Vo(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Gm(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Oi(e), Wa(e);
}
function Fo(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Ds(e.part, e.previewing) : null;
  Q3(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const o of e.picks.children) o.matrixWorldNeedsUpdate = !0;
  Oi(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: o } = n.section, s = Ds(e.part, e.previewing), a = i.min[o] + (i.max[o] - i.min[o]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - s.min[o]) / (s.max[o] - s.min[o] || 1))) };
    Ln(e, l), n.onSection?.(l);
  }
  e.render();
}
function as(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (Me(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, o = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: s } = fc(e, i);
  s.length && e.trail.add(Y3(s, i.states, o));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(sc(u.where, a === "catch" ? "warn" : "fail", o * 1.2, _e));
  }
  e.render(!0);
}
function fc(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, tM(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function g0(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), fc(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const _n = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function hf(e, t) {
  !e.controls || !e.part || (e.leaving = _n(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ..._n(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function pf(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? _n(e);
  e.controls.stopMotion(), e.quiet = !0;
  const o = t ? h0(t, e.part, e.camera) : i;
  e.camera.position.copy(o.position), e.controls.target.copy(o.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new D(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), ki(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const hc = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const o = new xe();
  return o.matrixAutoUpdate = !1, o.matrix = t.matrix, o.matrixWorldNeedsUpdate = !0, o.add(K3(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function y0(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Me(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(hc(e, i));
      const n = t?.gap;
      n && e.ruler.add(X3([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, _e));
    }
    e.render(!0);
  }
}
function F4(e) {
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
function x0(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Me(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of F4(e.chosen.found)) e.picks.add(hc(e, n));
    }
    e.render(!0);
  }
}
function Dn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Me(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(hc(e, t, !0))), e.render(!0));
}
function mf(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, y0(e, null), x0(e, null), Dn(e, null), as(e, void 0, !1);
}
const z4 = 1.1;
function er(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new D(), added: 0 };
}
function Wa(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, er(e), e.explode) {
    const t = Ds(e.part), n = t.getCenter(new D()).sub(e.box.getCenter(new D())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new Wg()).radius / Math.sin(r) * z4, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const pc = (e) => !!(e.keptClear || e.tower);
function mc(e) {
  e.controls && (pc(e) && e.plateSize ? g3(e.camera, e.controls, e.plateSize) : w0(e));
}
function w0(e) {
  e.controls && (e.part && P3(e.part) ? _m(e.camera, e.controls, e.part.children, e.box, Ld(e.part, Dd(Wm, e.stands))) : Mr(e.camera, e.controls, e.box, e.part ? Ld(e.part, Dd(Es, e.stands)) : void 0));
}
function gf(e, t) {
  if (!e.part) return;
  er(e), e.explode && Gm(e.part, 0), e.box = _3(e.part, pc(e)), e.stands && (e.box = N3(e.part, e.box)), e.size = e.box.getSize(new D()).length(), e.quiet = !0, (e.framed ? m0(e, e.box) : t && dc(e, t, e.box)) || mc(e), e.quiet = !1, e.framed = !0;
}
function yf(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Mr(e.camera, e.controls, new Oe(new D(-50, -50, 0), new D(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function $4(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Oi(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Ls(e.sketch), i = n.getCenter(new D());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Ls(e.sketch), e.size = e.box.getSize(new D()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, o = !e.framed;
  e.quiet = !0;
  const s = e.framed ? m0(e, e.box) : t ? dc(e, t, e.box) : !1;
  s || Mr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, o && !s && ki(e, r);
}
function zo(e, t, n) {
  e.sketch = t ? ja(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), $4(e, n);
}
function Wi(e, t) {
  e.change && (e.root.remove(e.change), Me(e.change)), e.change = t && e.part ? YM(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? s0(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Oi(e));
}
function xf(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  Ki(e), ls(e);
  const r = !e.outside;
  e.outside ??= _n(e);
  const o = a4(t, t.url, () => e.render());
  o.position.copy(n.position), e.root.add(o);
  const s = e.inside = { group: o, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    s.raf = 0;
    const d = !r || Gn() ? 1 : Math.min(1, (performance.now() - a) / (Q.settle * 1e3));
    d4(n, t, Tr(d, he.out)), e.render(), d < 1 && (s.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = _n(e), u = new Oe(new D(...t.box[0]), new D(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, _m(e.camera, i, l4(n, t), u, new D(...t.from), N4), e.quiet = !1, ki(e, c);
}
function ls(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), Me(e.inside.group), e.inside = null, e.part && h4(e.part));
}
function B4(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function j4(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, o = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, B4(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, mc(e), e.quiet = !1), e.render();
  };
  if (i || Gn()) return o(1);
  const s = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / (Q.settle * 1e3));
    o(Tr(l, he.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const wf = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function ki(e, t, n) {
  const i = e.controls;
  if (!i || Gn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, o = wf(t.position, t.target), s = wf(r.position, r.target), a = Le.euclideanModulo(s.turn - o.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), d = Tr(u, he.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = o.turn + a * d, p = Le.lerp(o.tilt, s.tilt, d), m = new D(Math.cos(f) * Math.cos(p), Math.sin(f) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, Le.lerp(o.away, s.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function $o(e, t, n, i) {
  if (i || Gn()) {
    if (!t) return;
    e.root.remove(t), Me(t);
    return;
  }
  const r = t ?? new xe();
  e.fading = {
    group: r,
    cancel: D4(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Me(r), e.render();
      }
    })
  };
}
function Ki(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Me(t.group));
}
function W4(e) {
  const t = e.controls;
  if (!t || Gn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new D(0, 0, 1), o = performance.now(), s = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, C4 * Tr(l, he.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function _a(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Me(e.purge), e.purge = null);
}
function _4(e) {
  if (!e.plate || !e.plateSize || Gn()) return !1;
  const [t, n] = e.plateSize, i = p3(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Tr(a / cf, he.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - cf - P4;
    if (r.opacity = c <= 0 ? uf : uf * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    _a(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function bf(e, t, n) {
  !t || n.current || (n.current = _4(e));
}
function U4(e, t, n, i) {
  return (e.localToWorld(new D().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function Ln(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Ri(e.part)));
    const n = Ds(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: U4(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(p0);
  e.render();
}
function Bo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...BM(r, e.plane, e.size));
    }
    e.render();
  }
}
function _i(e, t, n, i) {
  for (const s of e.marks.children) Me(s);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, o = Math.max(0.6, e.size / 90);
  t.forEach((s, a) => {
    if (s.face && s.face.length) {
      const c = H3(s.face, s.severity, e.plane, _e);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = l3, c.add(G3(s.face, e.plane, _e))), e.marks.add(c), e.glows.push(c);
    }
    if (!s.where) return;
    const l = sc(
      [s.where[0] + r.x, s.where[1] + r.y, s.where[2] + r.z],
      s.severity,
      o,
      _e
    );
    e.marks.add(l);
  });
  for (const s of i ?? []) {
    const a = q3(s.line, s.at, o, e.plane, _e);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function vf(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function jo(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Oi(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) Sr(n.name) && (n.visible = t);
}
function Wo(e, t, n) {
  O3(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Oi(e);
}
function H4(e) {
  const t = new Oe();
  for (const n of e.children) {
    if (!n.isMesh || bt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const G4 = 10;
function fr(e, t, n, i, r) {
  for (const [o, s, a] of e) {
    const l = t + i + 8 - o, c = n + r + 8 - s, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function q4(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((I) => I !== s), l = t.min.toArray(), c = t.max.toArray(), u = (I) => {
    const F = e.localToWorld(new D(I[0], I[1], I[2])).project(i);
    return { x: (F.x + 1) / 2 * r, y: (1 - F.y) / 2 * o, z: F.z, world: e.localToWorld(new D(I[0], I[1], I[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const I of [l, c])
    for (const F of [l, c]) {
      const V = (_) => {
        const X = [0, 0, 0];
        return X[s] = _[s], X[a[0]] = I[a[0]], X[a[1]] = F[a[1]], X;
      }, se = u(V(l)), ne = u(V(c)), B = u(V(l.map((_, X) => (_ + c[X]) / 2)));
      if (B.z > 1) continue;
      const U = n === "z" ? B.x : F === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || U > f.score) && (f = { a: se, b: ne, mid: B, score: U, ends: [V(l), V(c)] });
    }
  if (!f) return null;
  const p = c[s] - l[s];
  let m = f.b.x - f.a.x, g = f.b.y - f.a.y;
  const y = Math.hypot(m, g);
  if (!p || y < 1) return null;
  m /= y, g /= y, (m < -0.2 || Math.abs(m) <= 0.2 && g > 0) && (m = -m, g = -g);
  const x = f.ends[0].map((I, F) => (I + f.ends[1][F]) / 2), b = (I) => {
    const F = [...x];
    F[I] += Math.sign(x[I] - (l[I] + c[I]) / 2) * p * 0.1;
    const V = u(F);
    return { k: I, away: Math.hypot(V.x - f.mid.x, V.y - f.mid.y), right: V.x - f.mid.x };
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(b).sort((I, F) => F.right - I.right)[0], A = Math.sign(x[k.k] - (l[k.k] + c[k.k]) / 2) * p * 0.1 * K4 / Math.max(k.away, 0.5), E = f.ends.map((I) => I.map((F, V) => V === k.k ? F + A : F)), C = [f.ends[0], E[0], E[1], f.ends[1]].map(u).map((I) => [I.x, I.y]);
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
const K4 = 40, Br = 14, b0 = 800;
function kf(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, o, s] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new D();
  for (const m of ur(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / b0))
      m.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), o = Math.min(o, (1 - a.y) / 2 * e.lastH), s = Math.max(s, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, y) => Math.max(g, Math.min(m, y)), u = l.left + l.width - n.offsetWidth, d = r + Br <= u ? r + Br : i - Br - n.offsetWidth >= l.left ? i - Br - n.offsetWidth : u, f = c((o + s - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = fr(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function Y4(e) {
  const t = new Oe();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function X4(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: o, height: s } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = fr(e.covers, Math.max(i, Math.min(n.x - a / 2, i + o - a)), Math.max(r, Math.min(n.y - l / 2, r + s - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const Z4 = 4;
function Q4(e, t, n, i) {
  const r = [], o = new D(), s = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / b0);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let p = 0; p < f.count; p += s)
      d.localToWorld(o.fromBufferAttribute(f, p)).project(e.camera), r.push(new St((o.x + 1) / 2 * e.lastW, (1 - o.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new jg().setFromPoints(r).getCenter(new St()), l = new St(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + Z4));
}
function J4(e, t, n, i, r) {
  const o = [], s = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  s && o.push([Number(s[1]), Number(s[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? g0(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const T of [l.handle, l.tag]) T && (T.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: p, top: m, width: g, height: y } = e.free, x = (T, I, F, V) => fr(e.covers, Math.max(p, Math.min(T, p + g - F)), Math.max(m, Math.min(I, m + y - V)), F, V), b = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? b, k = Q4(e, fc(e, c).meshes, f, v);
    let [A, E] = x(k.x - b / 2, k.y - b / 2, b, b);
    r && Math.hypot(A + b / 2 - r[0], E + b / 2 - r[1]) < b / 2 + 12 && (A = r[0] - b - 14);
    for (let T = 0; T < 6 && o.some(([I, F]) => Math.hypot(I - A, F - E) < b); T++) A += 12;
    o.push([A, E]);
    const C = u[Math.max(0, d - 1)], N = u[Math.min(u.length - 1, d + 1)], M = Math.atan2(N.y - C.y, N.x - C.x);
    if (l.handle.style.transform = `translate(${A}px, ${E}px) rotate(${Math.abs(M) > Math.PI / 2 ? M + Math.PI : M}rad)`, l.tag) {
      const T = E - l.tag.offsetHeight - 8, I = x(A + b / 2 - l.tag.offsetWidth / 2, T < m ? E + b + 8 : T, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(I[0])}px, ${Math.round(I[1])}px)`;
    }
  }
}
const _o = ({ scenery: e = !0, explode: t }) => e && !t;
function M7(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: p, className: m } = e, g = _o(e), [y, x] = z(!1), b = y || !!e.gridfinity, v = O(null), k = O(null), A = O(null), E = O(null), C = O(null), N = O(null), M = O(e);
  M.current = e;
  const T = O(!1), I = O([]), F = O([]), V = O(/* @__PURE__ */ new WeakSet()), se = O([]), ne = O(null), B = O(null), U = O(null), _ = O([]), [X, oe] = z(0), [Ce, ee] = z(null), gt = O([]), wn = O([]), Ft = O([]), J = It(() => HM(e.sketch), [e.sketch?.id]), ge = O(J);
  ge.current = J;
  const ce = e.anchors ?? [], Ze = e.sizes ?? [];
  $(() => {
    for (const { current: w } of e.covers ?? [])
      !w || V.current.has(w) || !A.current?.watch || (V.current.add(w), A.current.watch(w));
  });
  const yt = [...ce.map((w) => `${w.key}@${w.point.join(",")}`), ...Ze.map((w) => `${w.key}@${w.axis}`)].join("|");
  tt(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), $(() => {
    A.current?.render();
  }, [yt]), $(() => {
    const w = k.current;
    if (!w) return;
    const L = new hs();
    L.background = new Ae(Ti().stage);
    const R = new ch(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const H = new xe(), Y = new xe(), [j, Z, de, ue] = [new xe(), new xe(), new xe(), new xe()];
    H.add(Y, j, Z, de, ue), L.add(H);
    const we = new tl(new D(0, 0, -1), p0), Ue = new k4(we);
    L.add(Ue.group);
    const ye = new l0(L), P = {
      renderer: null,
      scene: L,
      camera: R,
      controls: null,
      plane: we,
      studio: ye,
      cut: Ue,
      shade: !0,
      root: H,
      stands: null,
      rims: new xe(),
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
      pitch: lf,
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
      box: new Oe(),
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
    A.current = P, w.__nurbViewer = P;
    try {
      P.renderer = c0();
    } catch {
      w.setAttribute("data-nogl", "");
    }
    const He = P.renderer?.domElement ?? null;
    let sn, on;
    const zi = () => {
      ye.furnish(P.renderer), P.render();
    };
    if (P.renderer && He) {
      P.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), P.renderer.localClippingEnabled = !0, He.className = "block h-full w-full";
      const { renderer: pe } = P;
      ye.furnish(pe), He.addEventListener("webglcontextrestored", zi), w.appendChild(He), P.controls = new AM(R, He), sn = SM(He, P.controls, () => {
        E.current = C.current = null;
      }), on = EM(w, P.controls, { wake: () => P.render(!0), whole: rg });
    }
    let Ne = 0;
    const Nr = (pe) => {
      if (P.raf = 0, !P.renderer || !P.controls) return;
      P.controls.settle(pe - Ne > 0 && pe - Ne < 50 ? pe - Ne : 1e3 / 60), Ne = pe;
      const be = on.push(), Ge = P.controls.update() || be;
      Ge || P.controls.stopMotion(), P.shade && (P.shade = !1, ye.cast(P.renderer, Y4(P), P.stands?.patch?.on !== "wall")), P.renderer.render(L, R);
      const Re = M.current.piece;
      Re && P.part && P.loaded === P.generation && (P.outline ??= new i4(), P.outline.draw(P.renderer, R, ur(P.part, Re.index), Ut() ? 15593974 : 1185825)), v.current && OM(v.current, R), P.place(), Ge && P.render(!0);
    };
    P.place = () => {
      const pe = w.getBoundingClientRect();
      P.covers = (M.current.covers ?? []).flatMap(({ current: ot }) => {
        const je = ot?.getBoundingClientRect();
        return je?.width ? [[je.left - pe.left, je.top - pe.top, je.bottom - pe.top]] : [];
      });
      const be = P.part?.children.find((ot) => ot.isMesh && !bt(ot.name));
      let Ge = null;
      for (const [ot, je] of (M.current.anchors ?? []).entries()) {
        const re = I.current[ot];
        if (!re) continue;
        const qe = je.asShown ? P.part : be, Pe = qe ? qe.localToWorld(new D(...je.point)).project(R) : null;
        if (!Pe || Pe.z > 1 || !je.asShown && (P.explode || P.previewing) || P.loaded !== P.generation) {
          re.style.visibility = "hidden";
          continue;
        }
        const xt = (Pe.x + 1) / 2 * P.lastW, wt = P.free.left + P.free.width, We = xt > wt - E4;
        re.toggleAttribute("data-flip", We), re.style.visibility = "visible";
        const Ke = (1 - Pe.y) / 2 * P.lastH;
        if (je.asShown && (Ge = [xt, Ke]), je.keepVisible) {
          const an = xt - (We ? re.offsetWidth : 0), kn = Math.max(P.free.left + 10, Math.min(an, wt - re.offsetWidth - 10)), Xn = P.free.top + P.free.height, Zn = Ke + re.offsetHeight + 24 < Xn, Pr = an === kn ? 0 : Zn ? 20 : -re.offsetHeight - 10, Er = Math.max(P.free.top + 12, Math.min(Ke + Pr, Xn - re.offsetHeight - 10));
          re.style.setProperty("--pin-x", `${an - kn}px`), re.style.setProperty("--pin-y", `${Ke - Er}px`), re.style.transform = `translate(${kn}px, ${Er}px)`;
        } else
          re.style.transform = `translate(${xt}px, ${Ke}px)${We ? " translateX(-100%)" : ""}`;
      }
      for (const [ot, je] of (M.current.sizes ?? []).entries()) {
        const re = F.current[ot], qe = se.current[ot];
        if (qe && (qe.style.visibility = "hidden"), !re) continue;
        const Pe = !be || !P.localBox || P.explode ? null : q4(be, P.changeBox ?? P.localBox, je.axis, R, P.lastW, P.lastH);
        if (!Pe || Pe.edge[0] < 0 || Pe.edge[0] > P.lastW || Pe.edge[1] < 0 || Pe.edge[1] > P.lastH) {
          re.style.visibility = "hidden";
          continue;
        }
        re.style.visibility = "visible", re.dataset.dx = String(Pe.dir[0]), re.dataset.dy = String(Pe.dir[1]), re.dataset.pxMm = String(Pe.pxPerMm);
        const [xt, wt] = Pe.out, We = re.offsetWidth / 2, Ke = re.offsetHeight / 2;
        if (je.line && qe) {
          const [og, Qn, Jn, ag] = Pe.line, [lg, cg, ug] = qe.querySelectorAll("line");
          for (const [Mn, Bi, Oc] of [[lg, og, Qn], [cg, Qn, Jn], [ug, Jn, ag]])
            Mn.setAttribute("x1", String(Bi[0])), Mn.setAttribute("y1", String(Bi[1])), Mn.setAttribute("x2", String(Oc[0])), Mn.setAttribute("y2", String(Oc[1]));
          qe.querySelectorAll("circle").forEach((Mn, Bi) => {
            Mn.setAttribute("cx", String([Qn, Jn][Bi][0])), Mn.setAttribute("cy", String([Qn, Jn][Bi][1]));
          }), qe.style.visibility = "visible";
          const { left: Lc, top: Rc, width: dg, height: fg } = P.free, Ic = fr(P.covers, Math.max(Lc + 4, Math.min((Qn[0] + Jn[0]) / 2 - We, Lc + dg - 2 * We - 4)), Math.max(Rc + 4, Math.min((Qn[1] + Jn[1]) / 2 - Ke, Rc + fg - 2 * Ke - 4)), 2 * We, 2 * Ke);
          re.style.transform = `translate(${Ic[0]}px, ${Ic[1]}px)`;
          continue;
        }
        const an = G4 + Math.min(xt ? We / Math.abs(xt) : 1 / 0, wt ? Ke / Math.abs(wt) : 1 / 0), kn = Pe.edge[0] + xt * an - We, Xn = Pe.edge[1] + wt * an - Ke, { left: Zn, top: Pr, width: Er, height: sg } = P.free, Dc = fr(P.covers, Math.max(Zn + 4, Math.min(kn, Zn + Er - 2 * We - 4)), Math.max(Pr + 4, Math.min(Xn, Pr + sg - 2 * Ke - 4)), 2 * We, 2 * Ke);
        re.style.transform = `translate(${Dc[0]}px, ${Dc[1]}px)`;
      }
      p4(M.current.rulers ?? [], P.inside ? P.part : null, R, [P.lastW, P.lastH], P.free, typeof M.current.inside == "object" ? M.current.inside?.box ?? null : null, wn.current, Ft.current), kf(P, M.current.piece?.index, B.current), X4(P, U.current), J4(P, M.current.playback, _.current, U.current, Ge);
      const Re = [];
      for (const [ot, je] of ge.current.entries()) {
        const re = gt.current[ot];
        if (!re) continue;
        const qe = P.sketch?.visible ? P.sketch.localToWorld(je.point.clone()).project(R) : null, [Pe, xt] = [re.offsetWidth, re.offsetHeight], wt = qe ? (qe.x + 1) / 2 * P.lastW - Pe / 2 : 0, We = qe ? (1 - qe.y) / 2 * P.lastH - xt / 2 : 0, Ke = !!qe && qe.z <= 1 && Re.every(([an, kn, Xn, Zn]) => wt > Xn || wt + Pe < an || We > Zn || We + xt < kn);
        re.style.visibility = Ke ? "visible" : "hidden", Ke && (re.style.transform = `translate(${wt}px, ${We}px)`, Re.push([wt - 4, We - 4, wt + Pe + 4, We + xt + 4]));
      }
    }, P.render = (pe) => {
      pe || (P.shade = !0), !(!P.renderer || P.raf) && (P.raf = requestAnimationFrame(Nr));
    };
    const $i = (pe, be) => {
      const Ge = Math.floor(pe), Re = Math.floor(be);
      !Ge || !Re || Ge === P.lastW && Re === P.lastH || (P.lastW = Ge, P.lastH = Re, P.renderer?.setSize(Ge, Re, !1), bn(!0));
    }, bn = (pe) => {
      const be = M.current.free?.current?.getBoundingClientRect(), Ge = w.getBoundingClientRect(), Re = be?.width && be.height ? { left: be.left - Ge.left, top: be.top - Ge.top, width: be.width, height: be.height } : { left: 0, top: 0, width: P.lastW, height: P.lastH }, ot = (M.current.covers ?? []).flatMap(({ current: je }) => {
        const re = je?.getBoundingClientRect();
        return re?.width && re.height > Re.height * (P.beside ? 0.28 : 0.34) ? [re.left - Ge.left - 16 - Re.left] : [];
      });
      P.beside = ot.length > 0, be && (Re.width = Math.max(Re.width / 2, Math.min(Re.width, ...ot))), be && (w.style.setProperty("--free-left", `${Re.left}px`), w.style.setProperty("--free-bottom", `${P.lastH - Re.top - Re.height}px`)), j4(P, Re, !!M.current.camera || P.touched || !!P.nudgeRaf || !!P.before, pe || !P.free.width);
    }, et = new ResizeObserver((pe) => {
      const be = pe[pe.length - 1].contentRect;
      $i(be.width, be.height);
    });
    et.observe(w), $i(w.clientWidth, w.clientHeight);
    const vn = M.current.free?.current, Qs = vn ? new ResizeObserver(() => {
      w.clientWidth === P.lastW && w.clientHeight === P.lastH && bn(!1);
    }) : null;
    vn && Qs?.observe(vn), P.watch = (pe) => Qs?.observe(pe);
    const Tc = P.report = () => {
      P.camTimer = null, P.controls && M.current.onCamera?.({
        position: P.camera.position.toArray(),
        target: P.controls.target.toArray()
      });
    }, Js = () => {
      P.before && (P.before = null, M.current.onTurned?.());
    }, Cc = () => {
      P.render(!0), !(P.quiet || !P.part && !P.sketch) && (P.touched = !0, ee(null), Js(), P.camTimer && clearTimeout(P.camTimer), P.camTimer = setTimeout(Tc, 250));
    };
    P.controls?.addEventListener("change", Cc);
    function rg(pe) {
      if (!P.controls || !(P.part || P.sketch)) return;
      const be = _n(P), Ge = be.position.clone().sub(be.target);
      P.controls.stopMotion(), P.quiet = !0, er(P), pe && !pc(P) ? Mr(P.camera, P.controls, P.box, Ge) : mc(P), Wa(P), P.quiet = !1, P.touched = !0, ee(null), Js(), ki(P, be, P.report);
    }
    const Nc = () => {
      P.hand = !0, P.nudgeRaf && (cancelAnimationFrame(P.nudgeRaf), P.nudgeRaf = 0, P.quiet = !1, Js());
    }, Pc = () => {
      P.hand = !!P.controls?.hasPointer() || !!on?.holds();
    };
    P.controls?.addEventListener("start", Nc), P.controls?.addEventListener("end", Pc);
    const Ec = new MutationObserver(() => {
      L.background = new Ae(Ti().stage), P.plate && Nn(P, P.plateSize), P.sketch && UM(P.sketch), as(P, P.previewing || M.current.trail ? M.current.playback : void 0, M.current.trail), ye.tint(), P.render();
    });
    return Ec.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Ec.disconnect(), et.disconnect(), Qs?.disconnect(), P.freeRaf && cancelAnimationFrame(P.freeRaf), P.outline?.dispose(), P.raf && cancelAnimationFrame(P.raf), P.nudgeRaf && cancelAnimationFrame(P.nudgeRaf), P.camTimer && (clearTimeout(P.camTimer), Tc()), P.generation++, P.targetGeneration++;
      for (const pe of [P.rims, P.ruler, P.picks, P.hover, P.trail]) Me(pe);
      P.controls?.removeEventListener("change", Cc), P.controls?.removeEventListener("start", Nc), P.controls?.removeEventListener("end", Pc), sn?.(), on?.leave(), P.controls?.dispose(), Ue.dispose(), ye.dispose(), _a(P);
      for (const pe of Y.children) Me(pe);
      Ki(P), ls(P), P.part && Me(P.part), P.sketch && Me(P.sketch), P.change && Me(P.change), P.ghost && (P.ghost.geometry.dispose(), P.ghost.material.dispose()), P.plate && Me(P.plate), He?.removeEventListener("webglcontextrestored", zi), P.renderer && u0(P.renderer), delete w.__nurbViewer, A.current = null;
    };
  }, []), $(() => {
    const w = A.current;
    if (!w || !w.controls) return;
    const L = ++w.generation;
    Ki(w);
    const R = () => {
      w.part && (w.root.remove(w.part), w.ghost && w.part.remove(w.ghost), Me(w.part), w.part = null, w.localBox = null);
    };
    if (!t && !e.comparison) {
      mf(w), R(), Wi(w, null), rn(w, null), w.pieces = 0, M.current.onPieces?.([]), Nn(w, M.current.bed), yf(w), w.cut.detach(), _i(w, [], null, null), Ln(w, M.current.section);
      return;
    }
    const H = new Vc();
    (e.comparison ? H.parseAsync(Uint8Array.from(atob(e.comparison.glb), (j) => j.charCodeAt(0)).buffer, "") : H.loadAsync(t)).then((j) => {
      if (L !== w.generation) {
        Me(j.scene);
        return;
      }
      const Z = S3(j.scene, w.plane, _e), de = w.stands;
      if (w.stands = M.current.inUse && j.asset?.extras?.stands || null, w.stands ? (C3(Z, w.stands), w.root.quaternion.copy(T3(w.stands))) : de && w.root.quaternion.setFromUnitVectors(new D(...M.current.up ?? [0, 0, 1]).normalize(), new D(0, 0, 1)), w.root.updateMatrixWorld(!0), w.loaded = L, w.loadedUrl = t ?? void 0, !Z.children.length) {
        R(), Me(Z), w.cut.detach(), _i(w, [], null, null), Ln(w, M.current.section);
        return;
      }
      mf(w);
      const ue = w.part;
      ue && w.ghost && ue.remove(w.ghost), w.ghost && Z.add(w.ghost), jo(Z, _o(M.current)), M.current.comparison && vf(Z, M.current.comparison.layer), w.hardware = M.current.hardware ?? !0, M.current.seeThrough && Eo(Z, !0), w.root.add(Z, w.rims), w.part = Z, w.localBox = H4(Z), Wi(w, null), rn(w, null);
      const we = I3(Z);
      w.pieces = we.length, Wo(w, Z, M.current.hiddenPieces ?? []), gf(w, M.current.camera), Vo(w, M.current.explode ?? 0, M.current.up), w.posed = "", Fo(w, M.current.playback, { ...M.current, section: null }), as(w, M.current.playback, M.current.trail), M.current.onPieces?.(we), oe((He) => He + 1), Nn(w, M.current.bed), bf(w, M.current.purge, T), N.current = M.current.camera ?? null, Wi(w, M.current.change), w.cut.detach(), Ln(w, M.current.section), Bo(w, M.current), _i(w, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges);
      const Ue = w.sketch;
      zo(w, M.current.sketch, null);
      const ye = ue && Ue ? new xe().add(ue, Ue) : ue ?? Ue;
      ye && (w.root.add(ye), $o(w, ye, Z, !!M.current.instantSwap));
      const { inside: P } = M.current;
      P && P !== "soon" ? xf(w, P) : ls(w), M.current.follow && (hf(w, !0), pf(w, M.current.follow, M.current.onTurned)), w.render();
    }).catch((j) => {
      if (L !== w.generation) return;
      Wi(w, M.current.change), M.current.comparison?.failed();
      const Z = w.sketch;
      zo(w, M.current.sketch, null), $o(w, Z, w.sketch, !0), w.render(), console.warn(`ViewerIsland: could not load ${t}`, j);
    });
  }, [t, e.comparison?.glb]), $(() => {
    const w = A.current;
    !w || !e.comparison || (vf(w.part, e.comparison.layer), w.render());
  }, [e.comparison?.layer]), $(() => {
    const w = A.current;
    if (!w) return;
    const { sketch: L } = M.current;
    if (t && w.loaded !== w.generation || !L && !w.sketch) return;
    Ki(w);
    const R = w.sketch;
    zo(w, L, M.current.camera), w.part || Nn(w, M.current.bed), $o(w, R, w.sketch, !1), w.render();
  }, [e.sketch?.id]);
  const Qe = JSON.stringify(e.change ?? null);
  $(() => {
    const w = A.current;
    !w || t && w.loaded !== w.generation || !e.change && !w.change || (Wi(w, e.change), w.render());
  }, [Qe]);
  const Je = (i ?? [0, 0, 0]).join(",");
  $(() => {
    const w = A.current;
    if (!w || !w.controls) return;
    const L = ++w.targetGeneration;
    if (w.ghost && (w.ghost.parent?.remove(w.ghost), w.ghost.geometry.dispose(), w.ghost.material.dispose(), w.ghost = null), !n) {
      w.render();
      return;
    }
    new Vc().loadAsync(n).then((R) => {
      if (L !== w.targetGeneration) {
        Me(R.scene);
        return;
      }
      const H = R4(R.scene);
      if (!H) return;
      H.attributes.normal || H.computeVertexNormals();
      const Y = new ae(
        H,
        new Bn({
          color: _e.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: kt,
          clippingPlanes: [w.plane]
        })
      );
      Y.name = "target";
      const j = Je.split(",").map(Number);
      Y.position.set(j[0], j[1], j[2]), w.ghost = Y, w.part?.add(Y), w.render();
    }).catch(() => {
    });
  }, [n, Je]), tt(() => {
    const w = A.current;
    w && Bo(w, M.current);
  }, [t, e.holes, e.activeSize]), tt(() => {
    E.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Ct = e.follow?.id;
  tt(() => {
    const w = A.current;
    w && hf(w, !!Ct);
  }, [Ct]);
  const Nt = O(e.posedBy);
  tt(() => {
    const w = A.current;
    if (!w) return;
    const L = w.loadedUrl === t ? e.playback : void 0, R = Nt.current !== e.posedBy;
    R && !Nt.current && (w.recut = w.cut.keep()), R && !e.posedBy && (w.recut?.(), w.recut = null), Nt.current = e.posedBy, Fo(w, L, R ? { ...M.current, section: null } : M.current), as(w, L, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), tt(() => {
    const w = A.current;
    w && y0(w, e.measurement);
  }, [e.measurement]), tt(() => {
    const w = A.current;
    w && x0(w, e.selected);
  }, [e.selected]), $(() => {
    const w = A.current;
    w && !e.measuring && Dn(w, null);
  }, [e.measuring]), $(() => {
    const w = A.current;
    !w || w.loaded !== w.generation || _i(w, r ?? [], o, s);
  }, [r, o, s]), $(() => {
    const w = A.current;
    w && (jo(w.part, g), w.render());
  }, [g]), $(() => A.current?.render(!0), [e.motionHandles]), $(() => {
    const w = A.current;
    w && (w.hardware = e.hardware ?? !0, Oi(w), w.render());
  }, [e.hardware]), $(() => {
    const w = A.current;
    w && (w.floorGrid = e.floorGrid ?? !0, w.openFloor = !!e.openFloor, w.keptClear = e.keptClear, w.tower = e.tower, w.floorGrid || _a(w), Nn(w, a), yf(w), w.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const qn = !!e.seeThrough;
  $(() => {
    const w = A.current;
    w?.part && (Ki(w), Eo(w.part, qn), w.render());
  }, [qn]);
  const Kn = typeof e.inside == "string" ? e.inside : e.inside?.id;
  $(() => {
    const w = A.current;
    if (!w || t && w.loaded !== w.generation) return;
    const { inside: L } = M.current;
    if (L && L !== "soon") return xf(w, L);
    if (!(!w.controls || !w.inside && !w.outside)) {
      if (ls(w), w.part && (Eo(w.part, !!M.current.seeThrough), Wo(w, w.part, M.current.hiddenPieces ?? []), jo(w.part, _o(M.current))), w.outside && !L) {
        const R = _n(w);
        w.quiet = !0, w.camera.position.copy(w.outside.position), w.controls.target.copy(w.outside.target), w.controls.update(), w.quiet = !1, w.outside = null, ki(w, R);
      }
      w.render();
    }
  }, [Kn]);
  const ft = O(d);
  $(() => {
    const w = A.current, L = ft.current;
    ft.current = d, !(!w || d === void 0 || d === L || w.before) && W4(w);
  }, [d]), $(() => {
    const w = A.current;
    w && bf(w, f, T);
  }, [f, a?.[0], a?.[1]]), $(() => {
    let w = null;
    const L = () => {
      x(!0), w && clearTimeout(w), w = setTimeout(() => x(!1), T4);
    };
    return window.addEventListener("nurb:gridfinity", L), () => {
      window.removeEventListener("nurb:gridfinity", L), w && clearTimeout(w);
    };
  }, []), $(() => {
    const w = A.current;
    w && (w.pitch = b ? A4 : lf, Nn(w, M.current.bed), w.render());
  }, [b]);
  const Vi = (l ?? [0, 0, 1]).join(",");
  $(() => {
    const w = A.current;
    if (!w) return;
    const L = new D(...Vi.split(",").map(Number)).normalize();
    w.root.quaternion.setFromUnitVectors(L, new D(0, 0, 1)), w.root.updateMatrixWorld(!0), w.part && (gf(w, M.current.camera), Vo(w, w.explode, M.current.up), Nn(w, M.current.bed), Ln(w, M.current.section), Bo(w, M.current), _i(w, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges)), w.render();
  }, [Vi]), $(() => {
    const w = A.current;
    if (w) {
      w.measured.length && w.explode !== (p ?? 0) && M.current.onMeasure?.(null), Vo(w, p ?? 0, M.current.up), !p && w.loadedUrl === t && Fo(w, M.current.playback, { ...M.current, section: null });
      for (const L of w.picks.children) L.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), $(() => {
    const w = A.current;
    w && Ln(w, c);
  }, [c]);
  const Yn = e.screen ? JSON.stringify(e.screen) : null;
  $(() => {
    const w = A.current, L = Yn && w?.part ? n4(w.part, JSON.parse(Yn)) : null;
    if (!(!w || !L))
      return w.render(!0), () => {
        L(), A.current === w && w.render(!0);
      };
  }, [Yn, X]);
  const Pt = e.flow ?? null;
  $(() => {
    const w = A.current, L = Pt && w?.part ? QM(w.part, Pt) : null;
    if (!w || !L || !Pt) return;
    let R = 0;
    const H = performance.now(), Y = Gn(), j = () => {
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
  const eg = (e.hiddenPieces ?? []).join(",");
  $(() => {
    const w = A.current;
    w?.part && (Wo(w, w.part, M.current.hiddenPieces ?? []), Ln(w, M.current.section));
  }, [eg]), $(() => {
    const w = A.current;
    w && pf(w, M.current.follow, M.current.onTurned);
  }, [Ct]), tt(() => {
    const w = A.current;
    w && (kf(w, e.piece?.index, B.current), w.render());
  }, [e.piece]);
  const vc = !!e.onPick || !!e.measuring;
  $(() => {
    const w = A.current;
    w && vc && rn(w, null);
  }, [vc]), $(() => {
    const w = A.current;
    if (!w || !(w.part || w.sketch) || !u || L4(u, N.current) || (N.current = u, w.before)) return;
    w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !0;
    const L = dc(w, u, w.box);
    w.quiet = !1, L && w.render();
  }, [u]);
  function tg(w) {
    const L = A.current;
    if (!(!L?.controls || !(L.part || L.sketch))) {
      if (L.nudgeRaf && cancelAnimationFrame(L.nudgeRaf), L.nudgeRaf = 0, L.quiet = !1, L.controls.stopMotion(), er(L), w === "home")
        w0(L);
      else {
        const R = L.camera.position.distanceTo(L.controls.target);
        L.box.getCenter(L.controls.target), L.camera.position.fromArray(w), w[0] === 0 && w[1] === 0 && (L.camera.position.y = -1e-6), L.camera.position.setLength(R).add(L.controls.target), L.controls.update();
      }
      Wa(L);
    }
  }
  function ng(w) {
    const L = A.current;
    if (!L?.controls || !L.part) return;
    const R = { position: L.camera.position.clone(), target: L.controls.target.clone() };
    L.controls.stopMotion(), er(L);
    const { position: H, target: Y } = h0(w, L.part, L.camera);
    L.quiet = !0, L.camera.position.copy(H), L.controls.target.copy(Y), L.controls.update(), L.quiet = !1, L.touched = !0, L.before && (L.before = null, M.current.onTurned?.()), ki(L, R, () => {
      ee(w.name), L.report();
    }), L.render(!0);
  }
  function kc() {
    const w = A.current;
    w?.before && (w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !1, w.before = null, M.current.onTurned?.());
  }
  const Fi = (w, L) => {
    const R = k.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const H = new Bg();
    return H.setFromCamera(
      new St((w.clientX - R.left) / R.width * 2 - 1, -((w.clientY - R.top) / R.height) * 2 + 1),
      L.camera
    ), H;
  };
  function Cr(w, L, R, H = !1, Y = R) {
    const j = (w.part?.children ?? []).filter((P) => P.isMesh && P.visible), Z = (P) => !w.cut.on || w.plane.distanceToPoint(P.point) >= 0, de = L.intersectObjects(j.filter((P) => !bt(P.name)), !1).find(Z), ue = Y ? L.intersectObjects(j.filter((P) => P.name === "context"), !1).find(Z) : void 0, we = ue && (!de || ue.distance < de.distance) ? ue : de, Ue = (P) => 2 * Math.tan(Le.degToRad(w.camera.fov / 2)) * P / (w.free.height || w.lastH || 1);
    if (w.part && !w.cut.on) {
      const P = lM(L.ray.clone().applyMatrix4(w.part.matrixWorld.clone().invert()), j.filter((sn) => !bt(sn.name)));
      if (P && (!we || we.distance > P.far && P.found.feature.across < Ue(P.far) * 40)) return P.found;
    }
    if (!we?.face || we.faceIndex == null) return null;
    const ye = Ue(w.camera.position.distanceTo(we.point));
    return dr(we.object, we.faceIndex, we.object.worldToLocal(we.point.clone()), we.face.normal, R ? ye * (H ? 14 : 7) : 0, we === de ? "part" : "object");
  }
  function Mc(w, L, R) {
    const H = R ?? Cr(w, L, !1, !1, !0);
    if (!H) return null;
    const Y = H.feature.on === "object" || ["spot", "curved"].includes(H.feature.kind), j = Y ? aM(H) : H, Z = Y ? [j] : cM(j, w.part.children.filter((ue) => ue.isMesh && !bt(ue.name))), de = `${j.mesh.uuid}:${j.shape.slice(0, 9).join()}`;
    return w.chosen = { id: de, found: Z }, { ...j.feature, id: de, count: Z.length };
  }
  function ig(w, L, R) {
    if (Cr(w, L, !1)?.feature.kind === "hole") return null;
    const H = (w.part?.children ?? []).filter((de) => de.isMesh && de.visible && !bt(de.name)), Y = (w.part?.children ?? []).filter((de) => de.isMesh && de.visible && de.name === "context"), j = L.intersectObjects([...H, ...Y], !1).find((de) => !w.cut.on || w.plane.distanceToPoint(de.point) >= 0);
    if (!j?.face || j.faceIndex == null || j.object.name === "context") return null;
    const Z = 2 * Math.tan(Le.degToRad(w.camera.fov / 2)) * w.camera.position.distanceTo(j.point) / (w.free.height || w.lastH || 1);
    return bM(H, j.object, j.faceIndex, j.object.worldToLocal(j.point.clone()), j.face.normal, Z * (R ? 14 : 7));
  }
  function Sc(w, L) {
    const R = (w.part?.children ?? []).filter((j) => j.isMesh && j.visible && !bt(j.name)), H = L.intersectObjects(R, !1)[0];
    if (!H?.face) return;
    const Y = H.object.userData.piece?.index;
    return kM(R.filter((j) => j.userData.piece?.index === Y), {
      mesh: H.object,
      point: H.object.worldToLocal(H.point.clone()),
      normal: H.face.normal
    });
  }
  function Ac(w, L) {
    const R = M.current.playback;
    if (!R || !L || !w.part || w.loadedUrl !== t || w.loaded !== w.generation) return;
    const H = L.intersectObjects(w.part.children.filter((Z) => Z.visible && Z.isMesh), !1).find((Z) => !w.cut.on || w.plane.distanceToPoint(Z.point) >= 0), Y = H?.object.userData.piece;
    if (!H || !Y) return;
    const j = R.tracks.findIndex((Z) => Z.pieces.includes(Y.index));
    if (j >= 0) return { index: j, piece: Y, point: H.point };
  }
  const rn = (w, L, R, H = "") => {
    const Y = ne.current, j = k.current?.getBoundingClientRect();
    if (Y && j && L && R) {
      Y.textContent = nc(L) + H;
      const Z = Math.min(R.clientX - j.left + 14, j.width - Y.offsetWidth - 8), de = Math.min(R.clientY - j.top + 14, j.height - Y.offsetHeight - 8);
      Y.style.transform = `translate(${Z}px, ${de}px)`, Y.style.visibility = "visible";
    } else Y && (Y.style.visibility = "hidden");
    k.current && (k.current.style.cursor = L ? "pointer" : ""), !(L === w.lit || !w.part) && (w.lit = L, W3(w.part, L), w.render(!0));
  };
  return /* @__PURE__ */ S(
    "div",
    {
      ref: k,
      className: G("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onPointerDown: (w) => {
        const L = A.current, R = M.current.playback;
        if (E.current = null, C.current = w.isPrimary === !1 || L?.controls?.enabled === !1 ? null : [w.clientX, w.clientY], !C.current || !R || !L?.part || w.target !== L.renderer?.domElement || w.button !== 0 || w.shiftKey || w.ctrlKey || w.metaKey) return;
        const H = Ac(L, Fi(w, L));
        if (!H) return;
        L.controls?.stopMotion();
        const Y = R.tracks[H.index], { width: j, height: Z } = w.currentTarget.getBoundingClientRect();
        E.current = {
          id: w.pointerId,
          origin: new St(w.clientX, w.clientY),
          index: H.index,
          active: !1,
          start: Y === R.track ? R.frame : Y.positions.indexOf(Y.at),
          path: eM(Y, H.piece.index, H.point, L.part, L.camera, j, Z)
        };
      },
      onLostPointerCapture: () => {
        E.current = null;
      },
      onPointerCancel: () => {
        E.current = C.current = null;
      },
      onPointerMove: (w) => {
        const L = A.current, R = E.current, { onPiece: H, onPick: Y, playback: j } = M.current;
        if (R && j && R.id === w.pointerId) {
          const ue = new St(w.clientX, w.clientY).sub(R.origin);
          if (!R.active) {
            if (ue.length() <= 5) return w.stopPropagation();
            if (C.current = null, L && rn(L, null), Math.abs(ue.cross(R.path)) > Math.abs(ue.dot(R.path))) {
              E.current = null;
              return;
            }
            R.active = !0, w.currentTarget.style.cursor = "grabbing";
          }
          w.stopPropagation();
          const we = j.tracks[R.index], Ue = we.positions.length - 1, ye = Math.round(ue.dot(R.path) / R.path.lengthSq() * Ue);
          kc(), j.seek(we, Math.max(0, Math.min(Ue, R.start + ye)), !0);
          return;
        }
        if (M.current.onSide) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const ue = Fi(w, L);
          return Dn(L, ue && Sc(L, ue) || null);
        }
        if (M.current.measuring) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const ue = Fi(w, L);
          return Dn(L, ue && Cr(L, ue, !0));
        }
        if (!L?.part || !L.pieces || !H && !j || Y || w.buttons) return;
        const Z = Fi(w, L), de = Ac(L, Z);
        de ? (rn(L, de.piece.part || null, w, " · Drag to move"), w.currentTarget.style.cursor = "grab") : rn(L, Z && H && Id(L.part, Z, L.plane, L.cut.on)?.part || null, w);
      },
      onPointerLeave: () => {
        const w = A.current;
        w && (rn(w, null), Dn(w, null));
      },
      onPointerUp: (w) => {
        E.current && (w.currentTarget.style.cursor = ""), E.current = null;
        const L = C.current;
        C.current = null;
        const R = A.current, { onHighlight: H, onPick: Y, onPiece: j, measuring: Z, onMeasure: de, onSelect: ue, onSide: we, onHand: Ue } = M.current;
        if (!L || !R || !H && !Y && !j && !Z && !ue && !we || Math.hypot(w.clientX - L[0], w.clientY - L[1]) > 5) return;
        const ye = Fi(w, R);
        if (!ye) return;
        if (we) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const Ne = Sc(R, ye);
          return Ne === void 0 ? void 0 : (Dn(R, null), we(Ne && { normal: Ne.feature.normal, piece: Ne.feature.piece }));
        }
        if (Z) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const Ne = Cr(R, ye, !0, w.pointerType === "touch");
          if (!Ne) return;
          R.measured = R.measured.length === 1 ? [R.measured[0], Ne] : [Ne], Dn(R, null), de?.(mM(R.measured[0], R.measured[1], R.explode > 0 || R.previewing));
          return;
        }
        if (Y) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const Ne = (R.part?.children ?? []).filter((et) => et.isMesh && et.visible), Nr = (et) => !R.cut.on || R.plane.distanceToPoint(et.point) >= 0, $i = ye.intersectObjects(Ne.filter((et) => !bt(et.name)), !1).find(Nr), bn = $i ?? ye.intersectObjects(Ne.filter((et) => et.name === "context"), !1).find(Nr);
          if (bn?.face) {
            const et = bn.object.worldToLocal(bn.point.clone()), vn = bn.face.normal;
            Y({ point: [et.x, et.y, et.z], normal: [vn.x, vn.y, vn.z], on: $i ? "part" : "object" });
          }
          return;
        }
        const P = R.marks.visible ? ye.intersectObjects(R.glows, !1).find((Ne) => !R.cut.on || R.plane.distanceToPoint(Ne.point) >= 0) : void 0, He = w.shiftKey;
        if (P && !He) {
          H?.(P.object.userData.finding);
          return;
        }
        const sn = j && R.part ? Id(R.part, ye, R.plane, R.cut.on) : null, on = Ue && w.button === 0 && R.loaded === R.generation ? ig(R, ye, w.pointerType === "touch") : null;
        Ue?.(!He && on?.spot || null, sn);
        const zi = on?.spot.kind === "round" ? on.found : void 0;
        if (sn && j && !He) {
          rn(R, null), j(sn, R.loaded === R.generation ? Mc(R, ye, zi) : null);
          return;
        }
        if (j?.(null), ue && w.button === 0 && R.loaded === R.generation) {
          const Ne = Mc(R, ye, zi);
          (Ne || !He) && ue(Ne, He);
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
        Ze.some((w) => w.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: Ze.map((w, L) => /* @__PURE__ */ S("g", { ref: (R) => {
          se.current[L] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, w.key)) }) : null,
        Ze.map((w, L) => /* @__PURE__ */ h(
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
          wn.current[L] = R;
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
              gt.current[L] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: w
          },
          w
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((w, L) => /* @__PURE__ */ h(
          rM,
          {
            ref: (R) => {
              _.current[L] = R;
            },
            track: w,
            frame: w === e.playback.track ? e.playback.frame : w.positions.indexOf(w.at),
            path: () => A.current ? g0(A.current, w) : [],
            onSeek: (R) => {
              kc(), M.current.playback?.seek(w, R, !0);
            }
          },
          L
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          M4,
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
                zM,
                {
                  cube: v,
                  snap: tg,
                  views: e.views,
                  at: Ce,
                  onView: ng,
                  onSave: e.onSaveView && t ? async (w) => {
                    const L = A.current;
                    !L?.controls || !L.part || (await e.onSaveView?.(S4(w, L.part, L.camera, L.controls.target)), ee(w));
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
const Rn = [
  { smooth: !0, thin: !1, plain: !1, shadow: !0, pixels: 1 / 0 },
  { smooth: !1, thin: !0, plain: !1, shadow: !0, pixels: 13e5 },
  { smooth: !1, thin: !0, plain: !0, shadow: !1, pixels: 6e5 }
], [v0, e6] = [40, 120], t6 = /swiftshader|llvmpipe|softpipe|basic render|software/i;
let jr;
function n6() {
  if (jr !== void 0) return jr;
  const e = document.createElement("canvas").getContext("webgl2"), t = e?.getExtension("WEBGL_debug_renderer_info");
  return jr = !!t && t6.test(String(e.getParameter(t.UNMASKED_RENDERER_WEBGL))), e?.getExtension("WEBGL_lose_context")?.loseContext(), jr;
}
let Mf = 0;
const Sf = /* @__PURE__ */ new Map();
async function i6(e, t) {
  const n = Sf.get(e);
  if (n !== void 0) return Rn[n];
  const i = Rn.length - 1;
  for (let r = n6() ? i : Mf; r <= i; r++) {
    const o = await t(Rn[r]);
    if (o === null) return Rn[r];
    if (!(o > (r < i ? v0 : e6)))
      return Mf = r, Sf.set(e, r), Rn[r];
  }
  return null;
}
const me = (e) => new D(e[0], e[1], e[2]);
function k0(e, t, n, i) {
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
const jt = k0(0.65, 0, 0.35, 1), li = k0(0.23, 1, 0.32, 1), Uo = (e) => e, ie = (e, t, n) => Le.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class r6 {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = me(t.about), this.rows = t.way.map(({ off: s, turn: a, give: l }) => ({ off: me(s), turn: a ? new Mt().setFromAxisAngle(me(a).normalize(), a[3]) : new Mt(), give: l ?? 0 }));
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
        o(m, y, 0.4), r += 0.04, o(y, g, n ? 0.9 : 1.3, Uo);
      else if (a === "thread") {
        const x = Math.max(m, g - (c ?? 0));
        o(m, x, 0.7), r += 0.08, o(x, g, 1.6);
      } else if (a === "heat")
        o(m, y, 0.5), r += 0.2, o(y, g, 1.3, Uo);
      else if (a === "snap" && u.some((x) => x.give)) {
        const x = u.flatMap((k, A) => k.give ? [A] : []), [b, v] = [Math.max(m, d[Math.max(x[0] - 1, 0)]), d[Math.min(x[x.length - 1] + 1, d.length - 1)]];
        o(m, b, s(b - m)), r += 0.1, o(b, v, 0.75, Uo), o(v, g, 0.16, li);
      } else a === "press" ? (o(m, y, s(y - m)), r += 0.14, o(y, g, 0.45)) : o(m, g, s(g - m));
    }
    return { legs: i, seconds: r || (a === "there" ? 0.9 : 0.5) };
  }
}
function s6(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Le.lerp(r.from, r.to, r.ease(ie(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const o6 = (e) => {
  const [t, n] = [me(e.along), me(e.out)];
  return { ...e, at: me(e.at), along: t, out: n, side: new D().crossVectors(t, n) };
};
function a6(e, t, n) {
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
function l6(e, t) {
  if (!e) return 0.62;
  if (e.over !== t.over) return 1.2;
  const n = ({ box: o }) => me(o[0]).add(me(o[1])).multiplyScalar(0.5), i = ({ box: o }) => Math.max(me(o[0]).distanceTo(me(o[1])) / 2, 1e-6), r = Math.acos(Le.clamp(me(e.toward).normalize().dot(me(t.toward).normalize()), -1, 1));
  return Le.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
const c6 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), u6 = 4, Un = ["screw", "heat"];
function d6(e, t, n) {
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
    if (p - f <= u6) for (p = f + 1; p < i.length && o(i[f], i[p]) && r(i[f]).dot(r(i[p])) > 0.9; ) p++;
    a.push(p - f > 1 ? s(i.slice(f, p)) : i[f]), f = p;
  }
  if (!t) return a;
  const l = a.filter(({ items: f }) => f.every(({ part: p }) => Un.includes(p.kind))), c = a[a.indexOf(l[0]) - 1], u = n && !!c && a.slice(a.indexOf(c) + 1).every((f) => l.includes(f) && f.look.over === c.look.over && r(f).dot(r(c)) > 0);
  if (!l.length || !u && l.length < 2 && (!c || c.look.over === l[0].look.over)) return a;
  const d = !u && l.filter((f) => !c || f.look.over === c.look.over).sort((f, p) => p.items.length - f.items.length)[0];
  return d ? a.flatMap((f) => f === d ? [{ look: f.look, items: [...f.items, ...l.filter((p) => p !== d).flatMap(({ items: p }) => p)] }] : l.includes(f) ? [] : [f]) : a.flatMap((f) => f === c ? [{ look: f.look, items: [...f.items, ...l.flatMap(({ items: p }) => p.map((m) => ({ ...m, later: !0 })))] }] : l.includes(f) ? [] : [f]);
}
const cs = 0.7, M0 = 0.3, f6 = (e, t) => Un.includes(e.part.kind) && Un.includes(t.part.kind) && e.way.axis.dot(t.way.axis) > 0.999;
function h6(e, t, n, i, r = !1, o = !1) {
  let s = 0;
  const a = [];
  return d6(e, r, o).forEach(({ look: l, items: c }, u) => {
    const d = s, f = l6(n, l);
    n = l;
    const p = c.some(({ part: A }) => A.glue?.length) ? [d + f * 0.8, d + f * 0.8 + 0.6] : null, m = p ? p[1] + (i ? 0.2 : 1.2) : d + f + (i ? 0.2 : 0.5), g = new Set(c.filter(({ later: A }) => !A).map(({ part: A }) => A.group)).size > 1, x = g || c.length > 1 && ["screw", "heat", "press"].includes(c[0].part.kind) && !(e.first && u === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / c.length) : 0, b = [];
    let v = 0;
    const k = c.map(({ part: A, way: E, box: C, later: N }, M) => {
      const { legs: T, seconds: I } = E.plan(t, r && o), F = Math.max(m + M * (N ? 0.04 : x), N ? v + 0.1 : 0, ...b.filter((V) => V.part.group !== A.group && !c6(V.box, C) && !(r && f6(V, { part: A, way: E }))).map(({ end: V }) => V));
      return b.push({ box: C, part: A, way: E, end: F + I }), N || (v = Math.max(v, F + I)), { part: A, way: E, legs: T, shown: Math.max(d + f * (e.first && u === 0 ? 0.4 : 0.7) + M * Math.min(x, 0.06), g || N ? F - 0.4 : 0), start: F, end: F + I };
    });
    s = Math.max(...k.map(({ end: A }) => A)) + (i ? 0.1 : 0.3), a.push({ look: l, from: d, until: s, travel: f, items: k, glue: p });
  }), { phases: a, seconds: s + (i ? 0.1 : cs + M0) };
}
const [p6, hr, gc] = [90, 1.1, 4.2], [Ho, m6] = [1.15, 1.5], g6 = 1.6, y6 = 40, Af = 28, Wr = (e) => e.reduce((t, n) => t + n, 0);
function x6(e, t = p6 - hr - gc) {
  const n = (s) => e.map(({ seconds: a, again: l }) => Math.max(a / (Ho + (m6 - Ho) * Math.min(Math.max(l ? s : s - 1, 0), 1)), Math.min(a / Ho, g6)));
  if (Wr(n(0)) <= t) return n(0);
  const i = n(2);
  if (Wr(i) > t) return i.map((s) => s * t / Wr(i));
  let [r, o] = [0, 2];
  for (let s = 0; s < 40; s++) {
    const a = (r + o) / 2;
    Wr(n(a)) > t ? r = a : o = a;
  }
  return n(o);
}
function w6(e) {
  const t = e.parts.map(({ part: s }) => s).filter(({ kind: s }) => !Un.includes(s)), n = t.filter(({ kind: s }) => s !== "stick"), i = [...new Set((n.length ? n : t).map(({ name: s }) => s.split(/[,(]/)[0].trim()))].filter((s) => s && s.length <= Af && !/^Piece [A-Z]{1,2}$/.test(s)), r = i.join(" and ");
  return (i.length > 2 ? "" : r.length > Af ? i[0] : r).replace(/^./, (s) => s.toUpperCase());
}
const _r = Math.tan(Le.degToRad(12)), b6 = Math.tan(Le.degToRad(0.75)), Tf = 0.3, Cf = 0.45, Go = 2.2, v6 = 0.5, k6 = [0.589, -0.631, 0.505], { lerp: ci, clamp: ui } = Le, Nf = /* @__PURE__ */ new WeakMap();
function M6(e) {
  const t = Nf.get(e);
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
  return Nf.set(e, o), o;
}
function Ur(e, t, n, i = 0) {
  const r = new Mt().slerpQuaternions(new Mt(), new Mt().setFromUnitVectors(e.dir, t.dir), n), o = (c) => ci(e.room[c], t.room[c], n), s = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (s * t.room.width), l = ui(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / s))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: ci(e.over, t.over, n),
    low: ci(e.low, t.low, n),
    lens: ci(e.lens, t.lens, n),
    scale: Math.exp(ci(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: o("left"), top: o("top"), width: o("width"), height: o("height") }
  };
}
function S6(e) {
  const t = () => e.film.map((s) => e.timeline(s, !0).seconds);
  t().reduce((s, a) => s + a, 0) > y6 && e.shorten();
  const n = t(), i = x6(e.film.map((s, a) => ({ seconds: n[a], again: e.again(s) })));
  let r = hr;
  const o = i.map((s) => {
    const a = r;
    return r += s, a;
  });
  return { rates: n.map((s, a) => s / i[a]), marks: o, end: r, seconds: r + gc };
}
async function S7(e, t, n) {
  let i = null;
  const r = (o) => i?.grade === o ? i : (i?.dispose(), i = t(o));
  try {
    const o = await i6(e, async (s) => n() ? r(s).takes() : null);
    if (o && n()) return r(o);
  } catch {
  }
  return i?.dispose(), null;
}
class A6 {
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r, o = Rn[0], s = Math.min(window.devicePixelRatio || 1, 2)) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.grade = o, this.sharp = s, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new hs(), this.lens = new ch(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.room = null, this.onLost = () => this.heard.lost(), this.cut = [!1, !1, !1, !1], this.frame = (c) => {
      this.raf = 0;
      const u = this.last ? Math.min((c - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = c, this.advance(u)) {
        const m = performance.now();
        this.draw(), this.spent.push(performance.now() - m), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: d, paused: f, mode: p } = this.state;
      p !== "off" && !this.raf && (d && !f || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
    }, this.film = S6(i), i.draw(o), this.renderer = c0(o.smooth), this.renderer.setClearColor(0, 0);
    const a = this.renderer.domElement;
    a.className = "block h-full w-full", a.addEventListener("webglcontextlost", this.onLost), t.appendChild(a), t.__nurbSteps = this, this.studio = new l0(this.scene, i.dark), this.studio.furnish(this.renderer, !o.plain), this.studio.simple(this.renderer, o), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
    const l = i.told.whole;
    this.studio.cast(this.renderer, new Oe(new D(-l / 2, -l / 2, 0), new D(l / 2, l / 2, l * 0.8)), !i.hangs), this.watch = new ResizeObserver(() => this.state.mode !== "off" && this.draw()), this.watch.observe(t), this.theme = new MutationObserver(() => {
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
      this.thing.finish(Go), this.renderer.shadowMap.needsUpdate = !0, this.eye = null, this.draw(this.whole());
      const o = t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE, 0);
      for (t.flush(); t.getSyncParameter(o, t.SYNC_STATUS) !== t.SIGNALED && !t.isContextLost(); ) await new Promise((s) => setTimeout(s, 1));
      if (t.deleteSync(o), i && (n = Math.min(n, performance.now() - r)), n <= v0) break;
    }
    return this.posed = !1, this.eye = null, document.hidden ? null : n;
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.domElement.style.opacity = "", this.renderer.setClearColor(0, 1), u0(this.renderer);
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
    this.at = ui(t, 0, this.film.seconds), this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds });
  }
  hold(t) {
    this.say({ paused: t });
  }
  /** One moment of the film for a video, without a clock. The eye takes in all that is there, and not only what moves. `draws` is false for whoever only measures. */
  still(t, n, i = !0) {
    this.room = n, this.at = ui(t, 0, this.film.seconds), this.state = { ...this.state, mode: "film", playing: !0, paused: !0, beat: this.beatAt(this.at) }, this.posed = !1, i ? this.draw() : this.aim();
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
      if (!(!(u instanceof ae) || "isInstancedMesh" in u || !u.visible || u.material.opacity < 0.05))
        for (const d of M6(u.geometry)) {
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
    const s = ui(r.zoom * t, 0.5, 12), a = s / r.zoom, [l, c] = [o.room.left + o.room.width / 2, o.room.top + o.room.height / 2];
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
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? Tf : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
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
      return i.t += t, i.t < Cf ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: o, mode: s, seen: a } = this.state;
    if (!r || o) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (s === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
    return this.t += t * (s === "step" && a > 1 ? v6 : 1), this.t > (s === "step" ? this.thing.timeline(this.step, !1).seconds : Go) && this.say({ playing: !1, seen: a + 1 }), !0;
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
    const o = this.live(), s = Array.from({ length: 8 }, (g, y) => this.onTable(new D(n[y & 1][0], n[y >> 1 & 1][1], n[y >> 2 & 1][2]), i ? 1 : 0, r)), a = s.reduce((g, y) => g.add(y), new D()).multiplyScalar(1 / 8), l = me(t).normalize(), c = new D(-l.y, l.x, 0).normalize(), u = new D().crossVectors(l, c), d = this.host.clientHeight || 1, [f, p] = [_r * o.width / d, _r * o.height / d];
    let m = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, p)));
    for (const g of s)
      g.sub(a), m = Math.max(m, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / p) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * m * _r / d, room: o };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: k6, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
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
      o = u < 1 ? Ur(s, d, u, l) : d, s = d;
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
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return Ur(this.from, n.to, jt(ie(n.t, 0, Cf)));
    const o = (a) => ({ all: new Set(t.after(a)), fresh: new Set(a.parts.flatMap(({ part: l }) => l.objects)), wires: a.wires.after }), s = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), wires: t.told.laid ?? [], own: !0 };
    if (i.mode === "film") {
      const { marks: a, rates: l, end: c } = this.film, u = this.beatAt(this.at), d = t.film, f = (m, g) => ({ ...m, dir: m.dir.clone().applyAxisAngle(new D(0, 0, 1), g) });
      if (u < 0 || u >= d.length) {
        const m = u < 0 ? 99 : this.at - c;
        return r && t.finish(m, u < 0 ? null : o(d[u - 1])), this.there = s, u < 0 ? f(this.whole(), (1 - this.at / hr) * -0.25) : f(Ur(this.lastOf(d[u - 1]), this.whole(), jt(ie(m, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(m / gc, 1) * Math.PI)));
      }
      const p = (this.at - a[u]) * l[u];
      return r && t.pose(d[u], p, !0, 0, u ? o(d[u - 1]) : s), this.there = o(d[u]), this.through(d[u], p, !0, u ? this.lastOf(d[u - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / Tf : 0, this.was), this.there = o(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? Go : this.t, this.was), this.there = s, this.from ? Ur(this.from, this.whole(), jt(ie(this.t, 0, 1.1))) : this.whole());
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
    s.root.matrix.makeTranslation(-d.x, -d.y, -d.z), s.root.matrix.premultiply(new it().makeRotationX(c.over * Math.PI)).premultiply(new it().makeTranslation(0, 0, d.z - c.low + u)), s.root.matrixWorldNeedsUpdate = !0;
    const f = Math.asin(ui(c.dir.z, -1, 1)), p = r.pitch ? ui(f + r.pitch, -1.5, 1.5) : f;
    r.pitch && (r.pitch = p - f);
    const m = Math.atan2(c.dir.y, c.dir.x) + r.yaw, g = new D(Math.cos(p) * Math.cos(m), Math.cos(p) * Math.sin(m), Math.sin(p)), y = ci(b6, _r, c.lens), x = c.scale * l / (2 * y), b = s.told.whole;
    i.fov = Le.radToDeg(Math.atan(y) * 2), i.aspect = a / l, i.zoom = r.zoom, i.near = Math.max(x - b * 3, x * 0.02), i.far = x + b * 6, i.position.copy(c.at).addScaledVector(g, x), i.lookAt(c.at);
    const { room: v } = c;
    return i.setViewOffset(a, l, a / 2 - (v.left + v.width / 2 + r.x), l / 2 - (v.top + v.height / 2 + r.y), a, l), i.updateProjectionMatrix(), i.updateMatrixWorld(), !0;
  }
}
const Is = () => new Promise((e) => {
  const { port1: t, port2: n } = new MessageChannel();
  t.onmessage = () => {
    t.close(), e();
  }, n.postMessage(0);
}), T6 = Math.cos(0.5), C6 = 0.05, N6 = 0.012;
function P6(e, t) {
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
    Math.hypot(...d.map((f, p) => f - u[p])) > t * (c ? N6 : C6) && o.push(...l);
  }
  const s = new Float32Array(o.length * 6);
  return o.forEach((a, l) => s.set(e.subarray(a * 6, a * 6 + 6), l * 6)), s;
}
function Pf(e, t, n = !1) {
  const i = new Uint16Array(t, e.corners[0], e.corners[1] * 3), r = new Float32Array(i.length);
  for (let x = 0; x < i.length; x++) r[x] = i[x] / 65535 * e.size;
  const o = new (e.wide ? Uint32Array : Uint16Array)(t, e.triangles[0], e.triangles[1] * 3), s = o.length / 3, a = new Float32Array(o.length), l = new Uint32Array(r.length / 3 + 1);
  for (let x = 0; x < s; x++) {
    const [b, v, k] = [o[x * 3] * 3, o[x * 3 + 1] * 3, o[x * 3 + 2] * 3], [A, E, C] = [r[v] - r[b], r[v + 1] - r[b + 1], r[v + 2] - r[b + 2]], [N, M, T] = [r[k] - r[b], r[k + 1] - r[b + 1], r[k + 2] - r[b + 2]], [I, F, V] = [E * T - C * M, C * N - A * T, A * M - E * N], se = Math.hypot(I, F, V) || 1;
    a[x * 3] = I / se, a[x * 3 + 1] = F / se, a[x * 3 + 2] = V / se;
    for (let ne = 0; ne < 3; ne++) l[o[x * 3 + ne] + 1]++;
  }
  for (let x = 1; x < l.length; x++) l[x] += l[x - 1];
  const [c, u] = [l.slice(), new Uint32Array(o.length)];
  for (let x = 0; x < o.length; x++) u[c[o[x]]++] = Math.floor(x / 3);
  const [d, f] = [new Float32Array(o.length * 3), new Float32Array(o.length * 3)];
  for (let x = 0; x < o.length; x++) {
    const [b, v] = [o[x], Math.floor(x / 3) * 3];
    let [k, A, E] = [0, 0, 0];
    for (let N = l[b]; N < l[b + 1]; N++) {
      const M = u[N] * 3;
      a[v] * a[M] + a[v + 1] * a[M + 1] + a[v + 2] * a[M + 2] < T6 && v !== M || (k += a[M], A += a[M + 1], E += a[M + 2]);
    }
    const C = Math.hypot(k, A, E) || 1;
    d.set(r.subarray(b * 3, b * 3 + 3), x * 3), f[x * 3] = k / C, f[x * 3 + 1] = A / C, f[x * 3 + 2] = E / C;
  }
  const p = new Ot();
  p.setAttribute("position", new ct(d, 3)), p.setAttribute("normal", new ct(f, 3));
  const m = new Ot();
  m.setAttribute("position", new ct(r, 3)), m.setIndex(new ct(o, 1));
  const g = zm(m, 25), y = n ? P6(g, e.size) : g;
  return { mesh: p, edges: new gn().setPositions(y), lines: y };
}
const us = 10726841, E6 = 16183780, Ef = 1.15, ti = 0.26, D6 = 6, L6 = 0.25, Df = new D(0, 0, 1), Lf = 0.5, R6 = 0.18, I6 = { during: [], after: [] }, qo = 0.3, ni = (e, t) => e.clone().multiplyScalar(t ? 0.45 : 0.62), Rf = 6583435, O6 = 0.2;
function V6(e) {
  if (!e) return new Ae(us);
  const t = new Ae(e);
  if (t.getHex() === ic || t.getHex() === Ps) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new Ae(us) : t.lerp(new Ae(us), 0.55);
}
const F6 = 2, Ko = (e) => e.parts.map(({ part: t }) => Un.includes(t.kind) ? "driven" : t.name.split(/[,(]/)[0].trim().replace(/ (?:[A-Z]{1,2}|\d+)$/, ""));
class z6 {
  constructor(t, n, i, r = null, o = Ut) {
    this.told = t, this.numbers = n, this.dark = o, this.root = new xe(), this.box = new Oe(), this.steps = [], this.film = [], this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.wires = [], this.glue = new _g(new Pi(1, 10, 8), new Bn({ color: E6, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.faint = 1, this.real = !1, this.grade = { thin: !1, plain: !1 }, this.short = !1, this.shapes = r && !r.gone ? r.shapes : { by: /* @__PURE__ */ new Map(), users: 0 }, this.shapes.users++;
    for (const s of t.shapes) if (s.corners[0] + s.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: s, at: a, color: l, soft: c, beside: u }) => {
      const { corners: d, size: f } = t.shapes[s], p = new Uint16Array(n, d[0], d[1] * 3), [m, g] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let x = 0; x < p.length; x++)
        p[x] < m[x % 3] && (m[x % 3] = p[x]), p[x] > g[x % 3] && (g[x % 3] = p[x]);
      const y = me(a);
      return { at: y, box: new Oe(me(m).multiplyScalar(f / 65535).add(y), me(g).multiplyScalar(f / 65535).add(y)), color: new Ae(u === "place" ? Rf : l ?? un), calm: u ? new Ae(u === "place" ? Rf : l) : V6(l), soft: !!c, beside: u, drawn: null };
    });
    for (const s of i) {
      const a = t.steps[s];
      if (!a || !("parts" in a)) continue;
      const { before: l } = a, c = a.parts.filter(({ objects: d }) => d.length);
      for (const { gives: d } of c) for (const { objects: f, springs: p } of d ?? []) for (const m of f) this.bends.set(m, p.map(o6));
      const u = {
        id: s,
        before: l,
        parts: c.map((d) => ({ part: d, way: new r6(d, this.around(d.objects).getSize(new D()).length() / 2) })),
        looks: a.looks.map((d, f) => this.placed(d, c, f, l)),
        first: !l.length,
        wires: a.wires ?? I6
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
    const o = n.filter((u) => !Un.includes(u.kind)).flatMap(({ objects: u }) => u), { min: s, max: a } = this.around(o.length ? o : r.length ? r : this.end), l = new Oe(me(t.box[0]), me(t.box[1])), c = l.getCenter(new D());
    return l.expandByPoint(new D(...[0, 1, 2].map((u) => (Math.abs(s.getComponent(u) - c.getComponent(u)) < Math.abs(a.getComponent(u) - c.getComponent(u)) ? s : a).getComponent(u)))), l.expandByVector(l.getSize(new D()).multiplyScalar(-0.5).addScalar(this.told.whole * R6).max(new D())), { ...t, box: [l.min.toArray(), l.max.toArray()] };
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
    for (const i of t.looks) n.union(new Oe(me(i.box[0]), me(i.box[1])));
    return [n.min.toArray(), n.max.toArray()];
  }
  around(t) {
    return t.reduce((n, i) => n.union(this.pieces[i].box), new Oe());
  }
  timeline(t, n) {
    const i = `${t.id}`;
    if (!this.lines.has(i)) {
      const r = (s) => {
        const a = s.indexOf(t);
        return a > 0 ? s[a - 1].looks.at(-1) ?? null : null;
      }, o = (s, a) => h6(t, this.told.whole, r(s), a, a && this.short, this.film.slice(0, this.film.indexOf(t)).filter((l) => Ko(l).includes("driven")).length >= F6);
      this.lines.set(i, { slow: o(this.steps, !1), brisk: o(this.film, !0) });
    }
    return this.lines.get(i)[n ? "brisk" : "slow"];
  }
  /** Whether steps before it showed all of its kinds of pieces already. */
  again(t) {
    const n = new Set(this.film.slice(0, this.film.indexOf(t)).flatMap(Ko));
    return Ko(t).every((i) => n.has(i));
  }
  /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
   * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
  wearOwn() {
    const t = ({ box: r }) => {
      const { x: o, y: s, z: a } = r.getSize(new D());
      return o * s + s * a + a * o;
    }, [n, i] = this.end.reduce(([r, o], s) => {
      const [a, { color: l }] = [t(this.pieces[s]), this.told.objects[s]];
      return [r + a, o + (l && ![ic, Ps, un].includes(new Ae(l).getHex()) ? a : 0)];
    }, [0, 0]);
    if (this.real = i > n * L6, this.real) for (const r of this.pieces) r.calm = r.color.clone();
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
        if (performance.now() - i > D6) {
          if (await Is(), this.gone || !n()) return !1;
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
    return this.grade.plain ? new Ug(n) : new Bn({ metalness: 0, roughness: t, ...n });
  }
  edged(t) {
    return this.grade.thin ? (t.thin ??= new Ot().setAttribute("position", new ct(t.lines.slice(), 3)), new Mi(t.thin, new Bt({ toneMapped: !1 }))) : new At(t.edges, new mn({ linewidth: Ef, toneMapped: !1 }));
  }
  /** From now on it is drawn like this, with all that is made already. */
  draw(t) {
    t.thin === this.grade.thin && t.plain === this.grade.plain || (this.grade = t, this.pieces.forEach(({ drawn: n }, i) => {
      n && (n.mesh.material.dispose(), n.mesh.material = this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), n.line && (n.line.removeFromParent(), n.line.material.dispose(), n.line = this.edged(n.rest?.shape ?? this.shapes.by.get(this.named(this.told.objects[i].shape))), n.rest && (n.line.frustumCulled = !1), n.mesh.add(n.line)));
    }), this.wires.forEach(({ mesh: n }) => {
      n.material.dispose(), n.material = this.lit(0.7, { side: kt });
    }));
  }
  make(t) {
    const n = this.pieces[t];
    if (n.drawn || this.gone) return;
    const i = this.told.objects[t].shape, r = this.bends.has(t);
    let o = this.shapes.by.get(this.named(i));
    o || this.shapes.by.set(this.named(i), o = Pf(this.told.shapes[i], this.numbers, this.real));
    const s = r ? Pf(this.told.shapes[i], this.numbers, this.real) : o, a = new ae(s.mesh, this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = s.lines.length && !n.soft && n.beside !== "place" ? this.edged(s) : null, c = new ae(o.mesh, new Te({ transparent: !0, depthWrite: !1, toneMapped: !1, color: un, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    n.beside === "place" && (a.receiveShadow = !1), a.userData.beside = n.beside, (this.real || n.beside) && c.material.color.copy(n.color);
    const u = new ae(s.mesh, new Te({ transparent: !0, depthWrite: !1, depthFunc: nh, toneMapped: !1, color: this.real || n.beside ? n.color : un }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: s.mesh.attributes.position.array.slice(), lines: s.lines, shape: s, bent: 0 } : null };
  }
  /** Makes a wire, a round line along its points. */
  lead(t) {
    const { color: n, r: i, points: r } = this.told.wires[t], o = new sh(r.map(me)), s = new Ae(n), a = new ae(new oh(o, Math.max(r.length - 1, 2), i, 8), this.lit(0.7, { side: kt }));
    a.castShadow = a.receiveShadow = !0, a.visible = !1, this.root.add(a), this.wires[t] = { mesh: a, color: s, calm: this.real ? s : s.clone().lerp(new Ae(us), 0.5), high: r.reduce((l, [, , c]) => l + c, 0) / r.length };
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
      const d = new lh(), [f, p] = [0.13, 0.62];
      (o === "hex" ? Array.from({ length: 6 }, (g, y) => [0.55 * Math.cos(y * Math.PI / 3), 0.55 * Math.sin(y * Math.PI / 3)]) : o === "slot" ? [[-p, -f], [p, -f], [p, f], [-p, f]] : [[-f, -p], [f, -p], [f, -f], [p, -f], [p, f], [f, f], [f, p], [-f, p], [-f, f], [-p, f], [-p, -f], [-f, -f]]).forEach(([g, y], x) => x ? d.lineTo(g, y) : d.moveTo(g, y)), this.marks.set(o, new ah(d));
    }
    const { box: s, at: a } = this.pieces[t], l = s.getSize(new D()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new ae(this.marks.get(o), new Te({ toneMapped: !1, side: kt, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(s.getCenter(new D()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new Mt().setFromUnitVectors(Df, i), new D(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, o) {
    const { phases: s } = this.timeline(t, i);
    if (this.faint = 1, o?.own && t.first) {
      const b = Math.min(...s[0].items.map(({ shown: v }) => v));
      if (n < b) {
        this.finish(99), this.faint = 1 - li(ie(n, 0, Math.min(ti, b)));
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
      let A = 0, E = ni(b.calm, this.dark());
      const C = b.calm.clone();
      if (a.has(v)) {
        A = !o || o.all.has(v) ? 1 : li(ie(n, 0, ti)), o?.fresh.has(v) && !this.real && (E = new Ae(un).lerp(E, ie(n, 0, ti)));
        for (const N of s) {
          const M = Math.min(ie(n, N.from + N.travel * 0.5, N.from + N.travel), 1 - ie(n, N.until - 0.1, N.until + 0.25));
          N.look.pale?.includes(v) && (A = Math.min(A, Le.lerp(1, 0.16, M)));
          const T = N.items.find(({ part: I }) => I.aside?.includes(v));
          T && (A = Math.min(A, 1 - Math.min(ie(n, N.from, N.from + 0.3), 1 - ie(n, T.end, T.end + 0.3))));
        }
      } else o?.all.has(v) && (A = 1 - ie(n, 0, ti));
      if (l)
        C.lerp(b.color, o?.own ? 1 : ie(n, 0, ti)), E = ni(C, this.dark());
      else if (o?.own) {
        const N = a.has(v) ? ie(n, 0, ti) : 0;
        C.lerp(b.color, 1 - N), E = ni(C, this.dark());
      }
      this.wear(v, { color: C, edge: E, alpha: A, veil: A < 0.996 });
    }), this.glueOn(s, n);
    const u = s.flatMap((b) => b.items), [d, f] = [Math.min(...u.map(({ start: b }) => b)), Math.max(...u.map(({ end: b }) => b)) + (i ? 0 : cs)], p = i ? 0.2 : qo, [m, g] = [ie(n, 0, Math.min(p, d)), ie(n, f, f + p)], { during: y, after: x } = t.wires;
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
    this.laid((l) => a.includes(l) ? !n || n.wires.includes(l) ? 1 : ie(t, 0, qo) : n?.wires.includes(l) ? 1 - ie(t, 0, qo) : 0, (l) => s((l - this.box.min.z) / r)), this.pieces.forEach((l, c) => {
      if (!l.drawn) return;
      const u = (l.box.min.z / 2 + l.box.max.z / 2 - this.box.min.z) / r, d = l.calm.clone().lerp(l.color, s(u));
      this.wear(c, { color: d, edge: ni(d, this.dark()), alpha: i.has(c) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: o, start: s, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, p = n.kind === "there", m = Math.max(li(u), p ? jt(ie(l, o, o + Lf)) : li(ie(l, o, o + 0.24))), { off: g, turn: y, give: x } = i.pose(s6(r, l - s, i.long)), b = p ? ie(l, o + Lf, a + 0.2) : c ? ie(l, a, a + 0.2) : ie(l, a + cs, a + cs + M0), v = this.real || !!d.beside, k = v ? d.color : new Ae(un);
    this.wear(t, { color: k.clone().lerp(d.calm, b), edge: v ? ni(k, this.dark()) : ni(k, this.dark()).lerp(k, b), alpha: m, veil: !1, heavy: b > 0.5 && !v, through: 0.35 * (1 - b) * m, ghost: i.long ? m * (1 - ie(ie(l, s, a), 0.55, 0.95)) * (this.dark() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new it().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new it().makeRotationFromQuaternion(y)), f.matrix.premultiply(new it().makeTranslation(i.about.clone().add(g)));
    for (const { objects: A } of n.gives ?? []) for (const E of A) this.bend(E, x);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: o, heavy: s = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u, beside: d } = this.pieces[t], { mesh: f, line: p, mark: m, ghost: g, through: y } = u;
    if (d === "place" && (r *= O6), f.visible = r > 4e-3, g.visible = l > 0.01, !f.visible) return;
    f.matrix.makeTranslation(c);
    const x = r < 0.996 || a > 0.01;
    for (const b of [f.material, p?.material])
      b && (b.opacity = r, b.transparent !== x && (b.transparent = x, b.needsUpdate = !0), b.depthWrite = !o);
    f.material.color.copy(n), f.renderOrder = o ? 0.5 : x ? 2 : 0, f.castShadow = r > 0.6, p && (p.renderOrder = f.renderOrder, p.material.color.copy(i), this.grade.thin || (p.material.linewidth = s ? 2 : Ef)), y.visible = a > 0.01, y.material.opacity = a, g.material.opacity = l, m && (m.visible = r > 0.5, m.material.color.copy(i).multiplyScalar(0.6));
  }
  /** Draws a piece with its springs pushed back. */
  bend(t, n) {
    const { at: i, drawn: r } = this.pieces[t], [o, s] = [r?.rest, this.bends.get(t)];
    if (!o || !s || o.bent === n) return;
    o.bent = n;
    const a = new D(), l = (d, f) => {
      for (let p = 0; p < d.length; p += 3)
        a6(a.set(d[p], d[p + 1], d[p + 2]).add(i), s, n).sub(i), f[p] = a.x, f[p + 1] = a.y, f[p + 2] = a.z;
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
        const f = u / d.length * 0.7, p = s * li(ie(ie(n, ...r), f, f + 0.3)), m = ie(n, l - 0.35, l), g = p * (1 + 0.9 * m);
        p > 0 && m < 1 && i < 1600 && this.glue.setMatrixAt(i++, new it().compose(me(c), new Mt().setFromUnitVectors(Df, this.faces(a, me(c))), new D(g, g, p * 0.1 * (1 - 0.8 * m))));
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
function A7(e, t, n) {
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
const S0 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Ui = 0.1, $6 = 0.5, If = [0.9, 0.94], B6 = 0.96, Yo = (e, [t, n, i]) => {
  const [r, o] = [e.width * Math.exp(i), e.height * Math.exp(i)];
  return { left: t - r / 2, top: n - o / 2, width: r, height: o };
};
function A0(e, t) {
  const [n, i] = [e.left + e.width / 2, e.top + e.height / 2];
  return Math.max(0, Math.log(Math.max(2 * Math.max(n - t.left, t.left + t.width - n) / (e.width * B6), 2 * Math.max(i - t.top, t.top + t.height - i) / e.height)) || 0);
}
function j6(e, t, n) {
  const i = Math.exp(-A0(e, n));
  if (!(i > 0 && i < 1)) return t;
  const [r, o] = [e.left + e.width / 2, e.top + e.height / 2];
  return { left: r + (t.left - r) * i, top: o + (t.top - o) * i, width: t.width * i, height: t.height * i };
}
async function W6(e, t, n, i) {
  const r = [t.left + t.width / 2, t.top + t.height / 2], o = Math.ceil(e / Ui) + 1, s = [];
  for (let g = 0; g < o; g++) {
    let y = s[g - 1] ?? [...r, 0], x = null;
    for (let b = 0; b < (g ? 3 : 5); b++) {
      const v = n(Math.min(g * Ui, e), Yo(t, y));
      if (x && x.grows > 0.02 && Math.log(v.width / x.width) < x.grows / 2) {
        y = x.eye;
        break;
      }
      const k = Math.log(Math.min(t.width * If[0] / v.width, t.height * If[1] / v.height));
      if (!Number.isFinite(k)) break;
      x = { eye: y, width: v.width, grows: k };
      const A = Math.exp(k);
      y = [r[0] + (y[0] - v.left - v.width / 2) * A, r[1] + (y[1] - v.top - v.height / 2) * A, y[2] + k];
    }
    s.push(y), g % 8 === 7 && await i();
  }
  const a = Math.round($6 / Ui), l = (g) => Array.from({ length: a * 2 + 1 }, (y, x) => Math.max(0, Math.min(o - 1, g + x - a))), c = s.map((g, y) => Math.min(...l(y).map((x) => s[x][2]))), u = l(0).map((g, y) => 1 + Math.cos((y - a) / (a + 1) * Math.PI)), d = u.reduce((g, y) => g + y, 0), f = s.map((g, y) => {
    const x = l(y), b = (E) => x.reduce((C, N, M) => C + E(N) * u[M], 0) / d, v = b((E) => c[E]), [k, A] = [0, 1].map((E) => r[E] + b((C) => (s[C][E] - r[E]) / Math.exp(s[C][2])) * Math.exp(v));
    return [k, A, v];
  }), p = [];
  for (let g = 0; g < o; g++) {
    const y = n(Math.min(g * Ui, e), Yo(t, f[g]));
    p.push(A0(t, y)), g % 8 === 7 && await i();
  }
  const m = p.map((g, y) => Math.max(...l(y).map((x) => p[x])));
  return m.forEach((g, y) => {
    const x = l(y).reduce((A, E, C) => A + m[E] * u[C], 0) / d, [b, v, k] = f[y];
    f[y] = [r[0] + (b - r[0]) * Math.exp(-x), r[1] + (v - r[1]) * Math.exp(-x), k - x];
  }), (g) => {
    const y = Math.min(Math.max(g / Ui, 0), o - 1), [x, b] = [f[Math.floor(y)], f[Math.ceil(y)]];
    return Yo(t, x.map((v, k) => v + (b[k] - v) * (y % 1)));
  };
}
const hn = 30, di = (e) => Uint8Array.from(e, (t) => t.charCodeAt(0)), Gt = (...e) => e.flatMap((t) => [t >> 8 & 255, t & 255]), Ie = (...e) => e.flatMap((t) => [t >>> 24, t >> 16 & 255, t >> 8 & 255, t & 255]), Pn = (e) => new Array(e).fill(0), Of = Ie(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824);
function ve(e, ...t) {
  const n = t.reduce((o, s) => o + s.length, 8), i = new Uint8Array(n);
  i.set(Ie(n)), i.set(di(e), 4);
  let r = 8;
  for (const o of t)
    i.set(o, r), r += o.length;
  return i;
}
function _6(e, t, n, i, r, o, { curve: s, matrix: a }) {
  const l = r.length, c = ve("avcC", [1, n[1], n[2], n[3], 255, 225, ...Gt(n.length)], n, [1, ...Gt(i.length)], i, n[1] === 100 ? [253, 248, 248, 0] : []), u = ve("avc1", Pn(6), Gt(1), Pn(16), Gt(e, t), Ie(4718592, 4718592, 0), Gt(1), Pn(32), Gt(24, 65535), c, ve("colr", di("nclx"), Gt(1, s, a), [0])), d = (y) => ve("stbl", ve("stsd", Ie(0, 1), u), ve("stts", Ie(0, 1, l, 1)), ve("stss", Ie(0, o.length, ...o)), ve("stsc", Ie(0, 1, 1, l, 1)), ve("stsz", Ie(0, 0, l, ...r)), ve("stco", Ie(0, 1, y))), f = (y) => ve(
    "moov",
    ve("mvhd", Ie(0, 0, 0, hn, l, 65536), Gt(256), Pn(10), Of, Pn(24), Ie(2)),
    ve(
      "trak",
      ve("tkhd", Ie(3, 0, 0, 1, 0, l), Pn(16), Of, Ie(e * 65536, t * 65536)),
      ve(
        "mdia",
        ve("mdhd", Ie(0, 0, 0, hn, l), Gt(21956, 0)),
        ve("hdlr", Ie(0, 0), di("vide"), Pn(13)),
        ve("minf", ve("vmhd", Ie(1, 0, 0)), ve("dinf", ve("dref", Ie(0, 1), ve("url ", Ie(1)))), d(y))
      )
    )
  ), p = ve("ftyp", di("isom"), Ie(512), di("isomiso2avc1mp41")), m = p.length + f(0).length + 8, g = new Uint8Array(m);
  return g.set(p), g.set(f(m), p.length), g.set(Ie(r.reduce((y, x) => y + x, 8)), m - 8), g.set(di("mdat"), m - 4), g;
}
function U6(e) {
  const t = (r) => e[r] << 8 | e[r + 1], n = e.slice(8, 8 + t(6)), i = 8 + n.length;
  if ((e[5] & 31) !== 1 || e[i] !== 1) throw new Error("the video has more than one set of parameters");
  return [n, e.slice(i + 3, i + 3 + t(i + 1))];
}
function H6(e, t, n = 1) {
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
function G6(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [];
  let i = !1;
  for (let o = 0; o < e.length; ) {
    const s = o + 4 + t.getUint32(o), a = e[o + 4] & 31;
    (a === 1 || a === 5) && n.push(e.subarray(o, s)), i ||= a === 5, o = s;
  }
  const r = new Uint8Array(n.reduce((o, s) => o + s.length, 0));
  return n.reduce((o, s) => (r.set(s, o), o + s.length), 0), { data: r, key: i };
}
const Ua = {
  wide: { w: 960, h: 540, room: { left: 0, top: 78, width: 960, height: 410 }, words: [44, 60], letters: 30, mark: { size: 15, low: 512, right: !0 } },
  // A phone's own buttons lie over the top 120 and the bottom 170.
  upright: { w: 540, h: 960, room: { left: 0, top: 186, width: 540, height: 580 }, words: [36, 160], letters: 40, mark: { size: 20, low: 806, right: !1 } },
  square: { w: 540, h: 540, room: { left: 0, top: 72, width: 540, height: 408 }, words: [32, 52], letters: 27, mark: { size: 15, low: 514, right: !0 } }
}, T0 = { 1080: 4e6, 720: 2e6 }, q6 = 1e6, K6 = 2, Y6 = "avc1.640028", X6 = 4, Ha = 0.15, Z6 = 'Satoshi, "Instrument Sans", system-ui, sans-serif', C0 = (e, t, n, i = !1) => ({ codec: Y6, width: Ua[e].w * t / 540, height: Ua[e].h * t / 540, bitrate: n, framerate: hn, latencyMode: i ? "realtime" : "quality", avc: { format: "avc" } }), Q6 = 2e4;
let J6 = null;
const T7 = () => J6 ??= eS().catch(() => !1);
async function eS() {
  if (typeof VideoEncoder > "u") return !1;
  typeof MediaRecorder > "u" ? document.createElement("video").canPlayType("video/mp4") : MediaRecorder.isTypeSupported("video/mp4");
  const e = C0("upright", 1080, T0[1080]);
  if (!(await VideoEncoder.isConfigSupported(e)).supported) return !1;
  const t = Object.assign(document.createElement("canvas"), { width: e.width, height: e.height }), n = t.getContext("2d", { alpha: !1 });
  return new Promise((i) => {
    let [r, o] = [0, !1];
    const s = new VideoEncoder({
      output: (c, u) => {
        r++, o ||= !!u?.decoderConfig?.description;
      },
      error: () => l(!1)
    }), a = setTimeout(() => l(!1), Q6), l = (c) => {
      clearTimeout(a), s.state !== "closed" && s.close(), i(c);
    };
    try {
      s.configure(e);
      for (let c = 0; c < 3; c++) {
        n.fillStyle = ["#e5f0fb", "#fe4f2d", "#141a22"][c], n.fillRect(0, 0, t.width, t.height);
        const u = new VideoFrame(t, { timestamp: Os(c), duration: Os(1) });
        s.encode(u, { keyFrame: c === 0 }), u.close();
      }
      s.flush().then(() => l(o && r === 3), () => l(!1));
    } catch {
      l(!1);
    }
  });
}
const Os = (e) => Math.round(e * 1e6 / hn);
async function tS(e, t, n, { shape: i, title: r, made: o, size: s = 1080, most: a, dark: l, signal: c, progress: u }) {
  const d = s / 540, f = l ?? Ut(), { w: p, h: m, room: g, words: y, letters: x, mark: b } = Ua[i], v = new z6(e, t, n, null, () => f);
  v.wearOwn();
  const k = document.createElement("div");
  k.style.cssText = `position:fixed;left:-9999px;top:0;width:${p}px;height:${m}px`;
  let A = null, E = !1;
  const C = () => {
    A?.dispose(), v.dispose(), k.remove();
  };
  try {
    await v.prepare([.../* @__PURE__ */ new Set([...v.needs(), ...v.film.flatMap((J) => v.needs(J))])]), c?.throwIfAborted(), document.body.append(k);
    const N = A = new A6(k, () => k, v, { state: () => {
    }, film: () => {
    }, lost: () => E = !0 }, Rn[0], a ? 2 : d);
    await Is(), c?.throwIfAborted();
    const { marks: M, end: T } = N.film, I = a ? T + K6 : N.film.seconds, F = (J) => J >= T ? M.length : M.filter((ge) => J >= ge).length - 1, V = v.film.map(w6), se = getComputedStyle(document.documentElement), ne = (J, ge, ce) => (f !== Ut() ? "" : se.getPropertyValue(`--color-${J}`).trim()) || (f ? ce : ge), [B, U, _] = [a ? f ? "#141a22" : "#e5f0fb" : ne("stage", "#e5f0fb", "#0e1218"), ne("ink", "#121821", "#edf1f6"), ne("on-stage-muted", "#556174", "#8f9bad")], X = new Image();
    X.src = `data:image/svg+xml,${encodeURIComponent(S0.replace('fill="#121821"', `fill="${U}"`))}`, await Promise.all([X.decode(), document.fonts.load("700 30px Satoshi"), document.fonts.load('500 15px "Instrument Sans"')]);
    const oe = await W6(I, g, (J, ge) => (u?.(J / I * Ha), N.still(J, ge, !1), N.reach()), async () => {
      await Is(), c?.throwIfAborted();
    }), Ce = document.createElement("canvas");
    Ce.width = p * d, Ce.height = m * d;
    const ee = Ce.getContext("2d", { alpha: !1 }), gt = (J, ge, ce = 0) => {
      !J || ge <= 0 || (ee.globalAlpha = ge, ee.fillStyle = U, ee.font = `700 ${x}px ${Z6}`, ee.fillText(J, y[0], y[1] + ce, p - y[0] * 2), ee.globalAlpha = 1);
    }, wn = ({ left: J, top: ge, width: ce, height: Ze }, yt) => {
      const Qe = Math.min(ce, Ze) * 0.14;
      [[J, 0, J + Qe, 0, 0, J + Qe], [0, ge, 0, ge + Qe, 0, ge + Qe], [J + ce, 0, J + ce - Qe, 0, J + ce - Qe, p], [0, ge + Ze, 0, ge + Ze - Qe, ge + Ze - Qe, m]].forEach(([Ct, Nt, qn, Kn, ft, Vi], Yn) => {
        if (!yt[Yn]) return;
        const Pt = ee.createLinearGradient(Ct, Nt, qn, Kn);
        Pt.addColorStop(0, B), Pt.addColorStop(1, `${B}00`), ee.fillStyle = Pt, Yn % 2 ? ee.fillRect(0, ft, p, Vi - ft) : ee.fillRect(ft, 0, Vi - ft, m);
      });
    };
    return { canvas: Ce, seconds: I, draw: (J, ge = o) => {
      if (N.still(J, oe(J), !1), N.still(J, j6(g, oe(J), N.reach())), E) throw new Error("the graphics chip was taken away");
      ee.setTransform(d, 0, 0, d, 0, 0), ee.fillStyle = B, ee.fillRect(0, 0, p, m), ee.globalAlpha = N.faint, ee.drawImage(N.canvas, 0, 0, p, m), ee.globalAlpha = 1, wn(N.reach(), N.cut);
      const ce = F(J);
      if (ce < 0) gt(r, 1 - ie(J, hr - 0.2, hr));
      else if (ce < M.length) {
        const Nt = V[ce - 1] === V[ce] ? 1 : jt(ie(J, M[ce] + 0.05, M[ce] + 0.3));
        gt(V[ce], Math.min(Nt, V[ce + 1] === V[ce] ? 1 : 1 - ie(J, (M[ce + 1] ?? T) - 0.12, M[ce + 1] ?? T)), (1 - Nt) * 8);
      } else gt(r, jt(ie(J, T + 0.5, T + 0.95)));
      if (!ge || ce < M.length) return;
      const Ze = "Made with";
      ee.globalAlpha = jt(ie(J, T + 1.1, T + 1.6)), ee.font = `500 ${b.size}px "Instrument Sans", system-ui, sans-serif`, ee.fillStyle = _;
      const [yt, Qe] = [b.size * 4.8, b.size * 0.55], Je = ee.measureText(Ze).width + Qe + yt, Ct = b.right ? p - y[0] - Je : y[0];
      ee.fillText(Ze, Ct, b.low), ee.drawImage(X, Ct + Je - yt, b.low - yt * 0.2, yt, yt * 46 / 166), ee.globalAlpha = 1;
    }, says: V, reach: () => N.reach(), dispose: C };
  } catch (N) {
    throw C(), N;
  }
}
async function C7(e, t, n, i) {
  const { signal: r, progress: o, shape: s, size: a = 1080, most: l } = i, c = await tS(e, t, n, i), u = Math.round(c.seconds * hn), d = async (f, p) => {
    const m = [], g = [];
    let y = null, x, b = null, v = !1;
    const k = new VideoEncoder({
      output: (I, F) => {
        try {
          const V = F?.decoderConfig?.description;
          V && (y ??= U6(ArrayBuffer.isView(V) ? new Uint8Array(V.buffer, V.byteOffset, V.byteLength) : new Uint8Array(V))), x ??= F?.decoderConfig?.colorSpace?.matrix, v ||= Math.round(I.timestamp * hn / 1e6) !== m.length;
          const se = new Uint8Array(I.byteLength);
          I.copyTo(se);
          const { data: ne, key: B } = G6(se);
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
      k.configure(C0(s, a, f, p));
      for (let I = 0; I < u; I++) {
        c.draw(I / hn);
        const F = new VideoFrame(c.canvas, { timestamp: Os(I), duration: Os(1) });
        k.encode(F, { keyFrame: I % (hn * (l ? 10 : 2)) === 0 }), F.close();
        do
          if (await Is(), r?.throwIfAborted(), b) throw b;
        while (k.encodeQueueSize > X6);
        o?.(Ha + (1 - Ha) * (I + 1) / u);
      }
      if (await k.flush(), b) throw b;
      if (!y || m.length !== u) throw new Error(`the encoder gave ${m.length} of ${u} pictures${y ? "" : " and no parameters"}`);
    } finally {
      k.state !== "closed" && k.close();
    }
    if (v) return null;
    const [A, E] = y, C = l ? 13 : 1, { sps: N, matrix: M } = H6(A, C, x === "smpte170m" ? 6 : 1), T = _6(c.canvas.width, c.canvas.height, N, E, m.map((I) => I.length), g, { curve: C, matrix: M });
    return new Blob([T, ...m], { type: "video/mp4" });
  };
  try {
    let f = l ? q6 : T0[a];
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
const nS = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function iS(e, t) {
  return `${lm(e, t)} ${t ?? "mm"}`;
}
function N0(e) {
  const t = typeof e == "string" ? e : e.path;
  return t.split("/").pop() ?? t;
}
function rS(e) {
  const t = e.map(N0);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function N7({ stats: e, unit: t, building: n, now: i, room: r, line: o, onChooseJoint: s }) {
  if (!e?.size_mm) return o ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: o }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ S("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(Vf, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    o ?? /* @__PURE__ */ h(Vf, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ S("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${nS[e.joint]}` : null
    ] }) : null,
    a && e.joint && s ? /* @__PURE__ */ h(Ve, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: s, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ S("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        rS(e.meshes)
      ] })
    ) : null,
    e.meshes?.map((l) => typeof l == "string" ? null : /* @__PURE__ */ S("span", { className: "text-xs leading-4", children: [
      e.meshes.length > 1 ? `${N0(l)}: ` : null,
      l.mended
    ] }, l.path))
  ] });
}
function Vf({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ S("span", { className: G("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: iS(t, n) })
  ] });
}
const P0 = Xa(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const c = O(null);
  return th(l, () => c.current), Jm(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : nl(
    /* @__PURE__ */ h(
      "div",
      {
        ref: c,
        style: { width: n },
        className: G("fixed overflow-y-auto", o),
        ...a,
        children: s
      }
    ),
    document.body
  );
}), E0 = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], D0 = "nurb.exportFormat";
function sS() {
  try {
    const e = localStorage.getItem(D0);
    if (E0.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function P7({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: o, openIn: s }) {
  const [a, l] = z(sS), [c, u] = z(!1), [d, f] = z(null), [p, m] = z(null), g = O(null), y = O(null), x = O(null), b = O(null), v = O(0);
  th(e, () => ({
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
  }, E = (N) => A(N, () => n(N)), C = (N) => {
    l(N);
    try {
      localStorage.setItem(D0, N);
    } catch {
    }
    E(N);
  };
  return /* @__PURE__ */ S("div", { ref: g, className: "relative flex-1", children: [
    /* @__PURE__ */ S("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-on-accent has-[button:disabled:last-child]:bg-raised has-[button:disabled:last-child]:text-muted", children: [
      /* @__PURE__ */ S(
        "button",
        {
          type: "button",
          disabled: i || d !== null,
          title: s ? `Saves a 3MF to Downloads and opens it in ${s.name}` : void 0,
          onClick: () => {
            s ? A("slicer", s.open) : E(a);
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
    c ? /* @__PURE__ */ S(
      P0,
      {
        ref: b,
        anchor: y,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ h("span", { className: "text-label text-muted", children: s ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: Kl(r) }) : null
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
                E0.map((N) => {
                  const M = d === N.format, T = !s && a === N.format;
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
                      E("gif");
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
function E7({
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
  }, [l, a]), /* @__PURE__ */ S(
    P0,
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
            onClick: o,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ h("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        s ? /* @__PURE__ */ S(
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
function L0({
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
const Ff = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", ii = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Hr = "text-caption text-muted";
function D7({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const a = ph(), [l, c] = z("catalog"), [u, d] = z(""), [f, p] = z(null), [m, g] = z(""), [y, x] = z("256"), [b, v] = z("256"), [k, A] = z("256"), [E, C] = z(""), [N, M] = z(""), [T, I] = z(null);
  $(() => {
    const B = (U) => {
      U.key === "Escape" && s();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [s]);
  const F = It(() => {
    const B = u.trim().toLowerCase(), U = B ? e.filter(
      (oe) => oe.label.toLowerCase().includes(B) || oe.brand.toLowerCase().includes(B) || Ff(oe.bed).toLowerCase().includes(B)
    ) : e, _ = [], X = /* @__PURE__ */ new Map();
    for (const oe of U)
      X.has(oe.brand) || (X.set(oe.brand, []), _.push(oe.brand)), X.get(oe.brand).push(oe);
    return _.map((oe) => ({ brand: oe, rows: X.get(oe) }));
  }, [e, u]), V = (B) => {
    B && !m.trim() && g(B.trim()), I(null), c("custom");
  }, se = () => {
    if (!o) return;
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
    I(null), o({
      label: B,
      bed: [U[0], U[1], U[2]],
      ...E.trim() ? { slicer: E.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, ne = T || i;
  return nl(
    /* @__PURE__ */ h(
      "div",
      {
        ref: a,
        className: "modal-over fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
        onClick: (B) => B.target === B.currentTarget && s(),
        children: /* @__PURE__ */ S(
          "div",
          {
            className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "Add a printer",
            children: [
              /* @__PURE__ */ h(
                L0,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ h(Xs, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ S("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ S("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  o ? /* @__PURE__ */ h(
                    La,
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
                  o ? /* @__PURE__ */ S(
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
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Ff(U.bed) })
                        ]
                      },
                      U.name
                    );
                  })
                ] }, B.brand)) }),
                ne ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ne }) : null,
                /* @__PURE__ */ S("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                  o ? /* @__PURE__ */ S("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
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
                  /* @__PURE__ */ h(Ve, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                  /* @__PURE__ */ h(
                    Ve,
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
                        /* @__PURE__ */ h("span", { className: Hr, children: "Printer name" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "custom-printer-name",
                            className: ii,
                            placeholder: "e.g. Custom CoreXY 270",
                            value: m,
                            onChange: (B) => g(B.target.value),
                            autoFocus: !0
                          }
                        )
                      ] }),
                      /* @__PURE__ */ S("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Hr, children: "Build volume (mm)" }),
                        /* @__PURE__ */ S("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-x",
                                inputMode: "decimal",
                                className: `${ii} font-mono tabular-nums`,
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
                                className: `${ii} font-mono tabular-nums`,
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
                                className: `${ii} font-mono tabular-nums`,
                                value: k,
                                onChange: (B) => A(B.target.value)
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      t && t.length > 0 ? /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: Hr, children: "Preferred slicer" }),
                        /* @__PURE__ */ S(
                          "select",
                          {
                            name: "slicer-app",
                            className: ii,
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
                        /* @__PURE__ */ h("span", { className: Hr, children: "Slicer machine profile (optional)" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "slicer-profile",
                            className: ii,
                            placeholder: "e.g. Voron 2.4 300",
                            value: E,
                            onChange: (B) => C(B.target.value)
                          }
                        ),
                        /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                      ] })
                    ] }),
                    ne ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ne }) : null,
                    /* @__PURE__ */ S("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ h(Ve, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                      /* @__PURE__ */ h(Ve, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
function oS(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -aS(e));
  return { lo: zf(Math.floor(n / r) * r, r), hi: zf(Math.ceil(i / r) * r, r), step: r };
}
function L7(e, t) {
  const n = oS(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function R0(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Ga = 25.4;
function ds(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, o, s, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(o ?? 0) + Number(s) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? R0(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Ga);
}
function yc(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Ga, o = i === "int" ? 1 : (t === "mm" ? 1 : Ga / (r ? 64 : 16)) / n, s = (l) => +l.toFixed(6), a = (l) => t === "in" ? Us(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: o,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && ds(l, t) === ds(a(c), t),
    read: (l) => {
      const c = s(ds(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => s(Math.round(l / o) * o)
  };
}
function R7(e, t) {
  const n = yc(e);
  if (n) return n.read(t);
  const i = R0(t);
  return Number.isFinite(i) || O0(e) || V0(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +ds(t, "mm").toFixed(6);
}
function I7(e, t) {
  const n = e && yc(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function aS(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function zf(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const lS = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function I0(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : lS.has(e.kind);
}
function O7(e, t) {
  const n = {};
  for (const i of e) {
    if (!I0(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function V7(e, t, n, i) {
  const r = e.filter(I0), o = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), s = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return o.find((a) => a.name === i) ?? (s ? null : o[0]) ?? null;
}
const cS = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, O0 = (e) => e.kind === "int" && !cS.test(e.name);
function F7(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const uS = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, dS = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, fS = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function V0(e) {
  const t = yc(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return fS.test(n) || n.endsWith("_mm") ? "mm" : uS.test(n) ? "°" : dS.test(n) ? "" : "mm";
}
const z7 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !O0(e) && ["mm", "in"].includes(V0(e)), hS = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, $7 = (e) => vt(hS(e)), pS = [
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
function F0(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), o = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), s = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * o - 0.0040720468 * s, 1.9779984951 * r - 2.428592205 * o + 0.4505937099 * s, 0.0259040371 * r + 0.7827717662 * o - 0.808675766 * s];
}
const mS = pS.map(([e, t]) => ({ name: e, at: F0(t) }));
function B7(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = F0(t), i = (r) => Math.hypot(...r.map((o, s) => o - n[s]));
  return mS.reduce((r, o) => i(o.at) < i(r.at) ? o : r).name;
}
const gS = "" + new URL("nurb-lockup.svg", import.meta.url).href, yS = "" + new URL("nurb-mark-16.svg", import.meta.url).href, xS = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, wS = "" + new URL("nurb-mark-small.svg", import.meta.url).href, bS = "" + new URL("favicon.svg", import.meta.url).href, vS = "" + new URL("auth-plane.svg", import.meta.url).href, kS = "" + new URL("ghost-bracket.svg", import.meta.url).href, MS = "" + new URL("404-squiggle.svg", import.meta.url).href, xc = { lockup: gS, mark: yS, markOutline: xS, markSmall: wS, favicon: bS, authPlane: vS, ghostBracket: kS, squiggle: MS }, wc = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Hi = 240, Gr = 148;
function cn(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function z0({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((T) => T / o), c = [
    cn(0, 0, 0),
    cn(s, 0, 0),
    cn(s, a, 0),
    cn(0, a, 0),
    cn(0, 0, l),
    cn(s, 0, l),
    cn(s, a, l),
    cn(0, a, l)
  ], u = c.map((T) => T[0]), d = c.map((T) => T[1]), f = Math.min(...u), p = Math.max(...u), m = Math.min(...d), g = Math.max(...d), y = Math.min((Hi - 60) / (p - f), (Gr - 40) / (g - m)), x = Hi / 2 - (f + p) / 2 * y, b = Gr / 2 - (m + g) / 2 * y, v = (T) => `${(c[T][0] * y + x).toFixed(1)},${(c[T][1] * y + b).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, A = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, E = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = Hi / 2, N = Math.max(...c.map((T) => T[1])) * y + b + 6, M = (p - f) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${Hi} ${Gr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ S("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: k }),
    /* @__PURE__ */ h("polygon", { points: A }),
    /* @__PURE__ */ h("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ S("svg", { viewBox: `0 0 ${Hi} ${Gr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: C, cy: N, rx: M, ry: M * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ S("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const $0 = he.out, B0 = 2.5, qr = 20, SS = 10;
function AS({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = z(0), [o, s] = z("idle"), a = O("idle"), l = O(!1), c = O(0), u = O(0), d = O(0), f = O(null), p = O(e);
  p.current = e;
  const m = Ee((v) => {
    a.current = v, s(v);
  }, []), g = Ee(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), m("idle");
  }, [m]), y = Ee(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = v ?? null, l.current = !0, m("holding"), Si("press"), d.current)) return;
      u.current = performance.now();
      const k = (A) => {
        const E = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? E : -E * B0, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(qr), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(qr, Math.floor(c.current / t * qr));
        r((N) => N === C ? N : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, m]
  ), x = Ee(() => {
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
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > SS && x();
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
  }, phase: o, progress: i / qr, reset: g };
}
function TS({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = AS({ onConfirm: i, holdMs: n, disabled: o }), u = Se(), d = Tt(), f = l === "committed", p = Math.round(n / 100) / 10, m = As(0), g = rs(m, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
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
      const b = vi(m, 1, { duration: Q.tick, ease: "linear" });
      return () => b.stop();
    }
    const y = m.get();
    if (l === "holding") {
      const b = vi(m, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => b.stop();
    }
    const x = vi(m, 0, { duration: n * y / B0 / 1e3, ease: $0 });
    return () => x.stop();
  }, [l, n, u, m]), /* @__PURE__ */ S(
    Ve,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h($f, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h($f, { committed: f, label: e, confirmLabel: t })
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
function $f({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: $0 };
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
function j7({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = ph(), a = O(null);
  return $(() => {
    a.current?.focus();
  }, []), /* @__PURE__ */ S(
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
        /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ h("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ S("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ h(Ve, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ h(TS, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(Ve, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const CS = S0.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function W7({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: CS }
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
const NS = he.out, PS = { duration: 0 }, ES = typeof window > "u" ? $ : tt;
function DS({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = O(null), [r, o] = z({ status: "loading", instant: !1 }), s = O(t);
  s.current = t;
  const a = O(n);
  return a.current = n, ES(() => {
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
function LS({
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
  const d = Se() === !0, { ref: f, status: p, instant: m } = DS({ src: e, onReady: l, onError: c }), g = p === "ready", y = d || m, x = y ? PS : { duration: Q.arrive, ease: NS };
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
const RS = he.out;
function bc({ draw: e = !1, size: t = 12, className: n }) {
  const i = Se() === !0;
  return /* @__PURE__ */ h("svg", { "aria-hidden": !0, "data-drawn": e && !i ? "" : void 0, width: t, height: t, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: n, children: /* @__PURE__ */ h(K.path, { d: "m1.76,7.004l2.25,3L10.24,1.746", initial: e && !i ? { pathLength: 0 } : !1, animate: { pathLength: 1 }, transition: { duration: Q.arrive, ease: RS } }) });
}
const IS = [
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
], OS = [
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
], VS = 0.12, FS = 0.05;
function zS(e) {
  if (e?.length !== 3) return null;
  const t = [...e].sort((s, a) => a - s), n = ([, ...s]) => Math.max(...s.map((a, l) => Math.abs(t[l] - a) / a)), i = (s, a) => s.filter((l) => n(l) <= a).sort((l, c) => n(l) - n(c))[0]?.[0], r = i(IS, VS);
  if (r) return `About as big as ${r}`;
  const o = i(OS, FS);
  return o ? `About as long as ${o}` : null;
}
const Bf = 3e4;
function $S(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = z(() => Date.now());
  return $(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Bf - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Bf : !1;
}
const j0 = (e) => e ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2";
function W0({ says: e, seen: t }) {
  return /* @__PURE__ */ S("span", { title: e, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${t ? "text-ink" : ""}`, children: [
    t ? /* @__PURE__ */ h(te, { name: "eye", className: "shrink-0" }) : null,
    /* @__PURE__ */ h("span", { className: "truncate", children: e })
  ] });
}
function _7({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = lm(e.bbox, e.unit), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = am(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = $S(c, e.buildingSince), [f, p] = z(e.status !== "built");
  $(() => {
    e.status !== "built" && p(!0);
  }, [e.status]);
  const m = e.pieces ? null : zS(e.bbox), g = e0(), y = hh(), x = e.thumbnailUrl && y ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ S(
    "div",
    {
      onContextMenu: (b) => g.open(b, i ? void 0 : n),
      className: "group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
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
                LS,
                {
                  src: x,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(z0, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          uc,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ S("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(BS, { name: e.name, onDone: (b) => r?.(b) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ h("span", { className: "text-warn", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : c ? /* @__PURE__ */ h(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : e.status === "built" && e.printed === void 0 ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(bc, { draw: f }) }) : null
          ] }),
          /* @__PURE__ */ S("div", { className: "text-caption relative text-muted normal-case", children: [
            /* @__PURE__ */ h("p", { className: `truncate transition-opacity ${m ? "group-focus-within:opacity-0 group-hover:opacity-0" : ""}`, children: [o ? `${o} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " }),
            m ? /* @__PURE__ */ h("p", { className: "absolute inset-0 truncate opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100", children: m }) : null
          ] })
        ] }),
        /* @__PURE__ */ S("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${j0(!!e.mark && !l)}`, children: [
          e.printed !== void 0 && !u && !l ? /* @__PURE__ */ S("span", { className: `flex items-center gap-1.5 normal-case ${e.printed ? "text-pass" : ""}`, children: [
            e.printed ? /* @__PURE__ */ h(te, { name: "check" }) : null,
            e.printed ? "Printed" : "Not printed"
          ] }) : u ? /* @__PURE__ */ S("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ h(W0, { ...e.mark }) : /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (u || e.printed !== void 0 ? "" : Kl(e.revision)) })
        ] })
      ]
    }
  );
}
function BS({ name: e, onDone: t }) {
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
        s.key === "Enter" ? o(n) : s.key === "Escape" && o(null);
      },
      className: "relative z-20 h-[22px] min-w-0 flex-1 rounded-[2px] border border-accent bg-ground px-1 text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink focus:outline-none"
    }
  );
}
function U7({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = e0(), r = hh(), o = am(e.builtAt), s = e.pictures.slice(0, 4), { system: a } = e, l = a?.parts ?? e.parts;
  return /* @__PURE__ */ S("div", { onContextMenu: (c) => i.open(c, n), className: "group relative", children: [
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
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ h("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ h(te, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ h(z0, { bbox: c.bbox, ghost: !c.bbox, className: "size-full" }) : null }, u))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        uc,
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
      /* @__PURE__ */ S("div", { className: G("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", j0(!!e.mark)), children: [
        /* @__PURE__ */ S("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : a ? `${l} ${l === 1 ? "part" : "parts"}${a.printed ? `, ${a.printed} printed` : ""}` : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        e.mark ? /* @__PURE__ */ h(W0, { ...e.mark }) : /* @__PURE__ */ h("span", { children: a ? "System" : "Project" })
      ] })
    ] })
  ] });
}
function H7({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: o
}) {
  return /* @__PURE__ */ S("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    o ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: wc(xc.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(Ve, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(Ve, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    o
  ] });
}
function G7({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ S("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: wc(xc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const jS = 300, _0 = "nurb.odd-drawer", jf = 40, U0 = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function WS() {
  try {
    return localStorage.getItem(_0) !== U0();
  } catch {
    return !1;
  }
}
function q7({ query: e, onAsk: t }) {
  const [n, i] = z(null), [r] = z(WS), o = n !== null;
  $(() => {
    const l = setTimeout(() => i(e.trim()), jS);
    return () => clearTimeout(l);
  }, [e]), $(() => {
    if (!(!o || !r))
      try {
        localStorage.setItem(_0, U0());
      } catch {
      }
  }, [o, r]);
  const s = [...n ?? ""], a = s.length > jf ? `${s.slice(0, jf).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    o ? /* @__PURE__ */ h(_S, {}) : null,
    /* @__PURE__ */ S("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: o ? `Nothing here matches “${a}”.` : null }),
      o && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    o ? /* @__PURE__ */ h(Ve, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ S("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const fn = "#2B3748", H0 = "#CBD3DE", Kr = "#8E6D3C", Wf = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function Yr({ shaft: e, head: [t, n], slot: i, color: r = H0 }) {
  return /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: fn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: fn }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: fn, strokeWidth: "0.9" }) : null
  ] });
}
function _S() {
  return /* @__PURE__ */ S("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ S("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: Kr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(Yr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(Yr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: fn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: H0, stroke: fn }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: Kr, stroke: fn }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: fn }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: Kr, stroke: fn }),
    /* @__PURE__ */ h("path", { d: Wf, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: Wf, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: Kr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(Yr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(Yr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
function K7({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ S(
    "div",
    {
      className: G("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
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
function US({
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
function Y7({ children: e, className: t }) {
  return /* @__PURE__ */ h(US, { className: G("items-center justify-center", t), children: e });
}
const _f = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, G0 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function q0(e, t) {
  return G0.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const X7 = (e, t) => G0.has(e.kind) && q0(e, t), HS = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function GS({ count: e, used: t = !1, done: n = !1 }) {
  return n ? /* @__PURE__ */ S("span", { title: "All used", className: "flex h-[18px] shrink-0 items-center text-pass", children: [
    /* @__PURE__ */ h(bc, { draw: !0 }),
    /* @__PURE__ */ h("span", { className: "sr-only", children: "All used" })
  ] }) : e ? /* @__PURE__ */ S("span", { className: `text-label shrink-0 text-ink ${t ? "font-semibold" : ""}`, children: [
    "×",
    e
  ] }) : null;
}
function Z7({ items: e, saved: t, onManage: n, plain: i, using: r, done: o, places: s }) {
  return /* @__PURE__ */ S("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((a) => {
      const l = !!t?.length && !q0(a, t);
      return /* @__PURE__ */ S("li", { "aria-current": r?.includes(a.name) ? "step" : void 0, className: i ? HS(!!r?.includes(a.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: a.kind === "oring" ? { border: `2px solid ${_f.oring}` } : { backgroundColor: _f[a.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ S("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ h("span", { className: "text-[13px] leading-[18px]", children: a.name }),
          a.note ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: a.note }) : null,
          s?.[a.name] ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: s[a.name] }) : null,
          l ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        i ? /* @__PURE__ */ h(GS, { count: a.count, used: r?.includes(a.name), done: o?.includes(a.name) }) : /* @__PURE__ */ S("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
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
function Q7(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function J7({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function e8() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function qS({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center px-4", t), children: e });
}
function t8({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(qS, { className: n, children: /* @__PURE__ */ S("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function n8({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center gap-1 px-3", t), children: e });
}
const KS = en(null);
function i8({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  const s = De(KS);
  return /* @__PURE__ */ S("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      L0,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || s ? /* @__PURE__ */ S("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          s ? /* @__PURE__ */ h(Xs, { icon: "sidebar", label: `Fold the chat (${s.keys})`, className: "-mr-2", onClick: s.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const YS = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function r8({ hand: e, problem: t, print: n, actions: i, after: r, beside: o, printRef: s, handRef: a, besideRef: l }) {
  return /* @__PURE__ */ S("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col justify-end gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: a, "aria-label": "Change by hand", className: "panel mb-auto flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    o ? /* @__PURE__ */ h("div", { ref: l, className: "flex w-full shrink-0 flex-col gap-4 empty:hidden", children: o }) : null,
    /* @__PURE__ */ S("section", { ref: s, "aria-label": "Print", className: `panel min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ S("div", { className: "min-h-0 overflow-y-auto", style: YS, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null,
      i ? r : null
    ] })
  ] });
}
function s8({ children: e, plain: t }) {
  return /* @__PURE__ */ S("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const Uf = he.out;
function o8({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(st, { children: e ? /* @__PURE__ */ h(XS, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function XS({ expected: e, label: t, onStop: n }) {
  const i = Se(), [r] = z(() => performance.now()), [o, s] = z(0), [a, l] = z(!1);
  return $(() => {
    const c = setInterval(() => s((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ S(
    K.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: Uf, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: Uf },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Li(o) }),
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
const ZS = he.out, QS = he.inOut, dn = 31, fs = 226, qa = fs - dn, JS = 700, eA = 7;
function tA(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => qa / e * i >= eA) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: dn - 1 + (r + 1) * n * qa / e, long: (r + 1) % 5 === 0 }));
}
function nA({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const o = Se() === !0, s = Tt(), a = As(dn), l = As(0), c = O(r);
  c.current = r;
  const [u, d] = z(t), f = dn + qa * Math.min(1, Math.max(0, e / t)), p = O({ to: f, total: t });
  p.current = { to: f, total: t };
  const m = O(dn), g = O(void 0);
  $(() => {
    if (i) return;
    const v = (k) => {
      clearTimeout(g.current), g.current = void 0, m.current = p.current.to, d(p.current.total), o ? a.jump(m.current) : vi(a, m.current, k ? { duration: Q.arrive, ease: QS } : { duration: Q.settle, ease: ZS });
    };
    f >= m.current ? v(!1) : g.current ??= setTimeout(() => v(!0), JS);
  }, [f, t, i, o]), $(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), $(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, m.current = dn, o) return c.current?.();
    let v;
    const k = vi(a, dn, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        v = vi(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      k.stop(), v?.stop();
    };
  }, [i, o]);
  const y = rs(a, (v) => Math.min(v + 4, fs)), x = rs(a, (v) => Math.max(0, v - 24)), b = rs(a, (v) => v > dn + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ S("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ S("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(K.line, { x1: y, x2: fs, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${fs} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: s, children: /* @__PURE__ */ h(K.rect, { x: "24", y: "0", width: x, height: "30" }) }),
    /* @__PURE__ */ S(K.g, { style: { opacity: b }, children: [
      /* @__PURE__ */ h(K.rect, { x: "24", y: "17", width: x, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${s})`, d: tA(u).map(({ at: v, long: k }) => `M${v.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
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
const iA = 12, rA = 700;
function a8({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(st, { children: e ? /* @__PURE__ */ h(sA, { ...t }, "waiting") : null });
}
function sA({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [o, s] = Ul(), [a] = z(() => performance.now()), [l, c] = z(0);
  $(() => {
    const b = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(b);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = z(null), [p, m] = z(!1);
  $(() => {
    if (u)
      return f({ done: n, total: i }), m(!1);
    const b = setTimeout(() => m(!0), rA);
    return () => clearTimeout(b);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, y = O(!1), x = () => {
    if (!o) return s();
    y.current = !0, f(null);
  };
  return $(() => {
    !o && !g && s();
  }, [o, g === null]), /* @__PURE__ */ S("div", { "aria-hidden": o ? void 0 : !0, className: G("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", o ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: wc(xc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ S("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ S("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ S("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(nA, { ...g, label: e, over: !o || p && !u, onGone: x }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ S(K.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Q.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Li(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= iA ? r : null })
    ] })
  ] });
}
const K0 = he.out, oA = 3e3;
function l8({ on: e }) {
  const t = Se();
  return /* @__PURE__ */ h(st, { children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Q.settle, ease: K0 },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function c8({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: o }) {
  const s = Se(), a = O(e), [l, c] = z(!1), [u, d] = z(!1), f = u || r;
  $(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), oA);
    return () => clearTimeout(y);
  }, [e]);
  const p = e ? "working" : l ? "finished" : null, m = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: s ? 0 : Q.settle, ease: K0 }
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
        o ? /* @__PURE__ */ S(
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
      ] }) : /* @__PURE__ */ S(q, { children: [
        /* @__PURE__ */ h(bc, { draw: !0, className: "text-pass" }),
        /* @__PURE__ */ h("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    p
  ) : null }) });
}
const aA = he.out;
function u8({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = Se() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ S(
    K.div,
    {
      ...s,
      transition: { duration: o ? 0 : Q.settle, ease: aA },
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
          t || !n ? null : /* @__PURE__ */ h(Ve, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(Ve, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const lA = he.out, cA = { duration: Q.settle, ease: lA }, uA = { duration: 0 };
function dA({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = z("idle"), r = O("idle"), o = O(0), s = O(null), a = O(!0), l = O(e);
  l.current = e;
  const c = Ee(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), u = Ee(() => {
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
function fA({ still: e }) {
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
function Hf({ d: e, extra: t }) {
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
function d8({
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
  const c = Se(), { status: u, run: d, pending: f } = dA({ action: r, resetAfter: o }), p = c ? uA : cA, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(fA, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(Hf, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(Hf, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((y) => y.key === u) ?? m[0];
  return /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h(
      Ve,
      {
        variant: s,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (Si("press"), d());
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
const Gf = he.out;
function hA(e, t = 900) {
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
function f8({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = hA(e, i), l = Se(), c = t ? t(e) : String(e), [u, d] = z(c);
  $(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const f = { duration: l ? 0 : Q.settle, ease: Gf }, p = { duration: l ? 0 : Q.tick * 2, ease: Gf };
  return /* @__PURE__ */ S(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: G(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: f,
            className: G(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(st, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
          K.span,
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(st, { initial: !1, children: s && o ? /* @__PURE__ */ h(
          K.svg,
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
const pA = he.out, qf = [100, 93, 97, 88, 95, 91];
function mA(e, t) {
  return t > 1 && e === t - 1 ? 62 : qf[(e * 7 + 3) % qf.length];
}
function gA({ loading: e, delay: t = 120, minVisible: n = 380 }) {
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
function h8({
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
  const { showSkeleton: c } = gA({ loading: e, delay: o, minVisible: s }), u = Se(), d = O(null), f = O(null), [p, m] = z(!1), g = r ?? n * i, y = { duration: u ? 0 : Q.settle, ease: pA };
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
            children: Array.from({ length: n }, (x, b) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${mA(b, n)}%` } }) }, b))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Kf = he.out, Yf = 0.35, yA = 2200;
function p8({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = Se(), l = Tt(), [c, u] = z(0), d = e === null;
  $(() => {
    if (!d || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function A() {
      const E = Yf * (1 - Math.exp(-(performance.now() - v) / yA));
      u((C) => Math.max(C, E)), Yf - E > 2e-3 && (k = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, f), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), y = !d && m >= 1, x = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, b = { duration: a ? 0 : Q.settle, ease: Kf };
  return /* @__PURE__ */ S("div", { className: G("w-full", s), children: [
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
            transition: { duration: a ? 0 : Q.tick, ease: Kf }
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
    /* @__PURE__ */ h("span", { "aria-live": "polite", className: "sr-only", children: y ? o : d ? r : "" })
  ] });
}
const Xo = he.out, Xf = { duration: 0 }, Zf = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function xA({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = z(t), s = e ?? r, a = O(n);
  a.current = n;
  const l = O(i);
  l.current = i;
  const c = Ee((m) => {
    o(m), a.current?.(m);
  }, []), u = Ee(() => c("folded"), [c]), d = Ee(() => c("open"), [c]), f = Ee(() => c(s === "open" ? "folded" : "open"), [c, s]), p = Ee(() => {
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
function m8({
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
  const f = Se() === !0, p = Tt(), m = `${p}-body`, g = `${p}-title`, { state: y, open: x, dismissed: b, toggle: v, fold: k, dismiss: A } = xA({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), C = { duration: f ? 0 : Q.settle, ease: Xo };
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
            className: G("rounded-[12px] border", Zf[r].surface, d),
            children: [
              /* @__PURE__ */ S("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0", Zf[r].mark), children: /* @__PURE__ */ h(te, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ S(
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
                          transition: f ? Xf : { duration: Q.tick, ease: Xo },
                          children: /* @__PURE__ */ h(te, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ h(Xs, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              E ? /* @__PURE__ */ h(
                K.div,
                {
                  id: m,
                  inert: !x,
                  initial: !1,
                  animate: { height: x ? "auto" : 0, opacity: x ? 1 : 0 },
                  transition: f ? Xf : { height: C, opacity: { duration: Q.tick, ease: Xo, delay: x ? 0.05 : 0 } },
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
const wA = he.out, Y0 = { duration: 0 }, bA = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function g8({ linger: e = 2e3 } = {}) {
  const [t, n] = z(null), i = O(0), r = O(null), o = Ee(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = Ee(
    (d) => {
      o(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [o]
  ), a = Ee((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = Ee(() => {
    o(), n(null);
  }, [o]), c = Ee(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), u = Ee(
    (d) => {
      o(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [o]
  );
  return $(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: u, dismiss: l };
}
function y8({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = Se() === !0, o = vA(e, r ? 0 : Q.settle * 1e3), s = !e && o !== null, [a, l] = z(""), c = O(/* @__PURE__ */ new Set()), u = o?.tone ?? "working";
  return $(() => {
    if (!e) return;
    const d = `${e.id}:${u}`;
    c.current.has(d) || (c.current.add(d), l(
      u === "working" ? `${e.title} started.` : u === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, u]), /* @__PURE__ */ S("div", { role: "region", "aria-label": n, className: G("pointer-events-none flex justify-center", i), children: [
    o ? /* @__PURE__ */ S(
      K.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: s ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? Y0 : { duration: Q.settle, ease: wA },
        style: { transformOrigin: "50% 0%" },
        className: G(
          s ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(kA, { tone: u, reduced: r }),
          /* @__PURE__ */ S("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ h("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: o.title }),
            o.detail ? /* @__PURE__ */ h(
              "span",
              {
                className: G(
                  "block",
                  u === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: o.detail
              }
            ) : null
          ] }),
          t && u !== "working" ? /* @__PURE__ */ h(Xs, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      o.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function vA(e, t) {
  const [n, i] = z(e);
  return e && e !== n && i(e), $(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function kA({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(te, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(te, { name: "warning" }) }) : /* @__PURE__ */ h(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Y0 : bA,
      children: /* @__PURE__ */ h(te, { name: "loader" })
    }
  );
}
const MA = he.out, Qf = { duration: 0 }, SA = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function x8({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = SA,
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
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Qf } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Qf : { duration: Q.settle, ease: MA },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ h(te, { name: "arrow-up" }) }),
              /* @__PURE__ */ h("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const X0 = he.out, fi = { duration: 0 };
function AA({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function TA({ reduced: e }) {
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
      transition: { duration: e ? 0 : Q.settle, ease: X0 }
    }
  ) });
}
function CA() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function NA({ reduced: e }) {
  return /* @__PURE__ */ S(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? fi : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const PA = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function w8({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = AA({ steps: e, current: t, failed: n }), l = Se() === !0, [c, u] = z("");
  $(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Q.settle, ease: X0 };
  return /* @__PURE__ */ S("div", { className: G("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((f) => /* @__PURE__ */ S(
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
              exit: { opacity: 0, transition: fi },
              transition: d,
              children: /* @__PURE__ */ h(TA, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: fi },
              transition: d,
              children: /* @__PURE__ */ h(CA, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: fi },
              transition: d,
              children: /* @__PURE__ */ h(NA, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: fi },
              transition: fi
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ h("span", { className: G("text-caption min-w-0 flex-1 truncate transition-colors", PA[f.status]), children: f.label }),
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
    /* @__PURE__ */ h("span", { className: "sr-only", "aria-live": s || n ? "polite" : "off", children: s ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const EA = he.out, Z0 = /-?\d*\.?\d+/g, DA = "12", LA = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function RA(e) {
  const t = e.match(Z0);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function IA(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(Z0, DA);
    return { key: o, d: l, visible: !RA(l) };
  });
}
function b8({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = LA[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = It(() => IA(s, a), [s, a]), u = Se() ? { duration: 0 } : { duration: Q.settle, ease: EA };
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
const Q0 = he.out;
function OA({ value: e }) {
  const t = Se() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(st, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: Q0 },
      children: e
    },
    e
  ) }) });
}
function v8({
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
    o.current || (o.current = !0, Si("scan"));
  }, [s]);
  const a = Yl(!0), l = e[0];
  if (!l) return null;
  const c = i + s, u = Math.min(i + 1, c), d = (f) => {
    r((p) => p + 1), t(l.id, f);
  };
  return /* @__PURE__ */ S("div", { className: G("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ S("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ S("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(OA, { value: u }),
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
        transition: { duration: Q.settle, ease: Q0 },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ h("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ h(Ve, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const VA = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function FA(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Jf(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(VA);
  if (!n) return t;
  for (const i of FA(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function zA(e, t) {
  const n = Jf(e), i = Jf(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function $A(e, t) {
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
function BA(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const eh = 12;
function k8({ input: e, className: t }) {
  const [n, i] = z(null), [r, o] = z(!1), s = Yl(n !== null), a = BA(e), l = a?.before !== void 0 ? zA(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = $A(a.before ?? "", a.after), d = r ? u : u.slice(0, eh);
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
    /* @__PURE__ */ h(K.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: s.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ S("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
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
      !r && u.length > eh ? /* @__PURE__ */ h(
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
const J0 = he.out;
function M8({ active: e, label: t = "Drop the photo here" }) {
  const n = Se() === !0;
  return /* @__PURE__ */ h(st, { initial: !1, children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: J0 },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function S8({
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
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(st, { initial: !1, children: /* @__PURE__ */ h(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Q.settle, ease: J0 },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function A8(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Dk as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  D7 as AddPrinterDialog,
  v8 as ApprovalCard,
  c7 as AssistantMarkdown,
  LS as BlurUpImage,
  l7 as BuildCard,
  Ve as Button,
  i8 as ChatPanel,
  m8 as CollapsibleBanner,
  j7 as ConfirmDialog,
  S8 as CyclingPlaceholder,
  m7 as DesignsCard,
  bc as DrawnCheck,
  M8 as DropHint,
  k8 as EditChips,
  G7 as EmptyProject,
  H7 as EmptyShelf,
  P7 as ExportMenu,
  P0 as Floating,
  J7 as FloatingHeader,
  KS as FoldChatContext,
  Z7 as HardwareList,
  qS as HeaderCell,
  e8 as HeaderDivider,
  n8 as HeaderIcons,
  t8 as HeaderStack,
  TS as HoldToConfirm,
  te as Icon,
  Xs as IconButton,
  b8 as IconMorph,
  z0 as IsoBox,
  y8 as LiveActivity,
  d8 as LoadingButton,
  W7 as Lockup,
  h7 as MeasurementCard,
  uc as Menu,
  Rk as MessageLink,
  Lk as MessageLinks,
  x8 as NewItemsPill,
  q7 as NothingMatches,
  x7 as PRINTER,
  L0 as PanelStrip,
  _7 as PartCard,
  r8 as PartRail,
  N7 as PartSize,
  GS as PlainCount,
  E7 as PrinterMenu,
  p8 as ProgressBar,
  U7 as ProjectCard,
  La as SegmentedControl,
  y7 as SizeCard,
  h8 as SkeletonSwap,
  f7 as SpecCard,
  K7 as Stage,
  o8 as StageBuilding,
  US as StageColumn,
  Y7 as StageEmpty,
  s8 as StageNotice,
  a8 as StageWaiting,
  c8 as StageWorking,
  A6 as StepStage,
  w8 as TaskSteps,
  z6 as Thing,
  dm as ToolStepCard,
  ev as ToolStepGroup,
  zk as UnitContext,
  u8 as UpdateCard,
  f8 as ValueFlash,
  M7 as ViewerIsland,
  l8 as WorkingFrame,
  g7 as askedSizes,
  Ff as bedLine,
  xc as brand,
  T7 as canMakeVideo,
  $A as changedLines,
  Uk as changedSize,
  om as clock,
  B7 as colorName,
  F7 as countName,
  Si as cue,
  V7 as currentVariant,
  aS as decimals,
  zA as diffDefaults,
  Wk as dimensionSource,
  O7 as dirtyValues,
  Q as duration,
  he as ease,
  Li as elapsedLabel,
  lm as formatBbox,
  A7 as handOn,
  ds as heardMm,
  Us as inches,
  a7 as initials,
  O0 as isCount,
  Ut as isDark,
  z7 as isLength,
  Jf as keywordDefaults,
  C7 as makeVideo,
  J3 as motionUnit,
  X7 as owned,
  $7 as paramWords,
  u7 as partInside,
  nc as partWords,
  A8 as photoDescription,
  HS as plainRow,
  b7 as plug,
  L7 as rangeFor,
  R7 as readSize,
  JA as readSoundPrefs,
  l1 as readThemeChoice,
  am as relativeTime,
  Kl as rev,
  yc as saidIn,
  e7 as setSoundEnabled,
  t7 as setSoundVolume,
  n7 as setThemeChoice,
  p7 as settledDesigns,
  G2 as sizeIn,
  d7 as sizeName,
  I7 as sizeSaid,
  BA as sourceEdit,
  o7 as stackLabel,
  S7 as stageFor,
  i7 as startTheme,
  v7 as steer,
  k7 as step,
  zf as tidy,
  w7 as toolUnits,
  Q7 as totalHardware,
  R0 as typedNumber,
  V0 as unitOf,
  dA as useAsyncAction,
  Yl as useAutoHeight,
  Jm as useBeside,
  DS as useBlurUpImage,
  xA as useCollapsibleBanner,
  e0 as useContextMenu,
  r7 as useCopyToClipboard,
  AS as useHoldToConfirm,
  hh as useIsDark,
  g8 as useLiveActivity,
  ph as useModal,
  Ys as useSizeSaid,
  gA as useSkeletonSwap,
  AA as useTaskSteps,
  $k as useUnit,
  hA as useValueFlash,
  tS as videoOf,
  vt as words
};
