import * as Io from "react";
import { useSyncExternalStore as og, useRef as V, useLayoutEffect as Ze, useState as z, useEffect as $, useCallback as Ce, createContext as Xt, useId as kt, useContext as Pe, useInsertionEffect as _a, useMemo as Pt, Children as sg, isValidElement as ag, Fragment as Ua, createElement as lg, forwardRef as Ha, Component as cg, useImperativeHandle as Kf } from "react";
import { jsx as h, jsxs as S, Fragment as q } from "react/jsx-runtime";
import G from "clsx";
import ug from "react-markdown";
import { MathUtils as Ee, Mesh as le, Ray as dg, Matrix4 as st, Vector3 as D, Group as ge, MeshStandardMaterial as On, MeshBasicMaterial as De, GreaterDepth as Yf, DoubleSide as wt, IncrementWrapStencilOp as Qo, BackSide as fg, AlwaysStencilFunc as hg, DecrementWrapStencilOp as Jo, FrontSide as pg, Color as Ne, LineBasicMaterial as Rt, BufferAttribute as at, PlaneGeometry as cr, BoxGeometry as Ga, SphereGeometry as Mi, BufferGeometry as Ft, LineSegments as yi, EdgesGeometry as qa, Box3 as Fe, Quaternion as Ct, Frustum as mg, SRGBColorSpace as Ka, Vector2 as bt, Triangle as Xf, Euler as Ks, RingGeometry as gg, CylinderGeometry as yg, LatheGeometry as xg, CanvasTexture as wg, WebGLRenderTarget as bg, Scene as fo, OrthographicCamera as vg, ShaderMaterial as Zf, TextureLoader as kg, CatmullRomCurve3 as Qf, TubeGeometry as Jf, ExtrudeGeometry as Mg, ShapeGeometry as eh, Float32BufferAttribute as Sg, Shape as th, Plane as Ya, DirectionalLight as Ag, ShadowMaterial as Tg, AmbientLight as Cg, NeutralToneMapping as Ng, PCFShadowMap as Pg, PMREMGenerator as Eg, WebGLRenderer as Dg, ReplaceStencilOp as es, NotEqualStencilFunc as Lg, PerspectiveCamera as nh, Raycaster as Rg, Box2 as Ig, Sphere as Vg, InstancedMesh as Og, MeshLambertMaterial as Fg } from "three";
import { LineMaterial as Ht } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as vt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as dn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as zg } from "three/addons/controls/OrbitControls.js";
import { createPortal as Xa } from "react-dom";
import { GLTFLoader as Ec } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as $g } from "three/addons/environments/RoomEnvironment.js";
const ih = {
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
function Bg(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(ih, e);
}
const Za = 0.05, jg = 0.05, Wg = 1e-3, _g = 4;
function Ug(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Za);
}
function Hg(e, t, n, i) {
  const r = n.attack + n.decay + Za, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function Gg(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function qg(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Za));
}
function Kg(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Wg) / Math.log(e.feedback)));
}
let ts = null;
function Yg(e) {
  if (ts)
    return ts;
  const t = e.createGain();
  t.gain.value = _g;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), ts = t, t;
}
function Dc(e, t, n) {
  const i = e.currentTime, r = Yg(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? Gg(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Ug(e, s, l, c) : Hg(e, s, l, c);
  }
  const a = (qg(t) + Kg(t.shimmer) + jg) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let Nr = null, Ys = !0, Xs = 1;
function rh(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Xg(e) {
  typeof e == "boolean" && (Ys = e);
}
function Zg(e) {
  Xs = rh(e, Xs);
}
function Qg() {
  if (Nr)
    return Nr;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Nr = new e();
  } catch {
    return null;
  }
  return Nr;
}
function Jg(e = "chime", t) {
  if (!Ys || !Bg(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Xs * rh(t?.volume, 1);
  if (n === 0)
    return;
  const i = Qg();
  if (!i)
    return;
  const r = ih[e];
  if (i.state === "running")
    Dc(i, r, n);
  else
    try {
      i.resume().then(() => {
        Ys && i.state === "running" && Dc(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const fi = "nurb-sound-enabled", Qa = "nurb-sound-volume", Lc = "nurb-completion-sound", Ja = 0.6;
function Pn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function ho(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function el(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Ja;
}
function FA() {
  const e = Pn(Lc);
  e !== null && (e === "off" && Pn(fi) === null && ho(fi, "off"), ho(Lc, null));
  const t = Pn(fi) !== "off", n = Pn(Qa), i = n === null ? Ja : el(Number(n));
  return tl(t, i), { enabled: t, volume: i };
}
function zA(e) {
  ho(fi, e ? null : "off"), tl(e, e1());
}
function $A(e) {
  const t = el(e);
  ho(Qa, String(t)), tl(Pn(fi) !== "off", t);
}
function e1() {
  const e = Pn(Qa);
  return e === null ? Ja : el(Number(e));
}
function tl(e, t) {
  try {
    Xg(e), Zg(t);
  } catch {
  }
}
function xi(e, t) {
  if (!(typeof window > "u") && Pn(fi) !== "off")
    try {
      Jg(e, t);
    } catch {
    }
}
const Zs = "nurb-theme", oh = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function t1() {
  let e = null;
  try {
    e = localStorage.getItem(Zs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Qs() {
  const e = t1(), t = e === "dark" || e === "system" && !!oh?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function BA(e) {
  try {
    e === "system" ? localStorage.removeItem(Zs) : localStorage.setItem(Zs, e);
  } catch {
  }
  Qs();
}
function jA() {
  Qs(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), oh?.addEventListener("change", Qs);
}
const zt = () => document.documentElement.dataset.theme === "dark", n1 = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, sh = () => og(n1, zt, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, de = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, i1 = 140;
function ah() {
  const e = V(null);
  return Ze(() => {
    const t = e.current;
    return t instanceof HTMLDialogElement && t.showModal(), () => {
      const n = r1() ? o1(t) : void 0;
      t instanceof HTMLDialogElement && t.close?.(), n?.box.width && queueMicrotask(() => {
        t.isConnected || s1(t, n);
      });
    };
  }, []), e;
}
const r1 = () => typeof Element.prototype.animate == "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function o1(e) {
  return {
    box: e.getBoundingClientRect(),
    scrim: e instanceof HTMLDialogElement ? getComputedStyle(e, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [e, ...e.querySelectorAll("*")].filter((t) => t.scrollTop || t.scrollLeft).map((t) => [t, t.scrollTop, t.scrollLeft])
  };
}
function s1(e, { box: t, scrim: n, scrolled: i }) {
  const r = document.createElement("div");
  r.inert = !0, r.ariaHidden = "true", Object.assign(r.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: n }), Object.assign(e.style, { position: "fixed", margin: "0", left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" }), e instanceof HTMLDialogElement && e.setAttribute("open", ""), r.append(e), ([...document.querySelectorAll("dialog:modal")].pop() ?? document.body).append(r);
  for (const [a, l, c] of i) a.scrollTo({ top: l, left: c, behavior: "instant" });
  const o = () => r.remove();
  r.animate({ opacity: [1, 0] }, { duration: i1, easing: "ease-out", fill: "forwards" }).finished.then(o, o);
}
function WA({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = z("idle"), s = V(null);
  $(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = Ce(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Ce(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!a1(l)) throw new Error("clipboard unavailable");
        xi("success"), t?.(l), o("copied");
      } catch (c) {
        xi("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function a1(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const l1 = {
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
function ee({ name: e, className: t, ...n }) {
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
      children: l1[e]
    }
  );
}
const nl = Xt({});
function ur(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const c1 = typeof window < "u", Xi = c1 ? Ze : $, dr = /* @__PURE__ */ Xt(null);
function il(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Fn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Et = (e, t, n) => n > t ? t : n < e ? e : n;
function Js(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let jn = () => {
}, pt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (jn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Js(t, n));
}, pt = (e, t, n) => {
  if (!e)
    throw new Error(Js(t, n));
});
const Gt = {}, rl = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ol = (e) => typeof e == "object" && e !== null, sl = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function lh(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Nt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, fr = (...e) => e.reduce((t, n) => (i) => n(t(i))), wi = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class po {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return il(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Fn(this.subscriptions, t);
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
const lt = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ft = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, ch = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Rc = /* @__PURE__ */ new Set();
function Vo(e, t, n) {
  e || Rc.has(t) || (console.warn(Js(t, n)), Rc.add(t));
}
const u1 = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, uh = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, d1 = 1e-7, f1 = 12;
function h1(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = uh(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > d1 && ++a < f1);
  return o;
}
// @__NO_SIDE_EFFECTS__
function hr(e, t, n, i) {
  if (e === t && n === i)
    return Nt;
  const r = (s) => h1(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : uh(r(s), t, i);
}
const dh = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, al = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), fh = /* @__PURE__ */ hr(0.33, 1.53, 0.69, 0.99), ll = /* @__PURE__ */ al(fh), hh = /* @__PURE__ */ dh(ll), ph = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * ll(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), cl = (e) => 1 - Math.sin(Math.acos(e)), mh = /* @__PURE__ */ al(cl), gh = /* @__PURE__ */ dh(cl), p1 = /* @__PURE__ */ hr(0.42, 0, 1, 1), m1 = /* @__PURE__ */ hr(0, 0, 0.58, 1), yh = /* @__PURE__ */ hr(0.42, 0, 0.58, 1), xh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function wh(e, t) {
  return /* @__PURE__ */ xh(e) ? e[u1(0, e.length, t)] : e;
}
const bh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Ic = {
  linear: Nt,
  easeIn: p1,
  easeInOut: yh,
  easeOut: m1,
  circIn: cl,
  circInOut: gh,
  circOut: mh,
  backIn: ll,
  backInOut: hh,
  backOut: fh,
  anticipate: ph
}, g1 = (e) => typeof e == "string", Vc = (e) => {
  if (/* @__PURE__ */ bh(e)) {
    pt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ hr(t, n, i, r);
  } else if (g1(e))
    return pt(Ic[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Ic[e];
  return e;
}, Pr = [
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
function y1(e) {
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
const x1 = 40;
function vh(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Pr.reduce((v, k) => (v[k] = y1(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: p, postRender: m } = o, g = () => {
    const v = Gt.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, x1), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Pr.reduce((v, k) => {
    const A = o[k];
    return v[k] = (E, C = !1, N = !1) => (n || y(), A.schedule(E, C, N)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < Pr.length; k++)
      o[Pr[k]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: ce, cancel: qt, state: Ve, steps: ns } = /* @__PURE__ */ vh(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Nt, !0);
let Kr;
function w1() {
  Kr = void 0;
}
const Xe = {
  now: () => (Kr === void 0 && Xe.set(Ve.isProcessing || Gt.useManualTiming ? Ve.timestamp : performance.now()), Kr),
  set: (e) => {
    Kr = e, queueMicrotask(w1);
  }
}, hi = (e) => Math.round(e * 1e5) / 1e5, kh = (e) => (t) => typeof t == "string" && t.startsWith(e), Mh = /* @__PURE__ */ kh("--"), b1 = /* @__PURE__ */ kh("var(--"), ul = (e) => b1(e) ? v1.test(e.split("/*")[0].trim()) : !1, v1 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Oc(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Si = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Zi = {
  ...Si,
  transform: (e) => Et(0, 1, e)
}, Er = {
  ...Si,
  default: 1
}, dl = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function k1(e) {
  return e == null;
}
const M1 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, fl = (e, t) => (n) => !!(typeof n == "string" && M1.test(n) && n.startsWith(e) || t && !k1(n) && Object.prototype.hasOwnProperty.call(n, t)), Sh = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(dl);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, S1 = (e) => Et(0, 255, e), is = {
  ...Si,
  transform: (e) => Math.round(S1(e))
}, En = {
  test: /* @__PURE__ */ fl("rgb", "red"),
  parse: /* @__PURE__ */ Sh("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + is.transform(e) + ", " + is.transform(t) + ", " + is.transform(n) + ", " + hi(Zi.transform(i)) + ")"
};
function A1(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ea = {
  test: /* @__PURE__ */ fl("#"),
  parse: A1,
  transform: En.transform
}, pr = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Wt = /* @__PURE__ */ pr("deg"), Vt = /* @__PURE__ */ pr("%"), W = /* @__PURE__ */ pr("px"), T1 = /* @__PURE__ */ pr("vh"), C1 = /* @__PURE__ */ pr("vw"), Fc = {
  ...Vt,
  parse: (e) => Vt.parse(e) / 100,
  transform: (e) => Vt.transform(e * 100)
}, ai = {
  test: /* @__PURE__ */ fl("hsl", "hue"),
  parse: /* @__PURE__ */ Sh("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Vt.transform(hi(t)) + ", " + Vt.transform(hi(n)) + ", " + hi(Zi.transform(i)) + ")"
}, Oe = {
  test: (e) => En.test(e) || ea.test(e) || ai.test(e),
  parse: (e) => En.test(e) ? En.parse(e) : ai.test(e) ? ai.parse(e) : ea.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? En.transform(e) : ai.transform(e),
  getAnimatableNone: (e) => {
    const t = Oe.parse(e);
    return t.alpha = 0, Oe.transform(t);
  }
}, N1 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Ah = /* @__PURE__ */ new RegExp(dl.source), Th = /* @__PURE__ */ new RegExp(N1.source, "i");
function P1(e) {
  return isNaN(e) && typeof e == "string" && (Ah.test(e) || Th.test(e));
}
const Ch = "number", Nh = "color", E1 = "var", D1 = "var(", zc = "${}", L1 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function R1(e) {
  const t = e.toString();
  return Ah.test(t) || Th.test(t);
}
function Qi(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(L1, (l) => (Oe.test(l) ? (i.color.push(s), r.push(Nh), n.push(Oe.parse(l))) : l.startsWith(D1) ? (i.var.push(s), r.push(E1), n.push(l)) : (i.number.push(s), r.push(Ch), n.push(parseFloat(l))), ++s, zc)).split(zc);
  return { values: n, split: a, indexes: i, types: r };
}
function I1(e) {
  return Qi(e).values;
}
function Ph({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Ch ? r += hi(i[s]) : o === Nh ? r += Oe.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function V1(e) {
  return Ph(Qi(e));
}
const O1 = (e) => typeof e == "number" ? 0 : Oe.test(e) ? Oe.getAnimatableNone(e) : e, F1 = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : O1(e);
function z1(e) {
  const t = Qi(e);
  return Ph(t)(t.values.map((i, r) => F1(i, t.split[r])));
}
const ht = {
  test: P1,
  parse: I1,
  createTransformer: V1,
  getAnimatableNone: z1
};
function rs(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function $1({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = rs(l, a, e + 1 / 3), s = rs(l, a, e), o = rs(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function mo(e, t) {
  return (n) => n > 0 ? t : e;
}
const ue = (e, t, n) => e + (t - e) * n, os = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, B1 = [ea, En, ai], j1 = (e) => B1.find((t) => t.test(e));
function $c(e) {
  const t = j1(e);
  if (!t)
    return jn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === ai && (n = $1(n)), n;
}
const Bc = (e, t) => {
  const n = $c(e), i = $c(t);
  if (!n || !i)
    return mo(e, t);
  const r = { ...n };
  return (s) => (r.red = os(n.red, i.red, s), r.green = os(n.green, i.green, s), r.blue = os(n.blue, i.blue, s), r.alpha = ue(n.alpha, i.alpha, s), En.transform(r));
}, ta = /* @__PURE__ */ new Set(["none", "hidden"]);
function W1(e, t) {
  return ta.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function _1(e, t) {
  return (n) => ue(e, t, n);
}
function hl(e) {
  return typeof e == "number" ? _1 : typeof e == "string" ? ul(e) ? mo : Oe.test(e) ? Bc : G1 : Array.isArray(e) ? Eh : typeof e == "object" ? Oe.test(e) ? Bc : U1 : mo;
}
function Eh(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => hl(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function U1(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = hl(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function H1(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const G1 = (e, t) => {
  const n = ht.createTransformer(t), i = Qi(e), r = Qi(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? ta.has(e) && !r.values.length || ta.has(t) && !i.values.length ? W1(e, t) : fr(Eh(H1(i, r), r.values), n) : (jn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), mo(e, t));
}, jc = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function q1(e, t) {
  const n = jc.exec(e);
  if (!n)
    return;
  const i = jc.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => hi(ue(s, o, a)) + r;
}
function pl(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return ue(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = q1(e, t);
    if (r)
      return r;
  }
  return hl(e)(e, t);
}
const K1 = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ce.update(t, n),
    stop: () => qt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Ve.isProcessing ? Ve.timestamp : Xe.now()
  };
}, Dh = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, ml = 2e4;
function gl(e, t = 50, n = ml, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Lh(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(gl(i), ml);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ ft(r)
  };
}
const ve = {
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
function na(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Y1 = 12;
function X1(e, t, n) {
  let i = n;
  for (let r = 1; r < Y1; r++)
    i = i - e(i) / t(i);
  return i;
}
const ss = 1e-3;
function Z1({ duration: e = ve.duration, bounce: t = ve.bounce, velocity: n = ve.velocity, mass: i = ve.mass }) {
  let r, s;
  jn(e <= /* @__PURE__ */ lt(ve.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Et(ve.minDamping, ve.maxDamping, o), e = Et(ve.minDuration, ve.maxDuration, /* @__PURE__ */ ft(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, p = na(c, o), m = Math.exp(-d);
    return ss - f / p * m;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, p = o * o * c * c * e, m = Math.exp(-d), g = na(c * c, o);
    return (-r(c) + ss > 0 ? -1 : 1) * ((f - p) * m) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -ss + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = X1(r, s, a);
  if (e = /* @__PURE__ */ lt(e), isNaN(l))
    return {
      stiffness: ve.stiffness,
      damping: ve.damping,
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
const Rh = ["duration", "bounce"], Ih = ["stiffness", "damping", "mass"];
function go(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Q1(e) {
  let t = {
    velocity: ve.velocity,
    stiffness: ve.stiffness,
    damping: ve.damping,
    mass: ve.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!go(e, Ih) && go(e, Rh))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Et(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ve.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Z1({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ve.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ji(e = ve.visualDuration, t = ve.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = Q1({
    ...n,
    velocity: -/* @__PURE__ */ ft(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(o * l)), p = /* @__PURE__ */ ft(Math.sqrt(o / l)), m = f * p, g = {
    target: r,
    delta: r - i,
    velocity: u || 0,
    restSpeed: 0,
    restDelta: 0
  }, y = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? ve.restSpeed.granular : ve.restSpeed.default), g.restDelta = n.restDelta || (C ? ve.restDelta.granular : ve.restDelta.default);
  };
  y();
  let x, b, v;
  if (f < 1) {
    const C = na(p, f), N = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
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
  const k = !go(n, Ih) && go(n, Rh), A = d && c || null, E = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, N) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ ft(N), n.restSpeed && n.restDelta || y(), E.calculatedDuration = A, s.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ lt(b(C)),
    next: (C) => {
      const N = x(C);
      if (d)
        s.done = C >= c;
      else {
        const M = /* @__PURE__ */ lt(b(C));
        s.done = Math.abs(M) <= g.restSpeed && Math.abs(g.target - N) <= g.restDelta;
      }
      return s.value = s.done ? g.target : N, s;
    },
    toString: () => {
      const C = Math.min(gl(E), ml), N = Dh((M) => E.next(C * M).value, C, 30);
      return C + "ms " + N;
    },
    toTransition: () => {
    }
  };
  return E;
}
Ji.applyToOptions = (e) => {
  const t = Lh(e, 100, Ji);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ lt(t.duration), e.type = "keyframes", e;
};
function ia({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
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
  const E = (C) => {
    p(f.value) && (k = C, A = Ji({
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
  return E(0), {
    calculatedDuration: null,
    next: (C) => {
      let N = !1;
      return !A && k === void 0 && (N = !0, v(C), E(C)), k !== void 0 && C >= k ? A.next(C - k) : (!N && v(C), f);
    }
  };
}
function J1(e, t, n) {
  const i = [], r = n || Gt.mix || pl, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || Nt : t;
      a = fr(l, a);
    }
    i.push(a);
  }
  return i;
}
function Vh(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (pt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = J1(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ wi(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(Et(e[0], e[s - 1], u)) : c;
}
function Oh(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ wi(0, t, i);
    e.push(ue(n, 1, r));
  }
}
function Fh(e) {
  const t = [0];
  return Oh(t, e.length - 1), t;
}
function ey(e, t) {
  return e.map((n) => n * t);
}
function ty(e, t) {
  return e.map(() => t || yh).splice(0, e.length - 1);
}
function li({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ xh(i) ? i.map(Vc) : Vc(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Gt.mix || pl)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? Et(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = ey(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Fh(t),
    e
  ), a = Vh(o, t, {
    ease: Array.isArray(r) ? r : ty(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const ny = 5;
function iy(e, t, n) {
  const i = Math.max(t - ny, 0);
  return /* @__PURE__ */ ch(n - e(i), t - i);
}
function ry(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : iy((i) => e.next(i).value, t, e.next(t).value);
}
const oy = (e) => e !== null;
function Oo(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(oy), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const sy = {
  decay: ia,
  inertia: ia,
  tween: li,
  keyframes: li,
  spring: Ji
};
function zh(e) {
  typeof e.type == "string" && (e.type = sy[e.type]);
}
function $h(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Xe.now(),
    frameTimestamp: Ve.timestamp,
    frameIsProcessing: Ve.isProcessing
  };
}
function Bh(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...$h("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function ay(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...$h("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class yl {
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
const ly = (e) => e / 100;
class yo extends yl {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Xe.now() && this.tick(Xe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Bh(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    zh(t);
    const { type: n = li, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || li;
    process.env.NODE_ENV !== "production" && l !== li && pt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== li && typeof a[0] != "number" && (this.mixKeyframes = fr(ly, pl(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = gl(c));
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
      !T && N >= 1 && (T = 1), T === 1 && M--, M = Math.min(M, d + 1), M % 2 && (f === "reverse" ? (T = 1 - T, p && (T -= p / a)) : f === "mirror" && (k = o)), v = Et(0, 1, T) * a;
    }
    let A;
    b ? (this.delayState.value = u[0], A = this.delayState) : A = k.next(v), s && !b && (A.value = s(A.value));
    let { done: E } = A;
    !b && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return C && m !== ia && (A.value = Oo(u, this.options, y, this.speed)), g && g(A.value), C && this.finish(), A;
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
    t = /* @__PURE__ */ lt(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return ry(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Xe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ ft(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = K1, startTime: n } = this.options;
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
const cy = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function uy(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(dl) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = cy.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const dy = /\b([a-z-]*)\(.*?\)/gu, ra = {
  ...ht,
  getAnimatableNone: (e) => {
    const t = e.match(dy);
    return t ? t.map(uy).join(" ") : e;
  }
}, oa = {
  ...ht,
  getAnimatableNone: (e) => {
    const t = ht.parse(e);
    return ht.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Wc = {
  ...Si,
  transform: Math.round
}, sa = {
  rotate: Wt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Wt,
  rotateX: Wt,
  rotateY: Wt,
  rotateZ: Wt,
  scale: Er,
  scaleX: Er,
  scaleY: Er,
  scaleZ: Er,
  skew: Wt,
  skewX: Wt,
  skewY: Wt,
  distance: W,
  translateX: W,
  translateY: W,
  translateZ: W,
  x: W,
  y: W,
  z: W,
  perspective: W,
  transformPerspective: W,
  opacity: Zi,
  originX: Fc,
  originY: Fc,
  originZ: W
}, Ot = {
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
  ...sa,
  zIndex: Wc,
  // SVG
  fillOpacity: Zi,
  strokeOpacity: Zi,
  numOctaves: Wc
}, fy = {
  ...Ot,
  // Color props
  color: Oe,
  backgroundColor: Oe,
  outlineColor: Oe,
  fill: Oe,
  stroke: Oe,
  // Border props
  borderColor: Oe,
  borderTopColor: Oe,
  borderRightColor: Oe,
  borderBottomColor: Oe,
  borderLeftColor: Oe,
  filter: ra,
  WebkitFilter: ra,
  mask: oa,
  WebkitMask: oa
}, jh = (e) => fy[e], hy = /* @__PURE__ */ new Set([ra, oa]);
function xl(e, t) {
  let n = jh(e);
  return hy.has(n) || (n = ht), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function py(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const Dn = (e) => e * 180 / Math.PI, aa = (e) => {
  const t = Dn(Math.atan2(e[1], e[0]));
  return la(t);
}, my = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: aa,
  rotateZ: aa,
  skewX: (e) => Dn(Math.atan(e[1])),
  skewY: (e) => Dn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, la = (e) => (e = e % 360, e < 0 && (e += 360), e), _c = aa, Uc = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Hc = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), gy = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Uc,
  scaleY: Hc,
  scale: (e) => (Uc(e) + Hc(e)) / 2,
  rotateX: (e) => la(Dn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => la(Dn(Math.atan2(-e[2], e[0]))),
  rotateZ: _c,
  rotate: _c,
  skewX: (e) => Dn(Math.atan(e[4])),
  skewY: (e) => Dn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function ca(e) {
  return e.includes("scale") ? 1 : 0;
}
function ua(e, t) {
  if (!e || e === "none")
    return ca(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = gy, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = my, r = a;
  }
  if (!r)
    return ca(t);
  const s = i[t], o = r[1].split(",").map(yy);
  return typeof s == "function" ? s(o) : o[s];
}
const Wh = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ua(n, t);
};
function yy(e) {
  return parseFloat(e.trim());
}
const fn = [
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
], Zt = /* @__PURE__ */ new Set([...fn, "pathRotation"]), Gc = (e) => e === Si || e === W, xy = /* @__PURE__ */ new Set(["x", "y", "z"]), wy = fn.filter((e) => !xy.has(e));
function by(e) {
  const t = [];
  return wy.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const vy = /* @__PURE__ */ new Set(["bottom", "right"]);
function qc(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Ln = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => qc(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => qc(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ua(e, "x"),
  y: ({ transform: e }) => ua(e, "y")
};
Ln.translateX = Ln.x;
Ln.translateY = Ln.y;
const Rn = /* @__PURE__ */ new Set();
let da = !1, fa = !1, ha = !1;
function _h() {
  if (fa) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    Rn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), vy.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = by(r);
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
  fa = !1, da = !1, Rn.forEach((e) => e.complete(ha)), Rn.clear();
}
function Uh() {
  Rn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (fa = !0);
  });
}
function ky() {
  ha = !0, Uh(), _h(), ha = !1;
}
function My(e, t, n) {
  if (typeof e == "string") {
    if (rl(e) || sl(e))
      return parseFloat(e);
    if (!ht.test(e) && ht.test(n))
      return xl(t, n);
  }
  return e ?? void 0;
}
class wl {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (Rn.add(this), da || (da = !0, ce.read(Uh), ce.resolveKeyframes(_h))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = My(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    py(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), Rn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (Rn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const bl = (e) => e.startsWith("--");
function Hh(e, t, n) {
  bl(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Sy = {};
function Gh(e, t) {
  const n = /* @__PURE__ */ lh(e);
  return () => Sy[t] ?? n();
}
const Ay = /* @__PURE__ */ Gh(() => window.ScrollTimeline !== void 0, "scrollTimeline"), qh = /* @__PURE__ */ Gh(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), ji = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Kc = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ ji([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ ji([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ ji([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ ji([0.33, 1.53, 0.69, 0.99])
};
function Kh(e, t) {
  if (e)
    return typeof e == "function" ? qh() ? Dh(e, t) : "ease-out" : /* @__PURE__ */ bh(e) ? ji(e) : Array.isArray(e) ? e.map((n) => Kh(n, t) || Kc.easeOut) : Kc[e];
}
function Ty(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = Kh(a, r);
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
function vl(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Cy({ type: e, ...t }) {
  return vl(e) && qh() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Yh extends yl {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, pt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Cy(t);
    this.animation = Ty(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = Oo(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), Hh(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Bh(this, t, c);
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
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ lt(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Ay() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Nt) : r(this);
  }
}
const Xh = {
  anticipate: ph,
  backInOut: hh,
  circInOut: gh
};
function Ny(e) {
  return e in Xh;
}
function Py(e) {
  typeof e.ease == "string" && Ny(e.ease) && (e.ease = Xh[e.ease]);
}
const as = 10;
class Ey extends Yh {
  constructor(t) {
    Py(t), zh(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new yo({
      ...o,
      autoplay: !1
    }), l = Math.max(as, Xe.now() - this.startTime), c = Et(0, as, l - as), u = a.sample(l).value, { name: d } = this.options;
    s && d && Hh(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Yc = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(ht.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Dy(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Ly(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Yc(r, t), a = Yc(s, t);
  return !o || !a ? (o !== a && jn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : Dy(e) || (n === "spring" || vl(n)) && i;
}
function pa(e) {
  e.duration = 0, e.type = "keyframes";
}
const ma = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Ry = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Iy(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Ry.test(e[t]))
      return !0;
  return !1;
}
const Xc = /* @__PURE__ */ new Set([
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
]), Vy = /* @__PURE__ */ lh(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Oy(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(ma.has(n) || Xc.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return Vy() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (ma.has(n) || Xc.has(n) && Iy(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const Fy = 40;
class zy extends yl {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Xe.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || wl;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = Xe.now();
    let d = !0;
    Ly(t, s, o, a) || (d = !1, (Gt.instantAnimations || !l) && u?.(Oo(t, i, n)), t[0] = t[t.length - 1], pa(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Fy ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = d && !c && Oy(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Ey(i);
      } catch {
        g = new yo(i);
      }
    } else
      g = new yo(i);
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
    return this._animation || (this.keyframeResolver?.resume(), ky()), this._animation;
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
class $y {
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
    return Zc(this.animations, "duration");
  }
  get iterationDuration() {
    return Zc(this.animations, "iterationDuration");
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
function Zc(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class By extends $y {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Zh(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Qc = 30, jy = (e) => !isNaN(parseFloat(e)), Ui = {
  current: void 0
};
class Hi {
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
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Xe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = jy(this.current));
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
    return process.env.NODE_ENV !== "production" && Vo(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new po())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new po(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    ce.read(() => {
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
    return Ui.current && Ui.current.push(this), this.current;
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Qc)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Qc);
    return /* @__PURE__ */ ch(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Kt(e, t) {
  return new Hi(e, t);
}
function Qh(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function kl(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Qh(n, e) : n;
}
const Wy = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, _y = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Uy = {
  type: "keyframes",
  duration: 0.8
}, Hy = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Gy = (e, { keyframes: t }) => t.length > 2 ? Uy : Zt.has(e) ? e.startsWith("scale") ? _y(t[1]) : Wy : Hy, qy = /* @__PURE__ */ new Set([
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
function Ky(e) {
  for (const t in e)
    if (!qy.has(t))
      return !0;
  return !1;
}
const Fo = (e, t, n, i = {}, r, s) => (o) => {
  const a = kl(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ lt(l);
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
  Ky(a) || Object.assign(u, Gy(e, u)), u.duration && (u.duration = /* @__PURE__ */ lt(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ lt(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (pa(u), u.delay === 0 && (d = !0)), (Gt.instantAnimations || Gt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, pa(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = Oo(u.keyframes, a);
    if (f !== void 0) {
      ce.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new yo(u) : new zy(u);
}, Yy = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Xy(e) {
  const t = Yy.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Zy = 4;
function Jh(e, t, n = 1) {
  pt(n <= Zy, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Xy(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return rl(o) ? parseFloat(o) : o;
  }
  return ul(r) ? Jh(r, t, n + 1) : r;
}
function Jc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Ml(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Jc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Jc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function In(e, t, n) {
  const i = e.getProps();
  return Ml(i, t, n !== void 0 ? n : i.custom, e);
}
const Sl = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...fn
]), ga = (e) => Array.isArray(e);
function Qy(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Kt(n));
}
function Jy(e) {
  return ga(e) ? e[e.length - 1] || 0 : e;
}
function ex(e, t) {
  const n = In(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = Jy(s[o]);
    Qy(e, o, a);
  }
}
const ze = (e) => !!(e && e.getVelocity);
function tx(e) {
  return !!(ze(e) && e.add);
}
function ya(e, t) {
  const n = e.getValue("willChange");
  if (tx(n))
    return n.add(t);
  if (!n && Gt.WillChange) {
    const i = new Gt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function mr(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const nx = "framerAppearId", ep = "data-" + mr(nx);
function tp(e) {
  return e.props[ep];
}
const ix = typeof window < "u";
function rx({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function np(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Qh(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], p = s?.path;
  p && p.animateVisualElement(e, a, s, n, d);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), y = a[m];
    if (y === void 0 || f && rx(f, m))
      continue;
    const x = {
      delay: n,
      ...kl(s || {}, m)
    };
    u && (x.skipAnimations = !0);
    const b = g.get();
    if (b !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === b && !x.velocity) {
      ce.update(() => g.set(y));
      continue;
    }
    let v = !1;
    if (ix && window.MotionHandoffAnimation) {
      const E = tp(e);
      if (E) {
        const C = window.MotionHandoffAnimation(E, m, ce);
        C !== null && (x.startTime = C, v = !0);
      }
    }
    ya(e, m);
    const k = c ?? e.shouldReduceMotion;
    g.start(Fo(m, g, y, k && Sl.has(m) ? { type: !1 } : x, e, v));
    const A = g.animation;
    A && d.push(A);
  }
  if (o) {
    const m = () => ce.update(() => {
      o && ex(e, o);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function xa(e, t, n = {}) {
  const i = In(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(np(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return ox(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function ox(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(xa(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Zh(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function sx(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => xa(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = xa(e, t, n);
  else {
    const r = typeof t == "function" ? In(e, t, n.custom) : t;
    i = Promise.all(np(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const ax = {
  test: (e) => e === "auto",
  parse: (e) => e
}, lx = (e) => (t) => t.test(e), cx = [Si, W, Vt, Wt, C1, T1, ax], eu = (e) => cx.find(lx(e));
function ux(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || sl(e) : !0;
}
const dx = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function fx(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !dx.has(s) && R1(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = xl(n, r));
}
class ip extends wl {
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
      if (typeof d == "string" && (d = d.trim(), ul(d))) {
        const f = Jh(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Sl.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = eu(r), a = eu(s), l = Oc(r), c = Oc(s);
    if (l !== c && Ln[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Gc(o) && Gc(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else Ln[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || ux(t[r])) && i.push(r);
    i.length && fx(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return Ln[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const Al = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], Tl = [];
function hx(e) {
  pt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), rp(e), Tl.unshift(e);
}
function rp(e) {
  Fn(Tl, e);
}
function px(e) {
  return Tl.find((t) => t.test(e));
}
function op(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const u = e(l), d = u.get();
    if (d !== void 0 && !u.isAnimating() && !Array.isArray(c) && c === d && !s) {
      ce.update(() => u.set(c));
      continue;
    }
    u.start(Fo(l, u, c, o && Sl.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ce.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function sp(e, t, n, i, r) {
  return op((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = mx(l) ?? e.read(t, s, l), pt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Kt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function mx(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function pi(e) {
  return ol(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Ai(e) {
  return ol(e) && "ownerSVGElement" in e;
}
const Yt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Cl(e, t, n) {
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
class gx {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = ce.render) {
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
function Nl(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new gx(t);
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
const yx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, tu = {};
function xx(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (tu[o] || (tu[o] = (yx[o] || o) + "(")) + Yt(a, sa[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Yt(r, sa.pathRotation) + ")"), t || "none";
}
const wx = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), ls = (e, t) => Yt(e.get(t)?.get(), Ot[t]), Pl = (e, t, n, i) => {
  let r, s;
  if (Zt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => fn.indexOf(a) - fn.indexOf(l)));
    }
    t.get("transform") || (!pi(e) && !t.get("transformBox") && Pl(e, t, "transformBox", new Hi("fill-box")), t.set("transform", new Hi("none"), () => {
      e.style.transform = xx(t);
    })), s = t.get("transform");
  } else wx.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Hi(""), () => {
    const o = ls(t, "originX") ?? "50%", a = ls(t, "originY") ?? "50%", l = ls(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : bl(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Yt(i.get(), Ot[n]);
  };
  return t.set(n, i, r, s);
}, bx = (e) => pi(e) || Ai(e), ap = (e, t) => {
  if (Zt.has(t))
    return Wh(e, t);
  const n = getComputedStyle(e), i = bl(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, vx = /* @__PURE__ */ Nl(Pl, {
  test: bx,
  read: ap
}), kx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Mx = fn.length;
function Sx(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < Mx; o++) {
    const a = fn[o], l = e[a];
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
      const u = Yt(l, Ot[a]);
      if (!c) {
        r = !1;
        const d = kx[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Yt(s, Ot.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function El(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Zt.has(l)) {
      o = !0;
      continue;
    } else if (Mh(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Yt(c, Ot[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = Sx(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const Ax = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Tx = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Cx(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? Ax : Tx;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Dl = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function lp(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (El(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const p of Dl)
    d[p] !== void 0 && (f[p] = d[p], delete d[p]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && Cx(d, r, s, o, !1);
}
function Nx(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const nu = (e, t, n, i, r = n) => {
  const s = Nx(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = mr(r));
  const o = Ot[n] || Ot[r], a = s ? () => {
    e[r] = Yt(i.get(), Ot[n]);
  } : () => {
    const l = Yt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Px(e, t, n, i) {
  return ce.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Hi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Ex = (e, t, n, i) => n.startsWith("path") ? Px(e, t, n, i) : n.startsWith("attr") ? nu(e, t, n, i, cp(n)) : (n in e.style ? Pl : nu)(e, t, n, i), Dx = (e, t) => Zt.has(t) ? Ot[t]?.default || 0 : Dl.includes(t) ? ap(e, t) : (t = cp(t), e.getAttribute(mr(t)) ?? e.getAttribute(t) ?? void 0), Lx = /* @__PURE__ */ Nl(Ex, {
  test: Ai,
  read: Dx
});
function cp(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function up({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Rx({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Ix(e, t) {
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
function cs(e) {
  return e === void 0 || e === 1;
}
function wa({ scale: e, scaleX: t, scaleY: n }) {
  return !cs(e) || !cs(t) || !cs(n);
}
function An(e) {
  return wa(e) || dp(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function dp(e) {
  return iu(e.x) || iu(e.y);
}
function iu(e) {
  return e && e !== "0%";
}
function xo(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function ru(e, t, n, i, r) {
  return r !== void 0 && (e = xo(e, r, i)), xo(e, n, i) + t;
}
function ba(e, t = 0, n = 1, i, r) {
  e.min = ru(e.min, t, n, i, r), e.max = ru(e.max, t, n, i, r);
}
function fp(e, { x: t, y: n }) {
  ba(e.x, t.translate, t.scale, t.originPoint), ba(e.y, n.translate, n.scale, n.originPoint);
}
const ou = 0.999999999999, su = 1.0000000000001;
function Vx(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (Lt(e.x, -s.scroll.offset.x), Lt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, fp(e, o)), i && An(s.latestValues) && Yr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < su && t.x > ou && (t.x = 1), t.y < su && t.y > ou && (t.y = 1);
}
function Lt(e, t) {
  e.min += t, e.max += t;
}
function au(e, t, n, i, r = 0.5) {
  const s = ue(e.min, e.max, r);
  ba(e, t, n, s, i);
}
function lu(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Yr(e, t, n) {
  const i = n ?? e;
  au(e.x, lu(t.x, i.x), t.scaleX, t.scale, t.originX), au(e.y, lu(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ll(e, t) {
  return up(Ix(e.getBoundingClientRect(), t));
}
function Ox(e, t, n) {
  const i = Ll(e, n), { scroll: r } = t;
  return r && (Lt(i.x, r.offset.x), Lt(i.y, r.offset.y)), i;
}
const Fx = {}, zx = (e) => Ai(e) ? Lx : vx;
class $x {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = ip;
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
    return Ll(this.current);
  }
  getProps() {
    return Fx;
  }
}
function Bx(e, t, n, i) {
  if (i)
    return op((s) => i.getValue(s, null), t, n, i);
  const r = zx(e);
  return sp(r, e, t, n, new $x(r, e));
}
const jx = /* @__PURE__ */ Nl((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ol(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Rl } = /* @__PURE__ */ vh(queueMicrotask, !1), At = {
  x: !1,
  y: !1
};
function hp() {
  return At.x || At.y;
}
function Wx(e) {
  return e === "x" || e === "y" ? At[e] ? null : (At[e] = !0, () => {
    At[e] = !1;
  }) : At.x || At.y ? null : (At.x = At.y = !0, () => {
    At.x = At.y = !1;
  });
}
function pp(e, t) {
  const n = Cl(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function _x(e) {
  return !(e.pointerType === "touch" || hp());
}
function Ux(e, t, n = {}) {
  const [i, r, s] = pp(e, n);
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
      if (!_x(y))
        return;
      l = !1;
      const x = t(o, y);
      typeof x == "function" && (c = x, o.addEventListener("pointerleave", m, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", p, r);
  }), s;
}
const mp = (e, t) => t ? e === t ? !0 : mp(e, t.parentElement) : !1, Il = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Hx = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Gx(e) {
  return Hx.has(e.tagName) || e.isContentEditable === !0;
}
const qx = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Kx(e) {
  return qx.has(e.tagName) || e.isContentEditable === !0;
}
const Xr = /* @__PURE__ */ new WeakSet();
function cu(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function us(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Yx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = cu(() => {
    if (Xr.has(n))
      return;
    us(n, "down");
    const r = cu(() => {
      us(n, "up");
    }), s = () => us(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function uu(e) {
  return Il(e) && !hp();
}
const du = /* @__PURE__ */ new WeakSet();
function Xx(e, t, n = {}) {
  const [i, r, s] = pp(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!uu(a) || du.has(a))
      return;
    Xr.add(l), n.stopPropagation && du.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (m, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", p, u), Xr.has(l) && Xr.delete(l), uu(m) && typeof c == "function" && c(m, { success: g });
    }, f = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || mp(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", p, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), pi(a) && (a.addEventListener("focus", (c) => Yx(c, r)), !Gx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const Zr = /* @__PURE__ */ new WeakMap();
let Qr;
const gp = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Ai(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Zx = /* @__PURE__ */ gp("inline", "width", "offsetWidth"), Qx = /* @__PURE__ */ gp("block", "height", "offsetHeight");
function Jx({ target: e, borderBoxSize: t }) {
  Zr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Zx(e, t);
      },
      get height() {
        return Qx(e, t);
      }
    });
  });
}
function ew(e) {
  e.forEach(Jx);
}
function tw() {
  typeof ResizeObserver > "u" || (Qr = new ResizeObserver(ew));
}
function nw(e, t) {
  Qr || tw();
  const n = Cl(e);
  return n.forEach((i) => {
    let r = Zr.get(i);
    r || (r = /* @__PURE__ */ new Set(), Zr.set(i, r)), r.add(t), Qr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Zr.get(i);
      r?.delete(t), r?.size || Qr?.unobserve(i);
    });
  };
}
const Jr = /* @__PURE__ */ new Set();
let ci;
function iw() {
  ci = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Jr.forEach((t) => t(e));
  }, window.addEventListener("resize", ci);
}
function rw(e) {
  return Jr.add(e), ci || iw(), () => {
    Jr.delete(e), !Jr.size && typeof ci == "function" && (window.removeEventListener("resize", ci), ci = void 0);
  };
}
function fu(e, t) {
  return typeof e == "function" ? rw(e) : nw(e, t);
}
function ow(e) {
  return Ai(e) && e.tagName === "svg";
}
function sw(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Vh(r, s, o);
  return t ? a(i) : a;
}
const hu = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), ui = () => ({
  x: hu(),
  y: hu()
}), pu = () => ({ min: 0, max: 0 }), Ie = () => ({
  x: pu(),
  y: pu()
}), yp = /* @__PURE__ */ new WeakMap();
function zo(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function er(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Vl = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], wo = ["initial", ...Vl];
function $o(e) {
  if (zo(e.animate))
    return !0;
  for (let t = 0; t < wo.length; t++)
    if (er(e[wo[t]]))
      return !0;
  return !1;
}
function xp(e) {
  return !!($o(e) || e.variants);
}
function aw(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (ze(r))
      e.addValue(i, r);
    else if (ze(s))
      e.addValue(i, Kt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Kt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const bo = { current: null }, Ol = { current: !1 }, lw = typeof window < "u";
function wp() {
  if (Ol.current = !0, !!lw)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => bo.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      bo.current = !1;
}
const mu = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let vo = {};
function bp(e) {
  vo = e;
}
function cw() {
  return vo;
}
class uw {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = wl, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Xe.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ce.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = $o(n), this.isVariantNode = xp(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in f) {
      const m = f[p];
      c[p] !== void 0 && ze(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, yp.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ol.current || wp(), this.shouldReduceMotion = bo.current), process.env.NODE_ENV !== "production" && Vo(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), qt(this.notifyUpdate), qt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && ma.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new Yh({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ lt(u)
      }), f = o(d);
      this.valueSubscriptions.set(t, () => {
        f(), d.cancel();
      });
      return;
    }
    const i = Zt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (o) => {
      this.latestValues[t] = o, this.props.onUpdate && ce.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in vo) {
      const n = vo[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Ie();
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
    for (let i = 0; i < mu.length; i++) {
      const r = mu[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = aw(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Kt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (rl(i) || sl(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !ht.test(i) && ht.test(n) && (i = xl(t, n))
    ), this.setBaseTarget(t, ze(i) ? i.get() : i)), ze(i) ? i.get() : i;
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
      const s = Ml(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ze(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new po()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Rl.render(this.render);
  }
}
class vp extends uw {
  constructor() {
    super(...arguments), this.KeyframeResolver = ip;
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
    ze(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class hn {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function kp(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function gu(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Ii = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = gu(e, t.target.x), i = gu(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, dw = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = ht.parse(e);
    if (r.length > 5)
      return i;
    const s = ht.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = ue(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, va = {
  borderRadius: {
    ...Ii,
    applyTo: [...Al]
  },
  borderTopLeftRadius: Ii,
  borderTopRightRadius: Ii,
  borderBottomLeftRadius: Ii,
  borderBottomRightRadius: Ii,
  boxShadow: dw
};
function Mp(e, { layout: t, layoutId: n }) {
  return Zt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!va[e] || e === "opacity");
}
function Fl(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (ze(i[o]) || r && ze(r[o]) || Mp(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function fw(e) {
  return window.getComputedStyle(e);
}
class hw extends vp {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = kp;
  }
  mount(t) {
    pt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Zt.has(n))
      return this.projection?.isProjecting ? ca(n) : Wh(t, n);
    {
      const i = fw(t), r = (Mh(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ll(t, n);
  }
  build(t, n, i) {
    El(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Fl(t, n, i);
  }
}
const Sp = /* @__PURE__ */ new Set([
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
]), Ap = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function pw(e, t, n, i) {
  kp(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Sp.has(r) ? r : mr(r), t.attrs[r]);
}
function Tp(e, t, n) {
  const i = Fl(e, t, n);
  for (const r in e)
    if (ze(e[r]) || ze(t[r])) {
      const s = fn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class mw extends vp {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Ie;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Zt.has(n)) {
      const i = jh(n);
      return i && i.default || 0;
    }
    if (Dl.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Sp.has(n) ? n : mr(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Tp(t, n, i);
  }
  build(t, n, i) {
    lp(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    pw(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Ap(t.tagName), super.mount(t);
  }
}
const gw = wo.length;
function Cp(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Cp(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < gw; n++) {
    const i = wo[n], r = e.props[i];
    (er(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Np(e, t) {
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
const yw = [...Vl].reverse(), xw = Vl.length;
function ww(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => sx(e, n, i)));
}
function bw(e) {
  let t = ww(e), n = yu(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = In(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: u } = e, d = Cp(e.parent) || {}, f = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let x = 0; x < xw; x++) {
      const b = yw[x], v = n[b], k = u[b] !== void 0 ? u[b] : d[b], A = er(k), E = b === c ? v.isActive : null;
      E === !1 && (g = x);
      let C = k === d[b] && k !== u[b] && A;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      zo(k) || typeof k == "boolean")
        continue;
      if (b === "exit" && v.isActive && E !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const N = vw(v.prevProp, k);
      let M = N || // If we're making this variant active, we want to always make it active
      b === c && v.isActive && !C && A || // If we removed a higher-priority variant (i is in reverse order)
      x > g && A, T = !1;
      const I = Array.isArray(k) ? k : [k];
      let F = I.reduce(s(b), {});
      E === !1 && (F = {});
      const { prevResolvedValues: O = {} } = v, re = {
        ...O,
        ...F
      }, J = (_) => {
        M = !0, p.has(_) && (T = !0, p.delete(_)), v.needsAnimating[_] = !0;
        const X = e.getValue(_);
        X && (X.liveStyle = !1);
      };
      for (const _ in re) {
        const X = F[_], oe = O[_];
        if (m.hasOwnProperty(_))
          continue;
        let Se = !1;
        ga(X) && ga(oe) ? Se = !Np(X, oe) || N : Se = X !== oe, Se ? X != null ? J(_) : p.add(_) : X !== void 0 && p.has(_) ? J(_) : v.protectedKeys[_] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = F, v.isActive && (m = { ...m, ...F }), (i || r) && e.blockInitialAnimation && (M = !1);
      const B = C && N;
      M && (!B || T) && f.push(...I.map((_) => {
        const X = { type: b };
        if (typeof _ == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: oe } = e, Se = In(oe, _);
          if (oe.enteringChildren && Se) {
            const { delayChildren: te } = Se.transition || {};
            X.delay = Zh(oe.enteringChildren, e, te);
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
        const b = In(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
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
      n = yu(), r = !0;
    }
  };
}
function vw(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Np(t, e) : !1;
}
function bn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function yu() {
  return {
    animate: bn(!0),
    whileInView: bn(),
    whileHover: bn(),
    whileTap: bn(),
    whileDrag: bn(),
    whileFocus: bn(),
    exit: bn()
  };
}
function ka(e, t) {
  e.min = t.min, e.max = t.max;
}
function St(e, t) {
  ka(e.x, t.x), ka(e.y, t.y);
}
function xu(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Pp = 1e-4, kw = 1 - Pp, Mw = 1 + Pp, Ep = 0.01, Sw = 0 - Ep, Aw = 0 + Ep;
function Je(e) {
  return e.max - e.min;
}
function Tw(e, t, n) {
  return Math.abs(e - t) <= n;
}
function wu(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = ue(t.min, t.max, e.origin), e.scale = Je(n) / Je(t), e.translate = ue(n.min, n.max, e.origin) - e.originPoint, (e.scale >= kw && e.scale <= Mw || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Sw && e.translate <= Aw || isNaN(e.translate)) && (e.translate = 0);
}
function Gi(e, t, n, i) {
  wu(e.x, t.x, n.x, i ? i.originX : void 0), wu(e.y, t.y, n.y, i ? i.originY : void 0);
}
function bu(e, t, n, i = 0) {
  const r = i ? ue(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + Je(t);
}
function Cw(e, t, n, i) {
  bu(e.x, t.x, n.x, i?.x), bu(e.y, t.y, n.y, i?.y);
}
function vu(e, t, n, i = 0) {
  const r = i ? ue(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + Je(t);
}
function ko(e, t, n, i) {
  vu(e.x, t.x, n.x, i?.x), vu(e.y, t.y, n.y, i?.y);
}
function ku(e, t, n, i, r) {
  return e -= t, e = xo(e, 1 / n, i), r !== void 0 && (e = xo(e, 1 / r, i)), e;
}
function Nw(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Vt.test(t) && (t = parseFloat(t), t = ue(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = ue(s.min, s.max, i);
  e === s && (a -= t), e.min = ku(e.min, t, n, a, r), e.max = ku(e.max, t, n, a, r);
}
function Mu(e, t, [n, i, r], s, o) {
  Nw(e, t[n], t[i], t[r], t.scale, s, o);
}
const Pw = ["x", "scaleX", "originX"], Ew = ["y", "scaleY", "originY"];
function Su(e, t, n, i) {
  Mu(e.x, t, Pw, n ? n.x : void 0, i ? i.x : void 0), Mu(e.y, t, Ew, n ? n.y : void 0, i ? i.y : void 0);
}
function Au(e) {
  return e.translate === 0 && e.scale === 1;
}
function Dp(e) {
  return Au(e.x) && Au(e.y);
}
function Tu(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Dw(e, t) {
  return Tu(e.x, t.x) && Tu(e.y, t.y);
}
function Cu(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Lp(e, t) {
  return Cu(e.x, t.x) && Cu(e.y, t.y);
}
function Nu(e) {
  return Je(e.x) / Je(e.y);
}
function Pu(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Dt(e) {
  return [e("x"), e("y")];
}
function Lw(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Rw = Al.length, Eu = (e) => typeof e == "string" ? parseFloat(e) : e, Du = (e) => typeof e == "number" || W.test(e);
function Iw(e, t, n, i, r, s) {
  r ? (e.opacity = ue(0, n.opacity ?? 1, Vw(i)), e.opacityExit = ue(t.opacity ?? 1, 0, Ow(i))) : s && (e.opacity = ue(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Rw; o++) {
    const a = Al[o];
    let l = Lu(t, a), c = Lu(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Du(l) === Du(c) ? (e[a] = Math.max(ue(Eu(l), Eu(c), i), 0), (Vt.test(c) || Vt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = ue(t.rotate || 0, n.rotate || 0, i));
}
function Lu(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Vw = /* @__PURE__ */ Rp(0, 0.5, mh), Ow = /* @__PURE__ */ Rp(0.5, 0.95, Nt);
function Rp(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ wi(e, t, i));
}
function Ip(e, t, n) {
  const i = ze(e) ? e : Kt(e);
  return i.start(Fo("", i, t, n)), i.animation;
}
function tr(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Fw = (e, t) => e.depth - t.depth;
class zw {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    il(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Fn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Fw), this.isDirty = !1, this.children.forEach(t);
  }
}
function $w(e, t) {
  const n = Xe.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (qt(i), e(s - t));
  };
  return ce.setup(i, !0), () => qt(i);
}
function eo(e) {
  return ze(e) ? e.get() : e;
}
class Bw {
  constructor() {
    this.members = [];
  }
  add(t) {
    il(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Fn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Fn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const to = {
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
}, ds = ["", "X", "Y", "Z"], jw = 1e3;
let Ww = 0;
function fs(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Vp(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = tp(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ce, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Vp(i);
}
function Op({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = Ww++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Hw), this.nodes.forEach(Zw), this.nodes.forEach(Qw), this.nodes.forEach(Gw);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new zw());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new po()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Ai(o) && !ow(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        ce.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, u && u(), u = $w(f, 250), to.hasAnimatedSinceResize && (to.hasAnimatedSinceResize = !1, this.nodes.forEach(Vu)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || ib, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), x = !this.targetLayout || !Lp(this.targetLayout, p), b = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || b || d && (x || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...kl(m, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(u, b, v.path);
        } else
          d || Vu(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), qt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Jw), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Vp(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Kw), this.nodes.forEach(Ru);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Iu);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Yw), this.nodes.forEach(Xw), this.nodes.forEach(_w), this.nodes.forEach(Uw)) : this.nodes.forEach(Iu), this.clearAllSnapshots();
      const a = Xe.now();
      Ve.delta = Et(0, 1e3 / 60, a - Ve.timestamp), Ve.timestamp = a, Ve.isProcessing = !0, ns.update.process(Ve), ns.preRender.process(Ve), ns.render.process(Ve), Ve.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Rl.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(qw), this.sharedNodes.forEach(eb);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ce.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ce.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !Je(this.snapshot.measuredBox.x) && !Je(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Ie()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Dp(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || An(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), rb(l), {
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
        return Ie();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(ob))) {
        const { scroll: c } = this.root;
        c && (Lt(a.x, c.offset.x), Lt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = Ie();
      if (St(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && St(a, o), Lt(a.x, u.offset.x), Lt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || Ie();
      St(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (Lt(c.x, -d.scroll.offset.x), Lt(c.y, -d.scroll.offset.y)), An(d.latestValues) && Yr(c, d.latestValues, d.layout?.layoutBox);
      }
      return An(this.latestValues) && Yr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = Ie();
      St(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!An(c.latestValues))
          continue;
        let u;
        c.instance && (wa(c.latestValues) && c.updateSnapshot(), u = Ie(), St(u, c.measurePageBox())), Su(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return An(this.latestValues) && Su(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Ve.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Ve.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Ie(), this.targetWithTransforms = Ie()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Cw(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : St(this.target, this.layout.layoutBox), fp(this.target, this.targetDelta)) : St(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || wa(this.parent.latestValues) || dp(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Ie(), this.relativeTargetOrigin = Ie(), ko(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), St(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Ve.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      St(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      Vx(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = Ie());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (xu(this.prevProjectionDelta.x, this.projectionDelta.x), xu(this.prevProjectionDelta.y, this.projectionDelta.y)), Gi(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !Pu(this.projectionDelta.x, this.prevProjectionDelta.x) || !Pu(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = ui(), this.projectionDelta = ui(), this.projectionDeltaWithTransform = ui();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = ui();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Ie(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = m !== g, x = this.getStack(), b = !x || x.members.length <= 1, v = !!(y && !b && this.options.crossfade === !0 && !this.path.some(nb));
      this.animationProgress = 0;
      let k;
      const A = l?.interpolateProjection(o);
      this.mixTargetDelta = (E) => {
        const C = E / 1e3, N = A?.(C);
        N ? (f.x.translate = N.x, f.x.scale = ue(o.x.scale, 1, C), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = N.y, f.y.scale = ue(o.y.scale, 1, C), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (Ou(f.x, o.x, C), Ou(f.y, o.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ko(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), tb(this.relativeTarget, this.relativeTargetOrigin, p, C), k && Dw(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = Ie()), St(k, this.relativeTarget)), y && (this.animationValues = d, Iw(d, u, this.latestValues, C, v, b)), N && N.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = N.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (qt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ce.update(() => {
        to.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Kt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Ip(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), ay(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(jw), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && Fp(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || Ie();
          const d = Je(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = Je(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        St(a, u), Yr(a, c), Gi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new Bw()), this.sharedNodes.get(o).add(a);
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
      l.z && fs("z", o, c, this.animationValues);
      for (let u = 0; u < ds.length; u++)
        fs(`rotate${ds[u]}`, o, c, this.animationValues), fs(`skew${ds[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = eo(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = eo(a?.pointerEvents) || ""), this.hasProjected && !An(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Lw(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: p } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const m in va) {
        if (u[m] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: x } = va[m], b = d === "none" ? u[m] : g(u[m], c);
        if (y) {
          const v = y.length;
          for (let k = 0; k < v; k++)
            o[y[k]] = b;
        } else
          x ? this.options.visualElement.renderState.vars[m] = b : o[m] = b;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? eo(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Ru), this.root.sharedNodes.clear();
    }
  };
}
function _w(e) {
  e.updateLayout();
}
function Uw(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Dt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = Je(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      ka(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else Fp(r, t.layoutBox, n) && Dt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = Je(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = ui();
    Gi(o, n, t.layoutBox);
    const a = ui();
    s ? Gi(a, e.applyTransform(i, !0), t.measuredBox) : Gi(a, n, t.layoutBox);
    const l = !Dp(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const p = e.options.layoutAnchor || void 0, m = Ie();
          ko(m, t.layoutBox, d.layoutBox, p);
          const g = Ie();
          ko(g, n, f.layoutBox, p), Lp(m, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = u);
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
function Hw(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Gw(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function qw(e) {
  e.clearSnapshot();
}
function Ru(e) {
  e.clearMeasurements();
}
function Kw(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Iu(e) {
  e.isLayoutDirty = !1;
}
function Yw(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Xw(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Vu(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Zw(e) {
  e.resolveTargetDelta();
}
function Qw(e) {
  e.calcProjection();
}
function Jw(e) {
  e.resetSkewAndRotation();
}
function eb(e) {
  e.removeLeadSnapshot();
}
function Ou(e, t, n) {
  e.translate = ue(t.translate, 0, n), e.scale = ue(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Fu(e, t, n, i) {
  e.min = ue(t.min, n.min, i), e.max = ue(t.max, n.max, i);
}
function tb(e, t, n, i) {
  Fu(e.x, t.x, n.x, i), Fu(e.y, t.y, n.y, i);
}
function nb(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const ib = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, zu = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), $u = zu("applewebkit/") && !zu("chrome/") ? Math.round : Nt;
function Bu(e) {
  e.min = $u(e.min), e.max = $u(e.max);
}
function rb(e) {
  Bu(e.x), Bu(e.y);
}
function Fp(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Tw(Nu(t), Nu(n), 0.2);
}
function ob(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const sb = Op({
  attachResizeListener: (e, t) => tr(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), hs = {
  current: void 0
}, zp = Op({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!hs.current) {
      const e = new sb({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), hs.current = e;
    }
    return hs.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Bo = Xt({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function ju(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function ab(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = ju(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : ju(e[r], null);
        }
      };
  };
}
function lb(...e) {
  return Io.useCallback(ab(...e), e);
}
class cb extends Io.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (pi(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = pi(i) && i.offsetWidth || 0, s = pi(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function ub({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = kt(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Pe(Bo), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = lb(a, u);
  return _a(() => {
    const { width: f, height: p, top: m, left: g, right: y, bottom: x, direction: b } = l.current;
    if (t || s === !1 || !a.current || !f || !p)
      return;
    const v = b === "rtl", k = n === "left" ? v ? `right: ${y}` : `left: ${g}` : v ? `left: ${g}` : `right: ${y}`, A = i === "bottom" ? `bottom: ${x}` : `top: ${m}`;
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
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(E) && C.removeChild(E);
    };
  }, [t]), h(cb, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Io.cloneElement(e, { ref: d }) });
}
const db = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = ur(fb), d = kt(), f = V(n), p = V(i);
  Xi(() => {
    f.current = n, p.current = i;
  });
  let m = !0, g = Pt(() => (m = !1, {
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
  return s && m && (g = { ...g }), Pt(() => {
    u.forEach((y, x) => u.set(x, !1));
  }, [n]), Io.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(ub, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(dr.Provider, { value: g, children: e });
};
function fb() {
  return /* @__PURE__ */ new Map();
}
function zl(e = !0) {
  const t = Pe(dr);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = kt();
  $(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = Ce(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function hb() {
  return pb(Pe(dr));
}
function pb(e) {
  return e === null ? !0 : e.isPresent;
}
const Dr = (e) => e.key || "";
function Wu(e) {
  const t = [];
  return sg.forEach(e, (n) => {
    ag(n) && t.push(n);
  }), t;
}
const et = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = zl(o), f = Pt(() => Wu(e), [e]), p = o && !u ? [] : f.map(Dr), m = V(!0), g = V(f), y = ur(() => /* @__PURE__ */ new Map()), x = V(/* @__PURE__ */ new Set()), [b, v] = z(f), [k, A] = z(f);
  Xi(() => {
    o && !u && !k.length && d?.();
  }, [u, o, k.length, d]), Xi(() => {
    m.current = !1, g.current = f;
    for (let N = 0; N < k.length; N++) {
      const M = Dr(k[N]);
      p.includes(M) ? (y.delete(M), x.current.delete(M)) : y.get(M) !== !0 && y.set(M, !1);
    }
  }, [k, p.length, p.join("-")]);
  const E = [];
  if (f !== b) {
    let N = [...f], M = 0;
    for (const T of k) {
      const I = p.indexOf(Dr(T));
      I === -1 ? (N.splice(M++, 0, T), E.push(T)) : M = I + E.length + 1;
    }
    return s === "wait" && E.length && (N = E), A(Wu(N)), v(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Pe(nl);
  return h(q, { children: k.map((N) => {
    const M = Dr(N), T = o && !u ? !1 : f === k || p.includes(M), I = () => {
      if (x.current.has(M))
        return;
      if (y.has(M))
        x.current.add(M), y.set(M, !0);
      else
        return;
      let F = !0;
      y.forEach((O) => {
        O || (F = !1);
      }), F && (C?.(), A(g.current), o && d?.(), i && i());
    };
    return h(db, { isPresent: T, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: T ? void 0 : I, anchorX: a, anchorY: l, children: N }, M);
  }) });
}, $p = Xt({ strict: !1 }), _u = {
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
let Uu = !1;
function mb() {
  if (Uu)
    return;
  const e = {};
  for (const t in _u)
    e[t] = {
      isEnabled: (n) => _u[t].some((i) => !!n[i])
    };
  bp(e), Uu = !0;
}
function Bp() {
  return mb(), cw();
}
function gb(e) {
  const t = Bp();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  bp(t);
}
const jo = /* @__PURE__ */ Xt({});
function yb(e, t) {
  if ($o(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || er(n) ? n : void 0,
      animate: er(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function xb(e) {
  const { initial: t, animate: n } = yb(e, Pe(jo));
  return Pt(() => ({ initial: t, animate: n }), [Hu(t), Hu(n)]);
}
function Hu(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const $l = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function jp(e, t, n) {
  for (const i in t)
    !ze(t[i]) && !Mp(i, n) && (e[i] = t[i]);
}
function wb({ transformTemplate: e }, t) {
  return Pt(() => {
    const n = $l();
    return El(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function bb(e, t) {
  const n = e.style || {}, i = {};
  return jp(i, n, e), Object.assign(i, wb(e, t)), i;
}
function vb(e, t) {
  const n = {}, i = bb(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Wp = () => ({
  ...$l(),
  attrs: {}
});
function kb(e, t, n, i) {
  const r = Pt(() => {
    const s = Wp();
    return lp(s, t, Ap(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    jp(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const Mb = /* @__PURE__ */ new Set([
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
function Mo(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Mb.has(e);
}
function Sb(e, t) {
  return e.startsWith("on") ? !Mo(e) : t?.(e) ?? !Mo(e);
}
function Ab(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || ze(e[s]) || (Sb(s, i) || n === !0 && Mo(s) || !t && !Mo(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const Tb = [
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
function Bl(e) {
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
      !!(Tb.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Cb(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Bl(e) ? kb : vb)(t, i, r, e), u = Ab(t, typeof e == "string", s, a), d = e !== Ua ? { ...u, ...c, ref: n } : {}, { children: f } = t, p = Pt(() => ze(f) ? f.get() : f, [f]);
  return lg(e, {
    ...d,
    children: p
  });
}
function Nb({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: Pb(n, i, r, e),
    renderState: t()
  };
}
function Pb(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = eo(s[f]);
  let { initial: o, animate: a } = e;
  const l = $o(e), c = xp(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !zo(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let p = 0; p < f.length; p++) {
      const m = Ml(e, f[p]);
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
const _p = (e) => (t, n) => {
  const i = Pe(jo), r = Pe(dr), s = () => Nb(e, t, i, r);
  return n ? s() : ur(s);
}, Eb = /* @__PURE__ */ _p({
  scrapeMotionValuesFromProps: Fl,
  createRenderState: $l
}), Db = /* @__PURE__ */ _p({
  scrapeMotionValuesFromProps: Tp,
  createRenderState: Wp
}), Lb = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Rb(e, t, n) {
  const i = V(n);
  _a(() => {
    i.current = n;
  });
  const r = V(null);
  return Ce((s) => {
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
const Up = Xt({});
function Qn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Ib(e, t, n, i, r, s) {
  const { visualElement: o } = Pe(jo), a = Pe($p), l = Pe(dr), c = Pe(Bo), u = c.reducedMotion, d = c.skipAnimations, f = V(null), p = V(!1);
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
  const m = f.current, g = Pe(Up);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Vb(f.current, n, r, g);
  const y = V(!1);
  _a(() => {
    m && y.current && m.update(n, l);
  });
  const x = n[ep], b = V(!!x && typeof window < "u" && !window.MotionHandoffIsComplete?.(x) && window.MotionHasOptimisedAnimation?.(x));
  return Xi(() => {
    p.current = !0, m && (y.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), b.current && m.animationState && m.animationState.animateChanges());
  }), $(() => {
    m && (!b.current && m.animationState && m.animationState.animateChanges(), b.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(x);
    }), b.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Vb(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Hp(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && Qn(a),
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
function Hp(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Hp(e.parent);
}
function ps(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && gb(i);
  const s = n ? n === "svg" : Bl(e), o = s ? Db : Eb;
  function a(c, u) {
    let d;
    const f = {
      ...Pe(Bo),
      ...c,
      layoutId: Ob(c)
    }, { isStatic: p, isValidProp: m } = f, g = xb(c), y = o(c, p);
    if (!p && typeof window < "u") {
      Fb(f, i);
      const x = zb(f);
      d = x.MeasureLayout, g.visualElement = Ib(e, y, f, r, x.ProjectionNode, s);
    }
    return S(jo.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, Cb(e, c, Rb(y, g.visualElement, u), y, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ha(a);
  return l[Lb] = e, l;
}
function Ob({ layoutId: e }) {
  const t = Pe(nl).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Fb(e, t) {
  const n = Pe($p).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? jn(!1, i, "lazy-strict-mode") : pt(!1, i, "lazy-strict-mode");
  }
}
function zb(e) {
  const t = Bp(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function $b(e, t) {
  if (typeof Proxy > "u")
    return ps;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => ps(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Vo(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, ps(o, void 0, e, t)), n.get(o))
  });
}
const Bb = (e, t) => t.isSVG ?? Bl(e) ? new mw(t) : new hw(t, {
  allowProjection: e !== Ua
});
class jb extends hn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = bw(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    zo(t) && (this.unmountControls = t.subscribe(this.node));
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
let Wb = 0;
class _b extends hn {
  constructor() {
    super(...arguments), this.id = Wb++, this.isExitComplete = !1;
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
          const a = In(this.node, s, o);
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
const Ub = {
  animation: {
    Feature: jb
  },
  exit: {
    Feature: _b
  }
};
function gr(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const Hb = (e) => (t) => Il(t) && e(t, gr(t));
function qi(e, t, n, i) {
  return tr(e, t, Hb(n), i);
}
const Gp = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Gu = (e, t) => Math.abs(e - t);
function Gb(e, t) {
  const n = Gu(e.x, t.x), i = Gu(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const qu = /* @__PURE__ */ new Set(["auto", "scroll"]);
class qp {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Lr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = ms(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = Gb(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: x } = m, { timestamp: b } = Ve;
      this.history.push({ ...x, timestamp: b });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Lr(g, this.transformPagePoint), ce.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: x, resumeAnimation: b } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && b && b(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = ms(m.type === "pointercancel" ? this.lastMoveEventInfo : Lr(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(m, v), x && x(m, v);
    }, !Il(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = gr(t), c = Lr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = Ve;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, ms(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = fr(qi(this.contextWindow, "pointermove", this.handlePointerMove, p), qi(this.contextWindow, "pointerup", this.handlePointerUp, p), qi(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (qu.has(i.overflowX) || qu.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    s.x === 0 && s.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += s.x, this.lastMoveEventInfo.point.y += s.y) : this.history.length > 0 && (this.history[0].x -= s.x, this.history[0].y -= s.y), this.scrollPositions.set(t, r), ce.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), qt(this.updatePoint);
  }
}
function Lr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Ku(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ms({ point: e }, t) {
  return {
    point: e,
    delta: Ku(e, Kp(t)),
    offset: Ku(e, qb(t)),
    velocity: Kb(t, 0.1)
  };
}
function qb(e) {
  return e[0];
}
function Kp(e) {
  return e[e.length - 1];
}
function Kb(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Kp(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ lt(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ lt(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ ft(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function Yb(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? ue(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? ue(n, e, i.max) : Math.min(e, n)), e;
}
function Yu(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Xb(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Yu(e.x, n, r),
    y: Yu(e.y, t, i)
  };
}
function Xu(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Zb(e, t) {
  return {
    x: Xu(e.x, t.x),
    y: Xu(e.y, t.y)
  };
}
function Qb(e, t) {
  let n = 0.5;
  const i = Je(e), r = Je(t);
  return r > i ? n = /* @__PURE__ */ wi(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ wi(e.min, e.max - r, t.min)), Et(0, 1, n);
}
function Jb(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Ma = 0.35;
function e2(e = Ma) {
  return e === !1 ? e = 0 : e === !0 && (e = Ma), {
    x: Zu(e, "left", "right"),
    y: Zu(e, "top", "bottom")
  };
}
function Zu(e, t, n) {
  return {
    min: Qu(e, t),
    max: Qu(e, n)
  };
}
function Qu(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const t2 = /* @__PURE__ */ new WeakMap();
class n2 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Ie(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(gr(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = Wx(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Dt((x) => {
        let b = this.getAxisMotionValue(x).get() || 0;
        if (Vt.test(b)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[x];
            k && (b = Je(k) * (parseFloat(b) / 100));
          }
        }
        this.originPoint[x] = b;
      }), g && ce.update(() => g(d, f), !1, !0), ya(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: x } = f;
      if (m && this.currentDirection === null) {
        this.currentDirection = r2(x), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, x), this.updateAxis("y", f.point, x), this.visualElement.render(), y && ce.update(() => y(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new qp(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Gp(this.visualElement),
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
    a && ce.postRender(() => a(i, r));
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
    if (!i || !Rr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = Yb(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Qn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Xb(i.layoutBox, t) : this.constraints = !1, this.elastic = e2(n), r !== this.constraints && !Qn(t) && i && this.constraints && !this.hasMutatedConstraints && Dt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Jb(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Qn(t))
      return !1;
    const i = t.current;
    pt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = Ox(i, r.root, this.visualElement.getTransformPagePoint());
    let o = Zb(r.layout.layoutBox, s);
    if (n) {
      const a = n(Rx(o));
      this.hasMutatedConstraints = !!a, a && (o = up(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Dt((u) => {
      if (!Rr(u, n, this.currentDirection))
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
    return ya(this.visualElement, t), i.start(Fo(t, i, 0, n, this.visualElement, !1));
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
      if (!Rr(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, s = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: o, max: a } = r.layout.layoutBox[n], l = s.get() || 0;
        s.set(t[n] - ue(o, a, 0.5) + l);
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
    if (!Qn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Dt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Qb({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Dt((o) => {
      if (!Rr(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(ue(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    t2.set(this.visualElement, this);
    const t = this.visualElement.current, n = qi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, p = f !== t && Kx(f);
      u && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Qn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = i2(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ce.read(r);
    const a = tr(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (Dt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = Ma, dragMomentum: a = !0 } = t;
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
function Ju(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function i2(e, t, n) {
  const i = fu(e, Ju(n)), r = fu(t, Ju(n));
  return () => {
    i(), r();
  };
}
function Rr(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function r2(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class o2 extends hn {
  constructor(t) {
    super(t), this.removeGroupControls = Nt, this.removeListeners = Nt, this.controls = new n2(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Nt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const gs = (e) => (t, n) => {
  e && ce.update(() => e(t, n), !1, !0);
};
class s2 extends hn {
  constructor() {
    super(...arguments), this.removePointerDownListener = Nt;
  }
  onPointerDown(t) {
    this.session = new qp(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Gp(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: gs(t),
      onStart: gs(n),
      onMove: gs(i),
      onEnd: (s, o) => {
        delete this.session, r && ce.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = qi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let ys = !1;
class a2 extends cg {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), ys && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), to.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), ys = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ce.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Rl.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    ys = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Yp(e) {
  const [t, n] = zl(), i = Pe(nl);
  return h(a2, { ...e, layoutGroup: i, switchLayoutGroup: Pe(Up), isPresent: t, safeToRemove: n });
}
const l2 = {
  pan: {
    Feature: s2
  },
  drag: {
    Feature: o2,
    ProjectionNode: zp,
    MeasureLayout: Yp
  }
};
function ed(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ce.postRender(() => s(t, gr(t)));
}
class c2 extends hn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Ux(t, (n, i) => (ed(this.node, i, "Start"), (r) => ed(this.node, r, "End"))));
  }
  unmount() {
  }
}
class u2 extends hn {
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
    this.unmount = fr(tr(this.node.current, "focus", () => this.onFocus()), tr(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function td(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ce.postRender(() => s(t, gr(t)));
}
class d2 extends hn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Xx(t, (r, s) => (td(this.node, s, "Start"), (o, { success: a }) => td(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Sa = /* @__PURE__ */ new WeakMap(), xs = /* @__PURE__ */ new WeakMap(), f2 = (e) => {
  const t = Sa.get(e.target);
  t && t(e);
}, h2 = (e) => {
  e.forEach(f2);
};
function p2({ root: e, ...t }) {
  const n = e || document;
  xs.has(n) || xs.set(n, {});
  const i = xs.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(h2, { root: e, ...t })), i[r];
}
function m2(e, t, n) {
  const i = p2(t);
  return Sa.set(e, n), i.observe(e), () => {
    Sa.delete(e), i.unobserve(e);
  };
}
const g2 = {
  some: 0,
  all: 1
};
class y2 extends hn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : g2[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = m2(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(x2(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function x2({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const w2 = {
  inView: {
    Feature: y2
  },
  tap: {
    Feature: d2
  },
  focus: {
    Feature: u2
  },
  hover: {
    Feature: c2
  }
}, b2 = {
  layout: {
    ProjectionNode: zp,
    MeasureLayout: Yp
  }
}, v2 = {
  ...Ub,
  ...w2,
  ...l2,
  ...b2
}, k2 = /* @__PURE__ */ $b(v2, Bb);
function So(e) {
  const t = ur(() => Kt(e)), { isStatic: n } = Pe(Bo);
  if (n) {
    const [, i] = z(e);
    $(() => t.on("change", i), []);
  }
  return t;
}
function Xp(e, t) {
  const n = So(t()), i = () => n.set(t());
  return i(), Xi(() => {
    const r = () => ce.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), qt(i);
    };
  }), n;
}
function M2(e) {
  Ui.current = [], e();
  const t = Xp(Ui.current, e);
  return Ui.current = void 0, t;
}
function no(e, t, n, i) {
  if (typeof e == "function")
    return M2(e);
  const s = typeof t == "function" ? t : sw(t, n, i), o = Array.isArray(e) ? nd(e, s) : nd([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function nd(e, t) {
  const n = ur(() => []);
  return Xp(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function Me() {
  !Ol.current && wp();
  const [e] = z(bo.current);
  return process.env.NODE_ENV !== "production" && Vo(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function jl(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Zp(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && jl(t) ? Cl(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function S2(e, t, n) {
  return e * (t + 1) + n * t;
}
function id(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function A2(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Fn(e, r), i--);
  }
}
function T2(e, t, n, i, r, s) {
  A2(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: ue(r, s, i[o]),
      easing: /* @__PURE__ */ wh(n, o)
    });
}
function C2(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function N2(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const P2 = "easeInOut", ws = 20;
function E2(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, id(d, m.at, u, c));
      continue;
    }
    let [g, y, x = {}] = m;
    x.at !== void 0 && (d = id(d, x.at, u, c));
    let b = 0;
    const v = (k, A, E, C = 0, N = 0) => {
      const M = D2(k), { delay: T = 0, times: I = Fh(M), type: F = t.type || "keyframes", repeat: O, repeatType: re, repeatDelay: J = 0, ...B } = A;
      let { ease: U = t.ease || "easeOut", duration: _ } = A;
      const X = typeof T == "function" ? T(C, N) : T, oe = M.length, Se = vl(F) ? F : r?.[F || "keyframes"];
      if (oe <= 2 && Se) {
        let se = 100;
        if (oe === 2 && I2(M)) {
          const Mt = M[1] - M[0];
          se = Math.abs(Mt);
        }
        const Ae = {
          ...t,
          ...B
        };
        _ !== void 0 && (Ae.duration = /* @__PURE__ */ lt(_));
        const ye = Lh(Ae, se, Se);
        U = ye.ease, _ = ye.duration;
      }
      _ ?? (_ = s);
      const te = d + X;
      I.length === 1 && I[0] === 0 && (I[1] = 1);
      const mt = I.length - M.length;
      if (mt > 0 && Oh(I, mt), M.length === 1 && M.unshift(null), O && jn(O < ws, `Sequence segments can't repeat ${O} times — ignoring repeat option. Use a value below ${ws} or apply repeat at the sequence level instead.`), O && O < ws) {
        const se = _ > 0 ? J / _ : 0;
        _ = S2(_, O, J);
        const Ae = [...M], ye = [...I];
        U = Array.isArray(U) ? [...U] : [U];
        const Mt = [...U], ut = re === "reverse" || re === "mirror";
        let Un = Ae, pn = Mt;
        ut && (Un = [...Ae].reverse(), re === "reverse" && (pn = [...Mt].reverse().map((tt) => typeof tt == "function" ? /* @__PURE__ */ al(tt) : tt)));
        for (let tt = 0; tt < O; tt++) {
          const Bt = ut && tt % 2 === 0, Hn = Bt ? Un : Ae, Mr = Bt ? pn : Mt, Sr = (tt + 1) * (1 + se);
          se > 0 && (M.push(M[M.length - 1]), I.push(Sr), U.push("linear")), M.push(...Hn);
          for (let Jt = 0; Jt < Hn.length; Jt++)
            I.push(ye[Jt] + Sr), U.push(Jt === 0 ? "linear" : /* @__PURE__ */ wh(Mr, Jt - 1));
        }
        C2(I, O, se);
      }
      const _n = te + _;
      T2(E, M, U, I, te, _n), b = Math.max(X + _, b), f = Math.max(_n, f);
    };
    if (ze(g)) {
      const k = rd(g, a);
      v(y, x, od("default", k));
    } else {
      const k = Zp(g, y, i, l), A = k.length;
      for (let E = 0; E < A; E++) {
        y = y, x = x;
        const C = k[E], N = rd(C, a);
        for (const M in y)
          v(y[M], L2(x, M), od(M, N), E, A);
      }
    }
    u = d, d += b;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const y = p[g];
      y.sort(N2);
      const x = [], b = [], v = [];
      for (let C = 0; C < y.length; C++) {
        const { at: N, value: M, easing: T } = y[C];
        x.push(M), b.push(/* @__PURE__ */ wi(0, f, N)), v.push(T || "easeOut");
      }
      b[0] !== 0 && (b.unshift(0), x.unshift(x[0]), v.unshift(P2)), b[b.length - 1] !== 1 && (b.push(1), x.push(null)), o.has(m) || o.set(m, {
        keyframes: {},
        transition: {}
      });
      const k = o.get(m);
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
  }), o;
}
function rd(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function od(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function D2(e) {
  return Array.isArray(e) ? e : [e];
}
function L2(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const R2 = (e) => typeof e == "number", I2 = (e) => e.every(R2);
function V2(e, t) {
  return ze(e) || typeof e == "number" || typeof e == "string" && !jl(t);
}
function Qp(e, t, n, i) {
  const r = [];
  if (V2(e, t))
    r.push(Ip(e, jl(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Zp(e, t, i), o = s.length;
    pt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...Bx(l, t, c, yp.get(l))) : r.push(...sp(px(l) ?? jx, l, t, c));
    }
  }
  return r;
}
function O2(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Kt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return E2(r, t, n, { spring: Ji }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Qp(l, o, a));
  }), i;
}
function F2(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function z2(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), F2(s)) {
      const { onComplete: f, ...p } = o || {};
      typeof f == "function" && (c = f), l = O2(s, { ...u, ...p }, t);
    } else {
      const { onComplete: f, ...p } = a || {};
      typeof f == "function" && (c = f), l = Qp(s, o, { ...u, ...p }, t);
    }
    const d = new By(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      Fn(t.animations, d);
    })), d;
  }
  return r;
}
const mi = Object.assign(z2(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: hx,
  removeEffect: rp
}), K = k2;
function Wl(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function UA(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Jp(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ti(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Jp(t);
}
function em(e, t = Date.now()) {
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
function Wo(e, t = !1) {
  if (e < 0) return `-${Wo(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function $2(e, t, n = 1) {
  return t === "in" ? `${Wo(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function tm(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Wo(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function HA(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function dt(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const B2 = typeof window > "u" ? $ : Ze, j2 = de.out;
function _l(e) {
  const t = V(null), [n, i] = z(0), [r, s] = z(!1), [o, a] = z(e), l = V(e);
  l.current !== e && (l.current = e, o && a(!1)), B2(() => {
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
  const c = Me();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: j2 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const W2 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Ao(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function _2({ startedAt: e, className: t }) {
  const [n, i] = z(() => Date.now());
  $(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: Ti(r) });
}
function nm({ open: e }) {
  const t = Me() === !0;
  return /* @__PURE__ */ h(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: de.out },
      children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
    }
  );
}
function im({ open: e, id: t, className: n, children: i }) {
  const r = _l(e);
  return /* @__PURE__ */ h(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function U2(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Ao(e, Date.now()))} seconds`;
  const n = Ao(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function rm({ step: e, defaultOpen: t }) {
  const [n, i] = z(t ?? e.status === "failed");
  $(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = kt(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(ee, { name: W2[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ h(_2, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Ti(Ao(e, Date.now())) }),
          c ? /* @__PURE__ */ h(nm, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: U2(e) })
        ]
      }
    ),
    /* @__PURE__ */ S(im, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function H2(e) {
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
function G2({ steps: e, defaultCollapsed: t }) {
  const [n, i] = z(!t), r = kt();
  $(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Ao(a, Date.now()), 0);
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
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ h(ee, { name: "dots" }) }),
          /* @__PURE__ */ S("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ S("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ h("span", { "aria-hidden": "true", children: "· " }),
            Ti(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(nm, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(im, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(rm, { step: o }, o.id)) })
  ] });
}
function q2({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: H2(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(G2, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(rm, { step: n.step }, n.step.id)
  ) });
}
function K2({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ S("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ S("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(ee, { name: "check" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ S("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(ee, { name: "xmark" }) }),
      /* @__PURE__ */ S("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ S("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ h("span", { className: G("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ h(ee, { name: "warning" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ h("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function Y2({ startedAt: e }) {
  const [t, n] = z(() => Date.now());
  return $(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(q, { children: Ti(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function GA({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Wl(e.revision) : null,
    n ? /* @__PURE__ */ h(Y2, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Jp(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ S("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ S("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : n ? null : /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(ee, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ S("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ S("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ h(q2, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(K2, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function sd(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const nr = Uo(/[A-Za-z]/), Ul = Uo(/[\dA-Za-z]/);
function X2(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function di(e) {
  return e !== null && e < -2;
}
function ct(e) {
  return e !== null && (e < 0 || e === 32);
}
function _t(e) {
  return e === -2 || e === -1 || e === 32;
}
const _o = Uo(new RegExp("\\p{P}|\\p{S}", "u")), zn = Uo(/\s/);
function Uo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Z2(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Ho = (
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
      return tv;
    if (typeof e == "function")
      return Go(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Q2(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        J2(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return ev(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Q2(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Ho(e[n]);
  return Go(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function J2(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Go(n);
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
function ev(e) {
  return Go(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Go(e) {
  return t;
  function t(n, i, r) {
    return !!(nv(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function tv() {
  return !0;
}
function nv(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const om = [], iv = !0, Ki = !1, Aa = "skip";
function sm(e, t, n, i) {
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
  const c = Ho(s), u = r ? 1 : -1;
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
      let b = om;
      if (a && x && (b = ad(a(f, m, p)), b[0] === Ki))
        return b;
      if ("children" in f && f.children) {
        const v = (
          /** @type {UnistParent} */
          f
        );
        if (v.children && b[0] !== Aa) {
          let k = (r ? -1 : v.children.length) + u;
          const A = [...m, v];
          for (; k > -1 && k < v.children.length; ) {
            const E = v.children[k], C = d(E, k, A)();
            if (C[0] === Ki)
              return C;
            k = typeof C[1] == "number" ? C[1] : k + u;
          }
        }
      }
      if (l && x) {
        const v = ad(l(f, m, p));
        if (v[0] === Aa)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === Ki || typeof v[1] == "number")
          return v;
      }
      return b;
    }
  }
}
function ad(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [iv, e] : e == null ? om : [e];
}
function rv(e, t, n) {
  const r = Ho((n || {}).ignore || []), s = ov(t);
  let o = -1;
  for (; ++o < s.length; )
    sm(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Aa;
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
function ov(e) {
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
    t.push([sv(r[0]), av(r[1])]);
  }
  return t;
}
function sv(e) {
  return typeof e == "string" ? new RegExp(Z2(e), "g") : e;
}
function av(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const bs = "phrasing", vs = ["autolink", "link", "image", "label"];
function lv() {
  return {
    transforms: [mv],
    enter: {
      literalAutolink: uv,
      literalAutolinkEmail: ks,
      literalAutolinkHttp: ks,
      literalAutolinkWww: ks
    },
    exit: {
      literalAutolink: pv,
      literalAutolinkEmail: hv,
      literalAutolinkHttp: dv,
      literalAutolinkWww: fv
    }
  };
}
function cv() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: bs,
        notInConstruct: vs
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: bs,
        notInConstruct: vs
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: bs,
        notInConstruct: vs
      }
    ]
  };
}
function uv(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function ks(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function dv(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function fv(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function hv(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function pv(e) {
  this.exit(e);
}
function mv(e) {
  rv(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, gv],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, yv]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function gv(e, t, n, i, r) {
  let s = "";
  if (!am(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !xv(n)))
    return !1;
  const o = wv(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function yv(e, t, n, i) {
  return (
    // Not an expected previous character.
    !am(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function xv(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function wv(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = sd(e, "(");
  let s = sd(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function am(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || zn(n) || _o(n)) && (!t || n !== 47);
}
function yr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
lm.peek = Nv;
function bv() {
  this.buffer();
}
function vv(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function kv() {
  this.buffer();
}
function Mv(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Sv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = yr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Av(e) {
  this.exit(e);
}
function Tv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = yr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Cv(e) {
  this.exit(e);
}
function Nv() {
  return "[";
}
function lm(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function Pv() {
  return {
    enter: {
      gfmFootnoteCallString: bv,
      gfmFootnoteCall: vv,
      gfmFootnoteDefinitionLabelString: kv,
      gfmFootnoteDefinition: Mv
    },
    exit: {
      gfmFootnoteCallString: Sv,
      gfmFootnoteCall: Av,
      gfmFootnoteDefinitionLabelString: Tv,
      gfmFootnoteDefinition: Cv
    }
  };
}
function Ev(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: lm },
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
        t ? cm : Dv
      )
    )), c(), l;
  }
}
function Dv(e, t, n) {
  return t === 0 ? e : cm(e, t, n);
}
function cm(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Lv = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Hl.attention = Fv;
Hl.peek = zv;
function Rv() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Vv },
    exit: { strikethrough: Ov }
  };
}
function Iv() {
  return {
    handlers: { delete: Hl },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Lv
      }
    ]
  };
}
function Vv(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Ov(e) {
  this.exit(e);
}
function Hl(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function Fv() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function zv() {
  return "~";
}
function $v(e) {
  return e.length;
}
function Bv(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || $v, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], y = [];
    let x = -1;
    for (e[u].length > c && (c = e[u].length); ++x < e[u].length; ) {
      const b = jv(e[u][x]);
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
      s[d] = ld(i[d]);
  else {
    const g = ld(i);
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
        const E = l[d] - (y[d] || 0), C = s[d];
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
function jv(e) {
  return e == null ? "" : String(e);
}
function ld(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Wv(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    _v
  );
  return r(), o;
}
function _v(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Uv(e, t) {
  return cd(e, t.inConstruct, !0) && !cd(e, t.notInConstruct, !1);
}
function cd(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function ud(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Uv(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Hv(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function Gv(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function qv(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Kv(e, t, n, i) {
  const r = qv(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (Gv(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, Yv);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Hv(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function Yv(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Gl(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Xv(e, t, n, i) {
  const r = Gl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function Zv(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function ir(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function To(e) {
  if (e === null || ct(e) || zn(e))
    return 1;
  if (_o(e))
    return 2;
}
function Co(e, t, n) {
  const i = To(e), r = To(t);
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
um.peek = Qv;
function um(e, t, n, i) {
  const r = Zv(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Co(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = ir(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Co(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + ir(d));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function Qv(e, t, n) {
  return n.options.emphasis || "*";
}
function dm(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), sm(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const Jv = {};
function ql(e, t) {
  const n = Jv, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return fm(e, i, r);
}
function fm(e, t, n) {
  if (e5(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return dd(e.children, t, n);
  }
  return Array.isArray(e) ? dd(e, t, n) : "";
}
function dd(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = fm(e[r], t, n);
  return i.join("");
}
function e5(e) {
  return !!(e && typeof e == "object");
}
function t5(e, t) {
  let n = !1;
  return dm(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Ki;
  }), !!((!e.depth || e.depth < 3) && ql(e) && (t.options.setext || n));
}
function n5(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (t5(e, n)) {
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
  return /^[\t ]/.test(c) && (c = ir(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
hm.peek = i5;
function hm(e) {
  return e.value || "";
}
function i5() {
  return "<";
}
pm.peek = r5;
function pm(e, t, n, i) {
  const r = Gl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function r5() {
  return "!";
}
mm.peek = o5;
function mm(e, t, n, i) {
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
function o5() {
  return "!";
}
gm.peek = s5;
function gm(e, t, n) {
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
function s5() {
  return "`";
}
function ym(e, t) {
  const n = ql(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
xm.peek = a5;
function xm(e, t, n, i) {
  const r = Gl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (ym(e, n)) {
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
function a5(e, t, n) {
  return ym(e, n) ? "<" : "[";
}
wm.peek = l5;
function wm(e, t, n, i) {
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
function l5() {
  return "[";
}
function Kl(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function c5(e) {
  const t = Kl(e), n = e.options.bulletOther;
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
function u5(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function bm(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function d5(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? u5(n) : Kl(n);
  const a = e.ordered ? o === "." ? ")" : "." : c5(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), bm(n) === o && u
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
function f5(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function h5(e, t, n, i) {
  const r = f5(n);
  let s = n.bulletCurrent || Kl(n);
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
function p5(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const m5 = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Ho([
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
function g5(e, t, n, i) {
  return (e.children.some(function(o) {
    return m5(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function y5(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
vm.peek = x5;
function vm(e, t, n, i) {
  const r = y5(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = Co(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = ir(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Co(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + ir(d));
  const p = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function x5(e, t, n) {
  return n.options.strong || "*";
}
function w5(e, t, n, i) {
  return n.safe(e.value, i);
}
function b5(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function v5(e, t, n) {
  const i = (bm(n) + (n.options.ruleSpaces ? " " : "")).repeat(b5(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ta = {
  blockquote: Wv,
  break: ud,
  code: Kv,
  definition: Xv,
  emphasis: um,
  hardBreak: ud,
  heading: n5,
  html: hm,
  image: pm,
  imageReference: mm,
  inlineCode: gm,
  link: xm,
  linkReference: wm,
  list: d5,
  listItem: h5,
  paragraph: p5,
  root: g5,
  strong: vm,
  text: w5,
  thematicBreak: v5
};
function k5() {
  return {
    enter: {
      table: M5,
      tableData: fd,
      tableHeader: fd,
      tableRow: A5
    },
    exit: {
      codeText: T5,
      table: S5,
      tableData: Ms,
      tableHeader: Ms,
      tableRow: Ms
    }
  };
}
function M5(e) {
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
function S5(e) {
  this.exit(e), this.data.inTable = void 0;
}
function A5(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Ms(e) {
  this.exit(e);
}
function fd(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function T5(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, C5));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function C5(e, t) {
  return t === "|" ? t : e;
}
function N5(e) {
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
    join: [P5],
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
    return Bv(p, {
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
    const y = Ta.inlineCode(p, m, g);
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
function P5(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && E5(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function E5(e, t) {
  let n = !1;
  return dm(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Ki;
  }), !!((!e.depth || e.depth < 3) && ql(e) && (t.options.setext || n));
}
function D5() {
  return {
    exit: {
      taskListCheckValueChecked: hd,
      taskListCheckValueUnchecked: hd,
      paragraph: R5
    }
  };
}
function L5() {
  return {
    handlers: { paragraph: I5 },
    join: [V5]
  };
}
function hd(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function R5(e) {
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
function I5(e, t, n, i) {
  if (!t || t.type !== "listItem" || km(t) !== e)
    return Ta.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Ta.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function V5(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = km(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function km(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function O5() {
  return [
    lv(),
    Pv(),
    Rv(),
    k5(),
    D5()
  ];
}
function F5(e) {
  return {
    extensions: [
      cv(),
      Ev(e),
      Iv(),
      N5(e),
      L5()
    ]
  };
}
function io(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const pd = {}.hasOwnProperty;
function z5(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    $5(t, e[n]);
  return t;
}
function $5(e, t) {
  let n;
  for (n in t) {
    const r = (pd.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        pd.call(r, o) || (r[o] = []);
        const a = s[o];
        B5(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function B5(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  io(e, 0, 0, i);
}
const j5 = {
  tokenize: q5,
  partial: !0
}, Mm = {
  tokenize: K5,
  partial: !0
}, Sm = {
  tokenize: Y5,
  partial: !0
}, Am = {
  tokenize: X5,
  partial: !0
}, W5 = {
  tokenize: Z5,
  partial: !0
}, Tm = {
  name: "wwwAutolink",
  tokenize: H5,
  previous: Nm
}, Cm = {
  name: "protocolAutolink",
  tokenize: G5,
  previous: Pm
}, Qt = {
  name: "emailAutolink",
  tokenize: U5,
  previous: Em
}, $t = {};
function _5() {
  return {
    text: $t
  };
}
let vn = 48;
for (; vn < 123; )
  $t[vn] = Qt, vn++, vn === 58 ? vn = 65 : vn === 91 && (vn = 97);
$t[43] = Qt;
$t[45] = Qt;
$t[46] = Qt;
$t[95] = Qt;
$t[72] = [Qt, Cm];
$t[104] = [Qt, Cm];
$t[87] = [Qt, Tm];
$t[119] = [Qt, Tm];
function U5(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Ca(d) || !Em.call(i, i.previous) || Yl(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Ca(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(W5, u, c)(d) : d === 45 || d === 95 || Ul(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && nr(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function H5(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Nm.call(i, i.previous) || Yl(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(j5, e.attempt(Mm, e.attempt(Sm, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function G5(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && Pm.call(i, i.previous) && !Yl(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (nr(d) && r.length < 5)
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
    return d === null || X2(d) || ct(d) || zn(d) || _o(d) ? n(d) : e.attempt(Mm, e.attempt(Sm, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function q5(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function K5(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(Am, l, a)(c) : c === null || ct(c) || zn(c) || c !== 45 && _o(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function Y5(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Am, t, s)(o) : o === null || ct(o) || zn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function X5(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || ct(a) || zn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || ct(a) || zn(a) ? t(a) : i(a);
  }
  function s(a) {
    return nr(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : nr(a) ? (e.consume(a), o) : n(a);
  }
}
function Z5(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Ul(s) ? n(s) : t(s);
  }
}
function Nm(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || ct(e);
}
function Pm(e) {
  return !nr(e);
}
function Em(e) {
  return !(e === 47 || Ca(e));
}
function Ca(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Ul(e);
}
function Yl(e) {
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
function Q5(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Ut(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return _t(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return _t(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const J5 = {
  partial: !0,
  tokenize: ek
};
function ek(e, t, n) {
  return i;
  function i(s) {
    return _t(s) ? Ut(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || di(s) ? t(s) : n(s);
  }
}
const tk = {
  tokenize: ck,
  partial: !0
};
function nk() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: sk,
        continuation: {
          tokenize: ak
        },
        exit: lk
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: ok
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: ik,
        resolveTo: rk
      }
    }
  };
}
function ik(e, t, n) {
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
    const c = yr(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function rk(e, t) {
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
function ok(e, t, n) {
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
      d === null || d === 91 || ct(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(yr(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return ct(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function sk(e, t, n) {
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
      m === null || m === 91 || ct(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = yr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return ct(m) || (a = !0), o++, e.consume(m), m === 92 ? d : u;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, u) : u(m);
  }
  function f(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), Ut(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function ak(e, t, n) {
  return e.check(J5, t, e.attempt(tk, t, n));
}
function lk(e) {
  e.exit("gfmFootnoteDefinition");
}
function ck(e, t, n) {
  const i = this;
  return Ut(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function uk(e) {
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
            p && io(f, f.length, 0, Q5(p, o.slice(c + 1, l), a)), io(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), io(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
      const g = To(c);
      if (m === 126)
        return d > 1 ? l(m) : (o.consume(m), d++, p);
      if (d < 2 && !n) return l(m);
      const y = o.exit("strikethroughSequenceTemporary"), x = To(m);
      return y._open = !x || x === 2 && !!g, y._close = !g || g === 2 && !!x, a(m);
    }
  }
}
class dk {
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
    fk(this, t, n, i);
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
function fk(e, t, n, i) {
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
function hk(e, t) {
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
function pk() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: mk,
        resolveAll: gk
      }
    }
  };
}
function mk(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(T) {
    let I = i.events.length - 1;
    for (; I > -1; ) {
      const {
        type: re
      } = i.events[I][1];
      if (re === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      re === "linePrefix")
        I--;
      else
        break;
    }
    const F = I > -1 ? i.events[I][1].type : null, O = F === "tableHead" || F === "tableRow" ? E : l;
    return O === E && i.parser.lazy[i.now().line] ? n(T) : O(T);
  }
  function l(T) {
    return e.enter("tableHead"), e.enter("tableRow"), c(T);
  }
  function c(T) {
    return T === 124 || (o = !0, s += 1), u(T);
  }
  function u(T) {
    return T === null ? n(T) : di(T) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), p) : n(T) : _t(T) ? Ut(e, u, "whitespace")(T) : (s += 1, o && (o = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(T)));
  }
  function d(T) {
    return T === null || T === 124 || ct(T) ? (e.exit("data"), u(T)) : (e.consume(T), T === 92 ? f : d);
  }
  function f(T) {
    return T === 92 || T === 124 ? (e.consume(T), d) : d(T);
  }
  function p(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), o = !1, _t(T) ? Ut(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : m(T));
  }
  function m(T) {
    return T === 45 || T === 58 ? y(T) : T === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : A(T);
  }
  function g(T) {
    return _t(T) ? Ut(e, y, "whitespace")(T) : y(T);
  }
  function y(T) {
    return T === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), x) : T === 45 ? (s += 1, x(T)) : T === null || di(T) ? k(T) : A(T);
  }
  function x(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), b(T)) : A(T);
  }
  function b(T) {
    return T === 45 ? (e.consume(T), b) : T === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(T));
  }
  function v(T) {
    return _t(T) ? Ut(e, k, "whitespace")(T) : k(T);
  }
  function k(T) {
    return T === 124 ? m(T) : T === null || di(T) ? !o || r !== s ? A(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : A(T);
  }
  function A(T) {
    return n(T);
  }
  function E(T) {
    return e.enter("tableRow"), C(T);
  }
  function C(T) {
    return T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), C) : T === null || di(T) ? (e.exit("tableRow"), t(T)) : _t(T) ? Ut(e, C, "whitespace")(T) : (e.enter("data"), N(T));
  }
  function N(T) {
    return T === null || T === 124 || ct(T) ? (e.exit("data"), C(T)) : (e.consume(T), T === 92 ? M : N);
  }
  function M(T) {
    return T === 92 || T === 124 ? (e.consume(T), N) : N(T);
  }
}
function gk(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new dk();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (md(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, f.add(n, 0, [["enter", u, t]])), r = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = Ir(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = Ir(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = Ir(f, t, s, r, n, d)) : o[1] !== 0 && (d = Ir(f, t, o, r, n, d)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && md(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = hk(t.events, n));
  }
  return e;
}
function Ir(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, Jn(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = Jn(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = Jn(t.events, n[2]), u = Jn(t.events, n[3]), d = {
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
  return r !== void 0 && (s.end = Object.assign({}, Jn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function md(e, t, n, i, r) {
  const s = [], o = Jn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Jn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const yk = {
  name: "tasklistCheck",
  tokenize: wk
};
function xk() {
  return {
    text: {
      91: yk
    }
  };
}
function wk(e, t, n) {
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
    return ct(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return di(l) ? t(l) : _t(l) ? e.check({
      tokenize: bk
    }, t, n)(l) : n(l);
  }
}
function bk(e, t, n) {
  return Ut(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function vk(e) {
  return z5([
    _5(),
    nk(),
    uk(e),
    pk(),
    xk()
  ]);
}
const kk = {};
function Mk(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || kk, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(vk(n)), s.push(O5()), o.push(F5(n));
}
const Sk = ["img"], Ak = Xt(() => {
});
function Tk({ number: e, children: t }) {
  const n = Pe(Ak)(e);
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
const Na = "#message-", Ck = (e) => e?.startsWith(Na) ? Number(e.slice(Na.length)) : void 0;
function Nk() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: Na + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
    })));
  };
  return e;
}
const Pk = {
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
    const n = Ck(t.href);
    return n ? /* @__PURE__ */ h(Tk, { number: n, children: t.children }) : /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t });
  }
}, Ek = [Mk, Nk];
function qA({ content: e, streaming: t = !1 }) {
  const n = Pt(
    () => /* @__PURE__ */ h(
      ug,
      {
        skipHtml: !0,
        remarkPlugins: Ek,
        disallowedElements: Sk,
        components: Pk,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: G(t && "md-streaming"), children: n });
}
const Dk = Xt(void 0), Lk = () => Pe(Dk);
function qo() {
  const e = Lk();
  return (t, n = 3) => $2(t, e, n);
}
const Rk = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Ik(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Vk({ children: e }) {
  return /* @__PURE__ */ S("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function KA({ spec: e }) {
  const t = qo();
  return /* @__PURE__ */ S("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ S("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ h(ee, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ S("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ h("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((n) => {
        const i = n.drawing;
        if (i) return /* @__PURE__ */ S("div", { children: [
          /* @__PURE__ */ S("dt", { className: "sr-only", children: [
            dt(n.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ S("details", { className: "group", children: [
            /* @__PURE__ */ S("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: dt(n.name) }),
              /* @__PURE__ */ h("span", { className: "mono-value text-ink", children: t(n.value_mm) }),
              /* @__PURE__ */ S("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                i.page,
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ h(ee, { name: "chevron-down" }) })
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
                dt(i.view),
                " view · ",
                i.label,
                i.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, n.name);
        const r = Ik(n);
        return /* @__PURE__ */ S(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: n.provisional ? `${n.how} · a best guess until it is measured` : n.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: dt(n.name) }),
              /* @__PURE__ */ S("dd", { className: "mono-value text-ink", children: [
                n.provisional ? "~" : "",
                t(n.value_mm)
              ] }),
              /* @__PURE__ */ h("dd", { className: r === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Rk[r] })
            ]
          },
          n.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(Vk, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((n, i) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: n.criterion }, i)) })
      ] }) : null
    ] })
  ] });
}
function Ok(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function YA({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = Ok(e), c = qo(), u = e.provisional && n;
  return /* @__PURE__ */ S("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ S("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ h(ee, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ S("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: dt(e.name) }),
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
function XA(e) {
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
function ZA({ designs: e, onChoose: t }) {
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
const Fk = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, zk = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Re = Ha(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ S(
    "button",
    {
      ref: c,
      type: a,
      className: G(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        Fk[t],
        t !== "accent" && "disabled:opacity-50",
        zk[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ h(ee, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ h(ee, { name: r }) : null
      ]
    }
  );
});
function Ko({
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
        /* @__PURE__ */ h(ee, { name: e }),
        /* @__PURE__ */ h("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const $k = de.out;
function Pa({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: s = !1,
  className: o
}) {
  const a = kt(), l = Me(), c = V([]), [u, d] = z(null), f = e.findIndex((x) => x.value === n), p = f < 0 && n ? 0 : f, m = u ?? Math.max(p, 0), g = (x) => {
    const b = (x + e.length) % e.length;
    c.current[b]?.focus();
  }, y = (x) => {
    x !== n && (xi("toggle"), i(x));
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
                transition: { duration: l ? 0 : Q.settle, ease: $k },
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
const Bk = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], jk = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function QA(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function JA({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const r = qo(), [s, o] = z(""), [a, l] = z(null), [c, u] = z(""), [d, f] = z(null), [p, m] = z(null), g = e.filter((C) => C.state !== "open"), y = e.find((C) => C.state === "open"), [x, b] = z(y?.id);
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
  }, E = (C) => {
    C.preventDefault(), s.trim() && A({ size: s.trim(), unit: v, how: c || void 0 });
  };
  return /* @__PURE__ */ S("section", { "aria-label": `Size needed: ${dt(y.name)}`, className: "flex flex-col gap-3", children: [
    g.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: g.map((C) => /* @__PURE__ */ S("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: dt(C.name) }),
      /* @__PURE__ */ S("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        r(C.value_mm ?? 0)
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ S("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ S("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: dt(y.name) }),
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
              "aria-label": `Skip ${dt(y.name)}`,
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
          y.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${y.diagram}`, alt: `Where to measure ${dt(y.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: y.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: y.why })
        ] }),
        t ? /* @__PURE__ */ S(q, { children: [
          /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ S("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ h(
                "input",
                {
                  "aria-label": `${dt(y.name)} in ${v === "in" ? "inches" : "millimeters"}`,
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
              /* @__PURE__ */ h(Pa, { label: "Unit", options: Bk, value: v, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ h("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ h(Pa, { label: "Measured with", options: jk, value: c, onValueChange: u }),
          /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(Re, { type: "submit", variant: "accent", size: "md", disabled: k || !s.trim(), children: "Use this size" }),
            /* @__PURE__ */ S("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ S(Re, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                A({ guess: !0 });
              }, children: [
                "I don't know, use ",
                r(y.guess_mm)
              ] }),
              n ? /* @__PURE__ */ h(Re, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(y), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, y.id)
  ] });
}
const e7 = "3D printer";
function t7(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const an = 16732720, Xl = 7306123, No = 14015200, gd = 0.3, Ss = 0.01;
function Wk(e, t) {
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
function _k(e) {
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
    const l = i.find((c) => c.part === o && (o || Math.abs(c.surface - a) <= Ss * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(s)) : i.push({ part: o, surface: a, places: [s] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((s, o) => r.set(s, o % 2 ? No : an));
  else if (i.length) {
    const s = Math.max(...i.map((u) => u.surface)), o = i.find((u) => u.surface >= s * (1 - Ss)), a = i.filter((u) => u !== o), l = Math.min(...a.map((u) => u.surface)), c = l < s * gd ? a.filter((u) => u.surface < s * gd) : a.filter((u) => u.surface <= l * (1 + Ss)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === o ? Xl : c.includes(u) ? an : No);
  }
  return e.map((s) => {
    const o = t(s);
    return o !== null && /^(part$|body-)/.test(s.paint) ? r.get(o) ?? null : null;
  });
}
const As = 120, Uk = 0.35, Hk = 0.25, Gk = 0.1, qk = 0.5;
function yd(e, [t, n, i]) {
  const r = Math.hypot(t, n), s = Math.hypot(r, i), o = new Float64Array(e.length);
  for (let a = 0; a < o.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    o[a] = (e[a + 1] * t - e[a] * n) / r, o[a + 1] = (e[a + 2] * r - l * i) / s, o[a + 2] = (l * r + e[a + 2] * i) / s;
  }
  return o;
}
const xd = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function wd(e, t, n) {
  const i = yd(e, n), r = yd(t, n), s = [], o = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = xd(i, c);
    u <= 0 || (s.push(c), o.push(a += u));
  }
  if (!s.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < As; c++) {
    for (; u < s.length - 1 && o[u] < (c + 0.5) / As * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const p = s[u], m = (b) => i[p + b] + d * (i[p + 3 + b] - i[p + b]) + f * (i[p + 6 + b] - i[p + b]), [g, y, x] = [m(0), m(1), m(2) + qk];
    for (let b = 0; b < r.length; b += 9) {
      const v = xd(r, b);
      if (Math.abs(v) < 1e-9) continue;
      const k = g - r[b], A = y - r[b + 1], E = (k * (r[b + 7] - r[b + 1]) - (r[b + 6] - r[b]) * A) / v, C = ((r[b + 3] - r[b]) * A - k * (r[b + 4] - r[b + 1])) / v;
      if (!(E < 0 || C < 0 || E + C > 1) && !(r[b + 2] + E * (r[b + 5] - r[b + 2]) + C * (r[b + 8] - r[b + 2]) <= x)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / As;
}
function Kk(e, t, n) {
  const i = wd(e, t, n);
  if (i >= Uk) return n;
  const [r, s, o] = n, a = [n, [-r, s, o], [-r, -s, o], [r, -s, o]], l = [i, ...a.slice(1).map((u) => wd(e, t, u))], c = Math.max(...l);
  return c < i + Hk ? n : a[l.findIndex((u) => u >= c - Gk)];
}
const Ts = 1e4, bd = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), vd = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function Dm(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Ee.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = bd(n.count);
  for (let A = 0; A < n.count; A++) {
    const E = a[A] = Math.round(n.getX(A) * Ts), C = l[A] = Math.round(n.getY(A) * Ts), N = c[A] = Math.round(n.getZ(A) * Ts);
    let M = vd(E, C, N) & u.length - 1;
    for (; u[M] >= 0; M = M + 1 & u.length - 1) {
      const T = u[M];
      if (a[T] === E && l[T] === C && c[T] === N) break;
    }
    u[M] < 0 && (u[M] = A), o[A] = u[M];
  }
  const d = bd(r), f = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const x = (A, E) => {
    let C = vd(o[A], o[E], 0) & d.length - 1;
    for (; d[C] >= 0; C = C + 1 & d.length - 1) {
      const N = d[C];
      if (o[f[N]] === o[A] && o[p[N]] === o[E]) break;
    }
    return C;
  }, b = [], v = (A, E) => b.push(n.getX(A), n.getY(A), n.getZ(A), n.getX(E), n.getY(E), n.getZ(E)), k = [0, 0, 0];
  for (let A = 0; A + 2 < r; A += 3) {
    for (let X = 0; X < 3; X++) k[X] = i ? i.getX(A + X) : A + X;
    const [E, C, N] = k;
    if (o[E] === o[C] || o[C] === o[N] || o[N] === o[E]) continue;
    const [M, T, I] = [n.getX(N) - n.getX(C), n.getY(N) - n.getY(C), n.getZ(N) - n.getZ(C)], [F, O, re] = [n.getX(E) - n.getX(C), n.getY(E) - n.getY(C), n.getZ(E) - n.getZ(C)];
    let [J, B, U] = [T * re - I * O, I * F - M * re, M * O - T * F];
    const _ = Math.sqrt(J * J + B * B + U * U);
    _ > 0 && ([J, B, U] = [J / _, B / _, U / _]);
    for (let X = 0; X < 3; X++) {
      const [oe, Se] = [k[X], k[(X + 1) % 3]], te = d[x(Se, oe)];
      if (te >= 0 && g[te]) {
        J * m[te * 3] + B * m[te * 3 + 1] + U * m[te * 3 + 2] <= s && v(oe, Se), g[te] = 0;
        continue;
      }
      const mt = x(oe, Se);
      d[mt] >= 0 || (d[mt] = y, f[y] = oe, p[y] = Se, m.set([J, B, U], y * 3), g[y++] = 1);
    }
  }
  for (let A = 0; A < y; A++) g[A] && v(f[A], p[A]);
  return new Float32Array(b);
}
const rr = 256, Yk = rr * 8, kd = /* @__PURE__ */ new WeakMap();
function Xk(e) {
  const t = kd.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (rr * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + rr * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return kd.set(e, r), r;
}
function Md(e, t, { origin: n, direction: i }) {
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
function Zk(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < Yk * 3) return le.prototype.raycast.call(this, e, t);
  const r = Xk(n), s = new dg().copy(e.ray).applyMatrix4(new st().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!Md(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && Md(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * rr * 3, count: (l / 6 + 1 - c) * rr * 3 }, le.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const _e = {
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
}, bi = () => zt() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: _e.stage, gridMinor: _e.gridMinor, gridMajor: _e.gridMajor, gridBorder: _e.gridBorder }, Qk = { fail: 0.4, warn: 0.38 }, Jk = 0.62, e3 = 25, Lm = (e, t) => e === "fail" ? t.fail : t.warn, Wi = (e, t) => {
  const n = new Ft();
  return n.setAttribute("position", new at(new Float32Array(e), 3)), new yi(n, t);
};
function t3([e, t], n = 10) {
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
  ], d = bi(), f = new ge();
  return f.add(
    Wi(a, new Rt({ color: d.gridMinor, toneMapped: !1 })),
    Wi(l, new Rt({ color: d.gridMajor, toneMapped: !1 })),
    Wi(u, new Rt({ color: d.gridBorder, toneMapped: !1 })),
    Wi(c, new Rt({ color: _e.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function n3(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = bi(), a = new ge(), l = [new Ne(o.gridMinor), new Ne(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: p } = l[u % 5 === 0 ? 1 : 0], m = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const y = [g * s, (g + 1) * s], x = y.map((b) => Ee.clamp((i - Math.hypot(m, b)) / (i - n), 0, 1));
      if (!(!x[0] && !x[1])) {
        f.push(m, y[0], 0, m, y[1], 0, y[0], m, 0, y[1], m, 0);
        for (const b of [...x, ...x]) p.push(d.r, d.g, d.b, b);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = Wi(u, new Rt({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new at(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function i3(e) {
  const t = new ge(), n = new De({ color: bi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new le(new cr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
function r3([e, t, n, i, r]) {
  const s = Math.max(r, 1), o = new le(new Ga(n - e, i - t, s), new De({ color: bi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return o.position.set((e + n) / 2, (t + i) / 2, s / 2), o;
}
const Vr = 1.2;
function o3(e) {
  const t = new le(
    new Ga(1, Vr, Vr),
    new De({ color: _e.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Vr * 2, Vr / 2), t;
}
const Rm = (e) => {
  const t = e.getSize(new D());
  return Math.max(t.x, t.y, t.z) || 10;
}, Sd = [0.8, 0.64], Im = new D(0.7, -0.75, 0.6), Vm = new D(-0.375, -0.927, 0.364), s3 = [0.84, 0.78];
function Om(e, t, n, i, r = Vm, s = s3) {
  xr(e, t, i, r), e.updateMatrixWorld();
  const o = [];
  for (const E of n) {
    if (!E.isMesh || !E.visible || E.name === "target") continue;
    const C = E.geometry.getAttribute("position"), N = Math.ceil(C.count / 600);
    for (let M = 0; M < C.count; M += N) o.push(E.localToWorld(new D().fromBufferAttribute(C, M)));
  }
  if (!o.length) return;
  const [a, l, c] = [0, 1, 2].map((E) => new D().setFromMatrixColumn(e.matrixWorld, E)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * s[0], u * s[1]], p = (E, C, N) => Math.max(...o.map((M) => N * M.dot(E) + C * M.dot(c))), [m, g, y, x] = [p(a, d, 1), p(a, d, -1), p(l, f, 1), p(l, f, -1)], b = (m - g) / 2, v = (y - x) / 2, k = Math.max((m + g) / 2 / d, (y + x) / 2 / f), A = i.getCenter(new D()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, b).addScaledVector(l, v).addScaledVector(c, A), e.position.copy(t.target).addScaledVector(c, k - A), t.update();
}
function xr(e, t, n, i = Im) {
  const r = n.getCenter(new D()), s = Rm(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new D().setFromMatrixColumn(e.matrixWorld, 0), l = new D().setFromMatrixColumn(e.matrixWorld, 1), c = new D().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new D();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const p = d.dot(c);
    u = Math.max(
      u,
      p + Math.abs(d.dot(a)) / (o * e.aspect * Sd[0]),
      p + Math.abs(d.dot(l)) / (o * Sd[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function a3(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Fm(e, t, n) {
  const i = Rm(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function zm(e, t) {
  return e.updateMatrixWorld(), new mg().setFromProjectionMatrix(
    new st().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const l3 = /^color-([0-9a-f]{6})-/, c3 = /^piece-\d+-1$/, u3 = /^hardware-(brass|steel|rubber|bulb)$/, wr = (e) => u3.test(e), xt = (e) => e === "context" || wr(e);
function d3(e) {
  const t = l3.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Ea = (e) => e.userData.color, f3 = 1.15, h3 = (e) => new dn().setPositions(Dm(e, e3)), Zl = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Ka).l < 0.2, p3 = 0.42;
function ro(e, t = p3) {
  const n = new Ne(e);
  return Zl(n) ? n.lerp(new Ne(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function m3(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: Wk(l.geometry, l.userData.placed) };
  }), s = _k(r), o = new ge(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const p = new On({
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
    const m = new le(f, p);
    m.raycast = Zk;
    for (const y of [].concat(c.material)) y.dispose();
    m.name = u, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), d && (m.userData.piece = d), c.userData.placed && (m.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), o.add(m);
    const g = (y) => {
      a.has(f) || a.set(f, h3(f)), m.add(new vt(a.get(f), new Ht({ color: y, linewidth: f3, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (wr(u)) {
      const y = u === "hardware-bulb", x = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      p.color.setHex(x), p.roughness = u === "hardware-rubber" ? 0.8 : 0.45, y ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(ro(x));
      const b = new le(
        f,
        new De({ color: x, transparent: !0, opacity: 0.35, depthFunc: Yf, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      b.renderOrder = 2, m.add(b);
    } else if (u === "context") {
      const y = Vn(c);
      y?.color ? p.color.set(y.color) : p.color.setHex(n.context), y && (m.userData.look = y), !y || y.clear ? (p.transparent = !0, p.opacity = y ? Td : y3) : m.castShadow = m.receiveShadow = !0, y?.clear && Cd(m), y && !c.userData.sculpted && g(ro(p.color.getHex(), y.clear ? x3 : w3)), p.side = wt;
    } else {
      const y = s[l], x = d3(u) ?? (u === "text" ? n.text : c3.test(u) ? n.pieceAlt : y ?? n.part);
      m.userData.color = x, p.color.setHex(x), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(ro(x)), Vn(c)?.clear && (m.userData.look = Vn(c), p.transparent = !0, p.opacity = Td, Cd(m));
    }
  }
  return o;
}
const Vn = (e) => e.userData.look, g3 = (e) => e.children.some((t) => t.name === "context" && !!Vn(t));
function Ad(e, t) {
  const n = e.children.filter((s) => s.isMesh && s.visible && s.name !== "target"), i = n.filter((s) => s.name === "context" && !Vn(s)?.clear);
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
  return new D(...Kk(r(n.filter((s) => s.name !== "context" && !Vn(s)?.clear)), r(i), [t.x, t.y, t.z]));
}
const y3 = 0.9, Td = 0.4, x3 = 0.3, w3 = 0.25;
function Cd(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const b3 = 0.16;
function Cs(e, t) {
  for (const n of vr(e)) {
    const { material: i } = n;
    i.transparent === t || Vn(n)?.clear || (i.transparent = t, i.opacity = t ? b3 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const br = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !xt(t.name));
function v3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of br(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function k3(e, t) {
  for (const n of br(e)) n.visible = !t.includes(n.userData.piece.index);
}
const or = (e, t) => br(e).filter((n) => n.visible && n.userData.piece.index === t), M3 = 0.06, S3 = 0.25, Or = 1e-3;
function A3(e, t) {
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
const T3 = (e, t) => e.lo[0] < t.hi[0] - Or && t.lo[0] < e.hi[0] - Or && e.lo[1] < t.hi[1] - Or && t.lo[1] < e.hi[1] - Or, Nd = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function $m(e, t, n = [0, 0, 1]) {
  const i = br(e), r = new D(...n).normalize(), s = new D().crossVectors(r, Math.abs(r.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), o = [s, new D().crossVectors(r, s), r], a = A3(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), d = M3 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, y], [x, b]) => y.lo[2] - b.lo[2] || Nd(b) - Nd(y) || g - x
  ), p = /* @__PURE__ */ new Map();
  for (const [g, y] of f) {
    let x = 0;
    for (const [b, v] of p) {
      const k = a.get(b);
      T3(y, k) && (x = Math.max(x, k.hi[2] + v + d - y.lo[2]));
    }
    p.set(g, x);
  }
  const m = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, x = a.get(y), b = [0, 1].map((v) => ((x.lo[v] + x.hi[v]) / 2 - m[v]) * S3);
    g.position.copy(o[0]).multiplyScalar(b[0]).addScaledVector(o[1], b[1]).addScaledVector(r, p.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Pd(e, t, n, i) {
  const s = t.intersectObjects(vr(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const C3 = 5592405, N3 = 0.75;
function P3(e, t) {
  for (const n of br(e)) {
    const i = !!t && n.userData.piece.part === t, r = n.userData.closed?.material;
    for (const s of [].concat(n.material, r ?? [])) s.emissive.setHex(i ? C3 : 0);
    for (const s of n.children) s instanceof vt && s.material.color.copy(ro(Ea(n), i ? N3 : void 0));
  }
}
const vr = (e) => e.children.filter((t) => t.isMesh && !xt(t.name) && t.name !== "target");
function E3(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Fe();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Fe();
  for (const a of vr(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new D()), s = new D(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Ct()) : new Ct();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Po(e, t = !1) {
  const n = new Fe(), i = new D();
  for (const r of vr(e)) {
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
const Ed = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: hg
};
function D3(e, t) {
  const n = new De({
    ...Ed,
    clippingPlanes: [t],
    side: fg,
    stencilFail: Qo,
    stencilZFail: Qo,
    stencilZPass: Qo
  }), i = new De({
    ...Ed,
    clippingPlanes: [t],
    side: pg,
    stencilFail: Jo,
    stencilZFail: Jo,
    stencilZPass: Jo
  });
  return [n, i].map((r) => new le(e.geometry, r));
}
function L3(e, t, n, i) {
  const r = new Ft();
  r.setAttribute("position", new at(new Float32Array(e), 3));
  const s = new De({
    color: Lm(t, i),
    transparent: !0,
    opacity: Qk[t],
    side: wt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new le(r, s);
}
function R3(e, t, n) {
  const i = new Ft();
  i.setAttribute("position", new at(new Float32Array(e), 3));
  const r = new yi(
    new qa(i, 1),
    new Rt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function I3(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new Ft();
  o.setAttribute("position", new at(new Float32Array(s), 3));
  const a = new ge(), l = new yi(o, new Rt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new yi(
    o,
    new Rt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new le(new Mi(1, 12, 8), new De({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Ns = { color: _e.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function V3(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new le(new Mi(1, 12, 8), new De({ ...Ns, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new vt(new dn().setPositions(l), new Ht({ ...Ns, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Ft();
  o.setAttribute("position", new at(e.slice(), 3));
  const a = new le(o, new De({ ...Ns, opacity: s, side: wt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function O3(e, t, n) {
  const i = new ge(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new vt(new dn().setPositions(a), new Ht({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, zt() ? 10135221 : 4871523, 1.75, 1), r(o, _e.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Ql(e[a].toArray(), "fail", n, _e));
  return i;
}
function F3(e, t, n, i) {
  const r = new ge();
  if (e.length === 0) return r;
  const s = new Mi(1, 12, 8), o = new De({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new le(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Ft();
    c.setAttribute("position", new at(new Float32Array([...a, ...l]), 3));
    const u = new yi(
      c,
      new Rt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Ql(e, t, n, i) {
  const r = new De({ color: Lm(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new le(new Mi(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const z3 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function ke(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), z3(n.material));
  });
}
function Da(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function Bm(e, t, n, i = new st()) {
  if ("axis" in e) {
    const r = new D(...e.origin);
    return i.makeRotationAxis(new D(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function $3(e, t) {
  const n = new st();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Da(t.track, i) : -1;
    t && r >= 0 ? Bm(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Yo(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function B3(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Yo) ? "mm" : "°";
}
function j3(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Yo(a)) {
    const l = a[0], c = a[a.length - 1], u = new D(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), p = new bt((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new bt(Math.min(260, s * 0.45), 0);
}
function W3(e, t) {
  const n = Dd(e, t.children.filter((i) => !xt(i.name)));
  return n.path.length ? n : Dd(e, t.children);
}
function Dd(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((p) => "axis" in e ? Da(e, p) >= 0 : Da(e, p) === o), l = a.flatMap((p) => {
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
      Yo(p) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((y, x) => x.distanceTo(c) > y.distanceTo(c) ? x : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((p, m) => u.clone().applyMatrix4(Bm(e, m, o))), f = d.reduce((p, m, g) => g ? p + m.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function _3(e, t, n, i) {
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
const U3 = (e) => "matrices" in e && e.matrices.every(Yo);
function H3({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = V({ handle: null, tag: null }), o = V(null), a = V(!1), [l, c] = z(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (b) => {
    s.current[x] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = U3(t), p = qo(), m = B3(t), g = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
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
          const k = _3(i(), b.frame, x.clientX - v.left + b.dx, x.clientY - v.top + b.dy);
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
const Jl = 5e3, Ps = 1e4, Es = /* @__PURE__ */ new WeakMap();
function Ci(e) {
  if (Es.has(e)) return Es.get(e);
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
  return Es.set(e, n), n;
}
function vi(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const Qe = (e, t) => new D(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function jm(e) {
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
function G3(e) {
  const t = e.length / 9;
  if (t > Jl) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let k = 0; k < t; k++) {
    const [A, E, C] = [Qe(e, k * 3), Qe(e, k * 3 + 1), Qe(e, k * 3 + 2)], N = E.sub(A).cross(C.sub(A));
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
    const A = Qe(e, k);
    u.push([A.dot(l), A.dot(c)]), d = Math.min(d, A.dot(o)), f = Math.max(f, A.dot(o));
  }
  const p = jm(u);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(u.map(([k, A]) => Math.round(Math.atan2(A - p.y, k - p.x) * 18e3 / Math.PI) / 100))].sort((k, A) => k - A);
  if (m.length < 4) return null;
  const g = m.map((k, A) => (m[(A + 1) % m.length] - k + 360) % 360 || 360).sort((k, A) => A - k), y = g[0] < 60 && g[0] < g[1] * 1.8, x = Qe(e, 0).add(Qe(e, 1)).add(Qe(e, 2)).divideScalar(3), b = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = x.sub(b);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: b, radius: p.r, hollow: n[0].dot(v) < 0, lo: d, hi: f, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function ki(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Jl ? null : G3(vi(e, t.faces[n]))), t.round.get(n);
}
const Wm = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, ot = (e) => [e.x, e.y, e.z], Tt = (e) => `${Math.round(e.x * Ps)},${Math.round(e.y * Ps)},${Math.round(e.z * Ps)}`;
function _m(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [Qe(e, n * 3), Qe(e, n * 3 + 1), Qe(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(Tt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function La([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function q3(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const p of f) n.set(Tt(p), [...n.get(Tt(p)) ?? [], f]);
  const i = (f, p) => {
    const m = (n.get(Tt(f)) ?? []).filter((x) => x !== p);
    if (m.length !== 1) return null;
    const [g, y] = m[0];
    return Tt(g) === Tt(f) ? [g, y] : [y, g];
  }, r = ([f, p]) => p.clone().sub(f).normalize(), s = (f, p) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(p))))) * 180 / Math.PI, o = ([f, p]) => f.distanceTo(p), a = ([f, p]) => [p, f], l = [t, a(t)].some((f) => {
    const p = i(f[1], t);
    return !!p && s(f, p) > 0.3 && s(f, p) < 25 && o(p) < o(f) * 3 && o(f) < o(p) * 3;
  }), c = (f) => {
    const p = [];
    let m = t, g = f;
    for (let y = 0; y < e.length; y++) {
      const x = (n.get(Tt(g[1])) ?? []).filter((k) => k !== m), b = i(g[1], m);
      if (!b || x[0] === t) break;
      const v = s(g, b);
      if (l ? v > 25 || o(b) > o(g) * 3 : v > 0.5) break;
      p.push(b[1]), m = x[0], g = b;
    }
    return p;
  }, u = c(t);
  return { points: l && u.length > 0 && Tt(u[u.length - 1]) === Tt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const ei = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...ot(e[n]), ...ot(t), ...ot(t)]) : [0, 1, 2].flatMap(() => ot(e[0]))), Ld = (e) => e[0].distanceTo(e[e.length - 1]);
function sr(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: ot(n.clone().applyMatrix4(e.matrix)), normal: ot(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (x) => ot(x.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: ei([n]) }), f = Ci(o);
  if (!f) return d();
  const p = f.of[t];
  if (p === void 0 || f.faces[p].length > Jl) return d();
  const m = vi(o, f.faces[p]);
  if (r > 0) {
    let x = null;
    f.border.has(p) || f.border.set(p, _m(m));
    const b = f.border.get(p);
    for (const v of b) {
      const k = La(v, n).distanceTo(n);
      k <= r && (!x || k < x.far) && (x = { line: v, far: k });
    }
    if (x) {
      const { points: v, curved: k } = q3(b, x.line), A = [v[0], v[v.length - 1]].find((U) => U.distanceTo(n) <= r), E = Tt(v[0]) === Tt(v[v.length - 1]);
      if (A && !E && Ld(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(A) }, mesh: e, shape: ei([A]) };
      if (!k) return { feature: { ...c, kind: "edge", length: Ld(v) }, mesh: e, shape: ei(v) };
      const [C, N, M] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], T = N.clone().sub(C).cross(M.clone().sub(C)).normalize(), I = N.clone().sub(C).normalize(), F = new D().crossVectors(T, I), O = T.lengthSq() ? jm(v.map((U) => [U.dot(I), U.dot(F)])) : null, re = v.every((U) => Math.abs(U.clone().sub(C).dot(T)) < 0.01), J = Math.max(...v.slice(1).map((U, _) => U.distanceTo(v[_]))), B = v.slice(1).reduce((U, _, X) => U + _.distanceTo(v[X]), 0);
      if (O && re && O.off < 5e-3 + O.r * 5e-4) {
        const U = I.clone().multiplyScalar(O.x).addScaledVector(F, O.y).addScaledVector(T, C.dot(T)), _ = O.r - Math.sqrt(Math.max(0, O.r ** 2 - (J / 2) ** 2));
        return {
          feature: { ...c, kind: E ? "rim" : "arc", across: O.r * 2, axis: ot(T.transformDirection(e.matrix)), center: u(U), slack: _ },
          mesh: e,
          shape: ei(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: J / 8 }, mesh: e, shape: ei(v) };
    }
  }
  const g = ki(o, f, p);
  if (g) {
    const x = f.faces.flatMap((E, C) => {
      const N = ki(o, f, C);
      return N && Wm(g, N) && N.lo < g.hi - 0.01 && N.hi > g.lo + 0.01 ? [{ i: C, other: N }] : [];
    }), v = Math.min(360, x.reduce((E, C) => E + C.other.turn, 0)) > 350, [k, A] = [Math.min(...x.map((E) => E.other.lo)), Math.max(...x.map((E) => E.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: A - k,
        axis: ot(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (k + A) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: x.length > 1 ? vi(o, x.flatMap((E) => f.faces[E.i])) : m
    };
  }
  let y = !0;
  for (let x = 0; y && x < m.length / 3; x++) y = Math.abs(Qe(m, x).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: m };
}
function K3({ feature: e, mesh: t }) {
  const n = new D(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: ei([n]) };
}
function Y3(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = Ci(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = ki(o.geometry, l, u);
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
  const r = e.at(i.far, new D()).applyMatrix4(i.mesh.matrix.clone().invert()), s = sr(i.mesh, i.triangle, r, new D(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: ot(e.direction.clone().negate()) } }, far: i.far } : null;
}
function X3(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = Ci(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : ki(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = vi(o.geometry, c.slice(0, 1)), p = Qe(f, 0).add(Qe(f, 1)).add(Qe(f, 2)).divideScalar(3), m = sr(o, c[0], p, new D(0, 0, 1), 0);
      a.faces.forEach((y, x) => {
        const b = ki(o.geometry, a, x);
        b && Wm(d, b) && b.lo < d.hi - 0.01 && b.hi > d.lo + 0.01 && l.add(x);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && s.push(m);
    });
  }
  return s.length ? s : [e];
}
const Z3 = new D(), Q3 = new D();
function J3(e, t, n, i) {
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
function Rd(e, t, n) {
  const i = n.getNormal(new D());
  if (!i.lengthSq()) return null;
  const [r, s] = [Z3.copy(e).sub(n.a).dot(i), Q3.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function eM(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...J3(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [Rd(i[l], i[(l + 1) % 3], t), Rd(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new D()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new D()), l);
  return s;
}
function Id(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => Qe(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Xf(r, s, o), lo: ot(a), hi: ot(l) };
  });
}
const Vd = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function tM(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Id(e.shape, e.mesh.matrix), Id(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Vd(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Vd(a, c) >= o.far ** 2 || (o = eM(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: ot(o.from), to: ot(o.to) };
}
function nM(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new D(...i.at).distanceTo(new D(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : tM(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new D(...i.axis);
    if (Math.abs(c.dot(new D(...r.axis))) > 0.9999) {
      const u = new D(...r.center).sub(new D(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const iM = 20, rM = 40, Od = 1.8, oM = 60, Ds = (e) => [e.x, e.y, e.z];
function Fd(e, t, n, i) {
  const r = Ci(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = ki(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = vi(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new D().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function sM(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new D(), new D(), new D()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Ci(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((b, v) => b.fromBufferAttribute(u, c.getX(f * 3 + v)));
      const p = a.filter((b) => !o(b, r) && !o(b, s));
      if (p.length !== 1) continue;
      const m = r.clone().add(s).multiplyScalar(0.5), g = Fd(t, n, i, m), y = Fd(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? iM : rM) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function aM(e, t, n, i, r, s) {
  const o = Ci(t.geometry);
  if (!o) return null;
  const a = (m, g, y, x = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: m, at: Ds(g), normal: Ds(r), shown: Ds(g.clone().applyMatrix4(t.matrix)), tight: x }
  }), l = sr(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, x] = [0, 3].map((k) => new D().fromArray(l.shape, g + k)), b = La([y, x], i), v = b.distanceTo(i);
      (!m || v < m.far) && (m = { at: b, a: y, b: x, far: v });
    }
    if (m && sM(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = sr(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = _m(vi(t.geometry, u)), f = (m) => d.reduce((g, y) => Math.min(g, La(y, m).distanceTo(m)), 1 / 0);
  if (f(i) >= Od) return a("hole", i.clone(), c);
  const p = Math.ceil(u.length / oM);
  for (let m = 0; m < u.length; m += p) {
    const [g, y, x] = [0, 3, 6].map((b) => new D().fromArray(c.shape, m * 9 + b));
    if (f(g.add(y).add(x).divideScalar(3)) >= Od) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function n7(e, t, n) {
  const i = new Ks().setFromQuaternion(new Ct().setFromUnitVectors(new D(0, 0, 1), new D(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const lM = 2;
function cM(e, t) {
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
  if (uM(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new D(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function uM(e, t) {
  if (!e.length) return !0;
  const n = new D().crossVectors(t, Math.abs(t.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), i = new D().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new D(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < lM) return !0;
  }
  return !1;
}
function zd(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function dM(e, t, n) {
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
    const x = zd(g, y);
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
    const m = zd(p[0], p[1]);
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
class fM extends zg {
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
const $d = 0.9, Bd = 2.4, hM = 1.6, pM = 1.5, jd = 300, mM = 1e3, ti = [], gM = [0, 0, 0, 0, 0, 0], Um = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let rt = null, ec = -1 / 0, Wd = 0, Hm = -1 / 0;
const tc = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return ti.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, nc = () => performance.now() - Hm < mM || !!document.querySelector("dialog[open], [aria-modal='true']");
function _d(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (Hm = performance.now());
}
function i7({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Wd;
  Wd = t, e.some((s) => s) && (ec = performance.now());
  const r = tc();
  if (!r || nc()) {
    rt = null;
    return;
  }
  rt = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** pM * n), steps: Um, at: performance.now() } : null, rt && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function r7(e, t = 1) {
  ec = performance.now();
  const n = tc();
  if (!n || nc()) return;
  const i = (s) => (rt?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  rt = { axes: gM, steps: r, at: performance.now() }, n.wake();
}
function yM(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  ti.length || window.addEventListener("keydown", _d, !0), ti.push(i);
  const s = (o) => {
    performance.now() - ec > jd || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!rt && !r) return !1;
      const o = performance.now();
      if (rt && (o - rt.at > jd || nc()) && (rt = null), !rt || !t.enabled || tc() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: p } = rt;
      rt = { ...rt, steps: Um };
      const m = t.domElement.clientHeight;
      return t.push(
        (l * $d * a + p.right) * m,
        (u * $d * a + p.sink) * m,
        -(f * Bd * a + p.twist),
        d * Bd * a + p.tip,
        Math.exp(c * hM * a + p.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), ti.splice(ti.indexOf(i), 1), !ti.length && (window.removeEventListener("keydown", _d, !0), rt = null);
    }
  };
}
const on = 8;
function xM(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (p) => Math.max(on, Math.min(p, n.width - on - t.width)), a = e.top - s - on, l = n.height - e.bottom - s - on, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(on, n.height - e.top + s) } : { top: Math.max(on, e.bottom + s) },
    maxWidth: n.width - 2 * on,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * on))
  };
}
function Gm(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  Ze(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, p] = [d.maxWidth, d.maxHeight].map((y) => parseFloat(y) || 1 / 0), m = xM(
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
const wM = de.out;
function ic({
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
  const [m, g] = z(!1), [y, x] = z(""), b = V(null), v = V(null), k = V(null), A = kt(), E = V(f);
  E.current = f, $(() => {
    E.current?.(m), m || x("");
  }, [m]);
  const C = y.trim().toLowerCase(), N = C ? t.filter((M) => typeof M.label == "string" && M.label.toLowerCase().includes(C)) : t;
  return Gm(v, k, m, { align: n, above: i, gap: r }), Ze(() => {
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
            const T = Ud(v.current)[0];
            if (!T) return;
            M.preventDefault(), T.focus({ preventScroll: !0 });
          }
        },
        className: G(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(m) : /* @__PURE__ */ h(ee, { name: "dots" })
      }
    ),
    Ym(
      /* @__PURE__ */ h(et, { children: m ? /* @__PURE__ */ S(
        Km,
        {
          id: A,
          ref: v,
          onKeyDown: (M) => {
            const T = Ud(v.current);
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
              /* @__PURE__ */ h(ee, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: bM,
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
              Ra,
              {
                items: N,
                onPick: (M) => {
                  M.onSelect(), M.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              Ra,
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
function qm() {
  const [e, t] = z(null), [n, i] = z(), r = V(null), s = kt();
  Ze(() => {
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
  }, a = Ym(
    /* @__PURE__ */ h(et, { children: e ? /* @__PURE__ */ h(
      Km,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          Ra,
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
function Ra({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(q, { children: e.map((i, r) => /* @__PURE__ */ S(Ua, { children: [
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
          n ? /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ h(ee, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ h(ee, { name: i.icon }) : null,
          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ h("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Km({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = hb();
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
      transition: { duration: Q.tick, ease: wM },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function bM(e) {
  e?.focus({ preventScroll: !0 });
}
const Ud = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function Ym(e) {
  return typeof document < "u" ? Xa(e, document.body) : e;
}
const Ye = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Xm = Object.keys(Ye);
function Xn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Ye[e].map((d, f) => d + a * n[f] + l * i[f]), u = Xm.filter((d) => Ye[d].some((f, p) => f && f === c[p])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const vM = [
  Xn("Front", "rotateY(0deg)", Ye.Right, Ye.Top),
  Xn("Right", "rotateY(90deg)", Ye.Back, Ye.Top),
  Xn("Back", "rotateY(180deg)", Ye.Left, Ye.Top),
  Xn("Left", "rotateY(-90deg)", Ye.Front, Ye.Top),
  Xn("Top", "rotateX(90deg)", Ye.Right, Ye.Back),
  Xn("Bottom", "rotateX(-90deg)", Ye.Right, Ye.Front)
];
function kM(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function MM({ onSave: e, onClose: t }) {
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
            ref: SM,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ S("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(Re, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(Re, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const SM = (e) => e?.focus({ preventScroll: !0 });
function AM({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = z(""), [c, u] = z(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ S(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: vM.map(({ name: f, rotation: p, cells: m }) => /* @__PURE__ */ h(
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
            ic,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ h(ee, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64",
              items: [
                ...n.map((f) => ({ label: f.name, section: "Saved views", checked: f === d, onSelect: () => r?.(f) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => u(!0) }] : [],
                ...d && o ? [{ label: `Remove ${d.name}`, onSelect: () => {
                  o(d.name);
                } }] : [],
                ...Xm.map((f, p) => ({ label: f, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(Ye[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ h(MM, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const TM = (e, t) => Math.min(e / 5, t / 110);
function CM(e, t, n) {
  const i = e.diameter / 2, r = TM(i, n);
  return [-1, 1].map((s) => {
    const o = new D().setComponent(e.axis, s), a = new le(
      new gg(i - r / 2, i + r / 2, 96),
      new De({
        toneMapped: !1,
        color: 1517367,
        side: wt,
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
const NM = 5088255, Ia = () => zt() ? 7189503 : 2847945, Va = 9226495, Hd = 1.5, kn = Math.PI / 180, PM = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function EM({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Mi(t / 2, 24, 16);
  if (e === "cylinder") return new yg(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new bt(c, u));
    return new xg(l, 40).rotateX(Math.PI / 2);
  }
  return new Ga(t, n, i);
}
function Zm(e) {
  let t = [new D()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new D(...i), o)));
  return t;
}
function Oa(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new ge(), r = new ge(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new De({ color: NM, opacity: n, ...s }), a = new Ht({ color: t ? Va : Ia(), linewidth: Hd, ...s }), l = new Ht({ color: t ? Va : Ia(), linewidth: Hd, ...s, opacity: 0.4 }), { motion: c } = e, u = new ge();
  if (c?.kind === "hinge") {
    const d = new Ct().setFromAxisAngle(new D(...PM[c.axis]), c.angle * kn), f = new D(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new st().makeRotationFromEuler(new Ks(d.rotate[0] * kn, d.rotate[1] * kn, d.rotate[2] * kn, "XYZ")).multiply(new st().makeRotationFromEuler(new Ks(f[0] * kn, f[1] * kn, f[2] * kn))).setPosition(...d.at), m = EM(d).applyMatrix4(p), g = new dn().fromEdgesGeometry(new qa(m, 25));
    for (const y of Zm(d)) {
      const x = new le(m, o), b = new vt(g, a);
      if (x.position.copy(y), b.position.copy(y), x.renderOrder = 3, b.renderOrder = 4, r.add(x, b), c?.moves.includes(d.label)) {
        const v = new vt(g, l);
        v.position.copy(y), v.renderOrder = 4, u.add(v);
      }
    }
  }
  return i.add(r, u), i;
}
function Eo(e) {
  return e.updateWorldMatrix(!0, !0), new Fe().setFromObject(e.children[0]);
}
function DM(e) {
  e.traverse((t) => {
    t instanceof vt && t.material.color.getHex() !== Va && t.material.color.setHex(Ia());
  });
}
function LM(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Zm(o).map((a) => a.add(new D(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new D()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const RM = ["x", "y", "z"], IM = 0.25;
function Qm(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new D());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function VM(e, t) {
  const n = [], i = new Xf(), r = new D();
  for (const s of e.children) {
    if (!s.isMesh || xt(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (f) => a ? a.getX(c + f) : c + f;
      i.setFromAttributeAndIndices(o.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((f) => Math.abs(f.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const f of d) n.push(f.x, f.y, f.z);
    }
  }
  return n.length ? new Ft().setAttribute("position", new at(new Float32Array(n), 3)) : null;
}
function OM(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Qm(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new D()).toArray(),
      at: l.getCenter(new D()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: RM[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new ge().add(
    Oa({ shapes: i, motion: null }, !1, IM),
    Oa({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = VM(t, l);
    if (!u) continue;
    const d = new le(u, new De({ color: 5088255, opacity: 0.45, side: wt, ...a })), f = new vt(
      new dn().fromEdgesGeometry(new qa(u)),
      new Ht({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const p of [d, f]) p.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
const FM = 5813488;
function zM(e, t, n) {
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
function $M(e, { piece: t, from: n }) {
  const i = or(e, t), r = new Fe();
  for (const o of or(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new D()));
      a.setAttribute("along", new at(zM(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new Ne(FM) }, u.vertexShader = `attribute float along;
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
const Gd = 0.6, BM = 0.8, qd = 0.88, Ls = 2;
function jM(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * Ls;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(Ls, Ls), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function WM(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [s, o, a, l, c] = [0, 0, 0, 0, 0].map(() => new D()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, p, m] = [s, o, a].map((k, A) => k.fromArray(e, 3 * (t ? t[d + A] : d + A)));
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
    if (Math.abs(y - n) > Gd || Math.abs(x - i) > Gd || g < 0.7 * y * x) continue;
    const b = new D(-f.y, f.x, 0).normalize(), v = new D().crossVectors(f, b), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(b, (p[0] + m[0]) / 2).addScaledVector(v, (p[1] + m[1]) / 2), facing: f, high: x };
  }
  return null;
}
function _M(e, { piece: t, size: n, dots: i }) {
  const r = or(e, t).flatMap((u) => {
    const d = WM(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? jM(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new wg(s);
  a.colorSpace = Ka;
  const l = new le(new cr(o.high * qd, o.high * qd), new De({ map: a, toneMapped: !1 })), c = new D(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new st().makeBasis(c, new D().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, BM))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const Kd = 2.25;
class UM {
  constructor() {
    this.mask = new bg(1, 1, { samples: 4 }), this.flat = new De({ color: 16777215 }), this.pieces = new fo(), this.screen = new fo(), this.eye = new vg(-1, 1, 1, -1, 0, 1), this.ink = new Zf({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new bt() }, color: { value: new Ne() } },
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
    }), this.screen.add(new le(new cr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new bt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Kd * t.getPixelRatio() / s.x, Kd * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new le(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const HM = 5857901, Yd = 0.03, GM = 0.2, Jm = (e) => new th(e.map(([t, n]) => new bt(t, n)));
function Xd(e, t, [n, i, r, s]) {
  const o = new eh(Jm(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new Sg(l, 2)), o;
}
function qM(e, t) {
  const n = new ge();
  n.applyMatrix4(new st().fromArray(e.matrix));
  const i = new On({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new le(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(Xd(e.board, Yd, e.picture), i);
  for (const s of e.blocks) {
    const o = new Mg(Jm(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new On({ color: s.side, metalness: 0, roughness: 0.6, side: wt })), r(Xd(s.outline, s.high + Yd, e.picture), i);
  }
  return n;
}
function KM(e, t, n) {
  const i = new ge(), r = new kg();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = Ka, o.anisotropy = 8, i.add(qM(s, o));
  }
  for (const s of e.cables) {
    const o = new Qf(s.points.map((l) => new D(...l)), !1, "centripetal"), a = new le(new Jf(o, s.points.length * 10, s.r, 12), new On({ color: zt() && Zl(new Ne(s.color)) ? HM : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const e0 = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, YM = (e, t) => e.children.filter((n) => n.name !== "context" && !wr(n.name) && e0(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), XM = 0.15, ZM = 0.75;
function QM(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = e0(i), s = r.map(
      ({ place: l, name: c }) => wr(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const p = l.clone();
        return p.clippingPlanes = [...l.clippingPlanes ?? [], ...JM(i, t.faces.find((m) => m.piece === d))], p.visible = s[f] !== "gone", s[f] !== "case" || (p.transparent = !0, p.depthWrite = !1, p.side = wt), p;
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
      l === "case" && (a[c].opacity = 1 + (XM - 1) * n);
    }), !!o) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + (ZM - 1) * n;
    }
  }
}
function JM(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new D(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new Ya().setFromNormalAndCoplanarPoint(i, new D(n[12], n[13], n[14]).addScaledVector(i, GM)).applyMatrix4(e.matrixWorld)];
}
function e4(e) {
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
const Zd = 22;
function t4(e, t, n, [i, r], s, o, a, l) {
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
    [["x1", x[0]], ["y1", x[1]], ["x2", b[0]], ["y2", b[1]]].forEach(([F, O]) => k.setAttribute(F, String(O))), g.querySelectorAll("circle").forEach((F, O) => {
      F.setAttribute("cx", String([x, b][O][0])), F.setAttribute("cy", String([x, b][O][1]));
    });
    const [A, E] = [y.offsetWidth, y.offsetHeight], C = (x[0] + b[0]) / 2, M = (Math.abs(C - f) < 12 ? u.some(([F]) => F < f) : C > f) ? Math.max(x[0], b[0]) + Zd : Math.min(x[0], b[0]) - Zd - A, T = Math.max(s.left + 8, Math.min(M, s.left + s.width - A - 8));
    let I = (x[1] + b[1]) / 2 - E / 2;
    for (const [F, O, re, J] of [...u].sort((B, U) => B[1] - U[1])) T < re + 8 && F < T + A + 8 && I < J + 8 && O < I + E + 8 && (I = J + 8);
    I = Math.max(s.top + 8, Math.min(I, s.top + s.height - E - 8)), u.push([T, I, T + A, I + E]), y.style.transform = `translate(${Math.round(T)}px, ${Math.round(I)}px)`;
  });
}
const n4 = 0.42, i4 = 1.75, r4 = 2.28, o4 = new D(0.4, -0.9, 2.9).normalize();
class t0 {
  constructor(t, n = zt) {
    this.scene = t, this.dark = n, this.lamp = new Ag(16777215, i4), this.ground = new le(
      new cr(1, 1),
      new Tg({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.even = new Cg(16777215, 0), this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = n4, t.add(this.lamp, this.lamp.target, this.ground, this.even), this.tint();
  }
  /** For a computer that is slow at drawing. */
  simple(t, { plain: n, shadow: i }) {
    this.even.intensity = n ? r4 : 0, this.lamp.castShadow = i, t.shadowMap.enabled = i, this.ground.receiveShadow = i;
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t, n = !0) {
    if (t.toneMapping = Ng, t.shadowMap.enabled = !0, t.shadowMap.type = Pg, t.shadowMap.autoUpdate = !1, !n) return;
    const i = new Eg(t), r = new $g();
    this.room?.dispose(), this.room = i.fromScene(r, 0.04), this.scene.environment = this.room.texture, r.dispose(), i.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new D()), r = n.getSize(new D()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(o4, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(this.dark() ? 0 : 2046556), this.ground.material.opacity = this.dark() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let Do = null;
const Qd = /* @__PURE__ */ new WeakSet();
function n0(e = !0) {
  const t = Do;
  if (Do = null, t && Qd.has(t) !== e && !t.getContext().isContextLost()) return t;
  t && r0(t);
  const n = document.createElement("canvas");
  n.addEventListener("webglcontextrestored", (r) => {
    const s = i.getContext();
    (!s.getShaderPrecisionFormat(s.VERTEX_SHADER, s.HIGH_FLOAT) || s.isContextLost()) && r.stopImmediatePropagation();
  });
  const i = new Dg({ canvas: n, antialias: e, stencil: !0 });
  return e || Qd.add(i), i;
}
function i0(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Do ? r0(e) : Do = e;
}
function r0(e) {
  e.forceContextLoss(), e.dispose();
}
const Jd = { x: new D(1, 0, 0), y: new D(0, 1, 0), z: new D(0, 0, 1) }, s4 = 0.07, a4 = 0.32, ef = 2e-3;
function l4(e, t, n) {
  const i = new Ne(e), r = Zl(i), s = new le(
    new cr(1, 1),
    new Zf({
      side: wt,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new Ne(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Lg,
      stencilFail: es,
      stencilZFail: es,
      stencilZPass: es
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class c4 {
  constructor(t) {
    this.plane = t, this.group = new ge(), this.on = !1, this.away = new Ya(), this.caps = [], this.drawn = [], this.frame = new vt(new dn(), new Ht({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Ea(o), [...n.get(Ea(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of D3(c, this.plane)) this.follow(d, c, r);
        this.follow(new le(c.geometry, new De({ color: o, opacity: s4, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof vt);
        u && this.follow(new vt(u.geometry, new Ht({ color: u.material.color, linewidth: 1, opacity: a4, ...i })), c, 3);
      }
      const l = l4(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - ef, Math.max(ef, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Jd[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new D()).length(), c = n.getCenter(new D());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new dn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
    const l = s(a.p.clone().addScaledVector(Jd[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function u4({ ref: e, section: t, onSection: n, spot: i }) {
  const r = V(null), s = () => {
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
const o0 = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function d4(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * o0(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function s0(e, t, n) {
  const i = new D(...e.at), r = new D(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / o0(n))), target: t.localToWorld(i) };
}
const a0 = 1e6, tf = 10, f4 = 42, h4 = 4e3, p4 = Math.PI / 12, m4 = [0.8, 0.83], nf = 1.8, g4 = 2, rf = 0.9, y4 = 320, Wn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function kr(e, t) {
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
const of = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, sf = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function x4(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? of(t) : [], a = e ? of(e) : [];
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
    d = !1, sf(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), sf(o));
  };
}
const w4 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), b4 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function rc(e, t, n) {
  if (!e.controls) return !1;
  const i = new D().fromArray(t.position), r = new D().fromArray(t.target);
  if (!Fm(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new D()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), zm(e.camera, n);
}
function l0(e, t) {
  return !e.controls || !Fm(e.camera.position, e.controls.target, t) ? !1 : zm(e.camera, t);
}
function Mn(e, t) {
  e.plate && (e.scene.remove(e.plate), ke(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? k4(e) : null, i = e.floorGrid && n === null ? t ?? M4(e) : null;
  e.plateSize = i, n !== null && (e.plate = n3(n, e.pitch), e.plate.position.z = e.part ? v4(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = t3(i, e.pitch), e.keptClear && e.plate.add(i3(e.keptClear)), e.tower && e.plate.add(r3(e.tower)), e.scene.add(e.plate));
}
function v4(e) {
  const t = new Fe();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function k4(e) {
  const { min: t, max: n } = e.part ? new Fe().setFromObject(e.part) : Eo(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function M4(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Fe().setFromObject(e.part) : Eo(e.sketch)).getSize(new D()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Rs(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && $m(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Ni(e), Fa(e);
}
function Is(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Po(e.part, e.previewing) : null;
  $3(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  Ni(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Po(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    Cn(e, l), n.onSection?.(l);
  }
  e.render();
}
function oo(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (ke(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = oc(e, i);
  o.length && e.trail.add(O3(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(Ql(u.where, a === "catch" ? "warn" : "fail", s * 1.2, _e));
  }
  e.render(!0);
}
function oc(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, W3(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function c0(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), oc(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const $n = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function af(e, t) {
  !e.controls || !e.part || (e.leaving = $n(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...$n(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function lf(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? $n(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? s0(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new D(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), gi(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const sc = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new ge();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(V3(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function u0(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (ke(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(sc(e, i));
      const n = t?.gap;
      n && e.ruler.add(F3([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, _e));
    }
    e.render(!0);
  }
}
function d0(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (ke(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(sc(e, n));
    }
    e.render(!0);
  }
}
function Tn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, ke(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(sc(e, t, !0))), e.render(!0));
}
function cf(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, u0(e, null), d0(e, null), Tn(e, null), oo(e, void 0, !1);
}
const S4 = 1.1;
function Yi(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new D(), added: 0 };
}
function Fa(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Yi(e), e.explode) {
    const t = Po(e.part), n = t.getCenter(new D()).sub(e.box.getCenter(new D())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new Vg()).radius / Math.sin(r) * S4, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const ac = (e) => !!(e.keptClear || e.tower);
function lc(e) {
  e.controls && (ac(e) && e.plateSize ? a3(e.camera, e.controls, e.plateSize) : f0(e));
}
function f0(e) {
  e.controls && (e.part && g3(e.part) ? Om(e.camera, e.controls, e.part.children, e.box, Ad(e.part, Vm)) : xr(e.camera, e.controls, e.box, e.part ? Ad(e.part, Im) : void 0));
}
function uf(e, t) {
  if (!e.part) return;
  Yi(e), e.explode && $m(e.part, 0), e.box = E3(e.part, ac(e)), e.size = e.box.getSize(new D()).length(), e.quiet = !0, (e.framed ? l0(e, e.box) : t && rc(e, t, e.box)) || lc(e), e.quiet = !1, e.framed = !0;
}
function df(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, xr(e.camera, e.controls, new Fe(new D(-50, -50, 0), new D(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function A4(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Ni(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Eo(e.sketch), i = n.getCenter(new D());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Eo(e.sketch), e.size = e.box.getSize(new D()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? l0(e, e.box) : t ? rc(e, t, e.box) : !1;
  o || xr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && gi(e, r);
}
function Vs(e, t, n) {
  e.sketch = t ? Oa(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), A4(e, n);
}
function Vi(e, t) {
  e.change && (e.root.remove(e.change), ke(e.change)), e.change = t && e.part ? OM(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Qm(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Ni(e));
}
function ff(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  _i(e), so(e);
  const r = !e.outside;
  e.outside ??= $n(e);
  const s = KM(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || Wn() ? 1 : Math.min(1, (performance.now() - a) / (Q.settle * 1e3));
    QM(n, t, kr(d, de.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = $n(e), u = new Fe(new D(...t.box[0]), new D(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, Om(e.camera, i, YM(n, t), u, new D(...t.from), m4), e.quiet = !1, gi(e, c);
}
function so(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), ke(e.inside.group), e.inside = null, e.part && e4(e.part));
}
function T4(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function C4(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, T4(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, lc(e), e.quiet = !1), e.render();
  };
  if (i || Wn()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Q.settle * 1e3));
    s(kr(l, de.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const hf = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function gi(e, t, n) {
  const i = e.controls;
  if (!i || Wn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = hf(t.position, t.target), o = hf(r.position, r.target), a = Ee.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), d = kr(u, de.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, p = Ee.lerp(s.tilt, o.tilt, d), m = new D(Math.cos(f) * Math.cos(p), Math.sin(f) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, Ee.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Os(e, t, n, i) {
  if (i || Wn()) {
    if (!t) return;
    e.root.remove(t), ke(t);
    return;
  }
  const r = t ?? new ge();
  e.fading = {
    group: r,
    cancel: x4(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), ke(r), e.render();
      }
    })
  };
}
function _i(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), ke(t.group));
}
function N4(e) {
  const t = e.controls;
  if (!t || Wn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new D(0, 0, 1), s = performance.now(), o = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, p4 * kr(l, de.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function za(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), ke(e.purge), e.purge = null);
}
function P4(e) {
  if (!e.plate || !e.plateSize || Wn()) return !1;
  const [t, n] = e.plateSize, i = o3(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * kr(a / nf, de.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - nf - g4;
    if (r.opacity = c <= 0 ? rf : rf * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    za(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function pf(e, t, n) {
  !t || n.current || (n.current = P4(e));
}
function E4(e, t, n, i) {
  return (e.localToWorld(new D().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function Cn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(vr(e.part)));
    const n = Po(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: E4(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(a0);
  e.render();
}
function Fs(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (ke(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...CM(r, e.plane, e.size));
    }
    e.render();
  }
}
function Oi(e, t, n, i) {
  for (const o of e.marks.children) ke(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = L3(o.face, o.severity, e.plane, _e);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Jk, c.add(R3(o.face, e.plane, _e))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Ql(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      _e
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = I3(o.line, o.at, s, e.plane, _e);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function mf(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function zs(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Ni(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) wr(n.name) && (n.visible = t);
}
function $s(e, t, n) {
  k3(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Ni(e);
}
function D4(e) {
  const t = new Fe();
  for (const n of e.children) {
    if (!n.isMesh || xt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const L4 = 10;
function ar(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function R4(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((I) => I !== o), l = t.min.toArray(), c = t.max.toArray(), u = (I) => {
    const F = e.localToWorld(new D(I[0], I[1], I[2])).project(i);
    return { x: (F.x + 1) / 2 * r, y: (1 - F.y) / 2 * s, z: F.z, world: e.localToWorld(new D(I[0], I[1], I[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const I of [l, c])
    for (const F of [l, c]) {
      const O = (_) => {
        const X = [0, 0, 0];
        return X[o] = _[o], X[a[0]] = I[a[0]], X[a[1]] = F[a[1]], X;
      }, re = u(O(l)), J = u(O(c)), B = u(O(l.map((_, X) => (_ + c[X]) / 2)));
      if (B.z > 1) continue;
      const U = n === "z" ? B.x : F === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || U > f.score) && (f = { a: re, b: J, mid: B, score: U, ends: [O(l), O(c)] });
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
    const O = u(F);
    return { k: I, away: Math.hypot(O.x - f.mid.x, O.y - f.mid.y), right: O.x - f.mid.x };
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(b).sort((I, F) => F.right - I.right)[0], A = Math.sign(x[k.k] - (l[k.k] + c[k.k]) / 2) * p * 0.1 * I4 / Math.max(k.away, 0.5), E = f.ends.map((I) => I.map((F, O) => O === k.k ? F + A : F)), C = [f.ends[0], E[0], E[1], f.ends[1]].map(u).map((I) => [I.x, I.y]);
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
const I4 = 40, Fr = 14, h0 = 800;
function gf(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new D();
  for (const m of or(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / h0))
      m.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, y) => Math.max(g, Math.min(m, y)), u = l.left + l.width - n.offsetWidth, d = r + Fr <= u ? r + Fr : i - Fr - n.offsetWidth >= l.left ? i - Fr - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = ar(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function V4(e) {
  const t = new Fe();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function O4(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = ar(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const F4 = 4;
function z4(e, t, n, i) {
  const r = [], s = new D(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / h0);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let p = 0; p < f.count; p += o)
      d.localToWorld(s.fromBufferAttribute(f, p)).project(e.camera), r.push(new bt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Ig().setFromPoints(r).getCenter(new bt()), l = new bt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + F4));
}
function $4(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? c0(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const T of [l.handle, l.tag]) T && (T.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: p, top: m, width: g, height: y } = e.free, x = (T, I, F, O) => ar(e.covers, Math.max(p, Math.min(T, p + g - F)), Math.max(m, Math.min(I, m + y - O)), F, O), b = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? b, k = z4(e, oc(e, c).meshes, f, v);
    let [A, E] = x(k.x - b / 2, k.y - b / 2, b, b);
    r && Math.hypot(A + b / 2 - r[0], E + b / 2 - r[1]) < b / 2 + 12 && (A = r[0] - b - 14);
    for (let T = 0; T < 6 && s.some(([I, F]) => Math.hypot(I - A, F - E) < b); T++) A += 12;
    s.push([A, E]);
    const C = u[Math.max(0, d - 1)], N = u[Math.min(u.length - 1, d + 1)], M = Math.atan2(N.y - C.y, N.x - C.x);
    if (l.handle.style.transform = `translate(${A}px, ${E}px) rotate(${Math.abs(M) > Math.PI / 2 ? M + Math.PI : M}rad)`, l.tag) {
      const T = E - l.tag.offsetHeight - 8, I = x(A + b / 2 - l.tag.offsetWidth / 2, T < m ? E + b + 8 : T, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(I[0])}px, ${Math.round(I[1])}px)`;
    }
  }
}
const Bs = ({ scenery: e = !0, explode: t }) => e && !t;
function o7(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: p, className: m } = e, g = Bs(e), [y, x] = z(!1), b = y || !!e.gridfinity, v = V(null), k = V(null), A = V(null), E = V(null), C = V(null), N = V(null), M = V(e);
  M.current = e;
  const T = V(!1), I = V([]), F = V([]), O = V(/* @__PURE__ */ new WeakSet()), re = V([]), J = V(null), B = V(null), U = V(null), _ = V([]), [X, oe] = z(0), [Se, te] = z(null), mt = V([]), _n = V([]), se = V([]), Ae = Pt(() => LM(e.sketch), [e.sketch?.id]), ye = V(Ae);
  ye.current = Ae;
  const Mt = e.anchors ?? [], ut = e.sizes ?? [];
  $(() => {
    for (const { current: w } of e.covers ?? [])
      !w || O.current.has(w) || !A.current?.watch || (O.current.add(w), A.current.watch(w));
  });
  const Un = [...Mt.map((w) => `${w.key}@${w.point.join(",")}`), ...ut.map((w) => `${w.key}@${w.axis}`)].join("|");
  Ze(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), $(() => {
    A.current?.render();
  }, [Un]), $(() => {
    const w = k.current;
    if (!w) return;
    const L = new fo();
    L.background = new Ne(bi().stage);
    const R = new nh(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const H = new ge(), Y = new ge(), [j, Z, ae, fe] = [new ge(), new ge(), new ge(), new ge()];
    H.add(Y, j, Z, ae, fe), L.add(H);
    const pe = new Ya(new D(0, 0, -1), a0), Ue = new c4(pe);
    L.add(Ue.group);
    const me = new t0(L), P = {
      renderer: null,
      scene: L,
      camera: R,
      controls: null,
      plane: pe,
      studio: me,
      cut: Ue,
      shade: !0,
      root: H,
      rims: new ge(),
      marks: Y,
      ruler: j,
      picks: Z,
      hover: ae,
      over: "",
      measured: [],
      chosen: null,
      trail: fe,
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
      pitch: tf,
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
      box: new Fe(),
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
      P.renderer = n0();
    } catch {
      w.setAttribute("data-nogl", "");
    }
    const nt = P.renderer?.domElement ?? null;
    let tn, nn;
    const Ei = () => {
      me.furnish(P.renderer), P.render();
    };
    if (P.renderer && nt) {
      P.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), P.renderer.localClippingEnabled = !0, nt.className = "block h-full w-full";
      const { renderer: xe } = P;
      me.furnish(xe), nt.addEventListener("webglcontextrestored", Ei), w.appendChild(nt), P.controls = new fM(R, nt), tn = dM(nt, P.controls, () => {
        E.current = C.current = null;
      }), nn = yM(w, P.controls, { wake: () => P.render(!0), whole: X0 });
    }
    const $e = () => {
      if (P.raf = 0, !P.renderer || !P.controls) return;
      const xe = nn.push(), we = P.controls.update() || xe;
      we || P.controls.stopMotion(), P.shade && (P.shade = !1, me.cast(P.renderer, V4(P))), P.renderer.render(L, R);
      const Ge = M.current.piece;
      Ge && P.part && P.loaded === P.generation && (P.outline ??= new UM(), P.outline.draw(P.renderer, R, or(P.part, Ge.index), zt() ? 15593974 : 1185825)), v.current && kM(v.current, R), P.place(), we && P.render(!0);
    };
    P.place = () => {
      const xe = w.getBoundingClientRect();
      P.covers = (M.current.covers ?? []).flatMap(({ current: it }) => {
        const je = it?.getBoundingClientRect();
        return je?.width ? [[je.left - xe.left, je.top - xe.top, je.bottom - xe.top]] : [];
      });
      const we = P.part?.children.find((it) => it.isMesh && !xt(it.name));
      let Ge = null;
      for (const [it, je] of (M.current.anchors ?? []).entries()) {
        const ie = I.current[it];
        if (!ie) continue;
        const qe = je.asShown ? P.part : we, Te = qe ? qe.localToWorld(new D(...je.point)).project(R) : null;
        if (!Te || Te.z > 1 || !je.asShown && (P.explode || P.previewing) || P.loaded !== P.generation) {
          ie.style.visibility = "hidden";
          continue;
        }
        const gt = (Te.x + 1) / 2 * P.lastW, yt = P.free.left + P.free.width, We = gt > yt - y4;
        ie.toggleAttribute("data-flip", We), ie.style.visibility = "visible";
        const Ke = (1 - Te.y) / 2 * P.lastH;
        if (je.asShown && (Ge = [gt, Ke]), je.keepVisible) {
          const rn = gt - (We ? ie.offsetWidth : 0), xn = Math.max(P.free.left + 10, Math.min(rn, yt - ie.offsetWidth - 10)), Gn = P.free.top + P.free.height, qn = Ke + ie.offsetHeight + 24 < Gn, Tr = rn === xn ? 0 : qn ? 20 : -ie.offsetHeight - 10, Cr = Math.max(P.free.top + 12, Math.min(Ke + Tr, Gn - ie.offsetHeight - 10));
          ie.style.setProperty("--pin-x", `${rn - xn}px`), ie.style.setProperty("--pin-y", `${Ke - Cr}px`), ie.style.transform = `translate(${xn}px, ${Cr}px)`;
        } else
          ie.style.transform = `translate(${gt}px, ${Ke}px)${We ? " translateX(-100%)" : ""}`;
      }
      for (const [it, je] of (M.current.sizes ?? []).entries()) {
        const ie = F.current[it], qe = re.current[it];
        if (qe && (qe.style.visibility = "hidden"), !ie) continue;
        const Te = !we || !P.localBox || P.explode ? null : R4(we, P.changeBox ?? P.localBox, je.axis, R, P.lastW, P.lastH);
        if (!Te || Te.edge[0] < 0 || Te.edge[0] > P.lastW || Te.edge[1] < 0 || Te.edge[1] > P.lastH) {
          ie.style.visibility = "hidden";
          continue;
        }
        ie.style.visibility = "visible", ie.dataset.dx = String(Te.dir[0]), ie.dataset.dy = String(Te.dir[1]), ie.dataset.pxMm = String(Te.pxPerMm);
        const [gt, yt] = Te.out, We = ie.offsetWidth / 2, Ke = ie.offsetHeight / 2;
        if (je.line && qe) {
          const [Q0, Kn, Yn, J0] = Te.line, [eg, tg, ng] = qe.querySelectorAll("line");
          for (const [wn, Ri, Pc] of [[eg, Q0, Kn], [tg, Kn, Yn], [ng, Yn, J0]])
            wn.setAttribute("x1", String(Ri[0])), wn.setAttribute("y1", String(Ri[1])), wn.setAttribute("x2", String(Pc[0])), wn.setAttribute("y2", String(Pc[1]));
          qe.querySelectorAll("circle").forEach((wn, Ri) => {
            wn.setAttribute("cx", String([Kn, Yn][Ri][0])), wn.setAttribute("cy", String([Kn, Yn][Ri][1]));
          }), qe.style.visibility = "visible";
          const { left: Tc, top: Cc, width: ig, height: rg } = P.free, Nc = ar(P.covers, Math.max(Tc + 4, Math.min((Kn[0] + Yn[0]) / 2 - We, Tc + ig - 2 * We - 4)), Math.max(Cc + 4, Math.min((Kn[1] + Yn[1]) / 2 - Ke, Cc + rg - 2 * Ke - 4)), 2 * We, 2 * Ke);
          ie.style.transform = `translate(${Nc[0]}px, ${Nc[1]}px)`;
          continue;
        }
        const rn = L4 + Math.min(gt ? We / Math.abs(gt) : 1 / 0, yt ? Ke / Math.abs(yt) : 1 / 0), xn = Te.edge[0] + gt * rn - We, Gn = Te.edge[1] + yt * rn - Ke, { left: qn, top: Tr, width: Cr, height: Z0 } = P.free, Ac = ar(P.covers, Math.max(qn + 4, Math.min(xn, qn + Cr - 2 * We - 4)), Math.max(Tr + 4, Math.min(Gn, Tr + Z0 - 2 * Ke - 4)), 2 * We, 2 * Ke);
        ie.style.transform = `translate(${Ac[0]}px, ${Ac[1]}px)`;
      }
      t4(M.current.rulers ?? [], P.inside ? P.part : null, R, [P.lastW, P.lastH], P.free, typeof M.current.inside == "object" ? M.current.inside?.box ?? null : null, _n.current, se.current), gf(P, M.current.piece?.index, B.current), O4(P, U.current), $4(P, M.current.playback, _.current, U.current, Ge);
      const Be = [];
      for (const [it, je] of ye.current.entries()) {
        const ie = mt.current[it];
        if (!ie) continue;
        const qe = P.sketch?.visible ? P.sketch.localToWorld(je.point.clone()).project(R) : null, [Te, gt] = [ie.offsetWidth, ie.offsetHeight], yt = qe ? (qe.x + 1) / 2 * P.lastW - Te / 2 : 0, We = qe ? (1 - qe.y) / 2 * P.lastH - gt / 2 : 0, Ke = !!qe && qe.z <= 1 && Be.every(([rn, xn, Gn, qn]) => yt > Gn || yt + Te < rn || We > qn || We + gt < xn);
        ie.style.visibility = Ke ? "visible" : "hidden", Ke && (ie.style.transform = `translate(${yt}px, ${We}px)`, Be.push([yt - 4, We - 4, yt + Te + 4, We + gt + 4]));
      }
    }, P.render = (xe) => {
      xe || (P.shade = !0), !(!P.renderer || P.raf) && (P.raf = requestAnimationFrame($e));
    };
    const Di = (xe, we) => {
      const Ge = Math.floor(xe), Be = Math.floor(we);
      !Ge || !Be || Ge === P.lastW && Be === P.lastH || (P.lastW = Ge, P.lastH = Be, P.renderer?.setSize(Ge, Be, !1), Li(!0));
    }, Li = (xe) => {
      const we = M.current.free?.current?.getBoundingClientRect(), Ge = w.getBoundingClientRect(), Be = we?.width && we.height ? { left: we.left - Ge.left, top: we.top - Ge.top, width: we.width, height: we.height } : { left: 0, top: 0, width: P.lastW, height: P.lastH }, it = (M.current.covers ?? []).flatMap(({ current: je }) => {
        const ie = je?.getBoundingClientRect();
        return ie?.width && ie.height > Be.height * (P.beside ? 0.28 : 0.34) ? [ie.left - Ge.left - 16 - Be.left] : [];
      });
      P.beside = it.length > 0, we && (Be.width = Math.max(Be.width / 2, Math.min(Be.width, ...it))), we && (w.style.setProperty("--free-left", `${Be.left}px`), w.style.setProperty("--free-bottom", `${P.lastH - Be.top - Be.height}px`)), C4(P, Be, !!M.current.camera || P.touched || !!P.nudgeRaf || !!P.before, xe || !P.free.width);
    }, gn = new ResizeObserver((xe) => {
      const we = xe[xe.length - 1].contentRect;
      Di(we.width, we.height);
    });
    gn.observe(w), Di(w.clientWidth, w.clientHeight);
    const He = M.current.free?.current, yn = He ? new ResizeObserver(() => {
      w.clientWidth === P.lastW && w.clientHeight === P.lastH && Li(!1);
    }) : null;
    He && yn?.observe(He), P.watch = (xe) => yn?.observe(xe);
    const bc = P.report = () => {
      P.camTimer = null, P.controls && M.current.onCamera?.({
        position: P.camera.position.toArray(),
        target: P.controls.target.toArray()
      });
    }, Zo = () => {
      P.before && (P.before = null, M.current.onTurned?.());
    }, vc = () => {
      P.render(!0), !(P.quiet || !P.part && !P.sketch) && (P.touched = !0, te(null), Zo(), P.camTimer && clearTimeout(P.camTimer), P.camTimer = setTimeout(bc, 250));
    };
    P.controls?.addEventListener("change", vc);
    function X0(xe) {
      if (!P.controls || !(P.part || P.sketch)) return;
      const we = $n(P), Ge = we.position.clone().sub(we.target);
      P.controls.stopMotion(), P.quiet = !0, Yi(P), xe && !ac(P) ? xr(P.camera, P.controls, P.box, Ge) : lc(P), Fa(P), P.quiet = !1, P.touched = !0, te(null), Zo(), gi(P, we, P.report);
    }
    const kc = () => {
      P.hand = !0, P.nudgeRaf && (cancelAnimationFrame(P.nudgeRaf), P.nudgeRaf = 0, P.quiet = !1, Zo());
    }, Mc = () => {
      P.hand = !!P.controls?.hasPointer() || !!nn?.holds();
    };
    P.controls?.addEventListener("start", kc), P.controls?.addEventListener("end", Mc);
    const Sc = new MutationObserver(() => {
      L.background = new Ne(bi().stage), P.plate && Mn(P, P.plateSize), P.sketch && DM(P.sketch), oo(P, P.previewing || M.current.trail ? M.current.playback : void 0, M.current.trail), me.tint(), P.render();
    });
    return Sc.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Sc.disconnect(), gn.disconnect(), yn?.disconnect(), P.freeRaf && cancelAnimationFrame(P.freeRaf), P.outline?.dispose(), P.raf && cancelAnimationFrame(P.raf), P.nudgeRaf && cancelAnimationFrame(P.nudgeRaf), P.camTimer && (clearTimeout(P.camTimer), bc()), P.generation++, P.targetGeneration++;
      for (const xe of [P.rims, P.ruler, P.picks, P.hover, P.trail]) ke(xe);
      P.controls?.removeEventListener("change", vc), P.controls?.removeEventListener("start", kc), P.controls?.removeEventListener("end", Mc), tn?.(), nn?.leave(), P.controls?.dispose(), Ue.dispose(), me.dispose(), za(P);
      for (const xe of Y.children) ke(xe);
      _i(P), so(P), P.part && ke(P.part), P.sketch && ke(P.sketch), P.change && ke(P.change), P.ghost && (P.ghost.geometry.dispose(), P.ghost.material.dispose()), P.plate && ke(P.plate), nt?.removeEventListener("webglcontextrestored", Ei), P.renderer && i0(P.renderer), delete w.__nurbViewer, A.current = null;
    };
  }, []), $(() => {
    const w = A.current;
    if (!w || !w.controls) return;
    const L = ++w.generation;
    _i(w);
    const R = () => {
      w.part && (w.root.remove(w.part), w.ghost && w.part.remove(w.ghost), ke(w.part), w.part = null, w.localBox = null);
    };
    if (!t && !e.comparison) {
      cf(w), R(), Vi(w, null), en(w, null), w.pieces = 0, M.current.onPieces?.([]), Mn(w, M.current.bed), df(w), w.cut.detach(), Oi(w, [], null, null), Cn(w, M.current.section);
      return;
    }
    const H = new Ec();
    (e.comparison ? H.parseAsync(Uint8Array.from(atob(e.comparison.glb), (j) => j.charCodeAt(0)).buffer, "") : H.loadAsync(t)).then((j) => {
      if (L !== w.generation) {
        ke(j.scene);
        return;
      }
      const Z = m3(j.scene, w.plane, _e);
      if (w.loaded = L, w.loadedUrl = t ?? void 0, !Z.children.length) {
        R(), ke(Z), w.cut.detach(), Oi(w, [], null, null), Cn(w, M.current.section);
        return;
      }
      cf(w);
      const ae = w.part;
      ae && w.ghost && ae.remove(w.ghost), w.ghost && Z.add(w.ghost), zs(Z, Bs(M.current)), M.current.comparison && mf(Z, M.current.comparison.layer), w.hardware = M.current.hardware ?? !0, M.current.seeThrough && Cs(Z, !0), w.root.add(Z, w.rims), w.part = Z, w.localBox = D4(Z), Vi(w, null), en(w, null);
      const fe = v3(Z);
      w.pieces = fe.length, $s(w, Z, M.current.hiddenPieces ?? []), uf(w, M.current.camera), Rs(w, M.current.explode ?? 0, M.current.up), w.posed = "", Is(w, M.current.playback, { ...M.current, section: null }), oo(w, M.current.playback, M.current.trail), M.current.onPieces?.(fe), oe((P) => P + 1), Mn(w, M.current.bed), pf(w, M.current.purge, T), N.current = M.current.camera ?? null, Vi(w, M.current.change), w.cut.detach(), Cn(w, M.current.section), Fs(w, M.current), Oi(w, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges);
      const pe = w.sketch;
      Vs(w, M.current.sketch, null);
      const Ue = ae && pe ? new ge().add(ae, pe) : ae ?? pe;
      Ue && (w.root.add(Ue), Os(w, Ue, Z, !!M.current.instantSwap));
      const { inside: me } = M.current;
      me && me !== "soon" ? ff(w, me) : so(w), M.current.follow && (af(w, !0), lf(w, M.current.follow, M.current.onTurned)), w.render();
    }).catch((j) => {
      if (L !== w.generation) return;
      Vi(w, M.current.change), M.current.comparison?.failed();
      const Z = w.sketch;
      Vs(w, M.current.sketch, null), Os(w, Z, w.sketch, !0), w.render(), console.warn(`ViewerIsland: could not load ${t}`, j);
    });
  }, [t, e.comparison?.glb]), $(() => {
    const w = A.current;
    !w || !e.comparison || (mf(w.part, e.comparison.layer), w.render());
  }, [e.comparison?.layer]), $(() => {
    const w = A.current;
    if (!w) return;
    const { sketch: L } = M.current;
    if (t && w.loaded !== w.generation || !L && !w.sketch) return;
    _i(w);
    const R = w.sketch;
    Vs(w, L, M.current.camera), w.part || Mn(w, M.current.bed), Os(w, R, w.sketch, !1), w.render();
  }, [e.sketch?.id]);
  const pn = JSON.stringify(e.change ?? null);
  $(() => {
    const w = A.current;
    !w || t && w.loaded !== w.generation || !e.change && !w.change || (Vi(w, e.change), w.render());
  }, [pn]);
  const tt = (i ?? [0, 0, 0]).join(",");
  $(() => {
    const w = A.current;
    if (!w || !w.controls) return;
    const L = ++w.targetGeneration;
    if (w.ghost && (w.ghost.parent?.remove(w.ghost), w.ghost.geometry.dispose(), w.ghost.material.dispose(), w.ghost = null), !n) {
      w.render();
      return;
    }
    new Ec().loadAsync(n).then((R) => {
      if (L !== w.targetGeneration) {
        ke(R.scene);
        return;
      }
      const H = b4(R.scene);
      if (!H) return;
      H.attributes.normal || H.computeVertexNormals();
      const Y = new le(
        H,
        new On({
          color: _e.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: wt,
          clippingPlanes: [w.plane]
        })
      );
      Y.name = "target";
      const j = tt.split(",").map(Number);
      Y.position.set(j[0], j[1], j[2]), w.ghost = Y, w.part?.add(Y), w.render();
    }).catch(() => {
    });
  }, [n, tt]), Ze(() => {
    const w = A.current;
    w && Fs(w, M.current);
  }, [t, e.holes, e.activeSize]), Ze(() => {
    E.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Bt = e.follow?.id;
  Ze(() => {
    const w = A.current;
    w && af(w, !!Bt);
  }, [Bt]);
  const Hn = V(e.posedBy);
  Ze(() => {
    const w = A.current;
    if (!w) return;
    const L = w.loadedUrl === t ? e.playback : void 0, R = Hn.current !== e.posedBy;
    R && !Hn.current && (w.recut = w.cut.keep()), R && !e.posedBy && (w.recut?.(), w.recut = null), Hn.current = e.posedBy, Is(w, L, R ? { ...M.current, section: null } : M.current), oo(w, L, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Ze(() => {
    const w = A.current;
    w && u0(w, e.measurement);
  }, [e.measurement]), Ze(() => {
    const w = A.current;
    w && d0(w, e.selected);
  }, [e.selected]), $(() => {
    const w = A.current;
    w && !e.measuring && Tn(w, null);
  }, [e.measuring]), $(() => {
    const w = A.current;
    !w || w.loaded !== w.generation || Oi(w, r ?? [], s, o);
  }, [r, s, o]), $(() => {
    const w = A.current;
    w && (zs(w.part, g), w.render());
  }, [g]), $(() => A.current?.render(!0), [e.motionHandles]), $(() => {
    const w = A.current;
    w && (w.hardware = e.hardware ?? !0, Ni(w), w.render());
  }, [e.hardware]), $(() => {
    const w = A.current;
    w && (w.floorGrid = e.floorGrid ?? !0, w.openFloor = !!e.openFloor, w.keptClear = e.keptClear, w.tower = e.tower, w.floorGrid || za(w), Mn(w, a), df(w), w.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const Mr = !!e.seeThrough;
  $(() => {
    const w = A.current;
    w?.part && (_i(w), Cs(w.part, Mr), w.render());
  }, [Mr]);
  const Sr = typeof e.inside == "string" ? e.inside : e.inside?.id;
  $(() => {
    const w = A.current;
    if (!w || t && w.loaded !== w.generation) return;
    const { inside: L } = M.current;
    if (L && L !== "soon") return ff(w, L);
    if (!(!w.controls || !w.inside && !w.outside)) {
      if (so(w), w.part && (Cs(w.part, !!M.current.seeThrough), $s(w, w.part, M.current.hiddenPieces ?? []), zs(w.part, Bs(M.current))), w.outside && !L) {
        const R = $n(w);
        w.quiet = !0, w.camera.position.copy(w.outside.position), w.controls.target.copy(w.outside.target), w.controls.update(), w.quiet = !1, w.outside = null, gi(w, R);
      }
      w.render();
    }
  }, [Sr]);
  const Jt = V(d);
  $(() => {
    const w = A.current, L = Jt.current;
    Jt.current = d, !(!w || d === void 0 || d === L || w.before) && N4(w);
  }, [d]), $(() => {
    const w = A.current;
    w && pf(w, f, T);
  }, [f, a?.[0], a?.[1]]), $(() => {
    let w = null;
    const L = () => {
      x(!0), w && clearTimeout(w), w = setTimeout(() => x(!1), h4);
    };
    return window.addEventListener("nurb:gridfinity", L), () => {
      window.removeEventListener("nurb:gridfinity", L), w && clearTimeout(w);
    };
  }, []), $(() => {
    const w = A.current;
    w && (w.pitch = b ? f4 : tf, Mn(w, M.current.bed), w.render());
  }, [b]);
  const pc = (l ?? [0, 0, 1]).join(",");
  $(() => {
    const w = A.current;
    if (!w) return;
    const L = new D(...pc.split(",").map(Number)).normalize();
    w.root.quaternion.setFromUnitVectors(L, new D(0, 0, 1)), w.root.updateMatrixWorld(!0), w.part && (uf(w, M.current.camera), Rs(w, w.explode, M.current.up), Mn(w, M.current.bed), Cn(w, M.current.section), Fs(w, M.current), Oi(w, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges)), w.render();
  }, [pc]), $(() => {
    const w = A.current;
    if (w) {
      w.measured.length && w.explode !== (p ?? 0) && M.current.onMeasure?.(null), Rs(w, p ?? 0, M.current.up), !p && w.loadedUrl === t && Is(w, M.current.playback, { ...M.current, section: null });
      for (const L of w.picks.children) L.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), $(() => {
    const w = A.current;
    w && Cn(w, c);
  }, [c]);
  const Xo = e.screen ? JSON.stringify(e.screen) : null;
  $(() => {
    const w = A.current, L = Xo && w?.part ? _M(w.part, JSON.parse(Xo)) : null;
    if (!(!w || !L))
      return w.render(!0), () => {
        L(), A.current === w && w.render(!0);
      };
  }, [Xo, X]);
  const mn = e.flow ?? null;
  $(() => {
    const w = A.current, L = mn && w?.part ? $M(w.part, mn) : null;
    if (!w || !L || !mn) return;
    let R = 0;
    const H = performance.now(), Y = Wn(), j = () => {
      L(Y ? 1.01 : Math.min((performance.now() - H) / (mn.seconds * 1e3), 1) * 1.01), w.render(), !Y && performance.now() - H < mn.seconds * 1e3 && (R = requestAnimationFrame(j));
    };
    j();
    const Z = setTimeout(() => {
      L(0), w.render();
    }, mn.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(R), clearTimeout(Z), L(0), A.current === w && w.render();
    };
  }, [mn?.key]);
  const G0 = (e.hiddenPieces ?? []).join(",");
  $(() => {
    const w = A.current;
    w?.part && ($s(w, w.part, M.current.hiddenPieces ?? []), Cn(w, M.current.section));
  }, [G0]), $(() => {
    const w = A.current;
    w && lf(w, M.current.follow, M.current.onTurned);
  }, [Bt]), Ze(() => {
    const w = A.current;
    w && (gf(w, e.piece?.index, B.current), w.render());
  }, [e.piece]);
  const mc = !!e.onPick || !!e.measuring;
  $(() => {
    const w = A.current;
    w && mc && en(w, null);
  }, [mc]), $(() => {
    const w = A.current;
    if (!w || !(w.part || w.sketch) || !u || w4(u, N.current) || (N.current = u, w.before)) return;
    w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !0;
    const L = rc(w, u, w.box);
    w.quiet = !1, L && w.render();
  }, [u]);
  function q0(w) {
    const L = A.current;
    if (!(!L?.controls || !(L.part || L.sketch))) {
      if (L.nudgeRaf && cancelAnimationFrame(L.nudgeRaf), L.nudgeRaf = 0, L.quiet = !1, L.controls.stopMotion(), Yi(L), w === "home")
        f0(L);
      else {
        const R = L.camera.position.distanceTo(L.controls.target);
        L.box.getCenter(L.controls.target), L.camera.position.fromArray(w), w[0] === 0 && w[1] === 0 && (L.camera.position.y = -1e-6), L.camera.position.setLength(R).add(L.controls.target), L.controls.update();
      }
      Fa(L);
    }
  }
  function K0(w) {
    const L = A.current;
    if (!L?.controls || !L.part) return;
    const R = { position: L.camera.position.clone(), target: L.controls.target.clone() };
    L.controls.stopMotion(), Yi(L);
    const { position: H, target: Y } = s0(w, L.part, L.camera);
    L.quiet = !0, L.camera.position.copy(H), L.controls.target.copy(Y), L.controls.update(), L.quiet = !1, L.touched = !0, L.before && (L.before = null, M.current.onTurned?.()), gi(L, R, () => {
      te(w.name), L.report();
    }), L.render(!0);
  }
  function gc() {
    const w = A.current;
    w?.before && (w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !1, w.before = null, M.current.onTurned?.());
  }
  const Pi = (w, L) => {
    const R = k.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const H = new Rg();
    return H.setFromCamera(
      new bt((w.clientX - R.left) / R.width * 2 - 1, -((w.clientY - R.top) / R.height) * 2 + 1),
      L.camera
    ), H;
  };
  function Ar(w, L, R, H = !1, Y = R) {
    const j = (w.part?.children ?? []).filter((P) => P.isMesh && P.visible), Z = (P) => !w.cut.on || w.plane.distanceToPoint(P.point) >= 0, ae = L.intersectObjects(j.filter((P) => !xt(P.name)), !1).find(Z), fe = Y ? L.intersectObjects(j.filter((P) => P.name === "context"), !1).find(Z) : void 0, pe = fe && (!ae || fe.distance < ae.distance) ? fe : ae, Ue = (P) => 2 * Math.tan(Ee.degToRad(w.camera.fov / 2)) * P / (w.free.height || w.lastH || 1);
    if (w.part && !w.cut.on) {
      const P = Y3(L.ray.clone().applyMatrix4(w.part.matrixWorld.clone().invert()), j.filter((tn) => !xt(tn.name)));
      if (P && (!pe || pe.distance > P.far && P.found.feature.across < Ue(P.far) * 40)) return P.found;
    }
    if (!pe?.face || pe.faceIndex == null) return null;
    const me = Ue(w.camera.position.distanceTo(pe.point));
    return sr(pe.object, pe.faceIndex, pe.object.worldToLocal(pe.point.clone()), pe.face.normal, R ? me * (H ? 14 : 7) : 0, pe === ae ? "part" : "object");
  }
  function yc(w, L, R) {
    const H = R ?? Ar(w, L, !1, !1, !0);
    if (!H) return null;
    const Y = H.feature.on === "object" || ["spot", "curved"].includes(H.feature.kind), j = Y ? K3(H) : H, Z = Y ? [j] : X3(j, w.part.children.filter((fe) => fe.isMesh && !xt(fe.name))), ae = `${j.mesh.uuid}:${j.shape.slice(0, 9).join()}`;
    return w.chosen = { id: ae, found: Z }, { ...j.feature, id: ae, count: Z.length };
  }
  function Y0(w, L, R) {
    if (Ar(w, L, !1)?.feature.kind === "hole") return null;
    const H = (w.part?.children ?? []).filter((ae) => ae.isMesh && ae.visible && !xt(ae.name)), Y = (w.part?.children ?? []).filter((ae) => ae.isMesh && ae.visible && ae.name === "context"), j = L.intersectObjects([...H, ...Y], !1).find((ae) => !w.cut.on || w.plane.distanceToPoint(ae.point) >= 0);
    if (!j?.face || j.faceIndex == null || j.object.name === "context") return null;
    const Z = 2 * Math.tan(Ee.degToRad(w.camera.fov / 2)) * w.camera.position.distanceTo(j.point) / (w.free.height || w.lastH || 1);
    return aM(H, j.object, j.faceIndex, j.object.worldToLocal(j.point.clone()), j.face.normal, Z * (R ? 14 : 7));
  }
  function xc(w, L) {
    const R = (w.part?.children ?? []).filter((j) => j.isMesh && j.visible && !xt(j.name)), H = L.intersectObjects(R, !1)[0];
    if (!H?.face) return;
    const Y = H.object.userData.piece?.index;
    return cM(R.filter((j) => j.userData.piece?.index === Y), {
      mesh: H.object,
      point: H.object.worldToLocal(H.point.clone()),
      normal: H.face.normal
    });
  }
  function wc(w, L) {
    const R = M.current.playback;
    if (!R || !L || !w.part || w.loadedUrl !== t || w.loaded !== w.generation) return;
    const H = L.intersectObjects(w.part.children.filter((Z) => Z.visible && Z.isMesh), !1).find((Z) => !w.cut.on || w.plane.distanceToPoint(Z.point) >= 0), Y = H?.object.userData.piece;
    if (!H || !Y) return;
    const j = R.tracks.findIndex((Z) => Z.pieces.includes(Y.index));
    if (j >= 0) return { index: j, piece: Y, point: H.point };
  }
  const en = (w, L, R, H = "") => {
    const Y = J.current, j = k.current?.getBoundingClientRect();
    if (Y && j && L && R) {
      Y.textContent = dt(L) + H;
      const Z = Math.min(R.clientX - j.left + 14, j.width - Y.offsetWidth - 8), ae = Math.min(R.clientY - j.top + 14, j.height - Y.offsetHeight - 8);
      Y.style.transform = `translate(${Z}px, ${ae}px)`, Y.style.visibility = "visible";
    } else Y && (Y.style.visibility = "hidden");
    k.current && (k.current.style.cursor = L ? "pointer" : ""), !(L === w.lit || !w.part) && (w.lit = L, P3(w.part, L), w.render(!0));
  };
  return /* @__PURE__ */ S(
    "div",
    {
      ref: k,
      className: G("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onPointerDown: (w) => {
        const L = A.current, R = M.current.playback;
        if (E.current = null, C.current = w.isPrimary === !1 || L?.controls?.enabled === !1 ? null : [w.clientX, w.clientY], !C.current || !R || !L?.part || w.target !== L.renderer?.domElement || w.button !== 0 || w.shiftKey || w.ctrlKey || w.metaKey) return;
        const H = wc(L, Pi(w, L));
        if (!H) return;
        L.controls?.stopMotion();
        const Y = R.tracks[H.index], { width: j, height: Z } = w.currentTarget.getBoundingClientRect();
        E.current = {
          id: w.pointerId,
          origin: new bt(w.clientX, w.clientY),
          index: H.index,
          active: !1,
          start: Y === R.track ? R.frame : Y.positions.indexOf(Y.at),
          path: j3(Y, H.piece.index, H.point, L.part, L.camera, j, Z)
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
          const fe = new bt(w.clientX, w.clientY).sub(R.origin);
          if (!R.active) {
            if (fe.length() <= 5) return w.stopPropagation();
            if (C.current = null, L && en(L, null), Math.abs(fe.cross(R.path)) > Math.abs(fe.dot(R.path))) {
              E.current = null;
              return;
            }
            R.active = !0, w.currentTarget.style.cursor = "grabbing";
          }
          w.stopPropagation();
          const pe = j.tracks[R.index], Ue = pe.positions.length - 1, me = Math.round(fe.dot(R.path) / R.path.lengthSq() * Ue);
          gc(), j.seek(pe, Math.max(0, Math.min(Ue, R.start + me)), !0);
          return;
        }
        if (M.current.onSide) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const fe = Pi(w, L);
          return Tn(L, fe && xc(L, fe) || null);
        }
        if (M.current.measuring) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const fe = Pi(w, L);
          return Tn(L, fe && Ar(L, fe, !0));
        }
        if (!L?.part || !L.pieces || !H && !j || Y || w.buttons) return;
        const Z = Pi(w, L), ae = wc(L, Z);
        ae ? (en(L, ae.piece.part || null, w, " · Drag to move"), w.currentTarget.style.cursor = "grab") : en(L, Z && H && Pd(L.part, Z, L.plane, L.cut.on)?.part || null, w);
      },
      onPointerLeave: () => {
        const w = A.current;
        w && (en(w, null), Tn(w, null));
      },
      onPointerUp: (w) => {
        E.current && (w.currentTarget.style.cursor = ""), E.current = null;
        const L = C.current;
        C.current = null;
        const R = A.current, { onHighlight: H, onPick: Y, onPiece: j, measuring: Z, onMeasure: ae, onSelect: fe, onSide: pe, onHand: Ue } = M.current;
        if (!L || !R || !H && !Y && !j && !Z && !fe && !pe || Math.hypot(w.clientX - L[0], w.clientY - L[1]) > 5) return;
        const me = Pi(w, R);
        if (!me) return;
        if (pe) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const $e = xc(R, me);
          return $e === void 0 ? void 0 : (Tn(R, null), pe($e && { normal: $e.feature.normal, piece: $e.feature.piece }));
        }
        if (Z) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const $e = Ar(R, me, !0, w.pointerType === "touch");
          if (!$e) return;
          R.measured = R.measured.length === 1 ? [R.measured[0], $e] : [$e], Tn(R, null), ae?.(nM(R.measured[0], R.measured[1], R.explode > 0 || R.previewing));
          return;
        }
        if (Y) {
          if (w.button !== 0 || R.loaded !== R.generation) return;
          const $e = (R.part?.children ?? []).filter((He) => He.isMesh && He.visible), Di = (He) => !R.cut.on || R.plane.distanceToPoint(He.point) >= 0, Li = me.intersectObjects($e.filter((He) => !xt(He.name)), !1).find(Di), gn = Li ?? me.intersectObjects($e.filter((He) => He.name === "context"), !1).find(Di);
          if (gn?.face) {
            const He = gn.object.worldToLocal(gn.point.clone()), yn = gn.face.normal;
            Y({ point: [He.x, He.y, He.z], normal: [yn.x, yn.y, yn.z], on: Li ? "part" : "object" });
          }
          return;
        }
        const P = R.marks.visible ? me.intersectObjects(R.glows, !1).find(($e) => !R.cut.on || R.plane.distanceToPoint($e.point) >= 0) : void 0, nt = w.shiftKey;
        if (P && !nt) {
          H?.(P.object.userData.finding);
          return;
        }
        const tn = j && R.part ? Pd(R.part, me, R.plane, R.cut.on) : null, nn = Ue && w.button === 0 && R.loaded === R.generation ? Y0(R, me, w.pointerType === "touch") : null;
        Ue?.(!nt && nn?.spot || null, tn);
        const Ei = nn?.spot.kind === "round" ? nn.found : void 0;
        if (tn && j && !nt) {
          en(R, null), j(tn, R.loaded === R.generation ? yc(R, me, Ei) : null);
          return;
        }
        if (j?.(null), fe && w.button === 0 && R.loaded === R.generation) {
          const $e = yc(R, me, Ei);
          ($e || !nt) && fe($e, nt);
        }
        H?.(null);
      },
      children: [
        Mt.map((w, L) => /* @__PURE__ */ h(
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
        ut.some((w) => w.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: ut.map((w, L) => /* @__PURE__ */ S("g", { ref: (R) => {
          re.current[L] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, w.key)) }) : null,
        ut.map((w, L) => /* @__PURE__ */ h(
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
          _n.current[L] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, w.key)) }) : null,
        e.rulers?.map((w, L) => /* @__PURE__ */ h("div", { ref: (R) => {
          se.current[L] = R;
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
        Ae.map(({ text: w }, L) => /* @__PURE__ */ h(
          "div",
          {
            ref: (R) => {
              mt.current[L] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: w
          },
          w
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((w, L) => /* @__PURE__ */ h(
          H3,
          {
            ref: (R) => {
              _.current[L] = R;
            },
            track: w,
            frame: w === e.playback.track ? e.playback.frame : w.positions.indexOf(w.at),
            path: () => A.current ? c0(A.current, w) : [],
            onSeek: (R) => {
              gc(), M.current.playback?.seek(w, R, !0);
            }
          },
          L
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          u4,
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
            ref: J,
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
                AM,
                {
                  cube: v,
                  snap: q0,
                  views: e.views,
                  at: Se,
                  onView: K0,
                  onSave: e.onSaveView && t ? async (w) => {
                    const L = A.current;
                    !L?.controls || !L.part || (await e.onSaveView?.(d4(w, L.part, L.camera, L.controls.target)), te(w));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (w) => {
                    await e.onRemoveView?.(w), te(null);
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
const Nn = [
  { smooth: !0, thin: !1, plain: !1, shadow: !0, pixels: 1 / 0 },
  { smooth: !1, thin: !0, plain: !1, shadow: !0, pixels: 13e5 },
  { smooth: !1, thin: !0, plain: !0, shadow: !1, pixels: 6e5 }
], [p0, B4] = [40, 120], j4 = /swiftshader|llvmpipe|softpipe|basic render|software/i;
let zr;
function W4() {
  if (zr !== void 0) return zr;
  const e = document.createElement("canvas").getContext("webgl2"), t = e?.getExtension("WEBGL_debug_renderer_info");
  return zr = !!t && j4.test(String(e.getParameter(t.UNMASKED_RENDERER_WEBGL))), e?.getExtension("WEBGL_lose_context")?.loseContext(), zr;
}
let yf = 0;
const xf = /* @__PURE__ */ new Map();
async function _4(e, t) {
  const n = xf.get(e);
  if (n !== void 0) return Nn[n];
  const i = Nn.length - 1;
  for (let r = W4() ? i : yf; r <= i; r++) {
    const s = await t(Nn[r]);
    if (s === null) return Nn[r];
    if (!(s > (r < i ? p0 : B4)))
      return yf = r, xf.set(e, r), Nn[r];
  }
  return null;
}
const he = (e) => new D(e[0], e[1], e[2]);
function m0(e, t, n, i) {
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
const It = m0(0.65, 0, 0.35, 1), ni = m0(0.23, 1, 0.32, 1), js = (e) => e, ne = (e, t, n) => Ee.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class U4 {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = he(t.about), this.rows = t.way.map(({ off: o, turn: a, give: l }) => ({ off: he(o), turn: a ? new Ct().setFromAxisAngle(he(a).normalize(), a[3]) : new Ct(), give: l ?? 0 }));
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
    const [o, a] = [n[Math.max(s - 1, 0)], n[s]], l = s ? ne(t, i[s - 1], i[s]) : 1, c = o.off.clone().lerp(a.off, l), u = o.turn.clone().slerp(a.turn, l);
    return r.pitch ? u.setFromAxisAngle(this.axis, 2 * Math.PI * Math.min(c.dot(this.axis), r.threaded ?? 0) / r.pitch) : r.kind === "screw" && r.held && u.setFromAxisAngle(this.axis, Math.min(c.length() / r.held, 1) * 6 * Math.PI), { off: c, turn: u, give: Ee.lerp(o.give, a.give, l) };
  }
  /** When it is where: each stretch eased by itself, and the last bit by what holds it. One that somebody has `known` for a while is turned in quicker. */
  plan(t, n = !1) {
    const i = [];
    let r = 0;
    const s = (p, m, g, y = It) => {
      i.push({ t0: r, t1: r += g, from: p, to: m, ease: y });
    }, o = (p) => Ee.clamp(0.55 + 0.9 * p / t, 0.55, 1.35), { kind: a, held: l, threaded: c } = this.part, { rows: u, at: d, stops: f } = this;
    for (let p = 1; p < f.length; p++) {
      const [m, g] = [f[p - 1], f[p]];
      p > 1 && (r += 0.14);
      const y = Math.max(m, g - Math.max(l ?? 0, 0.03 * t));
      if (p < f.length - 1) s(m, g, o(g - m));
      else if (a === "screw")
        s(m, y, 0.4), r += 0.04, s(y, g, n ? 0.9 : 1.3, js);
      else if (a === "thread") {
        const x = Math.max(m, g - (c ?? 0));
        s(m, x, 0.7), r += 0.08, s(x, g, 1.6);
      } else if (a === "heat")
        s(m, y, 0.5), r += 0.2, s(y, g, 1.3, js);
      else if (a === "snap" && u.some((x) => x.give)) {
        const x = u.flatMap((k, A) => k.give ? [A] : []), [b, v] = [Math.max(m, d[Math.max(x[0] - 1, 0)]), d[Math.min(x[x.length - 1] + 1, d.length - 1)]];
        s(m, b, o(b - m)), r += 0.1, s(b, v, 0.75, js), s(v, g, 0.16, ni);
      } else a === "press" ? (s(m, y, o(y - m)), r += 0.14, s(y, g, 0.45)) : s(m, g, o(g - m));
    }
    return { legs: i, seconds: r || (a === "there" ? 0.9 : 0.5) };
  }
}
function H4(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Ee.lerp(r.from, r.to, r.ease(ne(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const G4 = (e) => {
  const [t, n] = [he(e.along), he(e.out)];
  return { ...e, at: he(e.at), along: t, out: n, side: new D().crossVectors(t, n) };
};
function q4(e, t, n) {
  const i = new D();
  for (const r of t) {
    i.copy(e).sub(r.at);
    const [s, o] = [r.deep * n, i.dot(r.along)];
    if (r.kind === "ring") {
      i.addScaledVector(r.along, -o);
      const u = i.length();
      Math.abs(u - r.long / 2) < 5 && e.addScaledVector(i, s * Ee.clamp(1 - o / r.reach, 0, 1.3) / Math.max(u, 1e-9));
      continue;
    }
    const [a, l] = [i.dot(r.out), i.dot(r.side)];
    if (!(a > -r.thick - 0.06 && a < r.deep + 0.2 && Math.abs(l) < r.wide / 2 + 0.3)) continue;
    let c;
    if (r.kind === "bow") c = (1 - Math.min(Math.abs(o) / (r.long / 2), 1) ** 2) ** 2;
    else {
      if (o >= r.long * 1.5) continue;
      {
        const u = Ee.clamp(o / r.long, 0, 1);
        c = u * u * (3 - u) / 2 + 1.5 * Math.max(o / r.long - 1, 0);
      }
    }
    e.addScaledVector(r.out, -c * s);
  }
  return e;
}
function K4(e, t) {
  if (!e) return 0.62;
  if (e.over !== t.over) return 1.2;
  const n = ({ box: s }) => he(s[0]).add(he(s[1])).multiplyScalar(0.5), i = ({ box: s }) => Math.max(he(s[0]).distanceTo(he(s[1])) / 2, 1e-6), r = Math.acos(Ee.clamp(he(e.toward).normalize().dot(he(t.toward).normalize()), -1, 1));
  return Ee.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
const Y4 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), X4 = 4, Bn = ["screw", "heat"];
function Z4(e, t, n) {
  const i = e.looks.flatMap((f, p) => {
    const m = e.parts.filter(({ part: g }) => g.group === p).map((g) => ({ ...g, box: f.box }));
    return m.length ? [{ look: f, items: m }] : [];
  }), r = ({ look: f }) => he(f.toward).normalize(), s = (f, p) => f.items[0].part.kind === p.items[0].part.kind && f.items[0].part.name === p.items[0].part.name && f.look.over === p.look.over, o = (f) => {
    const p = f.map((y) => f.filter((x) => r(y).dot(r(x)) > 0.9).length), { look: m } = f[p.indexOf(Math.max(...p))], g = (y, x) => [0, 1, 2].map((b) => x(...f.map((v) => v.look.box[y][b])));
    return { look: { ...m, box: [g(0, Math.min), g(1, Math.max)], pale: [...new Set(f.flatMap((y) => y.look.pale ?? []))] }, items: f.flatMap(({ items: y }) => y) };
  }, a = [];
  for (let f = 0; f < i.length; ) {
    let p = f + 1;
    for (; p < i.length && s(i[f], i[p]); ) p++;
    if (p - f <= X4) for (p = f + 1; p < i.length && s(i[f], i[p]) && r(i[f]).dot(r(i[p])) > 0.9; ) p++;
    a.push(p - f > 1 ? o(i.slice(f, p)) : i[f]), f = p;
  }
  if (!t) return a;
  const l = a.filter(({ items: f }) => f.every(({ part: p }) => Bn.includes(p.kind))), c = a[a.indexOf(l[0]) - 1], u = n && !!c && a.slice(a.indexOf(c) + 1).every((f) => l.includes(f) && f.look.over === c.look.over && r(f).dot(r(c)) > 0);
  if (!l.length || !u && l.length < 2 && (!c || c.look.over === l[0].look.over)) return a;
  const d = !u && l.filter((f) => !c || f.look.over === c.look.over).sort((f, p) => p.items.length - f.items.length)[0];
  return d ? a.flatMap((f) => f === d ? [{ look: f.look, items: [...f.items, ...l.filter((p) => p !== d).flatMap(({ items: p }) => p)] }] : l.includes(f) ? [] : [f]) : a.flatMap((f) => f === c ? [{ look: f.look, items: [...f.items, ...l.flatMap(({ items: p }) => p.map((m) => ({ ...m, later: !0 })))] }] : l.includes(f) ? [] : [f]);
}
const ao = 0.7, g0 = 0.3, Q4 = (e, t) => Bn.includes(e.part.kind) && Bn.includes(t.part.kind) && e.way.axis.dot(t.way.axis) > 0.999;
function J4(e, t, n, i, r = !1, s = !1) {
  let o = 0;
  const a = [];
  return Z4(e, r, s).forEach(({ look: l, items: c }, u) => {
    const d = o, f = K4(n, l);
    n = l;
    const p = c.some(({ part: A }) => A.glue?.length) ? [d + f * 0.8, d + f * 0.8 + 0.6] : null, m = p ? p[1] + (i ? 0.2 : 1.2) : d + f + (i ? 0.2 : 0.5), g = new Set(c.filter(({ later: A }) => !A).map(({ part: A }) => A.group)).size > 1, x = g || c.length > 1 && ["screw", "heat", "press"].includes(c[0].part.kind) && !(e.first && u === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / c.length) : 0, b = [];
    let v = 0;
    const k = c.map(({ part: A, way: E, box: C, later: N }, M) => {
      const { legs: T, seconds: I } = E.plan(t, r && s), F = Math.max(m + M * (N ? 0.04 : x), N ? v + 0.1 : 0, ...b.filter((O) => O.part.group !== A.group && !Y4(O.box, C) && !(r && Q4(O, { part: A, way: E }))).map(({ end: O }) => O));
      return b.push({ box: C, part: A, way: E, end: F + I }), N || (v = Math.max(v, F + I)), { part: A, way: E, legs: T, shown: Math.max(d + f * (e.first && u === 0 ? 0.4 : 0.7) + M * Math.min(x, 0.06), g || N ? F - 0.4 : 0), start: F, end: F + I };
    });
    o = Math.max(...k.map(({ end: A }) => A)) + (i ? 0.1 : 0.3), a.push({ look: l, from: d, until: o, travel: f, items: k, glue: p });
  }), { phases: a, seconds: o + (i ? 0.1 : ao + g0) };
}
const [e6, lr, cc] = [90, 1.1, 4.2], [$r, Ws] = [1.15, 1.5], t6 = 1.6, n6 = 40, wf = 28, Br = (e) => e.reduce((t, n) => t + n, 0);
function i6(e, t = e6 - lr - cc) {
  const n = (o) => e.map(({ seconds: a, again: l }) => Math.max(a / (l ? Ws : o), Math.min(a / $r, t6)));
  if (Br(n($r)) <= t) return n($r);
  const i = n(Ws);
  if (Br(i) > t) return i.map((o) => o * t / Br(i));
  let [r, s] = [$r, Ws];
  for (let o = 0; o < 40; o++) {
    const a = (r + s) / 2;
    Br(n(a)) > t ? r = a : s = a;
  }
  return n(s);
}
function r6(e) {
  const t = e.parts.map(({ part: o }) => o).filter(({ kind: o }) => !Bn.includes(o)), n = t.filter(({ kind: o }) => o !== "stick"), i = [...new Set((n.length ? n : t).map(({ name: o }) => o.split(/[,(]/)[0].trim()))].filter((o) => o && o.length <= wf && !/^Piece [A-Z]{1,2}$/.test(o)), r = i.join(" and ");
  return (i.length > 2 ? "" : r.length > wf ? i[0] : r).replace(/^./, (o) => o.toUpperCase());
}
const jr = Math.tan(Ee.degToRad(12)), o6 = Math.tan(Ee.degToRad(0.75)), bf = 0.3, vf = 0.45, _s = 2.2, s6 = 0.5, a6 = [0.589, -0.631, 0.505], { lerp: ii, clamp: ri } = Ee, kf = /* @__PURE__ */ new WeakMap();
function l6(e) {
  const t = kf.get(e);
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
  return kf.set(e, s), s;
}
function Wr(e, t, n, i = 0) {
  const r = new Ct().slerpQuaternions(new Ct(), new Ct().setFromUnitVectors(e.dir, t.dir), n), s = (c) => ii(e.room[c], t.room[c], n), o = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (o * t.room.width), l = ri(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / o))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: ii(e.over, t.over, n),
    low: ii(e.low, t.low, n),
    lens: ii(e.lens, t.lens, n),
    scale: Math.exp(ii(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: s("left"), top: s("top"), width: s("width"), height: s("height") }
  };
}
function c6(e) {
  const t = () => e.film.map((o) => e.timeline(o, !0).seconds);
  t().reduce((o, a) => o + a, 0) > n6 && e.shorten();
  const n = t(), i = i6(e.film.map((o, a) => ({ seconds: n[a], again: e.short && e.again(o) })));
  let r = lr;
  const s = i.map((o) => {
    const a = r;
    return r += o, a;
  });
  return { rates: n.map((o, a) => o / i[a]), marks: s, end: r, seconds: r + cc };
}
async function s7(e, t, n) {
  let i = null;
  const r = (s) => i?.grade === s ? i : (i?.dispose(), i = t(s));
  try {
    const s = await _4(e, async (o) => n() ? r(o).takes() : null);
    if (s && n()) return r(s);
  } catch {
  }
  return i?.dispose(), null;
}
class u6 {
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r, s = Nn[0], o = Math.min(window.devicePixelRatio || 1, 2)) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.grade = s, this.sharp = o, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new fo(), this.lens = new nh(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.room = null, this.onLost = () => this.heard.lost(), this.frame = (c) => {
      this.raf = 0;
      const u = this.last ? Math.min((c - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = c, this.advance(u)) {
        const m = performance.now();
        this.draw(), this.spent.push(performance.now() - m), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: d, paused: f, mode: p } = this.state;
      p !== "off" && !this.raf && (d && !f || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
    }, this.film = c6(i), i.draw(s), this.renderer = n0(s.smooth), this.renderer.setClearColor(0, 0);
    const a = this.renderer.domElement;
    a.className = "block h-full w-full", a.addEventListener("webglcontextlost", this.onLost), t.appendChild(a), t.__nurbSteps = this, this.studio = new t0(this.scene, i.dark), this.studio.furnish(this.renderer, !s.plain), this.studio.simple(this.renderer, s), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
    const l = i.told.whole;
    this.studio.cast(this.renderer, new Fe(new D(-l / 2, -l / 2, 0), new D(l / 2, l / 2, l * 0.8))), this.watch = new ResizeObserver(() => this.state.mode !== "off" && this.draw()), this.watch.observe(t), this.theme = new MutationObserver(() => {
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
      this.thing.finish(_s), this.renderer.shadowMap.needsUpdate = !0, this.eye = null, this.draw(this.whole());
      const s = t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE, 0);
      for (t.flush(); t.getSyncParameter(s, t.SYNC_STATUS) !== t.SIGNALED && !t.isContextLost(); ) await new Promise((o) => setTimeout(o, 1));
      if (t.deleteSync(s), i && (n = Math.min(n, performance.now() - r)), n <= p0) break;
    }
    return this.posed = !1, this.eye = null, document.hidden ? null : n;
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.domElement.style.opacity = "", this.renderer.setClearColor(0, 1), i0(this.renderer);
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
    this.at = ri(t, 0, this.film.seconds), this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds });
  }
  hold(t) {
    this.say({ paused: t });
  }
  /** One moment of the film for a video, without a clock. The eye takes in all that is there, and not only what moves. `draws` is false for whoever only measures. */
  still(t, n, i = !0) {
    this.room = n, this.at = ri(t, 0, this.film.seconds), this.state = { ...this.state, mode: "film", playing: !0, paused: !0, beat: this.beatAt(this.at) }, this.posed = !1, i ? this.draw() : this.aim();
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
    const { w: t, h: n } = this.size;
    let [i, r, s, o] = [1 / 0, 1 / 0, -1 / 0, -1 / 0];
    const a = new D();
    this.scene.updateMatrixWorld();
    for (const l of this.thing.root.children)
      if (!(!(l instanceof le) || "isInstancedMesh" in l || !l.visible || l.material.opacity < 0.05))
        for (const c of l6(l.geometry))
          a.copy(c).applyMatrix4(l.matrixWorld).project(this.lens), i = Math.min(i, a.x), s = Math.max(s, a.x), r = Math.min(r, -a.y), o = Math.max(o, -a.y);
    return { left: (i + 1) * t / 2, top: (r + 1) * n / 2, width: (s - i) * t / 2, height: (o - r) * n / 2 };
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
    const o = ri(r.zoom * t, 0.5, 12), a = o / r.zoom, [l, c] = [s.room.left + s.room.width / 2, s.room.top + s.room.height / 2];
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
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? bf : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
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
      return i.t += t, i.t < vf ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: s, mode: o, seen: a } = this.state;
    if (!r || s) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (o === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
    return this.t += t * (o === "step" && a > 1 ? s6 : 1), this.t > (o === "step" ? this.thing.timeline(this.step, !1).seconds : _s) && this.say({ playing: !1, seen: a + 1 }), !0;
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
    const s = this.live(), o = Array.from({ length: 8 }, (g, y) => this.onTable(new D(n[y & 1][0], n[y >> 1 & 1][1], n[y >> 2 & 1][2]), i ? 1 : 0, r)), a = o.reduce((g, y) => g.add(y), new D()).multiplyScalar(1 / 8), l = he(t).normalize(), c = new D(-l.y, l.x, 0).normalize(), u = new D().crossVectors(l, c), d = this.host.clientHeight || 1, [f, p] = [jr * s.width / d, jr * s.height / d];
    let m = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, p)));
    for (const g of o)
      g.sub(a), m = Math.max(m, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / p) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * m * jr / d, room: s };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: a6, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
  }
  seenAs({ eye: t, room: n }) {
    const i = this.thing.box.min.z;
    return { dir: he(t.toward).normalize(), at: this.onTable(he(t.middle), 0, i), over: 0, low: i, lens: 0, scale: t.tall / n.height, room: n };
  }
  through(t, n, i, r) {
    let [s, o] = [r, r];
    const a = this.thing.timeline(t, i), l = this.whole().scale;
    for (const c of a.phases) {
      const u = It(ne(n, c.from, c.from + c.travel));
      if (u <= 0) break;
      const d = this.seen(this.taken(t, c.look), this.thing.stood(t, a, c));
      s = u < 1 ? Wr(o, d, u, l) : d, o = d;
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
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return Wr(this.from, n.to, It(ne(n.t, 0, vf)));
    const s = (a) => ({ all: new Set(t.after(a)), fresh: new Set(a.parts.flatMap(({ part: l }) => l.objects)), wires: a.wires.after }), o = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), wires: t.told.laid ?? [], own: !0 };
    if (i.mode === "film") {
      const { marks: a, rates: l, end: c } = this.film, u = this.beatAt(this.at), d = t.film, f = (m, g) => ({ ...m, dir: m.dir.clone().applyAxisAngle(new D(0, 0, 1), g) });
      if (u < 0 || u >= d.length) {
        const m = u < 0 ? 99 : this.at - c;
        return r && t.finish(m, u < 0 ? null : s(d[u - 1])), this.there = o, u < 0 ? f(this.whole(), (1 - this.at / lr) * -0.25) : f(Wr(this.lastOf(d[u - 1]), this.whole(), It(ne(m, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(m / cc, 1) * Math.PI)));
      }
      const p = (this.at - a[u]) * l[u];
      return r && t.pose(d[u], p, !0, 0, u ? s(d[u - 1]) : o), this.there = s(d[u]), this.through(d[u], p, !0, u ? this.lastOf(d[u - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / bf : 0, this.was), this.there = s(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? _s : this.t, this.was), this.there = o, this.from ? Wr(this.from, this.whole(), It(ne(this.t, 0, 1.1))) : this.whole());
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
    o.root.matrix.makeTranslation(-d.x, -d.y, -d.z), o.root.matrix.premultiply(new st().makeRotationX(c.over * Math.PI)).premultiply(new st().makeTranslation(0, 0, d.z - c.low + u)), o.root.matrixWorldNeedsUpdate = !0;
    const f = Math.asin(ri(c.dir.z, -1, 1)), p = r.pitch ? ri(f + r.pitch, -1.5, 1.5) : f;
    r.pitch && (r.pitch = p - f);
    const m = Math.atan2(c.dir.y, c.dir.x) + r.yaw, g = new D(Math.cos(p) * Math.cos(m), Math.cos(p) * Math.sin(m), Math.sin(p)), y = ii(o6, jr, c.lens), x = c.scale * l / (2 * y), b = o.told.whole;
    i.fov = Ee.radToDeg(Math.atan(y) * 2), i.aspect = a / l, i.zoom = r.zoom, i.near = Math.max(x - b * 3, x * 0.02), i.far = x + b * 6, i.position.copy(c.at).addScaledVector(g, x), i.lookAt(c.at);
    const { room: v } = c;
    return i.setViewOffset(a, l, a / 2 - (v.left + v.width / 2 + r.x), l / 2 - (v.top + v.height / 2 + r.y), a, l), i.updateProjectionMatrix(), i.updateMatrixWorld(), !0;
  }
}
const Lo = () => new Promise((e) => {
  const { port1: t, port2: n } = new MessageChannel();
  t.onmessage = () => {
    t.close(), e();
  }, n.postMessage(0);
}), d6 = Math.cos(0.5), f6 = 0.05, h6 = 0.012;
function p6(e, t) {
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
    Math.hypot(...d.map((f, p) => f - u[p])) > t * (c ? h6 : f6) && s.push(...l);
  }
  const o = new Float32Array(s.length * 6);
  return s.forEach((a, l) => o.set(e.subarray(a * 6, a * 6 + 6), l * 6)), o;
}
function Mf(e, t, n = !1) {
  const i = new Uint16Array(t, e.corners[0], e.corners[1] * 3), r = new Float32Array(i.length);
  for (let x = 0; x < i.length; x++) r[x] = i[x] / 65535 * e.size;
  const s = new (e.wide ? Uint32Array : Uint16Array)(t, e.triangles[0], e.triangles[1] * 3), o = s.length / 3, a = new Float32Array(s.length), l = new Uint32Array(r.length / 3 + 1);
  for (let x = 0; x < o; x++) {
    const [b, v, k] = [s[x * 3] * 3, s[x * 3 + 1] * 3, s[x * 3 + 2] * 3], [A, E, C] = [r[v] - r[b], r[v + 1] - r[b + 1], r[v + 2] - r[b + 2]], [N, M, T] = [r[k] - r[b], r[k + 1] - r[b + 1], r[k + 2] - r[b + 2]], [I, F, O] = [E * T - C * M, C * N - A * T, A * M - E * N], re = Math.hypot(I, F, O) || 1;
    a[x * 3] = I / re, a[x * 3 + 1] = F / re, a[x * 3 + 2] = O / re;
    for (let J = 0; J < 3; J++) l[s[x * 3 + J] + 1]++;
  }
  for (let x = 1; x < l.length; x++) l[x] += l[x - 1];
  const [c, u] = [l.slice(), new Uint32Array(s.length)];
  for (let x = 0; x < s.length; x++) u[c[s[x]]++] = Math.floor(x / 3);
  const [d, f] = [new Float32Array(s.length * 3), new Float32Array(s.length * 3)];
  for (let x = 0; x < s.length; x++) {
    const [b, v] = [s[x], Math.floor(x / 3) * 3];
    let [k, A, E] = [0, 0, 0];
    for (let N = l[b]; N < l[b + 1]; N++) {
      const M = u[N] * 3;
      a[v] * a[M] + a[v + 1] * a[M + 1] + a[v + 2] * a[M + 2] < d6 && v !== M || (k += a[M], A += a[M + 1], E += a[M + 2]);
    }
    const C = Math.hypot(k, A, E) || 1;
    d.set(r.subarray(b * 3, b * 3 + 3), x * 3), f[x * 3] = k / C, f[x * 3 + 1] = A / C, f[x * 3 + 2] = E / C;
  }
  const p = new Ft();
  p.setAttribute("position", new at(d, 3)), p.setAttribute("normal", new at(f, 3));
  const m = new Ft();
  m.setAttribute("position", new at(r, 3)), m.setIndex(new at(s, 1));
  const g = Dm(m, 25), y = n ? p6(g, e.size) : g;
  return { mesh: p, edges: new dn().setPositions(y), lines: y };
}
const lo = 10726841, m6 = 16183780, Sf = 1.15, Fi = 0.26, g6 = 6, y6 = 0.25, Af = new D(0, 0, 1), Tf = 0.5, x6 = 0.18, w6 = { during: [], after: [] }, Us = 0.3, zi = (e, t) => e.clone().multiplyScalar(t ? 0.45 : 0.62);
function b6(e) {
  if (!e) return new Ne(lo);
  const t = new Ne(e);
  if (t.getHex() === Xl || t.getHex() === No) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new Ne(lo) : t.lerp(new Ne(lo), 0.55);
}
const v6 = 2, Hs = (e) => e.parts.map(({ part: t }) => Bn.includes(t.kind) ? "driven" : t.name.split(/[,(]/)[0].trim().replace(/ (?:[A-Z]{1,2}|\d+)$/, ""));
class k6 {
  constructor(t, n, i, r = null, s = zt) {
    this.told = t, this.numbers = n, this.dark = s, this.root = new ge(), this.box = new Fe(), this.steps = [], this.film = [], this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.wires = [], this.glue = new Og(new Mi(1, 10, 8), new On({ color: m6, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.faint = 1, this.real = !1, this.grade = { thin: !1, plain: !1 }, this.short = !1, this.shapes = r && !r.gone ? r.shapes : { by: /* @__PURE__ */ new Map(), users: 0 }, this.shapes.users++;
    for (const o of t.shapes) if (o.corners[0] + o.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: o, at: a, color: l, soft: c }) => {
      const { corners: u, size: d } = t.shapes[o], f = new Uint16Array(n, u[0], u[1] * 3), [p, m] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let y = 0; y < f.length; y++)
        f[y] < p[y % 3] && (p[y % 3] = f[y]), f[y] > m[y % 3] && (m[y % 3] = f[y]);
      const g = he(a);
      return { at: g, box: new Fe(he(p).multiplyScalar(d / 65535).add(g), he(m).multiplyScalar(d / 65535).add(g)), color: new Ne(l ?? an), calm: b6(l), soft: !!c, drawn: null };
    });
    for (const o of i) {
      const a = t.steps[o];
      if (!a || !("parts" in a)) continue;
      const { before: l } = a, c = a.parts.filter(({ objects: d }) => d.length);
      for (const { gives: d } of c) for (const { objects: f, springs: p } of d ?? []) for (const m of f) this.bends.set(m, p.map(G4));
      const u = {
        id: o,
        before: l,
        parts: c.map((d) => ({ part: d, way: new U4(d, this.around(d.objects).getSize(new D()).length() / 2) })),
        looks: a.looks.map((d, f) => this.placed(d, c, f, l)),
        first: !l.length,
        wires: a.wires ?? w6
      };
      for (const { part: d, way: f } of u.parts) d.kind === "screw" && d.held && /screw|bolt/i.test(d.name) && this.screws.set(d.objects[0], { way: f.axis, held: d.held, kind: /hex|socket/i.test(d.name) ? "hex" : /slot/i.test(d.name) ? "slot" : "cross" });
      c.length && (a.still !== "looking" && this.steps.push(u), this.film.push(u));
    }
    this.box = this.around(this.end), this.middle = this.box.getCenter(new D()), this.glue.count = 0, this.glue.frustumCulled = !1, this.root.add(this.glue), this.root.matrixAutoUpdate = !1;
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
    if (n.some((u) => u.group === i && !Bn.includes(u.kind))) return t;
    const s = n.filter((u) => !Bn.includes(u.kind)).flatMap(({ objects: u }) => u), { min: o, max: a } = this.around(s.length ? s : r.length ? r : this.end), l = new Fe(he(t.box[0]), he(t.box[1])), c = l.getCenter(new D());
    return l.expandByPoint(new D(...[0, 1, 2].map((u) => (Math.abs(o.getComponent(u) - c.getComponent(u)) < Math.abs(a.getComponent(u) - c.getComponent(u)) ? o : a).getComponent(u)))), l.expandByVector(l.getSize(new D()).multiplyScalar(-0.5).addScalar(this.told.whole * x6).max(new D())), { ...t, box: [l.min.toArray(), l.max.toArray()] };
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
    for (const i of t.looks) n.union(new Fe(he(i.box[0]), he(i.box[1])));
    return [n.min.toArray(), n.max.toArray()];
  }
  around(t) {
    return t.reduce((n, i) => n.union(this.pieces[i].box), new Fe());
  }
  timeline(t, n) {
    const i = `${t.id}`;
    if (!this.lines.has(i)) {
      const r = (o) => {
        const a = o.indexOf(t);
        return a > 0 ? o[a - 1].looks.at(-1) ?? null : null;
      }, s = (o, a) => J4(t, this.told.whole, r(o), a, a && this.short, this.film.slice(0, this.film.indexOf(t)).filter((l) => Hs(l).includes("driven")).length >= v6);
      this.lines.set(i, { slow: s(this.steps, !1), brisk: s(this.film, !0) });
    }
    return this.lines.get(i)[n ? "brisk" : "slow"];
  }
  /** Whether steps before it showed all of its kinds of pieces already. */
  again(t) {
    const n = new Set(this.film.slice(0, this.film.indexOf(t)).flatMap(Hs));
    return Hs(t).every((i) => n.has(i));
  }
  /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
   * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
  wearOwn() {
    const t = ({ box: r }) => {
      const { x: s, y: o, z: a } = r.getSize(new D());
      return s * o + o * a + a * s;
    }, [n, i] = this.end.reduce(([r, s], o) => {
      const [a, { color: l }] = [t(this.pieces[o]), this.told.objects[o]];
      return [r + a, s + (l && ![Xl, No, an].includes(new Ne(l).getHex()) ? a : 0)];
    }, [0, 0]);
    if (this.real = i > n * y6, this.real) for (const r of this.pieces) r.calm = r.color.clone();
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
        if (performance.now() - i > g6) {
          if (await Lo(), this.gone || !n()) return !1;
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
    return this.grade.plain ? new Fg(n) : new On({ metalness: 0, roughness: t, ...n });
  }
  edged(t) {
    return this.grade.thin ? (t.thin ??= new Ft().setAttribute("position", new at(t.lines.slice(), 3)), new yi(t.thin, new Rt({ toneMapped: !1 }))) : new vt(t.edges, new Ht({ linewidth: Sf, toneMapped: !1 }));
  }
  /** From now on it is drawn like this, with all that is made already. */
  draw(t) {
    t.thin === this.grade.thin && t.plain === this.grade.plain || (this.grade = t, this.pieces.forEach(({ drawn: n }, i) => {
      n && (n.mesh.material.dispose(), n.mesh.material = this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), n.line && (n.line.removeFromParent(), n.line.material.dispose(), n.line = this.edged(n.rest?.shape ?? this.shapes.by.get(this.named(this.told.objects[i].shape))), n.rest && (n.line.frustumCulled = !1), n.mesh.add(n.line)));
    }), this.wires.forEach(({ mesh: n }) => {
      n.material.dispose(), n.material = this.lit(0.7, { side: wt });
    }));
  }
  make(t) {
    const n = this.pieces[t];
    if (n.drawn || this.gone) return;
    const i = this.told.objects[t].shape, r = this.bends.has(t);
    let s = this.shapes.by.get(this.named(i));
    s || this.shapes.by.set(this.named(i), s = Mf(this.told.shapes[i], this.numbers, this.real));
    const o = r ? Mf(this.told.shapes[i], this.numbers, this.real) : s, a = new le(o.mesh, this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = o.lines.length && !n.soft ? this.edged(o) : null, c = new le(s.mesh, new De({ transparent: !0, depthWrite: !1, toneMapped: !1, color: an, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    this.real && c.material.color.copy(n.color);
    const u = new le(o.mesh, new De({ transparent: !0, depthWrite: !1, depthFunc: Yf, toneMapped: !1, color: this.real ? n.color : an }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: o.mesh.attributes.position.array.slice(), lines: o.lines, shape: o, bent: 0 } : null };
  }
  /** Makes a wire, a round line along its points. */
  lead(t) {
    const { color: n, r: i, points: r } = this.told.wires[t], s = new Qf(r.map(he)), o = new Ne(n), a = new le(new Jf(s, Math.max(r.length - 1, 2), i, 8), this.lit(0.7, { side: wt }));
    a.castShadow = a.receiveShadow = !0, a.visible = !1, this.root.add(a), this.wires[t] = { mesh: a, color: o, calm: this.real ? o : o.clone().lerp(new Ne(lo), 0.5), high: r.reduce((l, [, , c]) => l + c, 0) / r.length };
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
      const d = new th(), [f, p] = [0.13, 0.62];
      (s === "hex" ? Array.from({ length: 6 }, (g, y) => [0.55 * Math.cos(y * Math.PI / 3), 0.55 * Math.sin(y * Math.PI / 3)]) : s === "slot" ? [[-p, -f], [p, -f], [p, f], [-p, f]] : [[-f, -p], [f, -p], [f, -f], [p, -f], [p, f], [f, f], [f, p], [-f, p], [-f, f], [-p, f], [-p, -f], [-f, -f]]).forEach(([g, y], x) => x ? d.lineTo(g, y) : d.moveTo(g, y)), this.marks.set(s, new eh(d));
    }
    const { box: o, at: a } = this.pieces[t], l = o.getSize(new D()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new le(this.marks.get(s), new De({ toneMapped: !1, side: wt, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(o.getCenter(new D()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new Ct().setFromUnitVectors(Af, i), new D(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, s) {
    const { phases: o } = this.timeline(t, i);
    if (this.faint = 1, s?.own && t.first) {
      const x = Math.min(...o[0].items.map(({ shown: b }) => b));
      if (n < x) {
        this.finish(99), this.faint = 1 - ni(ne(n, 0, Math.min(Fi, x)));
        return;
      }
      s = null;
    }
    const a = new Set(t.before), l = /* @__PURE__ */ new Map();
    for (const x of o) for (const b of x.items) for (const v of b.part.objects) l.set(v, [b, x]);
    this.pieces.forEach((x, b) => {
      if (!x.drawn) return;
      const v = l.get(b);
      if (v) return this.move(b, v[0], n, i, v[1] === o[0] ? r : 0);
      let k = 0, A = zi(x.calm, this.dark());
      const E = x.calm.clone();
      if (a.has(b)) {
        k = !s || s.all.has(b) ? 1 : ni(ne(n, 0, Fi)), s?.fresh.has(b) && !this.real && (A = new Ne(an).lerp(A, ne(n, 0, Fi)));
        for (const C of o) {
          const N = Math.min(ne(n, C.from + C.travel * 0.5, C.from + C.travel), 1 - ne(n, C.until - 0.1, C.until + 0.25));
          C.look.pale?.includes(b) && (k = Math.min(k, Ee.lerp(1, 0.16, N)));
          const M = C.items.find(({ part: T }) => T.aside?.includes(b));
          M && (k = Math.min(k, 1 - Math.min(ne(n, C.from, C.from + 0.3), 1 - ne(n, M.end, M.end + 0.3))));
        }
      } else s?.all.has(b) && (k = 1 - ne(n, 0, Fi));
      if (s?.own) {
        const C = a.has(b) ? ne(n, 0, Fi) : 0;
        E.lerp(x.color, 1 - C), A = zi(E, this.dark());
      }
      this.wear(b, { color: E, edge: A, alpha: k, veil: k < 0.996 });
    }), this.glueOn(o, n);
    const c = o.flatMap((x) => x.items), [u, d] = [Math.min(...c.map(({ start: x }) => x)), Math.max(...c.map(({ end: x }) => x)) + (i ? 0 : ao)], f = i ? 0.2 : Us, [p, m] = [ne(n, 0, Math.min(f, u)), ne(n, d, d + f)], { during: g, after: y } = t.wires;
    this.laid((x) => {
      const b = g.includes(x) ? !s || s.wires.includes(x) ? 1 : p : s?.wires.includes(x) ? 1 - p : 0;
      return Ee.lerp(b, y.includes(x) ? 1 : 0, m);
    }, () => s?.own ? 1 - p : 0);
  }
  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t, n = null) {
    this.faint = 1;
    const i = new Set(this.end), r = Math.max(this.box.max.z - this.box.min.z, 1), s = (a) => It(ne(t, 0.35 + a * 0.8, 0.95 + a * 0.8)), o = this.told.laid ?? [];
    this.laid((a) => o.includes(a) ? !n || n.wires.includes(a) ? 1 : ne(t, 0, Us) : n?.wires.includes(a) ? 1 - ne(t, 0, Us) : 0, (a) => s((a - this.box.min.z) / r)), this.pieces.forEach((a, l) => {
      if (!a.drawn) return;
      const c = (a.box.min.z / 2 + a.box.max.z / 2 - this.box.min.z) / r, u = a.calm.clone().lerp(a.color, s(c));
      this.wear(l, { color: u, edge: zi(u, this.dark()), alpha: i.has(l) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: s, start: o, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, p = n.kind === "there", m = Math.max(ni(u), p ? It(ne(l, s, s + Tf)) : ni(ne(l, s, s + 0.24))), { off: g, turn: y, give: x } = i.pose(H4(r, l - o, i.long)), b = p ? ne(l, s + Tf, a + 0.2) : c ? ne(l, a, a + 0.2) : ne(l, a + ao, a + ao + g0), v = this.real ? d.color : new Ne(an);
    this.wear(t, { color: v.clone().lerp(d.calm, b), edge: this.real ? zi(v, this.dark()) : zi(v, this.dark()).lerp(v, b), alpha: m, veil: !1, heavy: b > 0.5 && !this.real, through: 0.35 * (1 - b) * m, ghost: i.long ? m * (1 - ne(ne(l, o, a), 0.55, 0.95)) * (this.dark() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new st().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new st().makeRotationFromQuaternion(y)), f.matrix.premultiply(new st().makeTranslation(i.about.clone().add(g)));
    for (const { objects: k } of n.gives ?? []) for (const A of k) this.bend(A, x);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: s, heavy: o = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u } = this.pieces[t], { mesh: d, line: f, mark: p, ghost: m, through: g } = u;
    if (d.visible = r > 4e-3, m.visible = l > 0.01, !d.visible) return;
    d.matrix.makeTranslation(c);
    const y = r < 0.996 || a > 0.01;
    for (const x of [d.material, f?.material])
      x && (x.opacity = r, x.transparent !== y && (x.transparent = y, x.needsUpdate = !0), x.depthWrite = !s);
    d.material.color.copy(n), d.renderOrder = s ? 0.5 : y ? 2 : 0, d.castShadow = r > 0.6, f && (f.renderOrder = d.renderOrder, f.material.color.copy(i), this.grade.thin || (f.material.linewidth = o ? 2 : Sf)), g.visible = a > 0.01, g.material.opacity = a, m.material.opacity = l, p && (p.visible = r > 0.5, p.material.color.copy(i).multiplyScalar(0.6));
  }
  /** Draws a piece with its springs pushed back. */
  bend(t, n) {
    const { at: i, drawn: r } = this.pieces[t], [s, o] = [r?.rest, this.bends.get(t)];
    if (!s || !o || s.bent === n) return;
    s.bent = n;
    const a = new D(), l = (d, f) => {
      for (let p = 0; p < d.length; p += 3)
        q4(a.set(d[p], d[p + 1], d[p + 2]).add(i), o, n).sub(i), f[p] = a.x, f[p + 1] = a.y, f[p + 2] = a.z;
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
        const f = u / d.length * 0.7, p = o * ni(ne(ne(n, ...r), f, f + 0.3)), m = ne(n, l - 0.35, l), g = p * (1 + 0.9 * m);
        p > 0 && m < 1 && i < 1600 && this.glue.setMatrixAt(i++, new st().compose(he(c), new Ct().setFromUnitVectors(Af, this.faces(a, he(c))), new D(g, g, p * 0.1 * (1 - 0.8 * m))));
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
function a7(e, t, n) {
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
const y0 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', $i = 0.1, M6 = 0.5, Cf = [0.9, 0.94], S6 = 0.96, Gs = (e, [t, n, i]) => {
  const [r, s] = [e.width * Math.exp(i), e.height * Math.exp(i)];
  return { left: t - r / 2, top: n - s / 2, width: r, height: s };
};
function x0(e, t) {
  const [n, i] = [e.left + e.width / 2, e.top + e.height / 2];
  return Math.max(0, Math.log(Math.max(2 * Math.max(n - t.left, t.left + t.width - n) / (e.width * S6), 2 * Math.max(i - t.top, t.top + t.height - i) / e.height)) || 0);
}
function A6(e, t, n) {
  const i = Math.exp(-x0(e, n));
  if (!(i > 0 && i < 1)) return t;
  const [r, s] = [e.left + e.width / 2, e.top + e.height / 2];
  return { left: r + (t.left - r) * i, top: s + (t.top - s) * i, width: t.width * i, height: t.height * i };
}
async function T6(e, t, n, i) {
  const r = [t.left + t.width / 2, t.top + t.height / 2], s = Math.ceil(e / $i) + 1, o = [];
  for (let g = 0; g < s; g++) {
    let y = o[g - 1] ?? [...r, 0];
    for (let x = 0; x < (g ? 2 : 5); x++) {
      const b = n(Math.min(g * $i, e), Gs(t, y)), v = Math.log(Math.min(t.width * Cf[0] / b.width, t.height * Cf[1] / b.height));
      if (!Number.isFinite(v)) break;
      const k = Math.exp(v);
      y = [r[0] + (y[0] - b.left - b.width / 2) * k, r[1] + (y[1] - b.top - b.height / 2) * k, y[2] + v];
    }
    o.push(y), g % 8 === 7 && await i();
  }
  const a = Math.round(M6 / $i), l = (g) => Array.from({ length: a * 2 + 1 }, (y, x) => Math.max(0, Math.min(s - 1, g + x - a))), c = o.map((g, y) => Math.min(...l(y).map((x) => o[x][2]))), u = l(0).map((g, y) => 1 + Math.cos((y - a) / (a + 1) * Math.PI)), d = u.reduce((g, y) => g + y, 0), f = o.map((g, y) => {
    const x = l(y), b = (E) => x.reduce((C, N, M) => C + E(N) * u[M], 0) / d, v = b((E) => c[E]), [k, A] = [0, 1].map((E) => r[E] + b((C) => (o[C][E] - r[E]) / Math.exp(o[C][2])) * Math.exp(v));
    return [k, A, v];
  }), p = [];
  for (let g = 0; g < s; g++) {
    const y = n(Math.min(g * $i, e), Gs(t, f[g]));
    p.push(x0(t, y)), g % 8 === 7 && await i();
  }
  const m = p.map((g, y) => Math.max(...l(y).map((x) => p[x])));
  return m.forEach((g, y) => {
    const x = l(y).reduce((A, E, C) => A + m[E] * u[C], 0) / d, [b, v, k] = f[y];
    f[y] = [r[0] + (b - r[0]) * Math.exp(-x), r[1] + (v - r[1]) * Math.exp(-x), k - x];
  }), (g) => {
    const y = Math.min(Math.max(g / $i, 0), s - 1), [x, b] = [f[Math.floor(y)], f[Math.ceil(y)]];
    return Gs(t, x.map((v, k) => v + (b[k] - v) * (y % 1)));
  };
}
const un = 30, oi = (e) => Uint8Array.from(e, (t) => t.charCodeAt(0)), jt = (...e) => e.flatMap((t) => [t >> 8 & 255, t & 255]), Le = (...e) => e.flatMap((t) => [t >>> 24, t >> 16 & 255, t >> 8 & 255, t & 255]), Sn = (e) => new Array(e).fill(0), Nf = Le(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824);
function be(e, ...t) {
  const n = t.reduce((s, o) => s + o.length, 8), i = new Uint8Array(n);
  i.set(Le(n)), i.set(oi(e), 4);
  let r = 8;
  for (const s of t)
    i.set(s, r), r += s.length;
  return i;
}
function C6(e, t, n, i, r, s, { curve: o, matrix: a }) {
  const l = r.length, c = be("avcC", [1, n[1], n[2], n[3], 255, 225, ...jt(n.length)], n, [1, ...jt(i.length)], i, n[1] === 100 ? [253, 248, 248, 0] : []), u = be("avc1", Sn(6), jt(1), Sn(16), jt(e, t), Le(4718592, 4718592, 0), jt(1), Sn(32), jt(24, 65535), c, be("colr", oi("nclx"), jt(1, o, a), [0])), d = (y) => be("stbl", be("stsd", Le(0, 1), u), be("stts", Le(0, 1, l, 1)), be("stss", Le(0, s.length, ...s)), be("stsc", Le(0, 1, 1, l, 1)), be("stsz", Le(0, 0, l, ...r)), be("stco", Le(0, 1, y))), f = (y) => be(
    "moov",
    be("mvhd", Le(0, 0, 0, un, l, 65536), jt(256), Sn(10), Nf, Sn(24), Le(2)),
    be(
      "trak",
      be("tkhd", Le(3, 0, 0, 1, 0, l), Sn(16), Nf, Le(e * 65536, t * 65536)),
      be(
        "mdia",
        be("mdhd", Le(0, 0, 0, un, l), jt(21956, 0)),
        be("hdlr", Le(0, 0), oi("vide"), Sn(13)),
        be("minf", be("vmhd", Le(1, 0, 0)), be("dinf", be("dref", Le(0, 1), be("url ", Le(1)))), d(y))
      )
    )
  ), p = be("ftyp", oi("isom"), Le(512), oi("isomiso2avc1mp41")), m = p.length + f(0).length + 8, g = new Uint8Array(m);
  return g.set(p), g.set(f(m), p.length), g.set(Le(r.reduce((y, x) => y + x, 8)), m - 8), g.set(oi("mdat"), m - 4), g;
}
function N6(e) {
  const t = (r) => e[r] << 8 | e[r + 1], n = e.slice(8, 8 + t(6)), i = 8 + n.length;
  if ((e[5] & 31) !== 1 || e[i] !== 1) throw new Error("the video has more than one set of parameters");
  return [n, e.slice(i + 3, i + 3 + t(i + 1))];
}
function P6(e, t, n = 1) {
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
function E6(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [];
  let i = !1;
  for (let s = 0; s < e.length; ) {
    const o = s + 4 + t.getUint32(s), a = e[s + 4] & 31;
    (a === 1 || a === 5) && n.push(e.subarray(s, o)), i ||= a === 5, s = o;
  }
  const r = new Uint8Array(n.reduce((s, o) => s + o.length, 0));
  return n.reduce((s, o) => (r.set(o, s), s + o.length), 0), { data: r, key: i };
}
const $a = {
  wide: { w: 960, h: 540, room: { left: 0, top: 78, width: 960, height: 410 }, words: [44, 60], letters: 30, mark: { size: 15, low: 512, right: !0 } },
  // A phone's own buttons lie over the top 120 and the bottom 170.
  upright: { w: 540, h: 960, room: { left: 0, top: 186, width: 540, height: 580 }, words: [36, 160], letters: 40, mark: { size: 20, low: 806, right: !1 } },
  square: { w: 540, h: 540, room: { left: 0, top: 72, width: 540, height: 408 }, words: [32, 52], letters: 27, mark: { size: 15, low: 514, right: !0 } }
}, w0 = { 1080: 4e6, 720: 2e6 }, D6 = 1e6, L6 = 2, R6 = "avc1.640028", I6 = 4, Ba = 0.15, V6 = 'Satoshi, "Instrument Sans", system-ui, sans-serif', b0 = (e, t, n, i = !1) => ({ codec: R6, width: $a[e].w * t / 540, height: $a[e].h * t / 540, bitrate: n, framerate: un, latencyMode: i ? "realtime" : "quality", avc: { format: "avc" } }), O6 = 2e4;
let F6 = null;
const l7 = () => F6 ??= z6().catch(() => !1);
async function z6() {
  if (typeof VideoEncoder > "u") return !1;
  typeof MediaRecorder > "u" ? document.createElement("video").canPlayType("video/mp4") : MediaRecorder.isTypeSupported("video/mp4");
  const e = b0("upright", 1080, w0[1080]);
  if (!(await VideoEncoder.isConfigSupported(e)).supported) return !1;
  const t = Object.assign(document.createElement("canvas"), { width: e.width, height: e.height }), n = t.getContext("2d", { alpha: !1 });
  return new Promise((i) => {
    let [r, s] = [0, !1];
    const o = new VideoEncoder({
      output: (c, u) => {
        r++, s ||= !!u?.decoderConfig?.description;
      },
      error: () => l(!1)
    }), a = setTimeout(() => l(!1), O6), l = (c) => {
      clearTimeout(a), o.state !== "closed" && o.close(), i(c);
    };
    try {
      o.configure(e);
      for (let c = 0; c < 3; c++) {
        n.fillStyle = ["#e5f0fb", "#fe4f2d", "#141a22"][c], n.fillRect(0, 0, t.width, t.height);
        const u = new VideoFrame(t, { timestamp: Ro(c), duration: Ro(1) });
        o.encode(u, { keyFrame: c === 0 }), u.close();
      }
      o.flush().then(() => l(s && r === 3), () => l(!1));
    } catch {
      l(!1);
    }
  });
}
const Ro = (e) => Math.round(e * 1e6 / un);
async function $6(e, t, n, { shape: i, title: r, made: s, size: o = 1080, most: a, dark: l, signal: c, progress: u }) {
  const d = o / 540, f = l ?? zt(), { w: p, h: m, room: g, words: y, letters: x, mark: b } = $a[i], v = new k6(e, t, n, null, () => f);
  v.wearOwn();
  const k = document.createElement("div");
  k.style.cssText = `position:fixed;left:-9999px;top:0;width:${p}px;height:${m}px`;
  let A = null, E = !1;
  const C = () => {
    A?.dispose(), v.dispose(), k.remove();
  };
  try {
    await v.prepare([.../* @__PURE__ */ new Set([...v.needs(), ...v.film.flatMap((se) => v.needs(se))])]), c?.throwIfAborted(), document.body.append(k);
    const N = A = new u6(k, () => k, v, { state: () => {
    }, film: () => {
    }, lost: () => E = !0 }, Nn[0], a ? 2 : d);
    await Lo(), c?.throwIfAborted();
    const { marks: M, end: T } = N.film, I = a ? T + L6 : N.film.seconds, F = (se) => se >= T ? M.length : M.filter((Ae) => se >= Ae).length - 1, O = v.film.map(r6), re = getComputedStyle(document.documentElement), J = (se, Ae, ye) => (f !== zt() ? "" : re.getPropertyValue(`--color-${se}`).trim()) || (f ? ye : Ae), [B, U, _] = [a ? f ? "#141a22" : "#e5f0fb" : J("stage", "#e5f0fb", "#0e1218"), J("ink", "#121821", "#edf1f6"), J("on-stage-muted", "#556174", "#8f9bad")], X = new Image();
    X.src = `data:image/svg+xml,${encodeURIComponent(y0.replace('fill="#121821"', `fill="${U}"`))}`, await Promise.all([X.decode(), document.fonts.load("700 30px Satoshi"), document.fonts.load('500 15px "Instrument Sans"')]);
    const oe = await T6(I, g, (se, Ae) => (u?.(se / I * Ba), N.still(se, Ae, !1), N.reach()), async () => {
      await Lo(), c?.throwIfAborted();
    }), Se = document.createElement("canvas");
    Se.width = p * d, Se.height = m * d;
    const te = Se.getContext("2d", { alpha: !1 }), mt = (se, Ae, ye = 0) => {
      !se || Ae <= 0 || (te.globalAlpha = Ae, te.fillStyle = U, te.font = `700 ${x}px ${V6}`, te.fillText(se, y[0], y[1] + ye, p - y[0] * 2), te.globalAlpha = 1);
    };
    return { canvas: Se, seconds: I, draw: (se, Ae = s) => {
      if (N.still(se, oe(se), !1), N.still(se, A6(g, oe(se), N.reach())), E) throw new Error("the graphics chip was taken away");
      te.setTransform(d, 0, 0, d, 0, 0), te.fillStyle = B, te.fillRect(0, 0, p, m), te.globalAlpha = N.faint, te.drawImage(N.canvas, 0, 0, p, m), te.globalAlpha = 1;
      const ye = F(se);
      if (ye < 0) mt(r, 1 - ne(se, lr - 0.2, lr));
      else if (ye < M.length) {
        const Bt = O[ye - 1] === O[ye] ? 1 : It(ne(se, M[ye] + 0.05, M[ye] + 0.3));
        mt(O[ye], Math.min(Bt, O[ye + 1] === O[ye] ? 1 : 1 - ne(se, (M[ye + 1] ?? T) - 0.12, M[ye + 1] ?? T)), (1 - Bt) * 8);
      } else mt(r, It(ne(se, T + 0.5, T + 0.95)));
      if (!Ae || ye < M.length) return;
      const Mt = "Made with";
      te.globalAlpha = It(ne(se, T + 1.1, T + 1.6)), te.font = `500 ${b.size}px "Instrument Sans", system-ui, sans-serif`, te.fillStyle = _;
      const [ut, Un] = [b.size * 4.8, b.size * 0.55], pn = te.measureText(Mt).width + Un + ut, tt = b.right ? p - y[0] - pn : y[0];
      te.fillText(Mt, tt, b.low), te.drawImage(X, tt + pn - ut, b.low - ut * 0.2, ut, ut * 46 / 166), te.globalAlpha = 1;
    }, says: O, reach: () => N.reach(), dispose: C };
  } catch (N) {
    throw C(), N;
  }
}
async function c7(e, t, n, i) {
  const { signal: r, progress: s, shape: o, size: a = 1080, most: l } = i, c = await $6(e, t, n, i), u = Math.round(c.seconds * un), d = async (f, p) => {
    const m = [], g = [];
    let y = null, x, b = null, v = !1;
    const k = new VideoEncoder({
      output: (I, F) => {
        try {
          const O = F?.decoderConfig?.description;
          O && (y ??= N6(ArrayBuffer.isView(O) ? new Uint8Array(O.buffer, O.byteOffset, O.byteLength) : new Uint8Array(O))), x ??= F?.decoderConfig?.colorSpace?.matrix, v ||= Math.round(I.timestamp * un / 1e6) !== m.length;
          const re = new Uint8Array(I.byteLength);
          I.copyTo(re);
          const { data: J, key: B } = E6(re);
          m.push(J), B && g.push(m.length);
        } catch (O) {
          b ??= O;
        }
      },
      error: (I) => {
        b ??= I;
      }
    });
    try {
      k.configure(b0(o, a, f, p));
      for (let I = 0; I < u; I++) {
        c.draw(I / un);
        const F = new VideoFrame(c.canvas, { timestamp: Ro(I), duration: Ro(1) });
        k.encode(F, { keyFrame: I % (un * (l ? 10 : 2)) === 0 }), F.close();
        do
          if (await Lo(), r?.throwIfAborted(), b) throw b;
        while (k.encodeQueueSize > I6);
        s?.(Ba + (1 - Ba) * (I + 1) / u);
      }
      if (await k.flush(), b) throw b;
      if (!y || m.length !== u) throw new Error(`the encoder gave ${m.length} of ${u} pictures${y ? "" : " and no parameters"}`);
    } finally {
      k.state !== "closed" && k.close();
    }
    if (v) return null;
    const [A, E] = y, C = l ? 13 : 1, { sps: N, matrix: M } = P6(A, C, x === "smpte170m" ? 6 : 1), T = C6(c.canvas.width, c.canvas.height, N, E, m.map((I) => I.length), g, { curve: C, matrix: M });
    return new Blob([T, ...m], { type: "video/mp4" });
  };
  try {
    let f = l ? D6 : w0[a];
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
const B6 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function j6(e, t) {
  return `${tm(e, t)} ${t ?? "mm"}`;
}
function W6(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function u7({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ S("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(Pf, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(Pf, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ S("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${B6[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ h(Re, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ S("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        W6(e.meshes)
      ] })
    ) : null
  ] });
}
function Pf({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ S("span", { className: G("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: j6(t, n) })
  ] });
}
const v0 = Ha(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = V(null);
  return Kf(l, () => c.current), Gm(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Xa(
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
}), k0 = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], M0 = "nurb.exportFormat";
function _6() {
  try {
    const e = localStorage.getItem(M0);
    if (k0.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function d7({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = z(_6), [c, u] = z(!1), [d, f] = z(null), [p, m] = z(null), g = V(null), y = V(null), x = V(null), b = V(null), v = V(0);
  Kf(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => x.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = V({ partId: t, revision: r, runId: s });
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
      const F = T.key === "ArrowDown" ? 1 : -1, O = I.indexOf(document.activeElement), re = O === -1 ? F === 1 ? 0 : I.length - 1 : (O + F + I.length) % I.length;
      I[re].focus();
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
      localStorage.setItem(M0, N);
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
          title: o ? `Saves a 3MF to Downloads and opens it in ${o.name}` : void 0,
          onClick: () => {
            o ? A("slicer", o.open) : E(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ h(ee, { name: "download" }),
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
          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ S(
      v0,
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
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: Wl(r) }) : null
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
                k0.map((N) => {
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
                          T ? /* @__PURE__ */ h(ee, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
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
function f7({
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
      const p = f.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ S(
    v0,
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
                /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ h(ee, { name: "check" }) : null }),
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
              /* @__PURE__ */ h("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ h(ee, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function S0({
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
const Ef = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Zn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", _r = "text-caption text-muted";
function h7({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const a = ah(), [l, c] = z("catalog"), [u, d] = z(""), [f, p] = z(null), [m, g] = z(""), [y, x] = z("256"), [b, v] = z("256"), [k, A] = z("256"), [E, C] = z(""), [N, M] = z(""), [T, I] = z(null);
  $(() => {
    const B = (U) => {
      U.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const F = Pt(() => {
    const B = u.trim().toLowerCase(), U = B ? e.filter(
      (oe) => oe.label.toLowerCase().includes(B) || oe.brand.toLowerCase().includes(B) || Ef(oe.bed).toLowerCase().includes(B)
    ) : e, _ = [], X = /* @__PURE__ */ new Map();
    for (const oe of U)
      X.has(oe.brand) || (X.set(oe.brand, []), _.push(oe.brand)), X.get(oe.brand).push(oe);
    return _.map((oe) => ({ brand: oe, rows: X.get(oe) }));
  }, [e, u]), O = (B) => {
    B && !m.trim() && g(B.trim()), I(null), c("custom");
  }, re = () => {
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
      ...E.trim() ? { slicer: E.trim() } : {},
      ...N ? { slicer_app: N } : {}
    });
  }, J = T || i;
  return Xa(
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
                S0,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ h(Ko, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ S("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ S("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  s ? /* @__PURE__ */ h(
                    Pa,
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
                  /* @__PURE__ */ h("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ h(ee, { name: "search" }) }),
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
                      onClick: () => O(u),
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
                          /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: _ ? /* @__PURE__ */ h(ee, { name: "check" }) : null }),
                          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: U.label }),
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Ef(U.bed) })
                        ]
                      },
                      U.name
                    );
                  })
                ] }, B.brand)) }),
                J ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: J }) : null,
                /* @__PURE__ */ S("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                  s ? /* @__PURE__ */ S("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                    "Not listed?",
                    " ",
                    /* @__PURE__ */ h(
                      "button",
                      {
                        type: "button",
                        onClick: () => O(u),
                        className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                        children: "Add a custom printer"
                      }
                    )
                  ] }) : /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                  /* @__PURE__ */ h(Re, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                  /* @__PURE__ */ h(
                    Re,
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
                    B.preventDefault(), re();
                  },
                  children: [
                    /* @__PURE__ */ S("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: _r, children: "Printer name" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "custom-printer-name",
                            className: Zn,
                            placeholder: "e.g. Custom CoreXY 270",
                            value: m,
                            onChange: (B) => g(B.target.value),
                            autoFocus: !0
                          }
                        )
                      ] }),
                      /* @__PURE__ */ S("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: _r, children: "Build volume (mm)" }),
                        /* @__PURE__ */ S("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-x",
                                inputMode: "decimal",
                                className: `${Zn} font-mono tabular-nums`,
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
                                className: `${Zn} font-mono tabular-nums`,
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
                                className: `${Zn} font-mono tabular-nums`,
                                value: k,
                                onChange: (B) => A(B.target.value)
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      t && t.length > 0 ? /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: _r, children: "Preferred slicer" }),
                        /* @__PURE__ */ S(
                          "select",
                          {
                            name: "slicer-app",
                            className: Zn,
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
                        /* @__PURE__ */ h("span", { className: _r, children: "Slicer machine profile (optional)" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "slicer-profile",
                            className: Zn,
                            placeholder: "e.g. Voron 2.4 300",
                            value: E,
                            onChange: (B) => C(B.target.value)
                          }
                        ),
                        /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                      ] })
                    ] }),
                    J ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: J }) : null,
                    /* @__PURE__ */ S("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ h(Re, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                      /* @__PURE__ */ h(Re, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
function U6(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -H6(e));
  return { lo: Df(Math.floor(n / r) * r, r), hi: Df(Math.ceil(i / r) * r, r), step: r };
}
function p7(e, t) {
  const n = U6(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function A0(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const ja = 25.4;
function co(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? A0(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : ja);
}
function uc(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < ja, s = i === "int" ? 1 : (t === "mm" ? 1 : ja / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? Wo(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && co(l, t) === co(a(c), t),
    read: (l) => {
      const c = o(co(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function m7(e, t) {
  const n = uc(e);
  if (n) return n.read(t);
  const i = A0(t);
  return Number.isFinite(i) || C0(e) || N0(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +co(t, "mm").toFixed(6);
}
function g7(e, t) {
  const n = e && uc(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function H6(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Df(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const G6 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function T0(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : G6.has(e.kind);
}
function y7(e, t) {
  const n = {};
  for (const i of e) {
    if (!T0(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function x7(e, t, n, i) {
  const r = e.filter(T0), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const q6 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, C0 = (e) => e.kind === "int" && !q6.test(e.name);
function w7(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const K6 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, Y6 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, X6 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function N0(e) {
  const t = uc(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return X6.test(n) || n.endsWith("_mm") ? "mm" : K6.test(n) ? "°" : Y6.test(n) ? "" : "mm";
}
const b7 = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !C0(e) && ["mm", "in"].includes(N0(e)), Z6 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, v7 = (e) => dt(Z6(e)), Q6 = [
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
function P0(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const J6 = Q6.map(([e, t]) => ({ name: e, at: P0(t) }));
function k7(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = P0(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return J6.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const eS = "" + new URL("nurb-lockup.svg", import.meta.url).href, tS = "" + new URL("nurb-mark-16.svg", import.meta.url).href, nS = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, iS = "" + new URL("nurb-mark-small.svg", import.meta.url).href, rS = "" + new URL("favicon.svg", import.meta.url).href, oS = "" + new URL("auth-plane.svg", import.meta.url).href, sS = "" + new URL("ghost-bracket.svg", import.meta.url).href, aS = "" + new URL("404-squiggle.svg", import.meta.url).href, dc = { lockup: eS, mark: tS, markOutline: nS, markSmall: iS, favicon: rS, authPlane: oS, ghostBracket: sS, squiggle: aS }, fc = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Bi = 240, Ur = 148;
function sn(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function E0({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((T) => T / s), c = [
    sn(0, 0, 0),
    sn(o, 0, 0),
    sn(o, a, 0),
    sn(0, a, 0),
    sn(0, 0, l),
    sn(o, 0, l),
    sn(o, a, l),
    sn(0, a, l)
  ], u = c.map((T) => T[0]), d = c.map((T) => T[1]), f = Math.min(...u), p = Math.max(...u), m = Math.min(...d), g = Math.max(...d), y = Math.min((Bi - 60) / (p - f), (Ur - 40) / (g - m)), x = Bi / 2 - (f + p) / 2 * y, b = Ur / 2 - (m + g) / 2 * y, v = (T) => `${(c[T][0] * y + x).toFixed(1)},${(c[T][1] * y + b).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, A = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, E = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = Bi / 2, N = Math.max(...c.map((T) => T[1])) * y + b + 6, M = (p - f) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${Bi} ${Ur}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ S("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: k }),
    /* @__PURE__ */ h("polygon", { points: A }),
    /* @__PURE__ */ h("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ S("svg", { viewBox: `0 0 ${Bi} ${Ur}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: C, cy: N, rx: M, ry: M * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ S("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const D0 = de.out, L0 = 2.5, Hr = 20, lS = 10;
function cS({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = z(0), [s, o] = z("idle"), a = V("idle"), l = V(!1), c = V(0), u = V(0), d = V(0), f = V(null), p = V(e);
  p.current = e;
  const m = Ce((v) => {
    a.current = v, o(v);
  }, []), g = Ce(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), m("idle");
  }, [m]), y = Ce(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = v ?? null, l.current = !0, m("holding"), xi("press"), d.current)) return;
      u.current = performance.now();
      const k = (A) => {
        const E = Math.max(0, Math.min(64, A - u.current));
        if (u.current = A, c.current += l.current ? E : -E * L0, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(Hr), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(Hr, Math.floor(c.current / t * Hr));
        r((N) => N === C ? N : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, m]
  ), x = Ce(() => {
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
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > lS && x();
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
  }, phase: s, progress: i / Hr, reset: g };
}
function uS({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = cS({ onConfirm: i, holdMs: n, disabled: s }), u = Me(), d = kt(), f = l === "committed", p = Math.round(n / 100) / 10, m = So(0), g = no(m, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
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
      const b = mi(m, 1, { duration: Q.tick, ease: "linear" });
      return () => b.stop();
    }
    const y = m.get();
    if (l === "holding") {
      const b = mi(m, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => b.stop();
    }
    const x = mi(m, 0, { duration: n * y / L0 / 1e3, ease: D0 });
    return () => x.stop();
  }, [l, n, u, m]), /* @__PURE__ */ S(
    Re,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(Lf, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(Lf, { committed: f, label: e, confirmLabel: t })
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
function Lf({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: D0 };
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
function M7({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = ah(), a = V(null);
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
          /* @__PURE__ */ h(Re, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ h(uS, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(Re, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const dS = y0.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function S7({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: dS }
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
const fS = de.out, hS = { duration: 0 }, pS = typeof window > "u" ? $ : Ze;
function mS({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, s] = z({ status: "loading", instant: !1 }), o = V(t);
  o.current = t;
  const a = V(n);
  return a.current = n, pS(() => {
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
function gS({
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
  const d = Me() === !0, { ref: f, status: p, instant: m } = mS({ src: e, onReady: l, onError: c }), g = p === "ready", y = d || m, x = y ? hS : { duration: Q.arrive, ease: fS };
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
        p === "error" ? /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ h(ee, { name: "image" }) }) : null
      ]
    }
  );
}
const yS = de.out;
function hc({ draw: e = !1, size: t = 12, className: n }) {
  const i = Me() === !0;
  return /* @__PURE__ */ h("svg", { "aria-hidden": !0, "data-drawn": e && !i ? "" : void 0, width: t, height: t, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: n, children: /* @__PURE__ */ h(K.path, { d: "m1.76,7.004l2.25,3L10.24,1.746", initial: e && !i ? { pathLength: 0 } : !1, animate: { pathLength: 1 }, transition: { duration: Q.arrive, ease: yS } }) });
}
const xS = [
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
], wS = [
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
], bS = 0.12, vS = 0.05;
function kS(e) {
  if (e?.length !== 3) return null;
  const t = [...e].sort((o, a) => a - o), n = ([, ...o]) => Math.max(...o.map((a, l) => Math.abs(t[l] - a) / a)), i = (o, a) => o.filter((l) => n(l) <= a).sort((l, c) => n(l) - n(c))[0]?.[0], r = i(xS, bS);
  if (r) return `About as big as ${r}`;
  const s = i(wS, vS);
  return s ? `About as long as ${s}` : null;
}
const Rf = 3e4;
function MS(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = z(() => Date.now());
  return $(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + Rf - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Rf : !1;
}
const R0 = (e) => e ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2";
function I0({ says: e, seen: t }) {
  return /* @__PURE__ */ S("span", { title: e, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${t ? "text-ink" : ""}`, children: [
    t ? /* @__PURE__ */ h(ee, { name: "eye", className: "shrink-0" }) : null,
    /* @__PURE__ */ h("span", { className: "truncate", children: e })
  ] });
}
function A7({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = tm(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = em(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = MS(c, e.buildingSince), [f, p] = z(e.status !== "built");
  $(() => {
    e.status !== "built" && p(!0);
  }, [e.status]);
  const m = e.pieces ? null : kS(e.bbox), g = qm(), y = sh(), x = e.thumbnailUrl && y ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                gS,
                {
                  src: x,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(E0, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          ic,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ S("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(SS, { name: e.name, onDone: (b) => r?.(b) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ h("span", { className: "text-warn", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : c ? /* @__PURE__ */ h(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(hc, { draw: f }) }) : null
          ] }),
          /* @__PURE__ */ S("div", { className: "text-caption relative text-muted normal-case", children: [
            /* @__PURE__ */ h("p", { className: `truncate transition-opacity ${m ? "group-focus-within:opacity-0 group-hover:opacity-0" : ""}`, children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " }),
            m ? /* @__PURE__ */ h("p", { className: "absolute inset-0 truncate opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100", children: m }) : null
          ] })
        ] }),
        /* @__PURE__ */ S("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${R0(!!e.mark && !l)}`, children: [
          u ? /* @__PURE__ */ S("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ h(I0, { ...e.mark }) : /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : Wl(e.revision)) })
        ] })
      ]
    }
  );
}
function SS({ name: e, onDone: t }) {
  const [n, i] = z(e), r = V(!1), s = (o) => {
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
function T7({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = qm(), r = sh(), s = em(e.builtAt), o = e.pictures.slice(0, 4);
  return /* @__PURE__ */ S("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ S("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
          children: o.length === 0 ? /* @__PURE__ */ h("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ h(ee, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ h(E0, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        ic,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ S("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ h("span", { className: "text-muted", children: /* @__PURE__ */ h(ee, { name: "folder" }) }),
          /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ S("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ S("div", { className: G("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", R0(!!e.mark)), children: [
        /* @__PURE__ */ S("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        e.mark ? /* @__PURE__ */ h(I0, { ...e.mark }) : /* @__PURE__ */ h("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function C7({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ S("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: fc(dc.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(Re, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(Re, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function N7({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ S("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: fc(dc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const AS = 300, V0 = "nurb.odd-drawer", If = 40, O0 = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function TS() {
  try {
    return localStorage.getItem(V0) !== O0();
  } catch {
    return !1;
  }
}
function P7({ query: e, onAsk: t }) {
  const [n, i] = z(null), [r] = z(TS), s = n !== null;
  $(() => {
    const l = setTimeout(() => i(e.trim()), AS);
    return () => clearTimeout(l);
  }, [e]), $(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(V0, O0());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > If ? `${o.slice(0, If).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ h(CS, {}) : null,
    /* @__PURE__ */ S("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ h(Re, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ S("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const cn = "#2B3748", F0 = "#CBD3DE", Gr = "#8E6D3C", Vf = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function qr({ shaft: e, head: [t, n], slot: i, color: r = F0 }) {
  return /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: cn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: cn }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: cn, strokeWidth: "0.9" }) : null
  ] });
}
function CS() {
  return /* @__PURE__ */ S("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ S("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: Gr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(qr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(qr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: cn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: F0, stroke: cn }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: Gr, stroke: cn }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: cn }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: Gr, stroke: cn }),
    /* @__PURE__ */ h("path", { d: Vf, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: Vf, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: Gr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(qr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(qr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
function E7({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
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
function NS({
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
function D7({ children: e, className: t }) {
  return /* @__PURE__ */ h(NS, { className: G("items-center justify-center", t), children: e });
}
const Of = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, z0 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function $0(e, t) {
  return z0.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const L7 = (e, t) => z0.has(e.kind) && $0(e, t), PS = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function ES({ count: e, used: t = !1, done: n = !1 }) {
  return n ? /* @__PURE__ */ S("span", { title: "All used", className: "flex h-[18px] shrink-0 items-center text-pass", children: [
    /* @__PURE__ */ h(hc, { draw: !0 }),
    /* @__PURE__ */ h("span", { className: "sr-only", children: "All used" })
  ] }) : e ? /* @__PURE__ */ S("span", { className: `text-label shrink-0 text-ink ${t ? "font-semibold" : ""}`, children: [
    "×",
    e
  ] }) : null;
}
function R7({ items: e, saved: t, onManage: n, plain: i, using: r, done: s, places: o }) {
  return /* @__PURE__ */ S("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((a) => {
      const l = !!t?.length && !$0(a, t);
      return /* @__PURE__ */ S("li", { "aria-current": r?.includes(a.name) ? "step" : void 0, className: i ? PS(!!r?.includes(a.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: a.kind === "oring" ? { border: `2px solid ${Of.oring}` } : { backgroundColor: Of[a.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ S("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ h("span", { className: "text-[13px] leading-[18px]", children: a.name }),
          a.note ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: a.note }) : null,
          o?.[a.name] ? /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 font-normal text-muted", children: o[a.name] }) : null,
          l ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        i ? /* @__PURE__ */ h(ES, { count: a.count, used: r?.includes(a.name), done: s?.includes(a.name) }) : /* @__PURE__ */ S("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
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
function I7(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function V7({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function O7() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function DS({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center px-4", t), children: e });
}
function F7({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(DS, { className: n, children: /* @__PURE__ */ S("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function z7({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center gap-1 px-3", t), children: e });
}
const LS = Xt(null);
function $7({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Pe(LS);
  return /* @__PURE__ */ S("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      S0,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ S("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(Ko, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const RS = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function B7({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ S("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ S("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ S("div", { className: "min-h-0 overflow-y-auto", style: RS, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function j7({ children: e, plain: t }) {
  return /* @__PURE__ */ S("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const Ff = de.out;
function W7({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(et, { children: e ? /* @__PURE__ */ h(IS, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function IS({ expected: e, label: t, onStop: n }) {
  const i = Me(), [r] = z(() => performance.now()), [s, o] = z(0), [a, l] = z(!1);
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
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: Ff, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Q.settle, ease: Ff },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Ti(s) }),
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
const VS = de.out, OS = de.inOut, ln = 31, uo = 226, Wa = uo - ln, FS = 700, zS = 7;
function $S(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Wa / e * i >= zS) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: ln - 1 + (r + 1) * n * Wa / e, long: (r + 1) % 5 === 0 }));
}
function BS({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = Me() === !0, o = kt(), a = So(ln), l = So(0), c = V(r);
  c.current = r;
  const [u, d] = z(t), f = ln + Wa * Math.min(1, Math.max(0, e / t)), p = V({ to: f, total: t });
  p.current = { to: f, total: t };
  const m = V(ln), g = V(void 0);
  $(() => {
    if (i) return;
    const v = (k) => {
      clearTimeout(g.current), g.current = void 0, m.current = p.current.to, d(p.current.total), s ? a.jump(m.current) : mi(a, m.current, k ? { duration: Q.arrive, ease: OS } : { duration: Q.settle, ease: VS });
    };
    f >= m.current ? v(!1) : g.current ??= setTimeout(() => v(!0), FS);
  }, [f, t, i, s]), $(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), $(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, m.current = ln, s) return c.current?.();
    let v;
    const k = mi(a, ln, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        v = mi(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      k.stop(), v?.stop();
    };
  }, [i, s]);
  const y = no(a, (v) => Math.min(v + 4, uo)), x = no(a, (v) => Math.max(0, v - 24)), b = no(a, (v) => v > ln + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ S("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ S("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(K.line, { x1: y, x2: uo, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${uo} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: o, children: /* @__PURE__ */ h(K.rect, { x: "24", y: "0", width: x, height: "30" }) }),
    /* @__PURE__ */ S(K.g, { style: { opacity: b }, children: [
      /* @__PURE__ */ h(K.rect, { x: "24", y: "17", width: x, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: $S(u).map(({ at: v, long: k }) => `M${v.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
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
const jS = 12, WS = 700;
function _7({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(et, { children: e ? /* @__PURE__ */ h(_S, { ...t }, "waiting") : null });
}
function _S({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = zl(), [a] = z(() => performance.now()), [l, c] = z(0);
  $(() => {
    const b = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(b);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = z(null), [p, m] = z(!1);
  $(() => {
    if (u)
      return f({ done: n, total: i }), m(!1);
    const b = setTimeout(() => m(!0), WS);
    return () => clearTimeout(b);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, y = V(!1), x = () => {
    if (!s) return o();
    y.current = !0, f(null);
  };
  return $(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ S("div", { "aria-hidden": s ? void 0 : !0, className: G("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: fc(dc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ S("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ S("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ S("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(BS, { ...g, label: e, over: !s || p && !u, onGone: x }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ S(K.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Q.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Ti(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= jS ? r : null })
    ] })
  ] });
}
const B0 = de.out, US = 3e3;
function U7({ on: e }) {
  const t = Me();
  return /* @__PURE__ */ h(et, { children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Q.settle, ease: B0 },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function H7({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = Me(), a = V(e), [l, c] = z(!1), [u, d] = z(!1), f = u || r;
  $(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), US);
    return () => clearTimeout(y);
  }, [e]);
  const p = e ? "working" : l ? "finished" : null, m = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : Q.settle, ease: B0 }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(et, { mode: "popLayout", initial: !1, children: p ? /* @__PURE__ */ h(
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
        /* @__PURE__ */ h(hc, { draw: !0, className: "text-pass" }),
        /* @__PURE__ */ h("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    p
  ) : null }) });
}
const HS = de.out;
function G7({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = Me() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ S(
    K.div,
    {
      ...o,
      transition: { duration: s ? 0 : Q.settle, ease: HS },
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
          t || !n ? null : /* @__PURE__ */ h(Re, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(Re, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const GS = de.out, qS = { duration: Q.settle, ease: GS }, KS = { duration: 0 };
function YS({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = z("idle"), r = V("idle"), s = V(0), o = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = Ce(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), u = Ce(() => {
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
function XS({ still: e }) {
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
function zf({ d: e, extra: t }) {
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
function q7({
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
  const c = Me(), { status: u, run: d, pending: f } = YS({ action: r, resetAfter: s }), p = c ? KS : qS, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(XS, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(zf, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(zf, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((y) => y.key === u) ?? m[0];
  return /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h(
      Re,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": f || void 0,
        "aria-disabled": f || void 0,
        className: l,
        onClick: () => {
          f || (xi("press"), d());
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
const $f = de.out;
function ZS(e, t = 900) {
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
function K7({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = ZS(e, i), l = Me(), c = t ? t(e) : String(e), [u, d] = z(c);
  $(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const f = { duration: l ? 0 : Q.settle, ease: $f }, p = { duration: l ? 0 : Q.tick * 2, ease: $f };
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(et, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(et, { initial: !1, children: o && s ? /* @__PURE__ */ h(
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
const QS = de.out, Bf = [100, 93, 97, 88, 95, 91];
function JS(e, t) {
  return t > 1 && e === t - 1 ? 62 : Bf[(e * 7 + 3) % Bf.length];
}
function eA({ loading: e, delay: t = 120, minVisible: n = 380 }) {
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
function Y7({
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
  const { showSkeleton: c } = eA({ loading: e, delay: s, minVisible: o }), u = Me(), d = V(null), f = V(null), [p, m] = z(!1), g = r ?? n * i, y = { duration: u ? 0 : Q.settle, ease: QS };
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
        /* @__PURE__ */ h(et, { initial: !1, children: c ? /* @__PURE__ */ h(
          K.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: y,
            children: Array.from({ length: n }, (x, b) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${JS(b, n)}%` } }) }, b))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const jf = de.out, Wf = 0.35, tA = 2200;
function X7({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = Me(), l = kt(), [c, u] = z(0), d = e === null;
  $(() => {
    if (!d || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function A() {
      const E = Wf * (1 - Math.exp(-(performance.now() - v) / tA));
      u((C) => Math.max(C, E)), Wf - E > 2e-3 && (k = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, f), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), y = !d && m >= 1, x = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, b = { duration: a ? 0 : Q.settle, ease: jf };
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
            transition: { duration: a ? 0 : Q.tick, ease: jf }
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
const qs = de.out, _f = { duration: 0 }, Uf = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function nA({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = z(t), o = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = Ce((m) => {
    s(m), a.current?.(m);
  }, []), u = Ce(() => c("folded"), [c]), d = Ce(() => c("open"), [c]), f = Ce(() => c(o === "open" ? "folded" : "open"), [c, o]), p = Ce(() => {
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
function Z7({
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
  const f = Me() === !0, p = kt(), m = `${p}-body`, g = `${p}-title`, { state: y, open: x, dismissed: b, toggle: v, fold: k, dismiss: A } = nA({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), C = { duration: f ? 0 : Q.settle, ease: qs };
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
            className: G("rounded-[12px] border", Uf[r].surface, d),
            children: [
              /* @__PURE__ */ S("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0", Uf[r].mark), children: /* @__PURE__ */ h(ee, { name: r === "neutral" ? "box" : "warning" }) }),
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
                          transition: f ? _f : { duration: Q.tick, ease: qs },
                          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(Ko, { icon: "xmark", label: u, onClick: A }) : null
              ] }),
              E ? /* @__PURE__ */ h(
                K.div,
                {
                  id: m,
                  inert: !x,
                  initial: !1,
                  animate: { height: x ? "auto" : 0, opacity: x ? 1 : 0 },
                  transition: f ? _f : { height: C, opacity: { duration: Q.tick, ease: qs, delay: x ? 0.05 : 0 } },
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
const iA = de.out, j0 = { duration: 0 }, rA = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function Q7({ linger: e = 2e3 } = {}) {
  const [t, n] = z(null), i = V(0), r = V(null), s = Ce(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = Ce(
    (d) => {
      s(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [s]
  ), a = Ce((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = Ce(() => {
    s(), n(null);
  }, [s]), c = Ce(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), u = Ce(
    (d) => {
      s(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [s]
  );
  return $(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function J7({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = Me() === !0, s = oA(e, r ? 0 : Q.settle * 1e3), o = !e && s !== null, [a, l] = z(""), c = V(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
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
        transition: r ? j0 : { duration: Q.settle, ease: iA },
        style: { transformOrigin: "50% 0%" },
        className: G(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(sA, { tone: u, reduced: r }),
          /* @__PURE__ */ S("span", { className: "min-w-0 flex-1", children: [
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
          t && u !== "working" ? /* @__PURE__ */ h(Ko, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function oA(e, t) {
  const [n, i] = z(e);
  return e && e !== n && i(e), $(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function sA({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : /* @__PURE__ */ h(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? j0 : rA,
      children: /* @__PURE__ */ h(ee, { name: "loader" })
    }
  );
}
const aA = de.out, Hf = { duration: 0 }, lA = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function e8({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = lA,
  className: r
}) {
  const s = Me() === !0, [o, a] = z(0);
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
        /* @__PURE__ */ h(et, { initial: !1, children: e > 0 ? /* @__PURE__ */ S(
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Hf } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Hf : { duration: Q.settle, ease: aA },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ h(ee, { name: "arrow-up" }) }),
              /* @__PURE__ */ h("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const W0 = de.out, si = { duration: 0 };
function cA({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function uA({ reduced: e }) {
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
      transition: { duration: e ? 0 : Q.settle, ease: W0 }
    }
  ) });
}
function dA() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function fA({ reduced: e }) {
  return /* @__PURE__ */ S(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? si : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const hA = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function t8({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = cA({ steps: e, current: t, failed: n }), l = Me() === !0, [c, u] = z("");
  $(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Q.settle, ease: W0 };
  return /* @__PURE__ */ S("div", { className: G("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ S(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ h("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ h(et, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: si },
              transition: d,
              children: /* @__PURE__ */ h(uA, { reduced: l })
            },
            "done"
          ) : f.status === "failed" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: si },
              transition: d,
              children: /* @__PURE__ */ h(dA, {})
            },
            "failed"
          ) : f.status === "active" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: si },
              transition: d,
              children: /* @__PURE__ */ h(fA, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: si },
              transition: si
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ h("span", { className: G("text-caption min-w-0 flex-1 truncate transition-colors", hA[f.status]), children: f.label }),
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
const pA = de.out, _0 = /-?\d*\.?\d+/g, mA = "12", gA = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function yA(e) {
  const t = e.match(_0);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function xA(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(_0, mA);
    return { key: s, d: l, visible: !yA(l) };
  });
}
function n8({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = gA[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Pt(() => xA(o, a), [o, a]), u = Me() ? { duration: 0 } : { duration: Q.settle, ease: pA };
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
const U0 = de.out;
function wA({ value: e }) {
  const t = Me() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(et, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: U0 },
      children: e
    },
    e
  ) }) });
}
function i8({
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
    s.current || (s.current = !0, xi("scan"));
  }, [o]);
  const a = _l(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((p) => p + 1), t(l.id, f);
  };
  return /* @__PURE__ */ S("div", { className: G("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ S("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ S("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(wA, { value: u }),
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
    /* @__PURE__ */ h(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(et, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ S(
      K.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: U0 },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ h("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((f) => /* @__PURE__ */ h(Re, { variant: f.variant ?? "outline", onClick: () => d(f.id), children: f.label }, f.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const bA = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function vA(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Gf(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(bA);
  if (!n) return t;
  for (const i of vA(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function kA(e, t) {
  const n = Gf(e), i = Gf(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function MA(e, t) {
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
function SA(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const qf = 12;
function r8({ input: e, className: t }) {
  const [n, i] = z(null), [r, s] = z(!1), o = _l(n !== null), a = SA(e), l = a?.before !== void 0 ? kA(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = MA(a.before ?? "", a.after), d = r ? u : u.slice(0, qf);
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
      !r && u.length > qf ? /* @__PURE__ */ h(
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
const H0 = de.out;
function o8({ active: e, label: t = "Drop the photo here" }) {
  const n = Me() === !0;
  return /* @__PURE__ */ h(et, { initial: !1, children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: H0 },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function s8({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = z(0), o = Me() === !0;
  return $(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(et, { initial: !1, children: /* @__PURE__ */ h(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Q.settle, ease: H0 },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function a8(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Sk as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  h7 as AddPrinterDialog,
  i8 as ApprovalCard,
  qA as AssistantMarkdown,
  gS as BlurUpImage,
  GA as BuildCard,
  Re as Button,
  $7 as ChatPanel,
  Z7 as CollapsibleBanner,
  M7 as ConfirmDialog,
  s8 as CyclingPlaceholder,
  ZA as DesignsCard,
  hc as DrawnCheck,
  o8 as DropHint,
  r8 as EditChips,
  N7 as EmptyProject,
  C7 as EmptyShelf,
  d7 as ExportMenu,
  v0 as Floating,
  V7 as FloatingHeader,
  LS as FoldChatContext,
  R7 as HardwareList,
  DS as HeaderCell,
  O7 as HeaderDivider,
  z7 as HeaderIcons,
  F7 as HeaderStack,
  uS as HoldToConfirm,
  ee as Icon,
  Ko as IconButton,
  n8 as IconMorph,
  E0 as IsoBox,
  J7 as LiveActivity,
  q7 as LoadingButton,
  S7 as Lockup,
  YA as MeasurementCard,
  ic as Menu,
  Tk as MessageLink,
  Ak as MessageLinks,
  e8 as NewItemsPill,
  P7 as NothingMatches,
  e7 as PRINTER,
  S0 as PanelStrip,
  A7 as PartCard,
  B7 as PartRail,
  u7 as PartSize,
  ES as PlainCount,
  f7 as PrinterMenu,
  X7 as ProgressBar,
  T7 as ProjectCard,
  Pa as SegmentedControl,
  JA as SizeCard,
  Y7 as SkeletonSwap,
  KA as SpecCard,
  E7 as Stage,
  W7 as StageBuilding,
  NS as StageColumn,
  D7 as StageEmpty,
  j7 as StageNotice,
  _7 as StageWaiting,
  H7 as StageWorking,
  u6 as StepStage,
  t8 as TaskSteps,
  k6 as Thing,
  rm as ToolStepCard,
  q2 as ToolStepGroup,
  Dk as UnitContext,
  G7 as UpdateCard,
  K7 as ValueFlash,
  o7 as ViewerIsland,
  U7 as WorkingFrame,
  QA as askedSizes,
  Ef as bedLine,
  dc as brand,
  l7 as canMakeVideo,
  MA as changedLines,
  Ok as changedSize,
  Jp as clock,
  k7 as colorName,
  w7 as countName,
  xi as cue,
  x7 as currentVariant,
  H6 as decimals,
  kA as diffDefaults,
  Ik as dimensionSource,
  y7 as dirtyValues,
  Q as duration,
  de as ease,
  Ti as elapsedLabel,
  tm as formatBbox,
  a7 as handOn,
  co as heardMm,
  Wo as inches,
  HA as initials,
  C0 as isCount,
  zt as isDark,
  b7 as isLength,
  Gf as keywordDefaults,
  c7 as makeVideo,
  B3 as motionUnit,
  L7 as owned,
  v7 as paramWords,
  a8 as photoDescription,
  PS as plainRow,
  n7 as plug,
  p7 as rangeFor,
  m7 as readSize,
  FA as readSoundPrefs,
  t1 as readThemeChoice,
  em as relativeTime,
  Wl as rev,
  uc as saidIn,
  zA as setSoundEnabled,
  $A as setSoundVolume,
  BA as setThemeChoice,
  XA as settledDesigns,
  $2 as sizeIn,
  g7 as sizeSaid,
  SA as sourceEdit,
  UA as stackLabel,
  s7 as stageFor,
  jA as startTheme,
  i7 as steer,
  r7 as step,
  Df as tidy,
  t7 as toolUnits,
  I7 as totalHardware,
  A0 as typedNumber,
  N0 as unitOf,
  YS as useAsyncAction,
  _l as useAutoHeight,
  Gm as useBeside,
  mS as useBlurUpImage,
  nA as useCollapsibleBanner,
  qm as useContextMenu,
  WA as useCopyToClipboard,
  cS as useHoldToConfirm,
  sh as useIsDark,
  Q7 as useLiveActivity,
  ah as useModal,
  qo as useSizeSaid,
  eA as useSkeletonSwap,
  cA as useTaskSteps,
  Lk as useUnit,
  ZS as useValueFlash,
  $6 as videoOf,
  dt as words
};
