import * as Vo from "react";
import { useSyncExternalStore as og, useRef as V, useLayoutEffect as Je, useState as F, useEffect as z, useCallback as Te, createContext as en, useId as St, useContext as Ne, useInsertionEffect as _a, useMemo as Dt, Children as sg, isValidElement as ag, Fragment as Ua, createElement as lg, forwardRef as Ha, Component as cg, useImperativeHandle as Gf } from "react";
import { jsx as h, jsxs as S, Fragment as q } from "react/jsx-runtime";
import G from "clsx";
import ug from "react-markdown";
import { MathUtils as Pe, Mesh as ae, Ray as dg, Matrix4 as at, Vector3 as D, Group as xe, MeshStandardMaterial as jn, MeshBasicMaterial as Ee, GreaterDepth as qf, DoubleSide as vt, IncrementWrapStencilOp as Jo, BackSide as fg, AlwaysStencilFunc as hg, DecrementWrapStencilOp as es, FrontSide as pg, Color as Ce, LineBasicMaterial as Ot, BufferAttribute as lt, PlaneGeometry as dr, BoxGeometry as Ga, SphereGeometry as Ai, BufferGeometry as Bt, LineSegments as wi, EdgesGeometry as qa, Box3 as Fe, Quaternion as Pt, Frustum as mg, SRGBColorSpace as Ka, Vector2 as kt, Triangle as Kf, Euler as qs, RingGeometry as gg, CylinderGeometry as yg, LatheGeometry as xg, CanvasTexture as wg, WebGLRenderTarget as bg, Scene as fo, OrthographicCamera as vg, ShaderMaterial as Yf, TextureLoader as kg, CatmullRomCurve3 as Xf, TubeGeometry as Zf, ExtrudeGeometry as Mg, ShapeGeometry as Qf, Float32BufferAttribute as Sg, Shape as Jf, Plane as Ya, DirectionalLight as Ag, ShadowMaterial as Tg, AmbientLight as Cg, NeutralToneMapping as Ng, PCFShadowMap as Pg, PMREMGenerator as Eg, WebGLRenderer as Dg, ReplaceStencilOp as ts, NotEqualStencilFunc as Lg, PerspectiveCamera as eh, Raycaster as Rg, Box2 as Ig, Sphere as Vg, InstancedMesh as Og, MeshLambertMaterial as Fg } from "three";
import { LineMaterial as Yt } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Mt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as mn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as zg } from "three/addons/controls/OrbitControls.js";
import { createPortal as Xa } from "react-dom";
import { GLTFLoader as Nc } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as $g } from "three/addons/environments/RoomEnvironment.js";
const th = {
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
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(th, e);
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
let ns = null;
function Yg(e) {
  if (ns)
    return ns;
  const t = e.createGain();
  t.gain.value = _g;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), ns = t, t;
}
function Pc(e, t, n) {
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
let Nr = null, Ks = !0, Ys = 1;
function nh(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Xg(e) {
  typeof e == "boolean" && (Ks = e);
}
function Zg(e) {
  Ys = nh(e, Ys);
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
  if (!Ks || !Bg(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Ys * nh(t?.volume, 1);
  if (n === 0)
    return;
  const i = Qg();
  if (!i)
    return;
  const r = th[e];
  if (i.state === "running")
    Pc(i, r, n);
  else
    try {
      i.resume().then(() => {
        Ks && i.state === "running" && Pc(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const pi = "nurb-sound-enabled", Qa = "nurb-sound-volume", Ec = "nurb-completion-sound", Ja = 0.6;
function In(e) {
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
  const e = In(Ec);
  e !== null && (e === "off" && In(pi) === null && ho(pi, "off"), ho(Ec, null));
  const t = In(pi) !== "off", n = In(Qa), i = n === null ? Ja : el(Number(n));
  return tl(t, i), { enabled: t, volume: i };
}
function zA(e) {
  ho(pi, e ? null : "off"), tl(e, e1());
}
function $A(e) {
  const t = el(e);
  ho(Qa, String(t)), tl(In(pi) !== "off", t);
}
function e1() {
  const e = In(Qa);
  return e === null ? Ja : el(Number(e));
}
function tl(e, t) {
  try {
    Xg(e), Zg(t);
  } catch {
  }
}
function bi(e, t) {
  if (!(typeof window > "u") && In(pi) !== "off")
    try {
      Jg(e, t);
    } catch {
    }
}
const Xs = "nurb-theme", ih = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function t1() {
  let e = null;
  try {
    e = localStorage.getItem(Xs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Zs() {
  const e = t1(), t = e === "dark" || e === "system" && !!ih?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function BA(e) {
  try {
    e === "system" ? localStorage.removeItem(Xs) : localStorage.setItem(Xs, e);
  } catch {
  }
  Zs();
}
function jA() {
  Zs(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), ih?.addEventListener("change", Zs);
}
const jt = () => document.documentElement.dataset.theme === "dark", n1 = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, rh = () => og(n1, jt, () => !1), Z = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, de = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, i1 = 140;
function oh() {
  const e = V(null);
  return Je(() => {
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
  const [i, r] = F("idle"), s = V(null);
  z(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = Te(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = Te(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!a1(l)) throw new Error("clipboard unavailable");
        bi("success"), t?.(l), o("copied");
      } catch (c) {
        bi("error"), n?.(c), o("error");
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
const nl = en({});
function fr(e) {
  const t = V(null);
  return t.current === null && (t.current = e()), t.current;
}
const c1 = typeof window < "u", Ji = c1 ? Je : z, hr = /* @__PURE__ */ en(null);
function il(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Wn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Lt = (e, t, n) => n > t ? t : n < e ? e : n;
function Qs(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Hn = () => {
}, pt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Hn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Qs(t, n));
}, pt = (e, t, n) => {
  if (!e)
    throw new Error(Qs(t, n));
});
const Xt = {}, rl = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), ol = (e) => typeof e == "object" && e !== null, sl = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function sh(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Et = /* @__NO_SIDE_EFFECTS__ */ (e) => e, pr = (...e) => e.reduce((t, n) => (i) => n(t(i))), vi = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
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
    Wn(this.subscriptions, t);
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
const ct = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ft = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, ah = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Dc = /* @__PURE__ */ new Set();
function Oo(e, t, n) {
  e || Dc.has(t) || (console.warn(Qs(t, n)), Dc.add(t));
}
const u1 = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, lh = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, d1 = 1e-7, f1 = 12;
function h1(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = lh(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > d1 && ++a < f1);
  return o;
}
// @__NO_SIDE_EFFECTS__
function mr(e, t, n, i) {
  if (e === t && n === i)
    return Et;
  const r = (s) => h1(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : lh(r(s), t, i);
}
const ch = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, al = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), uh = /* @__PURE__ */ mr(0.33, 1.53, 0.69, 0.99), ll = /* @__PURE__ */ al(uh), dh = /* @__PURE__ */ ch(ll), fh = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * ll(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), cl = (e) => 1 - Math.sin(Math.acos(e)), hh = /* @__PURE__ */ al(cl), ph = /* @__PURE__ */ ch(cl), p1 = /* @__PURE__ */ mr(0.42, 0, 1, 1), m1 = /* @__PURE__ */ mr(0, 0, 0.58, 1), mh = /* @__PURE__ */ mr(0.42, 0, 0.58, 1), gh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function yh(e, t) {
  return /* @__PURE__ */ gh(e) ? e[u1(0, e.length, t)] : e;
}
const xh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Lc = {
  linear: Et,
  easeIn: p1,
  easeInOut: mh,
  easeOut: m1,
  circIn: cl,
  circInOut: ph,
  circOut: hh,
  backIn: ll,
  backInOut: dh,
  backOut: uh,
  anticipate: fh
}, g1 = (e) => typeof e == "string", Rc = (e) => {
  if (/* @__PURE__ */ xh(e)) {
    pt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ mr(t, n, i, r);
  } else if (g1(e))
    return pt(Lc[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Lc[e];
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
function wh(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Pr.reduce((v, k) => (v[k] = y1(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: p, postRender: m } = o, g = () => {
    const v = Xt.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, x1), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Pr.reduce((v, k) => {
    const T = o[k];
    return v[k] = (E, C = !1, P = !1) => (n || y(), T.schedule(E, C, P)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < Pr.length; k++)
      o[Pr[k]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: le, cancel: Zt, state: Ve, steps: is } = /* @__PURE__ */ wh(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Et, !0);
let Gr;
function w1() {
  Gr = void 0;
}
const Ze = {
  now: () => (Gr === void 0 && Ze.set(Ve.isProcessing || Xt.useManualTiming ? Ve.timestamp : performance.now()), Gr),
  set: (e) => {
    Gr = e, queueMicrotask(w1);
  }
}, mi = (e) => Math.round(e * 1e5) / 1e5, bh = (e) => (t) => typeof t == "string" && t.startsWith(e), vh = /* @__PURE__ */ bh("--"), b1 = /* @__PURE__ */ bh("var(--"), ul = (e) => b1(e) ? v1.test(e.split("/*")[0].trim()) : !1, v1 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Ic(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Ti = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, er = {
  ...Ti,
  transform: (e) => Lt(0, 1, e)
}, Er = {
  ...Ti,
  default: 1
}, dl = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function k1(e) {
  return e == null;
}
const M1 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, fl = (e, t) => (n) => !!(typeof n == "string" && M1.test(n) && n.startsWith(e) || t && !k1(n) && Object.prototype.hasOwnProperty.call(n, t)), kh = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(dl);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, S1 = (e) => Lt(0, 255, e), rs = {
  ...Ti,
  transform: (e) => Math.round(S1(e))
}, Vn = {
  test: /* @__PURE__ */ fl("rgb", "red"),
  parse: /* @__PURE__ */ kh("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + rs.transform(e) + ", " + rs.transform(t) + ", " + rs.transform(n) + ", " + mi(er.transform(i)) + ")"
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
const Js = {
  test: /* @__PURE__ */ fl("#"),
  parse: A1,
  transform: Vn.transform
}, gr = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Gt = /* @__PURE__ */ gr("deg"), zt = /* @__PURE__ */ gr("%"), _ = /* @__PURE__ */ gr("px"), T1 = /* @__PURE__ */ gr("vh"), C1 = /* @__PURE__ */ gr("vw"), Vc = {
  ...zt,
  parse: (e) => zt.parse(e) / 100,
  transform: (e) => zt.transform(e * 100)
}, ci = {
  test: /* @__PURE__ */ fl("hsl", "hue"),
  parse: /* @__PURE__ */ kh("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + zt.transform(mi(t)) + ", " + zt.transform(mi(n)) + ", " + mi(er.transform(i)) + ")"
}, Oe = {
  test: (e) => Vn.test(e) || Js.test(e) || ci.test(e),
  parse: (e) => Vn.test(e) ? Vn.parse(e) : ci.test(e) ? ci.parse(e) : Js.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Vn.transform(e) : ci.transform(e),
  getAnimatableNone: (e) => {
    const t = Oe.parse(e);
    return t.alpha = 0, Oe.transform(t);
  }
}, N1 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Mh = /* @__PURE__ */ new RegExp(dl.source), Sh = /* @__PURE__ */ new RegExp(N1.source, "i");
function P1(e) {
  return isNaN(e) && typeof e == "string" && (Mh.test(e) || Sh.test(e));
}
const Ah = "number", Th = "color", E1 = "var", D1 = "var(", Oc = "${}", L1 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function R1(e) {
  const t = e.toString();
  return Mh.test(t) || Sh.test(t);
}
function tr(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(L1, (l) => (Oe.test(l) ? (i.color.push(s), r.push(Th), n.push(Oe.parse(l))) : l.startsWith(D1) ? (i.var.push(s), r.push(E1), n.push(l)) : (i.number.push(s), r.push(Ah), n.push(parseFloat(l))), ++s, Oc)).split(Oc);
  return { values: n, split: a, indexes: i, types: r };
}
function I1(e) {
  return tr(e).values;
}
function Ch({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === Ah ? r += mi(i[s]) : o === Th ? r += Oe.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function V1(e) {
  return Ch(tr(e));
}
const O1 = (e) => typeof e == "number" ? 0 : Oe.test(e) ? Oe.getAnimatableNone(e) : e, F1 = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : O1(e);
function z1(e) {
  const t = tr(e);
  return Ch(t)(t.values.map((i, r) => F1(i, t.split[r])));
}
const ht = {
  test: P1,
  parse: I1,
  createTransformer: V1,
  getAnimatableNone: z1
};
function os(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function $1({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = os(l, a, e + 1 / 3), s = os(l, a, e), o = os(l, a, e - 1 / 3);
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
const ue = (e, t, n) => e + (t - e) * n, ss = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, B1 = [Js, Vn, ci], j1 = (e) => B1.find((t) => t.test(e));
function Fc(e) {
  const t = j1(e);
  if (!t)
    return Hn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === ci && (n = $1(n)), n;
}
const zc = (e, t) => {
  const n = Fc(e), i = Fc(t);
  if (!n || !i)
    return mo(e, t);
  const r = { ...n };
  return (s) => (r.red = ss(n.red, i.red, s), r.green = ss(n.green, i.green, s), r.blue = ss(n.blue, i.blue, s), r.alpha = ue(n.alpha, i.alpha, s), Vn.transform(r));
}, ea = /* @__PURE__ */ new Set(["none", "hidden"]);
function W1(e, t) {
  return ea.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function _1(e, t) {
  return (n) => ue(e, t, n);
}
function hl(e) {
  return typeof e == "number" ? _1 : typeof e == "string" ? ul(e) ? mo : Oe.test(e) ? zc : G1 : Array.isArray(e) ? Nh : typeof e == "object" ? Oe.test(e) ? zc : U1 : mo;
}
function Nh(e, t) {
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
  const n = ht.createTransformer(t), i = tr(e), r = tr(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? ea.has(e) && !r.values.length || ea.has(t) && !i.values.length ? W1(e, t) : pr(Nh(H1(i, r), r.values), n) : (Hn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), mo(e, t));
}, $c = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function q1(e, t) {
  const n = $c.exec(e);
  if (!n)
    return;
  const i = $c.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => mi(ue(s, o, a)) + r;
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
    start: (n = !0) => le.update(t, n),
    stop: () => Zt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Ve.isProcessing ? Ve.timestamp : Ze.now()
  };
}, Ph = (e, t, n = 10) => {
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
function Eh(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(gl(i), ml);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ ft(r)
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
function ta(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Y1 = 12;
function X1(e, t, n) {
  let i = n;
  for (let r = 1; r < Y1; r++)
    i = i - e(i) / t(i);
  return i;
}
const as = 1e-3;
function Z1({ duration: e = ke.duration, bounce: t = ke.bounce, velocity: n = ke.velocity, mass: i = ke.mass }) {
  let r, s;
  Hn(e <= /* @__PURE__ */ ct(ke.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Lt(ke.minDamping, ke.maxDamping, o), e = Lt(ke.minDuration, ke.maxDuration, /* @__PURE__ */ ft(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, p = ta(c, o), m = Math.exp(-d);
    return as - f / p * m;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, p = o * o * c * c * e, m = Math.exp(-d), g = ta(c * c, o);
    return (-r(c) + as > 0 ? -1 : 1) * ((f - p) * m) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -as + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = X1(r, s, a);
  if (e = /* @__PURE__ */ ct(e), isNaN(l))
    return {
      stiffness: ke.stiffness,
      damping: ke.damping,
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
const Dh = ["duration", "bounce"], Lh = ["stiffness", "damping", "mass"];
function go(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Q1(e) {
  let t = {
    velocity: ke.velocity,
    stiffness: ke.stiffness,
    damping: ke.damping,
    mass: ke.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!go(e, Lh) && go(e, Dh))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Lt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ke.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Z1({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ke.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function nr(e = ke.visualDuration, t = ke.bounce) {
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
    g.restSpeed = n.restSpeed || (C ? ke.restSpeed.granular : ke.restSpeed.default), g.restDelta = n.restDelta || (C ? ke.restDelta.granular : ke.restDelta.default);
  };
  y();
  let x, b, v;
  if (f < 1) {
    const C = ta(p, f), P = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      P.A = (g.velocity + m * g.delta) / C, P.sinC = m * P.A + g.delta * C, P.cosC = m * g.delta - P.A * C;
    };
    const M = (A) => {
      A !== P.t && (P.t = A, P.env = Math.exp(-m * A), P.sin = Math.sin(C * A), P.cos = Math.cos(C * A));
    };
    x = (A) => (M(A), g.target - P.env * (P.A * P.sin + g.delta * P.cos)), b = (A) => (M(A), P.env * (P.sinC * P.sin + P.cosC * P.cos));
  } else if (f === 1) {
    x = (P) => g.target - Math.exp(-p * P) * (g.delta + (g.velocity + p * g.delta) * P);
    const C = { C: 0 };
    v = () => {
      C.C = g.velocity + p * g.delta;
    }, b = (P) => Math.exp(-p * P) * (p * C.C * P - g.velocity);
  } else {
    const C = p * Math.sqrt(f * f - 1);
    x = (M) => {
      const A = Math.exp(-m * M), R = Math.min(C * M, 300);
      return g.target - A * ((g.velocity + m * g.delta) * Math.sinh(R) + C * g.delta * Math.cosh(R)) / C;
    };
    const P = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      P.P = (g.velocity + m * g.delta) / C, P.sinh = m * P.P - g.delta * C, P.cosh = m * g.delta - P.P * C;
    }, b = (M) => {
      const A = Math.exp(-m * M), R = Math.min(C * M, 300);
      return A * (P.sinh * Math.sinh(R) + P.cosh * Math.cosh(R));
    };
  }
  v();
  const k = !go(n, Lh) && go(n, Dh), T = d && c || null, E = {
    calculatedDuration: T,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, P) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ ft(P), n.restSpeed && n.restDelta || y(), E.calculatedDuration = T, s.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ ct(b(C)),
    next: (C) => {
      const P = x(C);
      if (d)
        s.done = C >= c;
      else {
        const M = /* @__PURE__ */ ct(b(C));
        s.done = Math.abs(M) <= g.restSpeed && Math.abs(g.target - P) <= g.restDelta;
      }
      return s.value = s.done ? g.target : P, s;
    },
    toString: () => {
      const C = Math.min(gl(E), ml), P = Ph((M) => E.next(C * M).value, C, 30);
      return C + "ms " + P;
    },
    toTransition: () => {
    }
  };
  return E;
}
nr.applyToOptions = (e) => {
  const t = Eh(e, 100, nr);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ ct(t.duration), e.type = "keyframes", e;
};
function na({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const y = d + g, x = o === void 0 ? y : o(y);
  x !== y && (g = x - d);
  const b = (C) => -g * Math.exp(-C / i), v = (C) => {
    const P = b(C);
    f.done = Math.abs(P) <= c, f.value = f.done ? x : x + P;
  };
  let k, T;
  const E = (C) => {
    p(f.value) && (k = C, T = nr({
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
      let P = !1;
      return !T && k === void 0 && (P = !0, v(C), E(C)), k !== void 0 && C >= k ? T.next(C - k) : (!P && v(C), f);
    }
  };
}
function J1(e, t, n) {
  const i = [], r = n || Xt.mix || pl, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || Et : t;
      a = pr(l, a);
    }
    i.push(a);
  }
  return i;
}
function Rh(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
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
    const f = /* @__PURE__ */ vi(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(Lt(e[0], e[s - 1], u)) : c;
}
function Ih(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ vi(0, t, i);
    e.push(ue(n, 1, r));
  }
}
function Vh(e) {
  const t = [0];
  return Ih(t, e.length - 1), t;
}
function ey(e, t) {
  return e.map((n) => n * t);
}
function ty(e, t) {
  return e.map(() => t || mh).splice(0, e.length - 1);
}
function ui({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ gh(i) ? i.map(Rc) : Rc(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (Xt.mix || pl)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? Lt(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = ey(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Vh(t),
    e
  ), a = Rh(o, t, {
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
  return /* @__PURE__ */ ah(n - e(i), t - i);
}
function ry(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : iy((i) => e.next(i).value, t, e.next(t).value);
}
const oy = (e) => e !== null;
function Fo(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(oy), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const sy = {
  decay: na,
  inertia: na,
  tween: ui,
  keyframes: ui,
  spring: nr
};
function Oh(e) {
  typeof e.type == "string" && (e.type = sy[e.type]);
}
function Fh(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Ze.now(),
    frameTimestamp: Ve.timestamp,
    frameIsProcessing: Ve.isProcessing
  };
}
function zh(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Fh("animation-start", e),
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
        ...Fh("layout-animation-start", e),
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
      n && n.updatedAt !== Ze.now() && this.tick(Ze.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), zh(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Oh(t);
    const { type: n = ui, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || ui;
    process.env.NODE_ENV !== "production" && l !== ui && pt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== ui && typeof a[0] != "number" && (this.mixKeyframes = pr(ly, pl(a[0], a[1])), a = [0, 100]);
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
      const P = Math.min(this.currentTime, r) / a;
      let M = Math.floor(P), A = P % 1;
      !A && P >= 1 && (A = 1), A === 1 && M--, M = Math.min(M, d + 1), M % 2 && (f === "reverse" ? (A = 1 - A, p && (A -= p / a)) : f === "mirror" && (k = o)), v = Lt(0, 1, A) * a;
    }
    let T;
    b ? (this.delayState.value = u[0], T = this.delayState) : T = k.next(v), s && !b && (T.value = s(T.value));
    let { done: E } = T;
    !b && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return C && m !== na && (T.value = Fo(u, this.options, y, this.speed)), g && g(T.value), C && this.finish(), T;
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
    t = /* @__PURE__ */ ct(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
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
    n && this.driver && this.updateTime(Ze.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ ft(this.currentTime));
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
    this.state = "paused", this.updateTime(Ze.now()), this.holdTime = this.currentTime;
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
const dy = /\b([a-z-]*)\(.*?\)/gu, ia = {
  ...ht,
  getAnimatableNone: (e) => {
    const t = e.match(dy);
    return t ? t.map(uy).join(" ") : e;
  }
}, ra = {
  ...ht,
  getAnimatableNone: (e) => {
    const t = ht.parse(e);
    return ht.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Bc = {
  ...Ti,
  transform: Math.round
}, oa = {
  rotate: Gt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Gt,
  rotateX: Gt,
  rotateY: Gt,
  rotateZ: Gt,
  scale: Er,
  scaleX: Er,
  scaleY: Er,
  scaleZ: Er,
  skew: Gt,
  skewX: Gt,
  skewY: Gt,
  distance: _,
  translateX: _,
  translateY: _,
  translateZ: _,
  x: _,
  y: _,
  z: _,
  perspective: _,
  transformPerspective: _,
  opacity: er,
  originX: Vc,
  originY: Vc,
  originZ: _
}, $t = {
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
  ...oa,
  zIndex: Bc,
  // SVG
  fillOpacity: er,
  strokeOpacity: er,
  numOctaves: Bc
}, fy = {
  ...$t,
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
  filter: ia,
  WebkitFilter: ia,
  mask: ra,
  WebkitMask: ra
}, $h = (e) => fy[e], hy = /* @__PURE__ */ new Set([ia, ra]);
function xl(e, t) {
  let n = $h(e);
  return hy.has(n) || (n = ht), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function py(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const On = (e) => e * 180 / Math.PI, sa = (e) => {
  const t = On(Math.atan2(e[1], e[0]));
  return aa(t);
}, my = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: sa,
  rotateZ: sa,
  skewX: (e) => On(Math.atan(e[1])),
  skewY: (e) => On(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, aa = (e) => (e = e % 360, e < 0 && (e += 360), e), jc = sa, Wc = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), _c = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), gy = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Wc,
  scaleY: _c,
  scale: (e) => (Wc(e) + _c(e)) / 2,
  rotateX: (e) => aa(On(Math.atan2(e[6], e[5]))),
  rotateY: (e) => aa(On(Math.atan2(-e[2], e[0]))),
  rotateZ: jc,
  rotate: jc,
  skewX: (e) => On(Math.atan(e[4])),
  skewY: (e) => On(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function la(e) {
  return e.includes("scale") ? 1 : 0;
}
function ca(e, t) {
  if (!e || e === "none")
    return la(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = gy, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = my, r = a;
  }
  if (!r)
    return la(t);
  const s = i[t], o = r[1].split(",").map(yy);
  return typeof s == "function" ? s(o) : o[s];
}
const Bh = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ca(n, t);
};
function yy(e) {
  return parseFloat(e.trim());
}
const gn = [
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
], tn = /* @__PURE__ */ new Set([...gn, "pathRotation"]), Uc = (e) => e === Ti || e === _, xy = /* @__PURE__ */ new Set(["x", "y", "z"]), wy = gn.filter((e) => !xy.has(e));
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
function Hc(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Fn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Hc(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Hc(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ca(e, "x"),
  y: ({ transform: e }) => ca(e, "y")
};
Fn.translateX = Fn.x;
Fn.translateY = Fn.y;
const zn = /* @__PURE__ */ new Set();
let ua = !1, da = !1, fa = !1;
function jh() {
  if (da) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    zn.forEach((r) => {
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
  da = !1, ua = !1, zn.forEach((e) => e.complete(fa)), zn.clear();
}
function Wh() {
  zn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (da = !0);
  });
}
function ky() {
  fa = !0, Wh(), jh(), fa = !1;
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
    this.state = "scheduled", this.isAsync ? (zn.add(this), ua || (ua = !0, le.read(Wh), le.resolveKeyframes(jh))) : (this.readKeyframes(), this.complete());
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), zn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (zn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const bl = (e) => e.startsWith("--");
function _h(e, t, n) {
  bl(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Sy = {};
function Uh(e, t) {
  const n = /* @__PURE__ */ sh(e);
  return () => Sy[t] ?? n();
}
const Ay = /* @__PURE__ */ Uh(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Hh = /* @__PURE__ */ Uh(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Ui = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Gc = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Ui([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Ui([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Ui([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Ui([0.33, 1.53, 0.69, 0.99])
};
function Gh(e, t) {
  if (e)
    return typeof e == "function" ? Hh() ? Ph(e, t) : "ease-out" : /* @__PURE__ */ xh(e) ? Ui(e) : Array.isArray(e) ? e.map((n) => Gh(n, t) || Gc.easeOut) : Gc[e];
}
function Ty(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = Gh(a, r);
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
  return vl(e) && Hh() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class qh extends yl {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, pt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Cy(t);
    this.animation = Ty(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = Fo(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), _h(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, zh(this, t, c);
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
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ ct(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Ay() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Et) : r(this);
  }
}
const Kh = {
  anticipate: fh,
  backInOut: dh,
  circInOut: ph
};
function Ny(e) {
  return e in Kh;
}
function Py(e) {
  typeof e.ease == "string" && Ny(e.ease) && (e.ease = Kh[e.ease]);
}
const ls = 10;
class Ey extends qh {
  constructor(t) {
    Py(t), Oh(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    }), l = Math.max(ls, Ze.now() - this.startTime), c = Lt(0, ls, l - ls), u = a.sample(l).value, { name: d } = this.options;
    s && d && _h(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const qc = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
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
  const s = e[e.length - 1], o = qc(r, t), a = qc(s, t);
  return !o || !a ? (o !== a && Hn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : Dy(e) || (n === "spring" || vl(n)) && i;
}
function ha(e) {
  e.duration = 0, e.type = "keyframes";
}
const pa = /* @__PURE__ */ new Set([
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
const Kc = /* @__PURE__ */ new Set([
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
]), Vy = /* @__PURE__ */ sh(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Oy(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(pa.has(n) || Kc.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return Vy() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (pa.has(n) || Kc.has(n) && Iy(a)) && (n !== "transform" || !u) && /**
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
    }, this.createdAt = Ze.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || wl;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = Ze.now();
    let d = !0;
    Ly(t, s, o, a) || (d = !1, (Xt.instantAnimations || !l) && u?.(Fo(t, i, n)), t[0] = t[t.length - 1], ha(i), i.repeat = 0);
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
    return Yc(this.animations, "duration");
  }
  get iterationDuration() {
    return Yc(this.animations, "iterationDuration");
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
function Yc(e, t) {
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
function Yh(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Xc = 30, jy = (e) => !isNaN(parseFloat(e)), qi = {
  current: void 0
};
class Ki {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Ze.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Ze.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = jy(this.current));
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
    return process.env.NODE_ENV !== "production" && Oo(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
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
    return qi.current && qi.current.push(this), this.current;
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
    const t = Ze.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Xc)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Xc);
    return /* @__PURE__ */ ah(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
  return new Ki(e, t);
}
function Xh(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function kl(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Xh(n, e) : n;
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
}, Gy = (e, { keyframes: t }) => t.length > 2 ? Uy : tn.has(e) ? e.startsWith("scale") ? _y(t[1]) : Wy : Hy, qy = /* @__PURE__ */ new Set([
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
const zo = (e, t, n, i = {}, r, s) => (o) => {
  const a = kl(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ ct(l);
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
  Ky(a) || Object.assign(u, Gy(e, u)), u.duration && (u.duration = /* @__PURE__ */ ct(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ ct(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (ha(u), u.delay === 0 && (d = !0)), (Xt.instantAnimations || Xt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, ha(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = Fo(u.keyframes, a);
    if (f !== void 0) {
      le.update(() => {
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
function Zh(e, t, n = 1) {
  pt(n <= Zy, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Xy(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return rl(o) ? parseFloat(o) : o;
  }
  return ul(r) ? Zh(r, t, n + 1) : r;
}
function Zc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Ml(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Zc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Zc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function $n(e, t, n) {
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
  ...gn
]), ma = (e) => Array.isArray(e);
function Qy(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Qt(n));
}
function Jy(e) {
  return ma(e) ? e[e.length - 1] || 0 : e;
}
function ex(e, t) {
  const n = $n(e, t);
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
function ga(e, t) {
  const n = e.getValue("willChange");
  if (tx(n))
    return n.add(t);
  if (!n && Xt.WillChange) {
    const i = new Xt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function yr(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const nx = "framerAppearId", Qh = "data-" + yr(nx);
function Jh(e) {
  return e.props[Qh];
}
const ix = typeof window < "u";
function rx({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function ep(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Xh(s, l) : l;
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
      le.update(() => g.set(y));
      continue;
    }
    let v = !1;
    if (ix && window.MotionHandoffAnimation) {
      const E = Jh(e);
      if (E) {
        const C = window.MotionHandoffAnimation(E, m, le);
        C !== null && (x.startTime = C, v = !0);
      }
    }
    ga(e, m);
    const k = c ?? e.shouldReduceMotion;
    g.start(zo(m, g, y, k && Sl.has(m) ? { type: !1 } : x, e, v));
    const T = g.animation;
    T && d.push(T);
  }
  if (o) {
    const m = () => le.update(() => {
      o && ex(e, o);
    });
    d.length ? Promise.all(d).then(m) : m();
  }
  return d;
}
function ya(e, t, n = {}) {
  const i = $n(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(ep(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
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
    l.notify("AnimationStart", t), a.push(ya(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Yh(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function sx(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => ya(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ya(e, t, n);
  else {
    const r = typeof t == "function" ? $n(e, t, n.custom) : t;
    i = Promise.all(ep(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const ax = {
  test: (e) => e === "auto",
  parse: (e) => e
}, lx = (e) => (t) => t.test(e), cx = [Ti, _, zt, Gt, C1, T1, ax], Qc = (e) => cx.find(lx(e));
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
class tp extends wl {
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
        const f = Zh(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !Sl.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = Qc(r), a = Qc(s), l = Ic(r), c = Ic(s);
    if (l !== c && Fn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Uc(o) && Uc(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else Fn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || ux(t[r])) && i.push(r);
    i.length && fx(t, i, n);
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
  pt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), np(e), Tl.unshift(e);
}
function np(e) {
  Wn(Tl, e);
}
function px(e) {
  return Tl.find((t) => t.test(e));
}
function ip(e, t, n = {}, i) {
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
    u.start(zo(l, u, c, o && Sl.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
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
function rp(e, t, n, i, r) {
  return ip((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = mx(l) ?? e.read(t, s, l), pt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Qt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function mx(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function gi(e) {
  return ol(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Ci(e) {
  return ol(e) && "ownerSVGElement" in e;
}
const Jt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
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
}, Jc = {};
function xx(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Jc[o] || (Jc[o] = (yx[o] || o) + "(")) + Jt(a, oa[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Jt(r, oa.pathRotation) + ")"), t || "none";
}
const wx = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), cs = (e, t) => Jt(e.get(t)?.get(), $t[t]), Pl = (e, t, n, i) => {
  let r, s;
  if (tn.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => gn.indexOf(a) - gn.indexOf(l)));
    }
    t.get("transform") || (!gi(e) && !t.get("transformBox") && Pl(e, t, "transformBox", new Ki("fill-box")), t.set("transform", new Ki("none"), () => {
      e.style.transform = xx(t);
    })), s = t.get("transform");
  } else wx.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Ki(""), () => {
    const o = cs(t, "originX") ?? "50%", a = cs(t, "originY") ?? "50%", l = cs(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : bl(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Jt(i.get(), $t[n]);
  };
  return t.set(n, i, r, s);
}, bx = (e) => gi(e) || Ci(e), op = (e, t) => {
  if (tn.has(t))
    return Bh(e, t);
  const n = getComputedStyle(e), i = bl(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, vx = /* @__PURE__ */ Nl(Pl, {
  test: bx,
  read: op
}), kx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Mx = gn.length;
function Sx(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < Mx; o++) {
    const a = gn[o], l = e[a];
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
      const u = Jt(l, $t[a]);
      if (!c) {
        r = !1;
        const d = kx[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Jt(s, $t.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function El(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (tn.has(l)) {
      o = !0;
      continue;
    } else if (vh(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Jt(c, $t[l]);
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
function sp(e, {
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
const eu = (e, t, n, i, r = n) => {
  const s = Nx(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = yr(r));
  const o = $t[n] || $t[r], a = s ? () => {
    e[r] = Jt(i.get(), $t[n]);
  } : () => {
    const l = Jt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function Px(e, t, n, i) {
  return le.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Ki("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Ex = (e, t, n, i) => n.startsWith("path") ? Px(e, t, n, i) : n.startsWith("attr") ? eu(e, t, n, i, ap(n)) : (n in e.style ? Pl : eu)(e, t, n, i), Dx = (e, t) => tn.has(t) ? $t[t]?.default || 0 : Dl.includes(t) ? op(e, t) : (t = ap(t), e.getAttribute(yr(t)) ?? e.getAttribute(t) ?? void 0), Lx = /* @__PURE__ */ Nl(Ex, {
  test: Ci,
  read: Dx
});
function ap(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function lp({ top: e, left: t, right: n, bottom: i }) {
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
function us(e) {
  return e === void 0 || e === 1;
}
function xa({ scale: e, scaleX: t, scaleY: n }) {
  return !us(e) || !us(t) || !us(n);
}
function Pn(e) {
  return xa(e) || cp(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function cp(e) {
  return tu(e.x) || tu(e.y);
}
function tu(e) {
  return e && e !== "0%";
}
function xo(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function nu(e, t, n, i, r) {
  return r !== void 0 && (e = xo(e, r, i)), xo(e, n, i) + t;
}
function wa(e, t = 0, n = 1, i, r) {
  e.min = nu(e.min, t, n, i, r), e.max = nu(e.max, t, n, i, r);
}
function up(e, { x: t, y: n }) {
  wa(e.x, t.translate, t.scale, t.originPoint), wa(e.y, n.translate, n.scale, n.originPoint);
}
const iu = 0.999999999999, ru = 1.0000000000001;
function Vx(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (Vt(e.x, -s.scroll.offset.x), Vt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, up(e, o)), i && Pn(s.latestValues) && qr(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < ru && t.x > iu && (t.x = 1), t.y < ru && t.y > iu && (t.y = 1);
}
function Vt(e, t) {
  e.min += t, e.max += t;
}
function ou(e, t, n, i, r = 0.5) {
  const s = ue(e.min, e.max, r);
  wa(e, t, n, s, i);
}
function su(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function qr(e, t, n) {
  const i = n ?? e;
  ou(e.x, su(t.x, i.x), t.scaleX, t.scale, t.originX), ou(e.y, su(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ll(e, t) {
  return lp(Ix(e.getBoundingClientRect(), t));
}
function Ox(e, t, n) {
  const i = Ll(e, n), { scroll: r } = t;
  return r && (Vt(i.x, r.offset.x), Vt(i.y, r.offset.y)), i;
}
const Fx = {}, zx = (e) => Ci(e) ? Lx : vx;
class $x {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = tp;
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
    return ip((s) => i.getValue(s, null), t, n, i);
  const r = zx(e);
  return rp(r, e, t, n, new $x(r, e));
}
const jx = /* @__PURE__ */ Nl((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => ol(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Rl } = /* @__PURE__ */ wh(queueMicrotask, !1), Ct = {
  x: !1,
  y: !1
};
function dp() {
  return Ct.x || Ct.y;
}
function Wx(e) {
  return e === "x" || e === "y" ? Ct[e] ? null : (Ct[e] = !0, () => {
    Ct[e] = !1;
  }) : Ct.x || Ct.y ? null : (Ct.x = Ct.y = !0, () => {
    Ct.x = Ct.y = !1;
  });
}
function fp(e, t) {
  const n = Cl(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function _x(e) {
  return !(e.pointerType === "touch" || dp());
}
function Ux(e, t, n = {}) {
  const [i, r, s] = fp(e, n);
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
const hp = (e, t) => t ? e === t ? !0 : hp(e, t.parentElement) : !1, Il = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Hx = /* @__PURE__ */ new Set([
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
const Kr = /* @__PURE__ */ new WeakSet();
function au(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function ds(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Yx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = au(() => {
    if (Kr.has(n))
      return;
    ds(n, "down");
    const r = au(() => {
      ds(n, "up");
    }), s = () => ds(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function lu(e) {
  return Il(e) && !dp();
}
const cu = /* @__PURE__ */ new WeakSet();
function Xx(e, t, n = {}) {
  const [i, r, s] = fp(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!lu(a) || cu.has(a))
      return;
    Kr.add(l), n.stopPropagation && cu.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (m, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", p, u), Kr.has(l) && Kr.delete(l), lu(m) && typeof c == "function" && c(m, { success: g });
    }, f = (m) => {
      d(m, l === window || l === document || n.useGlobalTarget || hp(l, m.target));
    }, p = (m) => {
      d(m, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", p, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), gi(a) && (a.addEventListener("focus", (c) => Yx(c, r)), !Gx(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const Yr = /* @__PURE__ */ new WeakMap();
let Xr;
const pp = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Ci(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Zx = /* @__PURE__ */ pp("inline", "width", "offsetWidth"), Qx = /* @__PURE__ */ pp("block", "height", "offsetHeight");
function Jx({ target: e, borderBoxSize: t }) {
  Yr.get(e)?.forEach((n) => {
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
  typeof ResizeObserver > "u" || (Xr = new ResizeObserver(ew));
}
function nw(e, t) {
  Xr || tw();
  const n = Cl(e);
  return n.forEach((i) => {
    let r = Yr.get(i);
    r || (r = /* @__PURE__ */ new Set(), Yr.set(i, r)), r.add(t), Xr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Yr.get(i);
      r?.delete(t), r?.size || Xr?.unobserve(i);
    });
  };
}
const Zr = /* @__PURE__ */ new Set();
let di;
function iw() {
  di = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Zr.forEach((t) => t(e));
  }, window.addEventListener("resize", di);
}
function rw(e) {
  return Zr.add(e), di || iw(), () => {
    Zr.delete(e), !Zr.size && typeof di == "function" && (window.removeEventListener("resize", di), di = void 0);
  };
}
function uu(e, t) {
  return typeof e == "function" ? rw(e) : nw(e, t);
}
function ow(e) {
  return Ci(e) && e.tagName === "svg";
}
function sw(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Rh(r, s, o);
  return t ? a(i) : a;
}
const du = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), fi = () => ({
  x: du(),
  y: du()
}), fu = () => ({ min: 0, max: 0 }), Ie = () => ({
  x: fu(),
  y: fu()
}), mp = /* @__PURE__ */ new WeakMap();
function $o(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function ir(e) {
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
function Bo(e) {
  if ($o(e.animate))
    return !0;
  for (let t = 0; t < wo.length; t++)
    if (ir(e[wo[t]]))
      return !0;
  return !1;
}
function gp(e) {
  return !!(Bo(e) || e.variants);
}
function aw(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (ze(r))
      e.addValue(i, r);
    else if (ze(s))
      e.addValue(i, Qt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Qt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const bo = { current: null }, Ol = { current: !1 }, lw = typeof window < "u";
function yp() {
  if (Ol.current = !0, !!lw)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => bo.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      bo.current = !1;
}
const hu = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let vo = {};
function xp(e) {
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
      const p = Ze.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, le.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = Bo(n), this.isVariantNode = gp(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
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
    this.current = t, mp.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Ol.current || yp(), this.shouldReduceMotion = bo.current), process.env.NODE_ENV !== "production" && Oo(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && pa.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new qh({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ ct(u)
      }), f = o(d);
      this.valueSubscriptions.set(t, () => {
        f(), d.cancel();
      });
      return;
    }
    const i = tn.has(t);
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
    for (let i = 0; i < hu.length; i++) {
      const r = hu[i];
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
    return i === void 0 && n !== void 0 && (i = Qt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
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
class wp extends uw {
  constructor() {
    super(...arguments), this.KeyframeResolver = tp;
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
class yn {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function bp(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function pu(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Fi = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (_.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = pu(e, t.target.x), i = pu(e, t.target.y);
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
}, ba = {
  borderRadius: {
    ...Fi,
    applyTo: [...Al]
  },
  borderTopLeftRadius: Fi,
  borderTopRightRadius: Fi,
  borderBottomLeftRadius: Fi,
  borderBottomRightRadius: Fi,
  boxShadow: dw
};
function vp(e, { layout: t, layoutId: n }) {
  return tn.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!ba[e] || e === "opacity");
}
function Fl(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (ze(i[o]) || r && ze(r[o]) || vp(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function fw(e) {
  return window.getComputedStyle(e);
}
class hw extends wp {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = bp;
  }
  mount(t) {
    pt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (tn.has(n))
      return this.projection?.isProjecting ? la(n) : Bh(t, n);
    {
      const i = fw(t), r = (vh(n) ? i.getPropertyValue(n) : i[n]) || 0;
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
const kp = /* @__PURE__ */ new Set([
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
]), Mp = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function pw(e, t, n, i) {
  bp(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(kp.has(r) ? r : yr(r), t.attrs[r]);
}
function Sp(e, t, n) {
  const i = Fl(e, t, n);
  for (const r in e)
    if (ze(e[r]) || ze(t[r])) {
      const s = gn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class mw extends wp {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Ie;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (tn.has(n)) {
      const i = $h(n);
      return i && i.default || 0;
    }
    if (Dl.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = kp.has(n) ? n : yr(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Sp(t, n, i);
  }
  build(t, n, i) {
    sp(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    pw(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Mp(t.tagName), super.mount(t);
  }
}
const gw = wo.length;
function Ap(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Ap(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < gw; n++) {
    const i = wo[n], r = e.props[i];
    (ir(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Tp(e, t) {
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
  let t = ww(e), n = mu(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = $n(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: u } = e, d = Ap(e.parent) || {}, f = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let x = 0; x < xw; x++) {
      const b = yw[x], v = n[b], k = u[b] !== void 0 ? u[b] : d[b], T = ir(k), E = b === c ? v.isActive : null;
      E === !1 && (g = x);
      let C = k === d[b] && k !== u[b] && T;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      $o(k) || typeof k == "boolean")
        continue;
      if (b === "exit" && v.isActive && E !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const P = vw(v.prevProp, k);
      let M = P || // If we're making this variant active, we want to always make it active
      b === c && v.isActive && !C && T || // If we removed a higher-priority variant (i is in reverse order)
      x > g && T, A = !1;
      const R = Array.isArray(k) ? k : [k];
      let O = R.reduce(s(b), {});
      E === !1 && (O = {});
      const { prevResolvedValues: $ = {} } = v, ne = {
        ...$,
        ...O
      }, te = (j) => {
        M = !0, p.has(j) && (A = !0, p.delete(j)), v.needsAnimating[j] = !0;
        const Q = e.getValue(j);
        Q && (Q.liveStyle = !1);
      };
      for (const j in ne) {
        const Q = O[j], re = $[j];
        if (m.hasOwnProperty(j))
          continue;
        let $e = !1;
        ma(Q) && ma(re) ? $e = !Tp(Q, re) || P : $e = Q !== re, $e ? Q != null ? te(j) : p.add(j) : Q !== void 0 && p.has(j) ? te(j) : v.protectedKeys[j] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = O, v.isActive && (m = { ...m, ...O }), (i || r) && e.blockInitialAnimation && (M = !1);
      const B = C && P;
      M && (!B || A) && f.push(...R.map((j) => {
        const Q = { type: b };
        if (typeof j == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: re } = e, $e = $n(re, j);
          if (re.enteringChildren && $e) {
            const { delayChildren: De } = $e.transition || {};
            Q.delay = Yh(re.enteringChildren, e, De);
          }
        }
        return {
          animation: j,
          options: Q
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
    setAnimateFunction: o,
    getState: () => n,
    reset: () => {
      n = mu(), r = !0;
    }
  };
}
function vw(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Tp(t, e) : !1;
}
function Sn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function mu() {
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
function va(e, t) {
  e.min = t.min, e.max = t.max;
}
function Tt(e, t) {
  va(e.x, t.x), va(e.y, t.y);
}
function gu(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Cp = 1e-4, kw = 1 - Cp, Mw = 1 + Cp, Np = 0.01, Sw = 0 - Np, Aw = 0 + Np;
function tt(e) {
  return e.max - e.min;
}
function Tw(e, t, n) {
  return Math.abs(e - t) <= n;
}
function yu(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = ue(t.min, t.max, e.origin), e.scale = tt(n) / tt(t), e.translate = ue(n.min, n.max, e.origin) - e.originPoint, (e.scale >= kw && e.scale <= Mw || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Sw && e.translate <= Aw || isNaN(e.translate)) && (e.translate = 0);
}
function Yi(e, t, n, i) {
  yu(e.x, t.x, n.x, i ? i.originX : void 0), yu(e.y, t.y, n.y, i ? i.originY : void 0);
}
function xu(e, t, n, i = 0) {
  const r = i ? ue(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + tt(t);
}
function Cw(e, t, n, i) {
  xu(e.x, t.x, n.x, i?.x), xu(e.y, t.y, n.y, i?.y);
}
function wu(e, t, n, i = 0) {
  const r = i ? ue(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + tt(t);
}
function ko(e, t, n, i) {
  wu(e.x, t.x, n.x, i?.x), wu(e.y, t.y, n.y, i?.y);
}
function bu(e, t, n, i, r) {
  return e -= t, e = xo(e, 1 / n, i), r !== void 0 && (e = xo(e, 1 / r, i)), e;
}
function Nw(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (zt.test(t) && (t = parseFloat(t), t = ue(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = ue(s.min, s.max, i);
  e === s && (a -= t), e.min = bu(e.min, t, n, a, r), e.max = bu(e.max, t, n, a, r);
}
function vu(e, t, [n, i, r], s, o) {
  Nw(e, t[n], t[i], t[r], t.scale, s, o);
}
const Pw = ["x", "scaleX", "originX"], Ew = ["y", "scaleY", "originY"];
function ku(e, t, n, i) {
  vu(e.x, t, Pw, n ? n.x : void 0, i ? i.x : void 0), vu(e.y, t, Ew, n ? n.y : void 0, i ? i.y : void 0);
}
function Mu(e) {
  return e.translate === 0 && e.scale === 1;
}
function Pp(e) {
  return Mu(e.x) && Mu(e.y);
}
function Su(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Dw(e, t) {
  return Su(e.x, t.x) && Su(e.y, t.y);
}
function Au(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Ep(e, t) {
  return Au(e.x, t.x) && Au(e.y, t.y);
}
function Tu(e) {
  return tt(e.x) / tt(e.y);
}
function Cu(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function It(e) {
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
const Rw = Al.length, Nu = (e) => typeof e == "string" ? parseFloat(e) : e, Pu = (e) => typeof e == "number" || _.test(e);
function Iw(e, t, n, i, r, s) {
  r ? (e.opacity = ue(0, n.opacity ?? 1, Vw(i)), e.opacityExit = ue(t.opacity ?? 1, 0, Ow(i))) : s && (e.opacity = ue(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Rw; o++) {
    const a = Al[o];
    let l = Eu(t, a), c = Eu(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Pu(l) === Pu(c) ? (e[a] = Math.max(ue(Nu(l), Nu(c), i), 0), (zt.test(c) || zt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = ue(t.rotate || 0, n.rotate || 0, i));
}
function Eu(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Vw = /* @__PURE__ */ Dp(0, 0.5, hh), Ow = /* @__PURE__ */ Dp(0.5, 0.95, Et);
function Dp(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ vi(e, t, i));
}
function Lp(e, t, n) {
  const i = ze(e) ? e : Qt(e);
  return i.start(zo("", i, t, n)), i.animation;
}
function rr(e, t, n, i = { passive: !0 }) {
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
    Wn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Fw), this.isDirty = !1, this.children.forEach(t);
  }
}
function $w(e, t) {
  const n = Ze.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Zt(i), e(s - t));
  };
  return le.setup(i, !0), () => Zt(i);
}
function Qr(e) {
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
      (!r || r.isConnected === !1) && !i.snapshot && (Wn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Wn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const Jr = {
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
}, fs = ["", "X", "Y", "Z"], jw = 1e3;
let Ww = 0;
function hs(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Rp(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Jh(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", le, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Rp(i);
}
function Ip({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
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
      this.isSVG = Ci(o) && !ow(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        le.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== d && (d = p, this.root.updateBlockedByResize = !0, u && u(), u = $w(f, 250), Jr.hasAnimatedSinceResize && (Jr.hasAnimatedSinceResize = !1, this.nodes.forEach(Ru)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || ib, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), x = !this.targetLayout || !Ep(this.targetLayout, p), b = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || b || d && (x || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...kl(m, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(u, b, v.path);
        } else
          d || Ru(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Zt(this.updateProjection);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Rp(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Kw), this.nodes.forEach(Du);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Lu);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Yw), this.nodes.forEach(Xw), this.nodes.forEach(_w), this.nodes.forEach(Uw)) : this.nodes.forEach(Lu), this.clearAllSnapshots();
      const a = Ze.now();
      Ve.delta = Lt(0, 1e3 / 60, a - Ve.timestamp), Ve.timestamp = a, Ve.isProcessing = !0, is.update.process(Ve), is.preRender.process(Ve), is.render.process(Ve), Ve.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Rl.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(qw), this.sharedNodes.forEach(eb);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !tt(this.snapshot.measuredBox.x) && !tt(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Pp(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || Pn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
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
        c && (Vt(a.x, c.offset.x), Vt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = Ie();
      if (Tt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && Tt(a, o), Vt(a.x, u.offset.x), Vt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || Ie();
      Tt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (Vt(c.x, -d.scroll.offset.x), Vt(c.y, -d.scroll.offset.y)), Pn(d.latestValues) && qr(c, d.latestValues, d.layout?.layoutBox);
      }
      return Pn(this.latestValues) && qr(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = Ie();
      Tt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Pn(c.latestValues))
          continue;
        let u;
        c.instance && (xa(c.latestValues) && c.updateSnapshot(), u = Ie(), Tt(u, c.measurePageBox())), ku(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return Pn(this.latestValues) && ku(a, this.latestValues), a;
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
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Ie(), this.targetWithTransforms = Ie()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Cw(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Tt(this.target, this.layout.layoutBox), up(this.target, this.targetDelta)) : Tt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || xa(this.parent.latestValues) || cp(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Ie(), this.relativeTargetOrigin = Ie(), ko(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Tt(this.relativeTarget, this.relativeTargetOrigin);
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
      Tt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      Vx(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = Ie());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (gu(this.prevProjectionDelta.x, this.projectionDelta.x), gu(this.prevProjectionDelta.y, this.projectionDelta.y)), Yi(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !Cu(this.projectionDelta.x, this.prevProjectionDelta.x) || !Cu(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = fi(), this.projectionDelta = fi(), this.projectionDeltaWithTransform = fi();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, u = c ? c.latestValues : {}, d = { ...this.latestValues }, f = fi();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Ie(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = m !== g, x = this.getStack(), b = !x || x.members.length <= 1, v = !!(y && !b && this.options.crossfade === !0 && !this.path.some(nb));
      this.animationProgress = 0;
      let k;
      const T = l?.interpolateProjection(o);
      this.mixTargetDelta = (E) => {
        const C = E / 1e3, P = T?.(C);
        P ? (f.x.translate = P.x, f.x.scale = ue(o.x.scale, 1, C), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = P.y, f.y.scale = ue(o.y.scale, 1, C), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (Iu(f.x, o.x, C), Iu(f.y, o.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ko(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), tb(this.relativeTarget, this.relativeTargetOrigin, p, C), k && Dw(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = Ie()), Tt(k, this.relativeTarget)), y && (this.animationValues = d, Iw(d, u, this.latestValues, C, v, b)), P && P.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = P.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Zt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = le.update(() => {
        Jr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Qt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Lp(this.motionValue, [0, 1e3], {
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
        if (this !== o && this.layout && l && Vp(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || Ie();
          const d = tt(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = tt(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        Tt(a, u), qr(a, c), Yi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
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
      l.z && hs("z", o, c, this.animationValues);
      for (let u = 0; u < fs.length; u++)
        hs(`rotate${fs[u]}`, o, c, this.animationValues), hs(`skew${fs[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = Qr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = Qr(a?.pointerEvents) || ""), this.hasProjected && !Pn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = Lw(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: p } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const m in ba) {
        if (u[m] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: x } = ba[m], b = d === "none" ? u[m] : g(u[m], c);
        if (y) {
          const v = y.length;
          for (let k = 0; k < v; k++)
            o[y[k]] = b;
        } else
          x ? this.options.visualElement.renderState.vars[m] = b : o[m] = b;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? Qr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Du), this.root.sharedNodes.clear();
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
      It((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = tt(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      va(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else Vp(r, t.layoutBox, n) && It((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = tt(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = fi();
    Yi(o, n, t.layoutBox);
    const a = fi();
    s ? Yi(a, e.applyTransform(i, !0), t.measuredBox) : Yi(a, n, t.layoutBox);
    const l = !Pp(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const p = e.options.layoutAnchor || void 0, m = Ie();
          ko(m, t.layoutBox, d.layoutBox, p);
          const g = Ie();
          ko(g, n, f.layoutBox, p), Ep(m, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = u);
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
function Du(e) {
  e.clearMeasurements();
}
function Kw(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Lu(e) {
  e.isLayoutDirty = !1;
}
function Yw(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Xw(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ru(e) {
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
function Iu(e, t, n) {
  e.translate = ue(t.translate, 0, n), e.scale = ue(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Vu(e, t, n, i) {
  e.min = ue(t.min, n.min, i), e.max = ue(t.max, n.max, i);
}
function tb(e, t, n, i) {
  Vu(e.x, t.x, n.x, i), Vu(e.y, t.y, n.y, i);
}
function nb(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const ib = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Ou = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Fu = Ou("applewebkit/") && !Ou("chrome/") ? Math.round : Et;
function zu(e) {
  e.min = Fu(e.min), e.max = Fu(e.max);
}
function rb(e) {
  zu(e.x), zu(e.y);
}
function Vp(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Tw(Tu(t), Tu(n), 0.2);
}
function ob(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const sb = Ip({
  attachResizeListener: (e, t) => rr(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), ps = {
  current: void 0
}, Op = Ip({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!ps.current) {
      const e = new sb({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), ps.current = e;
    }
    return ps.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), jo = en({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function $u(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function ab(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = $u(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : $u(e[r], null);
        }
      };
  };
}
function lb(...e) {
  return Vo.useCallback(ab(...e), e);
}
class cb extends Vo.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (gi(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = gi(i) && i.offsetWidth || 0, s = gi(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
  const o = St(), a = V(null), l = V({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ne(jo), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = lb(a, u);
  return _a(() => {
    const { width: f, height: p, top: m, left: g, right: y, bottom: x, direction: b } = l.current;
    if (t || s === !1 || !a.current || !f || !p)
      return;
    const v = b === "rtl", k = n === "left" ? v ? `right: ${y}` : `left: ${g}` : v ? `left: ${g}` : `right: ${y}`, T = i === "bottom" ? `bottom: ${x}` : `top: ${m}`;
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
  }, [t]), h(cb, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Vo.cloneElement(e, { ref: d }) });
}
const db = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = fr(fb), d = St(), f = V(n), p = V(i);
  Ji(() => {
    f.current = n, p.current = i;
  });
  let m = !0, g = Dt(() => (m = !1, {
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
  return s && m && (g = { ...g }), Dt(() => {
    u.forEach((y, x) => u.set(x, !1));
  }, [n]), Vo.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(ub, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(hr.Provider, { value: g, children: e });
};
function fb() {
  return /* @__PURE__ */ new Map();
}
function zl(e = !0) {
  const t = Ne(hr);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = St();
  z(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = Te(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function hb() {
  return pb(Ne(hr));
}
function pb(e) {
  return e === null ? !0 : e.isPresent;
}
const Dr = (e) => e.key || "";
function Bu(e) {
  const t = [];
  return sg.forEach(e, (n) => {
    ag(n) && t.push(n);
  }), t;
}
const nt = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = zl(o), f = Dt(() => Bu(e), [e]), p = o && !u ? [] : f.map(Dr), m = V(!0), g = V(f), y = fr(() => /* @__PURE__ */ new Map()), x = V(/* @__PURE__ */ new Set()), [b, v] = F(f), [k, T] = F(f);
  Ji(() => {
    o && !u && !k.length && d?.();
  }, [u, o, k.length, d]), Ji(() => {
    m.current = !1, g.current = f;
    for (let P = 0; P < k.length; P++) {
      const M = Dr(k[P]);
      p.includes(M) ? (y.delete(M), x.current.delete(M)) : y.get(M) !== !0 && y.set(M, !1);
    }
  }, [k, p.length, p.join("-")]);
  const E = [];
  if (f !== b) {
    let P = [...f], M = 0;
    for (const A of k) {
      const R = p.indexOf(Dr(A));
      R === -1 ? (P.splice(M++, 0, A), E.push(A)) : M = R + E.length + 1;
    }
    return s === "wait" && E.length && (P = E), T(Bu(P)), v(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Ne(nl);
  return h(q, { children: k.map((P) => {
    const M = Dr(P), A = o && !u ? !1 : f === k || p.includes(M), R = () => {
      if (x.current.has(M))
        return;
      if (y.has(M))
        x.current.add(M), y.set(M, !0);
      else
        return;
      let O = !0;
      y.forEach(($) => {
        $ || (O = !1);
      }), O && (C?.(), T(g.current), o && d?.(), i && i());
    };
    return h(db, { isPresent: A, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: A ? void 0 : R, anchorX: a, anchorY: l, children: P }, M);
  }) });
}, Fp = en({ strict: !1 }), ju = {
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
let Wu = !1;
function mb() {
  if (Wu)
    return;
  const e = {};
  for (const t in ju)
    e[t] = {
      isEnabled: (n) => ju[t].some((i) => !!n[i])
    };
  xp(e), Wu = !0;
}
function zp() {
  return mb(), cw();
}
function gb(e) {
  const t = zp();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  xp(t);
}
const Wo = /* @__PURE__ */ en({});
function yb(e, t) {
  if (Bo(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || ir(n) ? n : void 0,
      animate: ir(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function xb(e) {
  const { initial: t, animate: n } = yb(e, Ne(Wo));
  return Dt(() => ({ initial: t, animate: n }), [_u(t), _u(n)]);
}
function _u(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const $l = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function $p(e, t, n) {
  for (const i in t)
    !ze(t[i]) && !vp(i, n) && (e[i] = t[i]);
}
function wb({ transformTemplate: e }, t) {
  return Dt(() => {
    const n = $l();
    return El(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function bb(e, t) {
  const n = e.style || {}, i = {};
  return $p(i, n, e), Object.assign(i, wb(e, t)), i;
}
function vb(e, t) {
  const n = {}, i = bb(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Bp = () => ({
  ...$l(),
  attrs: {}
});
function kb(e, t, n, i) {
  const r = Dt(() => {
    const s = Bp();
    return sp(s, t, Mp(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    $p(s, e.style, e), r.style = { ...s, ...r.style };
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
  const c = (o ?? Bl(e) ? kb : vb)(t, i, r, e), u = Ab(t, typeof e == "string", s, a), d = e !== Ua ? { ...u, ...c, ref: n } : {}, { children: f } = t, p = Dt(() => ze(f) ? f.get() : f, [f]);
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
    r[f] = Qr(s[f]);
  let { initial: o, animate: a } = e;
  const l = Bo(e), c = gp(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !$o(d)) {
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
const jp = (e) => (t, n) => {
  const i = Ne(Wo), r = Ne(hr), s = () => Nb(e, t, i, r);
  return n ? s() : fr(s);
}, Eb = /* @__PURE__ */ jp({
  scrapeMotionValuesFromProps: Fl,
  createRenderState: $l
}), Db = /* @__PURE__ */ jp({
  scrapeMotionValuesFromProps: Sp,
  createRenderState: Bp
}), Lb = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Rb(e, t, n) {
  const i = V(n);
  _a(() => {
    i.current = n;
  });
  const r = V(null);
  return Te((s) => {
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
const Wp = en({});
function ei(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Ib(e, t, n, i, r, s) {
  const { visualElement: o } = Ne(Wo), a = Ne(Fp), l = Ne(hr), c = Ne(jo), u = c.reducedMotion, d = c.skipAnimations, f = V(null), p = V(!1);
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
  const m = f.current, g = Ne(Wp);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Vb(f.current, n, r, g);
  const y = V(!1);
  _a(() => {
    m && y.current && m.update(n, l);
  });
  const x = n[Qh], b = V(!!x && typeof window < "u" && !window.MotionHandoffIsComplete?.(x) && window.MotionHasOptimisedAnimation?.(x));
  return Ji(() => {
    p.current = !0, m && (y.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), b.current && m.animationState && m.animationState.animateChanges());
  }), z(() => {
    m && (!b.current && m.animationState && m.animationState.animateChanges(), b.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(x);
    }), b.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Vb(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : _p(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && ei(a),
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
function _p(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : _p(e.parent);
}
function ms(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && gb(i);
  const s = n ? n === "svg" : Bl(e), o = s ? Db : Eb;
  function a(c, u) {
    let d;
    const f = {
      ...Ne(jo),
      ...c,
      layoutId: Ob(c)
    }, { isStatic: p, isValidProp: m } = f, g = xb(c), y = o(c, p);
    if (!p && typeof window < "u") {
      Fb(f, i);
      const x = zb(f);
      d = x.MeasureLayout, g.visualElement = Ib(e, y, f, r, x.ProjectionNode, s);
    }
    return S(Wo.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, Cb(e, c, Rb(y, g.visualElement, u), y, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ha(a);
  return l[Lb] = e, l;
}
function Ob({ layoutId: e }) {
  const t = Ne(nl).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Fb(e, t) {
  const n = Ne(Fp).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Hn(!1, i, "lazy-strict-mode") : pt(!1, i, "lazy-strict-mode");
  }
}
function zb(e) {
  const t = zp(), { drag: n, layout: i } = t;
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
    return ms;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => ms(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Oo(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, ms(o, void 0, e, t)), n.get(o))
  });
}
const Bb = (e, t) => t.isSVG ?? Bl(e) ? new mw(t) : new hw(t, {
  allowProjection: e !== Ua
});
class jb extends yn {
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
    $o(t) && (this.unmountControls = t.subscribe(this.node));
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
class _b extends yn {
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
          const a = $n(this.node, s, o);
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
function xr(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const Hb = (e) => (t) => Il(t) && e(t, xr(t));
function Xi(e, t, n, i) {
  return rr(e, t, Hb(n), i);
}
const Up = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Uu = (e, t) => Math.abs(e - t);
function Gb(e, t) {
  const n = Uu(e.x, t.x), i = Uu(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Hu = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Hp {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Lr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = gs(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = Gb(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: x } = m, { timestamp: b } = Ve;
      this.history.push({ ...x, timestamp: b });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Lr(g, this.transformPagePoint), le.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: x, resumeAnimation: b } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && b && b(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = gs(m.type === "pointercancel" ? this.lastMoveEventInfo : Lr(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(m, v), x && x(m, v);
    }, !Il(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = xr(t), c = Lr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = Ve;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, gs(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = pr(Xi(this.contextWindow, "pointermove", this.handlePointerMove, p), Xi(this.contextWindow, "pointerup", this.handlePointerUp, p), Xi(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Hu.has(i.overflowX) || Hu.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Zt(this.updatePoint);
  }
}
function Lr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Gu(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function gs({ point: e }, t) {
  return {
    point: e,
    delta: Gu(e, Gp(t)),
    offset: Gu(e, qb(t)),
    velocity: Kb(t, 0.1)
  };
}
function qb(e) {
  return e[0];
}
function Gp(e) {
  return e[e.length - 1];
}
function Kb(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Gp(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ ct(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ ct(t) * 2 && (i = e[1]);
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
function qu(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Xb(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: qu(e.x, n, r),
    y: qu(e.y, t, i)
  };
}
function Ku(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Zb(e, t) {
  return {
    x: Ku(e.x, t.x),
    y: Ku(e.y, t.y)
  };
}
function Qb(e, t) {
  let n = 0.5;
  const i = tt(e), r = tt(t);
  return r > i ? n = /* @__PURE__ */ vi(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ vi(e.min, e.max - r, t.min)), Lt(0, 1, n);
}
function Jb(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const ka = 0.35;
function e2(e = ka) {
  return e === !1 ? e = 0 : e === !0 && (e = ka), {
    x: Yu(e, "left", "right"),
    y: Yu(e, "top", "bottom")
  };
}
function Yu(e, t, n) {
  return {
    min: Xu(e, t),
    max: Xu(e, n)
  };
}
function Xu(e, t) {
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
      n && this.snapToCursor(xr(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = Wx(p), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), It((x) => {
        let b = this.getAxisMotionValue(x).get() || 0;
        if (zt.test(b)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[x];
            k && (b = tt(k) * (parseFloat(b) / 100));
          }
        }
        this.originPoint[x] = b;
      }), g && le.update(() => g(d, f), !1, !0), ga(this.visualElement, "transform");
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
      this.updateAxis("x", f.point, x), this.updateAxis("y", f.point, x), this.visualElement.render(), y && le.update(() => y(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new Hp(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: Up(this.visualElement),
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
    if (!i || !Rr(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = Yb(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && ei(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Xb(i.layoutBox, t) : this.constraints = !1, this.elastic = e2(n), r !== this.constraints && !ei(t) && i && this.constraints && !this.hasMutatedConstraints && It((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Jb(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !ei(t))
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
      this.hasMutatedConstraints = !!a, a && (o = lp(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = It((u) => {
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
    return ga(this.visualElement, t), i.start(zo(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    It((t) => this.getAxisMotionValue(t).stop());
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
    It((n) => {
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
    if (!ei(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    It((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = Qb({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), It((o) => {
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
    const t = this.visualElement.current, n = Xi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, p = f !== t && Kx(f);
      u && d && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      ei(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = i2(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), le.read(r);
    const a = rr(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (It((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = ka, dragMomentum: a = !0 } = t;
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
function Zu(e) {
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
  const i = uu(e, Zu(n)), r = uu(t, Zu(n));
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
class o2 extends yn {
  constructor(t) {
    super(t), this.removeGroupControls = Et, this.removeListeners = Et, this.controls = new n2(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Et;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const ys = (e) => (t, n) => {
  e && le.update(() => e(t, n), !1, !0);
};
class s2 extends yn {
  constructor() {
    super(...arguments), this.removePointerDownListener = Et;
  }
  onPointerDown(t) {
    this.session = new Hp(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Up(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: ys(t),
      onStart: ys(n),
      onMove: ys(i),
      onEnd: (s, o) => {
        delete this.session, r && le.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Xi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let xs = !1;
class a2 extends cg {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), xs && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Jr.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), xs = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || le.postRender(() => {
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
    xs = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function qp(e) {
  const [t, n] = zl(), i = Ne(nl);
  return h(a2, { ...e, layoutGroup: i, switchLayoutGroup: Ne(Wp), isPresent: t, safeToRemove: n });
}
const l2 = {
  pan: {
    Feature: s2
  },
  drag: {
    Feature: o2,
    ProjectionNode: Op,
    MeasureLayout: qp
  }
};
function Qu(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && le.postRender(() => s(t, xr(t)));
}
class c2 extends yn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Ux(t, (n, i) => (Qu(this.node, i, "Start"), (r) => Qu(this.node, r, "End"))));
  }
  unmount() {
  }
}
class u2 extends yn {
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
    this.unmount = pr(rr(this.node.current, "focus", () => this.onFocus()), rr(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Ju(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && le.postRender(() => s(t, xr(t)));
}
class d2 extends yn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Xx(t, (r, s) => (Ju(this.node, s, "Start"), (o, { success: a }) => Ju(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Ma = /* @__PURE__ */ new WeakMap(), ws = /* @__PURE__ */ new WeakMap(), f2 = (e) => {
  const t = Ma.get(e.target);
  t && t(e);
}, h2 = (e) => {
  e.forEach(f2);
};
function p2({ root: e, ...t }) {
  const n = e || document;
  ws.has(n) || ws.set(n, {});
  const i = ws.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(h2, { root: e, ...t })), i[r];
}
function m2(e, t, n) {
  const i = p2(t);
  return Ma.set(e, n), i.observe(e), () => {
    Ma.delete(e), i.unobserve(e);
  };
}
const g2 = {
  some: 0,
  all: 1
};
class y2 extends yn {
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
    ProjectionNode: Op,
    MeasureLayout: qp
  }
}, v2 = {
  ...Ub,
  ...w2,
  ...l2,
  ...b2
}, k2 = /* @__PURE__ */ $b(v2, Bb);
function So(e) {
  const t = fr(() => Qt(e)), { isStatic: n } = Ne(jo);
  if (n) {
    const [, i] = F(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function Kp(e, t) {
  const n = So(t()), i = () => n.set(t());
  return i(), Ji(() => {
    const r = () => le.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Zt(i);
    };
  }), n;
}
function M2(e) {
  qi.current = [], e();
  const t = Kp(qi.current, e);
  return qi.current = void 0, t;
}
function eo(e, t, n, i) {
  if (typeof e == "function")
    return M2(e);
  const s = typeof t == "function" ? t : sw(t, n, i), o = Array.isArray(e) ? ed(e, s) : ed([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function ed(e, t) {
  const n = fr(() => []);
  return Kp(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function Se() {
  !Ol.current && yp();
  const [e] = F(bo.current);
  return process.env.NODE_ENV !== "production" && Oo(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function jl(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Yp(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && jl(t) ? Cl(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function S2(e, t, n) {
  return e * (t + 1) + n * t;
}
function td(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function A2(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Wn(e, r), i--);
  }
}
function T2(e, t, n, i, r, s) {
  A2(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: ue(r, s, i[o]),
      easing: /* @__PURE__ */ yh(n, o)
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
const P2 = "easeInOut", bs = 20;
function E2(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, d);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, td(d, m.at, u, c));
      continue;
    }
    let [g, y, x = {}] = m;
    x.at !== void 0 && (d = td(d, x.at, u, c));
    let b = 0;
    const v = (k, T, E, C = 0, P = 0) => {
      const M = D2(k), { delay: A = 0, times: R = Vh(M), type: O = t.type || "keyframes", repeat: $, repeatType: ne, repeatDelay: te = 0, ...B } = T;
      let { ease: U = t.ease || "easeOut", duration: j } = T;
      const Q = typeof A == "function" ? A(C, P) : A, re = M.length, $e = vl(O) ? O : r?.[O || "keyframes"];
      if (re <= 2 && $e) {
        let mt = 100;
        if (re === 2 && I2(M)) {
          const gt = M[1] - M[0];
          mt = Math.abs(gt);
        }
        const Qe = {
          ...t,
          ...B
        };
        j !== void 0 && (Qe.duration = /* @__PURE__ */ ct(j));
        const pe = Eh(Qe, mt, $e);
        U = pe.ease, j = pe.duration;
      }
      j ?? (j = s);
      const De = d + Q;
      R.length === 1 && R[0] === 0 && (R[1] = 1);
      const Rt = R.length - M.length;
      if (Rt > 0 && Ih(R, Rt), M.length === 1 && M.unshift(null), $ && Hn($ < bs, `Sequence segments can't repeat ${$} times — ignoring repeat option. Use a value below ${bs} or apply repeat at the sequence level instead.`), $ && $ < bs) {
        const mt = j > 0 ? te / j : 0;
        j = S2(j, $, te);
        const Qe = [...M], pe = [...R];
        U = Array.isArray(U) ? [...U] : [U];
        const gt = [...U], rn = ne === "reverse" || ne === "mirror";
        let J = Qe, fe = gt;
        rn && (J = [...Qe].reverse(), ne === "reverse" && (fe = [...gt].reverse().map((ce) => typeof ce == "function" ? /* @__PURE__ */ al(ce) : ce)));
        for (let ce = 0; ce < $; ce++) {
          const Ut = rn && ce % 2 === 0, yt = Ut ? J : Qe, qn = Ut ? fe : gt, xn = (ce + 1) * (1 + mt);
          mt > 0 && (M.push(M[M.length - 1]), R.push(xn), U.push("linear")), M.push(...yt);
          for (let At = 0; At < yt.length; At++)
            R.push(pe[At] + xn), U.push(At === 0 ? "linear" : /* @__PURE__ */ yh(qn, At - 1));
        }
        C2(R, $, mt);
      }
      const _t = De + j;
      T2(E, M, U, R, De, _t), b = Math.max(Q + j, b), f = Math.max(_t, f);
    };
    if (ze(g)) {
      const k = nd(g, a);
      v(y, x, id("default", k));
    } else {
      const k = Yp(g, y, i, l), T = k.length;
      for (let E = 0; E < T; E++) {
        y = y, x = x;
        const C = k[E], P = nd(C, a);
        for (const M in y)
          v(y[M], L2(x, M), id(M, P), E, T);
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
        const { at: P, value: M, easing: A } = y[C];
        x.push(M), b.push(/* @__PURE__ */ vi(0, f, P)), v.push(A || "easeOut");
      }
      b[0] !== 0 && (b.unshift(0), x.unshift(x[0]), v.unshift(P2)), b[b.length - 1] !== 1 && (b.push(1), x.push(null)), o.has(m) || o.set(m, {
        keyframes: {},
        transition: {}
      });
      const k = o.get(m);
      k.keyframes[g] = x;
      const { type: T, ...E } = t;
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
function nd(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function id(e, t) {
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
function Xp(e, t, n, i) {
  const r = [];
  if (V2(e, t))
    r.push(Lp(e, jl(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Yp(e, t, i), o = s.length;
    pt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...Bx(l, t, c, mp.get(l))) : r.push(...rp(px(l) ?? jx, l, t, c));
    }
  }
  return r;
}
function O2(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Qt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return E2(r, t, n, { spring: nr }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Xp(l, o, a));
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
      typeof f == "function" && (c = f), l = Xp(s, o, { ...u, ...p }, t);
    }
    const d = new By(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      Wn(t.animations, d);
    })), d;
  }
  return r;
}
const yi = Object.assign(z2(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: hx,
  removeEffect: np
}), K = k2;
function Wl(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function UA(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Zp(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ni(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Zp(t);
}
function Qp(e, t = Date.now()) {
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
function _o(e, t = !1) {
  if (e < 0) return `-${_o(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function $2(e, t, n = 1) {
  return t === "in" ? `${_o(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function Jp(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => _o(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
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
const B2 = typeof window > "u" ? z : Je, j2 = de.out;
function _l(e) {
  const t = V(null), [n, i] = F(0), [r, s] = F(!1), [o, a] = F(e), l = V(e);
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
  const c = Se();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Z.settle, ease: j2 },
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
  const [n, i] = F(() => Date.now());
  z(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: Ni(r) });
}
function em({ open: e }) {
  const t = Se() === !0;
  return /* @__PURE__ */ h(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Z.tick, ease: de.out },
      children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
    }
  );
}
function tm({ open: e, id: t, className: n, children: i }) {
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
function nm({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = St(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          s ? /* @__PURE__ */ h(_2, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Ni(Ao(e, Date.now())) }),
          c ? /* @__PURE__ */ h(em, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: U2(e) })
        ]
      }
    ),
    /* @__PURE__ */ S(tm, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
  const [n, i] = F(!t), r = St();
  z(() => {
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
            Ni(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(em, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(tm, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(nm, { step: o }, o.id)) })
  ] });
}
function q2({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: H2(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(G2, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(nm, { step: n.step }, n.step.id)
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
  const [t, n] = F(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(q, { children: Ni(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function GA({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Wl(e.revision) : null,
    n ? /* @__PURE__ */ h(Y2, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Zp(e.elapsed_s) : null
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
function rd(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const or = Ho(/[A-Za-z]/), Ul = Ho(/[\dA-Za-z]/);
function X2(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function hi(e) {
  return e !== null && e < -2;
}
function ut(e) {
  return e !== null && (e < 0 || e === 32);
}
function qt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Uo = Ho(new RegExp("\\p{P}|\\p{S}", "u")), _n = Ho(/\s/);
function Ho(e) {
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
const Go = (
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
      return qo(e);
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
    t[n] = Go(e[n]);
  return qo(i);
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
  return qo(n);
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
  return qo(t);
  function t(n) {
    return n && n.type === e;
  }
}
function qo(e) {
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
const im = [], iv = !0, Zi = !1, Sa = "skip";
function rm(e, t, n, i) {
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
  const c = Go(s), u = r ? 1 : -1;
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
      let b = im;
      if (a && x && (b = od(a(f, m, p)), b[0] === Zi))
        return b;
      if ("children" in f && f.children) {
        const v = (
          /** @type {UnistParent} */
          f
        );
        if (v.children && b[0] !== Sa) {
          let k = (r ? -1 : v.children.length) + u;
          const T = [...m, v];
          for (; k > -1 && k < v.children.length; ) {
            const E = v.children[k], C = d(E, k, T)();
            if (C[0] === Zi)
              return C;
            k = typeof C[1] == "number" ? C[1] : k + u;
          }
        }
      }
      if (l && x) {
        const v = od(l(f, m, p));
        if (v[0] === Sa)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === Zi || typeof v[1] == "number")
          return v;
      }
      return b;
    }
  }
}
function od(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [iv, e] : e == null ? im : [e];
}
function rv(e, t, n) {
  const r = Go((n || {}).ignore || []), s = ov(t);
  let o = -1;
  for (; ++o < s.length; )
    rm(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return Sa;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], p = s[o][0], m = s[o][1];
    let g = 0, y = !1, x = [];
    p.lastIndex = 0;
    let b = p.exec(c.value);
    for (; b; ) {
      const k = b.index, T = {
        index: b.index,
        input: b.input,
        stack: [...u, c]
      };
      let E = m(...b, T);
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
      const T = x[x.length - 1];
      T && T.type === "text" && k.type === "text" ? T.value += k.value : x.push(k);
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
const vs = "phrasing", ks = ["autolink", "link", "image", "label"];
function lv() {
  return {
    transforms: [mv],
    enter: {
      literalAutolink: uv,
      literalAutolinkEmail: Ms,
      literalAutolinkHttp: Ms,
      literalAutolinkWww: Ms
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
        inConstruct: vs,
        notInConstruct: ks
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: vs,
        notInConstruct: ks
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: vs,
        notInConstruct: ks
      }
    ]
  };
}
function uv(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Ms(e) {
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
  if (!om(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !xv(n)))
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
    !om(i, !0) || // Label ends in not allowed character.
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
  const r = rd(e, "(");
  let s = rd(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function om(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || _n(n) || Uo(n)) && (!t || n !== 47);
}
function wr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
sm.peek = Nv;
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
  n.type, n.identifier = wr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Av(e) {
  this.exit(e);
}
function Tv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = wr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Cv(e) {
  this.exit(e);
}
function Nv() {
  return "[";
}
function sm(e, t, n, i) {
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
    handlers: { footnoteDefinition: n, footnoteReference: sm },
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
        t ? am : Dv
      )
    )), c(), l;
  }
}
function Dv(e, t, n) {
  return t === 0 ? e : am(e, t, n);
}
function am(e, t, n) {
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
      s[d] = sd(i[d]);
  else {
    const g = sd(i);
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
      let k = "", T = "";
      if (n.alignDelimiters !== !1) {
        const E = l[d] - (y[d] || 0), C = s[d];
        if (C === 114)
          k = " ".repeat(E);
        else if (C === 99) {
          const P = E / 2;
          E % 2 ? (k = " ".repeat(P + 0.5), T = " ".repeat(P - 0.5)) : (k = " ".repeat(P), T = k);
        } else
          T = " ".repeat(E);
      }
      n.delimiterStart !== !1 && !d && b.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || d) && b.push(" "), n.alignDelimiters !== !1 && b.push(k), b.push(v), n.alignDelimiters !== !1 && b.push(T), n.padding !== !1 && b.push(" "), (n.delimiterEnd !== !1 || d !== x - 1) && b.push("|");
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
function sd(e) {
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
  return ad(e, t.inConstruct, !0) && !ad(e, t.notInConstruct, !1);
}
function ad(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function ld(e, t, n, i) {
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
function sr(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function To(e) {
  if (e === null || ut(e) || _n(e))
    return 1;
  if (Uo(e))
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
lm.peek = Qv;
function lm(e, t, n, i) {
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
  u.inside && (l = sr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Co(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + sr(d));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + p;
}
function Qv(e, t, n) {
  return n.options.emphasis || "*";
}
function cm(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), rm(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const Jv = {};
function ql(e, t) {
  const n = Jv, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return um(e, i, r);
}
function um(e, t, n) {
  if (e5(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return cd(e.children, t, n);
  }
  return Array.isArray(e) ? cd(e, t, n) : "";
}
function cd(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = um(e[r], t, n);
  return i.join("");
}
function e5(e) {
  return !!(e && typeof e == "object");
}
function t5(e, t) {
  let n = !1;
  return cm(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Zi;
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
  return /^[\t ]/.test(c) && (c = sr(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
dm.peek = i5;
function dm(e) {
  return e.value || "";
}
function i5() {
  return "<";
}
fm.peek = r5;
function fm(e, t, n, i) {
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
hm.peek = o5;
function hm(e, t, n, i) {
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
pm.peek = s5;
function pm(e, t, n) {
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
function mm(e, t) {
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
gm.peek = a5;
function gm(e, t, n, i) {
  const r = Gl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (mm(e, n)) {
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
  return mm(e, n) ? "<" : "[";
}
ym.peek = l5;
function ym(e, t, n, i) {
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
function xm(e) {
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
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), xm(n) === o && u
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
  Go([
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
wm.peek = x5;
function wm(e, t, n, i) {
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
  u.inside && (l = sr(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = Co(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + sr(d));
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
  const i = (xm(n) + (n.options.ruleSpaces ? " " : "")).repeat(b5(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Aa = {
  blockquote: Wv,
  break: ld,
  code: Kv,
  definition: Xv,
  emphasis: lm,
  hardBreak: ld,
  heading: n5,
  html: dm,
  image: fm,
  imageReference: hm,
  inlineCode: pm,
  link: gm,
  linkReference: ym,
  list: d5,
  listItem: h5,
  paragraph: p5,
  root: g5,
  strong: wm,
  text: w5,
  thematicBreak: v5
};
function k5() {
  return {
    enter: {
      table: M5,
      tableData: ud,
      tableHeader: ud,
      tableRow: A5
    },
    exit: {
      codeText: T5,
      table: S5,
      tableData: Ss,
      tableHeader: Ss,
      tableRow: Ss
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
function Ss(e) {
  this.exit(e);
}
function ud(e) {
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
    const y = Aa.inlineCode(p, m, g);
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
  return cm(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Zi;
  }), !!((!e.depth || e.depth < 3) && ql(e) && (t.options.setext || n));
}
function D5() {
  return {
    exit: {
      taskListCheckValueChecked: dd,
      taskListCheckValueUnchecked: dd,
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
function dd(e) {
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
  if (!t || t.type !== "listItem" || bm(t) !== e)
    return Aa.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Aa.paragraph(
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
  const i = bm(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function bm(e) {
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
function to(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const fd = {}.hasOwnProperty;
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
    const r = (fd.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        fd.call(r, o) || (r[o] = []);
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
  to(e, 0, 0, i);
}
const j5 = {
  tokenize: q5,
  partial: !0
}, vm = {
  tokenize: K5,
  partial: !0
}, km = {
  tokenize: Y5,
  partial: !0
}, Mm = {
  tokenize: X5,
  partial: !0
}, W5 = {
  tokenize: Z5,
  partial: !0
}, Sm = {
  name: "wwwAutolink",
  tokenize: H5,
  previous: Tm
}, Am = {
  name: "protocolAutolink",
  tokenize: G5,
  previous: Cm
}, nn = {
  name: "emailAutolink",
  tokenize: U5,
  previous: Nm
}, Wt = {};
function _5() {
  return {
    text: Wt
  };
}
let An = 48;
for (; An < 123; )
  Wt[An] = nn, An++, An === 58 ? An = 65 : An === 91 && (An = 97);
Wt[43] = nn;
Wt[45] = nn;
Wt[46] = nn;
Wt[95] = nn;
Wt[72] = [nn, Am];
Wt[104] = [nn, Am];
Wt[87] = [nn, Sm];
Wt[119] = [nn, Sm];
function U5(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !Ta(d) || !Nm.call(i, i.previous) || Yl(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return Ta(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(W5, u, c)(d) : d === 45 || d === 95 || Ul(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && or(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function H5(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !Tm.call(i, i.previous) || Yl(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(j5, e.attempt(vm, e.attempt(km, s), n), n)(o));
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
    return (d === 72 || d === 104) && Cm.call(i, i.previous) && !Yl(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (or(d) && r.length < 5)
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
    return d === null || X2(d) || ut(d) || _n(d) || Uo(d) ? n(d) : e.attempt(vm, e.attempt(km, u), n)(d);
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
    return c === 46 || c === 95 ? e.check(Mm, l, a)(c) : c === null || ut(c) || _n(c) || c !== 45 && Uo(c) ? l(c) : (s = !0, e.consume(c), o);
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
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(Mm, t, s)(o) : o === null || ut(o) || _n(o) ? t(o) : (e.consume(o), r);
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
      a === null || ut(a) || _n(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || ut(a) || _n(a) ? t(a) : i(a);
  }
  function s(a) {
    return or(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : or(a) ? (e.consume(a), o) : n(a);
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
function Tm(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || ut(e);
}
function Cm(e) {
  return !or(e);
}
function Nm(e) {
  return !(e === 47 || Ta(e));
}
function Ta(e) {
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
function Kt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return qt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return qt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const J5 = {
  partial: !0,
  tokenize: ek
};
function ek(e, t, n) {
  return i;
  function i(s) {
    return qt(s) ? Kt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || hi(s) ? t(s) : n(s);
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
    const c = wr(i.sliceSerialize({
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
      d === null || d === 91 || ut(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const f = e.exit("gfmFootnoteCallString");
      return r.includes(wr(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return ut(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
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
      m === null || m === 91 || ut(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = wr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return ut(m) || (a = !0), o++, e.consume(m), m === 92 ? d : u;
  }
  function d(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, u) : u(m);
  }
  function f(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), Kt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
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
  return Kt(e, r, "gfmFootnoteDefinitionIndent", 5);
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
            p && to(f, f.length, 0, Q5(p, o.slice(c + 1, l), a)), to(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), to(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
  function a(A) {
    let R = i.events.length - 1;
    for (; R > -1; ) {
      const {
        type: ne
      } = i.events[R][1];
      if (ne === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ne === "linePrefix")
        R--;
      else
        break;
    }
    const O = R > -1 ? i.events[R][1].type : null, $ = O === "tableHead" || O === "tableRow" ? E : l;
    return $ === E && i.parser.lazy[i.now().line] ? n(A) : $(A);
  }
  function l(A) {
    return e.enter("tableHead"), e.enter("tableRow"), c(A);
  }
  function c(A) {
    return A === 124 || (o = !0, s += 1), u(A);
  }
  function u(A) {
    return A === null ? n(A) : hi(A) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(A), e.exit("lineEnding"), p) : n(A) : qt(A) ? Kt(e, u, "whitespace")(A) : (s += 1, o && (o = !1, r += 1), A === 124 ? (e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(A)));
  }
  function d(A) {
    return A === null || A === 124 || ut(A) ? (e.exit("data"), u(A)) : (e.consume(A), A === 92 ? f : d);
  }
  function f(A) {
    return A === 92 || A === 124 ? (e.consume(A), d) : d(A);
  }
  function p(A) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(A) : (e.enter("tableDelimiterRow"), o = !1, qt(A) ? Kt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(A) : m(A));
  }
  function m(A) {
    return A === 45 || A === 58 ? y(A) : A === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), g) : T(A);
  }
  function g(A) {
    return qt(A) ? Kt(e, y, "whitespace")(A) : y(A);
  }
  function y(A) {
    return A === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(A), e.exit("tableDelimiterMarker"), x) : A === 45 ? (s += 1, x(A)) : A === null || hi(A) ? k(A) : T(A);
  }
  function x(A) {
    return A === 45 ? (e.enter("tableDelimiterFiller"), b(A)) : T(A);
  }
  function b(A) {
    return A === 45 ? (e.consume(A), b) : A === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(A), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(A));
  }
  function v(A) {
    return qt(A) ? Kt(e, k, "whitespace")(A) : k(A);
  }
  function k(A) {
    return A === 124 ? m(A) : A === null || hi(A) ? !o || r !== s ? T(A) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(A)) : T(A);
  }
  function T(A) {
    return n(A);
  }
  function E(A) {
    return e.enter("tableRow"), C(A);
  }
  function C(A) {
    return A === 124 ? (e.enter("tableCellDivider"), e.consume(A), e.exit("tableCellDivider"), C) : A === null || hi(A) ? (e.exit("tableRow"), t(A)) : qt(A) ? Kt(e, C, "whitespace")(A) : (e.enter("data"), P(A));
  }
  function P(A) {
    return A === null || A === 124 || ut(A) ? (e.exit("data"), C(A)) : (e.consume(A), A === 92 ? M : P);
  }
  function M(A) {
    return A === 92 || A === 124 ? (e.consume(A), P) : P(A);
  }
}
function gk(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new dk();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (hd(f, t, l, c, u), u = void 0, l = 0), c = {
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
  for (l !== 0 && hd(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = hk(t.events, n));
  }
  return e;
}
function Ir(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, ti(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = ti(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = ti(t.events, n[2]), u = ti(t.events, n[3]), d = {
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
  return r !== void 0 && (s.end = Object.assign({}, ti(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function hd(e, t, n, i, r) {
  const s = [], o = ti(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function ti(e, t) {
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
    return ut(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return hi(l) ? t(l) : qt(l) ? e.check({
      tokenize: bk
    }, t, n)(l) : n(l);
  }
}
function bk(e, t, n) {
  return Kt(e, i, "whitespace");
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
const Sk = ["img"], Ak = en(() => {
});
function Tk({ number: e, children: t }) {
  const n = Ne(Ak)(e);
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
const Ca = "#message-", Ck = (e) => e?.startsWith(Ca) ? Number(e.slice(Ca.length)) : void 0;
function Nk() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: Ca + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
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
  const n = Dt(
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
const Dk = en(void 0), Lk = () => Ne(Dk);
function Ko() {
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
  const t = Ko();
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
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = Ok(e), c = Ko(), u = e.provisional && n;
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
function Yo({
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
function Na({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: s = !1,
  className: o
}) {
  const a = St(), l = Se(), c = V([]), [u, d] = F(null), f = e.findIndex((x) => x.value === n), p = f < 0 && n ? 0 : f, m = u ?? Math.max(p, 0), g = (x) => {
    const b = (x + e.length) % e.length;
    c.current[b]?.focus();
  }, y = (x) => {
    x !== n && (bi("toggle"), i(x));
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
                transition: { duration: l ? 0 : Z.settle, ease: $k },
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
  const r = Ko(), [s, o] = F(""), [a, l] = F(null), [c, u] = F(""), [d, f] = F(null), [p, m] = F(null), g = e.filter((C) => C.state !== "open"), y = e.find((C) => C.state === "open"), [x, b] = F(y?.id);
  if (y && x !== y.id && (b(y.id), o(""), f(null)), !y) return null;
  const v = a ?? y.unit, k = p === y.id || !!i, T = async (C) => {
    if (!(!t || k)) {
      m(y.id), f(null);
      try {
        await t(y, C);
      } catch (P) {
        f(P instanceof Error ? P.message : String(P));
      } finally {
        m(null);
      }
    }
  }, E = (C) => {
    C.preventDefault(), s.trim() && T({ size: s.trim(), unit: v, how: c || void 0 });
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
                T({ skip: !0 });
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
              /* @__PURE__ */ h(Na, { label: "Unit", options: Bk, value: v, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ h("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ h(Na, { label: "Measured with", options: jk, value: c, onValueChange: u }),
          /* @__PURE__ */ S("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(Re, { type: "submit", variant: "accent", size: "md", disabled: k || !s.trim(), children: "Use this size" }),
            /* @__PURE__ */ S("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ S(Re, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                T({ guess: !0 });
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
const dn = 16732720, Xl = 7306123, No = 14015200, pd = 0.3, As = 0.01;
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
    const l = i.find((c) => c.part === o && (o || Math.abs(c.surface - a) <= As * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(s)) : i.push({ part: o, surface: a, places: [s] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((s, o) => r.set(s, o % 2 ? No : dn));
  else if (i.length) {
    const s = Math.max(...i.map((u) => u.surface)), o = i.find((u) => u.surface >= s * (1 - As)), a = i.filter((u) => u !== o), l = Math.min(...a.map((u) => u.surface)), c = l < s * pd ? a.filter((u) => u.surface < s * pd) : a.filter((u) => u.surface <= l * (1 + As)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === o ? Xl : c.includes(u) ? dn : No);
  }
  return e.map((s) => {
    const o = t(s);
    return o !== null && /^(part$|body-)/.test(s.paint) ? r.get(o) ?? null : null;
  });
}
const Ts = 120, Uk = 0.35, Hk = 0.25, Gk = 0.1, qk = 0.5;
function md(e, [t, n, i]) {
  const r = Math.hypot(t, n), s = Math.hypot(r, i), o = new Float64Array(e.length);
  for (let a = 0; a < o.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    o[a] = (e[a + 1] * t - e[a] * n) / r, o[a + 1] = (e[a + 2] * r - l * i) / s, o[a + 2] = (l * r + e[a + 2] * i) / s;
  }
  return o;
}
const gd = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function yd(e, t, n) {
  const i = md(e, n), r = md(t, n), s = [], o = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = gd(i, c);
    u <= 0 || (s.push(c), o.push(a += u));
  }
  if (!s.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < Ts; c++) {
    for (; u < s.length - 1 && o[u] < (c + 0.5) / Ts * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const p = s[u], m = (b) => i[p + b] + d * (i[p + 3 + b] - i[p + b]) + f * (i[p + 6 + b] - i[p + b]), [g, y, x] = [m(0), m(1), m(2) + qk];
    for (let b = 0; b < r.length; b += 9) {
      const v = gd(r, b);
      if (Math.abs(v) < 1e-9) continue;
      const k = g - r[b], T = y - r[b + 1], E = (k * (r[b + 7] - r[b + 1]) - (r[b + 6] - r[b]) * T) / v, C = ((r[b + 3] - r[b]) * T - k * (r[b + 4] - r[b + 1])) / v;
      if (!(E < 0 || C < 0 || E + C > 1) && !(r[b + 2] + E * (r[b + 5] - r[b + 2]) + C * (r[b + 8] - r[b + 2]) <= x)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / Ts;
}
function Kk(e, t, n) {
  const i = yd(e, t, n);
  if (i >= Uk) return n;
  const [r, s, o] = n, a = [n, [-r, s, o], [-r, -s, o], [r, -s, o]], l = [i, ...a.slice(1).map((u) => yd(e, t, u))], c = Math.max(...l);
  return c < i + Hk ? n : a[l.findIndex((u) => u >= c - Gk)];
}
const Cs = 1e4, xd = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), wd = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function Pm(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Pe.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = xd(n.count);
  for (let T = 0; T < n.count; T++) {
    const E = a[T] = Math.round(n.getX(T) * Cs), C = l[T] = Math.round(n.getY(T) * Cs), P = c[T] = Math.round(n.getZ(T) * Cs);
    let M = wd(E, C, P) & u.length - 1;
    for (; u[M] >= 0; M = M + 1 & u.length - 1) {
      const A = u[M];
      if (a[A] === E && l[A] === C && c[A] === P) break;
    }
    u[M] < 0 && (u[M] = T), o[T] = u[M];
  }
  const d = xd(r), f = new Int32Array(r), p = new Int32Array(r), m = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const x = (T, E) => {
    let C = wd(o[T], o[E], 0) & d.length - 1;
    for (; d[C] >= 0; C = C + 1 & d.length - 1) {
      const P = d[C];
      if (o[f[P]] === o[T] && o[p[P]] === o[E]) break;
    }
    return C;
  }, b = [], v = (T, E) => b.push(n.getX(T), n.getY(T), n.getZ(T), n.getX(E), n.getY(E), n.getZ(E)), k = [0, 0, 0];
  for (let T = 0; T + 2 < r; T += 3) {
    for (let Q = 0; Q < 3; Q++) k[Q] = i ? i.getX(T + Q) : T + Q;
    const [E, C, P] = k;
    if (o[E] === o[C] || o[C] === o[P] || o[P] === o[E]) continue;
    const [M, A, R] = [n.getX(P) - n.getX(C), n.getY(P) - n.getY(C), n.getZ(P) - n.getZ(C)], [O, $, ne] = [n.getX(E) - n.getX(C), n.getY(E) - n.getY(C), n.getZ(E) - n.getZ(C)];
    let [te, B, U] = [A * ne - R * $, R * O - M * ne, M * $ - A * O];
    const j = Math.sqrt(te * te + B * B + U * U);
    j > 0 && ([te, B, U] = [te / j, B / j, U / j]);
    for (let Q = 0; Q < 3; Q++) {
      const [re, $e] = [k[Q], k[(Q + 1) % 3]], De = d[x($e, re)];
      if (De >= 0 && g[De]) {
        te * m[De * 3] + B * m[De * 3 + 1] + U * m[De * 3 + 2] <= s && v(re, $e), g[De] = 0;
        continue;
      }
      const Rt = x(re, $e);
      d[Rt] >= 0 || (d[Rt] = y, f[y] = re, p[y] = $e, m.set([te, B, U], y * 3), g[y++] = 1);
    }
  }
  for (let T = 0; T < y; T++) g[T] && v(f[T], p[T]);
  return new Float32Array(b);
}
const ar = 256, Yk = ar * 8, bd = /* @__PURE__ */ new WeakMap();
function Xk(e) {
  const t = bd.get(e);
  if (t) return t;
  const n = e.getAttribute("position"), i = e.getIndex(), r = new Float32Array(Math.ceil(i.count / (ar * 3)) * 6);
  for (let s = 0, o = 0; o < i.count; s += 6) {
    const a = [1 / 0, 1 / 0, 1 / 0], l = [-1 / 0, -1 / 0, -1 / 0];
    for (const c = Math.min(o + ar * 3, i.count); o < c; o++) {
      const u = i.getX(o);
      for (let d = 0; d < 3; d++) {
        const f = n.getComponent(u, d);
        f < a[d] && (a[d] = f), f > l[d] && (l[d] = f);
      }
    }
    for (let c = 0; c < 3; c++)
      r[s + c] = a[c] - 1e-3, r[s + 3 + c] = l[c] + 1e-3;
  }
  return bd.set(e, r), r;
}
function vd(e, t, { origin: n, direction: i }) {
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
  if (!i || i.count < Yk * 3) return ae.prototype.raycast.call(this, e, t);
  const r = Xk(n), s = new dg().copy(e.ray).applyMatrix4(new at().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!vd(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && vd(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * ar * 3, count: (l / 6 + 1 - c) * ar * 3 }, ae.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const Ue = {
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
}, ki = () => jt() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: Ue.stage, gridMinor: Ue.gridMinor, gridMajor: Ue.gridMajor, gridBorder: Ue.gridBorder }, Qk = { fail: 0.4, warn: 0.38 }, Jk = 0.62, e3 = 25, Em = (e, t) => e === "fail" ? t.fail : t.warn, Hi = (e, t) => {
  const n = new Bt();
  return n.setAttribute("position", new lt(new Float32Array(e), 3)), new wi(n, t);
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
  ], d = ki(), f = new xe();
  return f.add(
    Hi(a, new Ot({ color: d.gridMinor, toneMapped: !1 })),
    Hi(l, new Ot({ color: d.gridMajor, toneMapped: !1 })),
    Hi(u, new Ot({ color: d.gridBorder, toneMapped: !1 })),
    Hi(c, new Ot({ color: Ue.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function n3(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = ki(), a = new xe(), l = [new Ce(o.gridMinor), new Ce(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: p } = l[u % 5 === 0 ? 1 : 0], m = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const y = [g * s, (g + 1) * s], x = y.map((b) => Pe.clamp((i - Math.hypot(m, b)) / (i - n), 0, 1));
      if (!(!x[0] && !x[1])) {
        f.push(m, y[0], 0, m, y[1], 0, y[0], m, 0, y[1], m, 0);
        for (const b of [...x, ...x]) p.push(d.r, d.g, d.b, b);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = Hi(u, new Ot({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new lt(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function i3(e) {
  const t = new xe(), n = new Ee({ color: ki().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new ae(new dr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
function r3([e, t, n, i, r]) {
  const s = Math.max(r, 1), o = new ae(new Ga(n - e, i - t, s), new Ee({ color: ki().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return o.position.set((e + n) / 2, (t + i) / 2, s / 2), o;
}
const Vr = 1.2;
function o3(e) {
  const t = new ae(
    new Ga(1, Vr, Vr),
    new Ee({ color: Ue.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Vr * 2, Vr / 2), t;
}
const Dm = (e) => {
  const t = e.getSize(new D());
  return Math.max(t.x, t.y, t.z) || 10;
}, kd = [0.8, 0.64], Lm = new D(0.7, -0.75, 0.6), Rm = new D(-0.375, -0.927, 0.364), s3 = [0.84, 0.78];
function Im(e, t, n, i, r = Rm, s = s3) {
  br(e, t, i, r), e.updateMatrixWorld();
  const o = [];
  for (const E of n) {
    if (!E.isMesh || !E.visible || E.name === "target") continue;
    const C = E.geometry.getAttribute("position"), P = Math.ceil(C.count / 600);
    for (let M = 0; M < C.count; M += P) o.push(E.localToWorld(new D().fromBufferAttribute(C, M)));
  }
  if (!o.length) return;
  const [a, l, c] = [0, 1, 2].map((E) => new D().setFromMatrixColumn(e.matrixWorld, E)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * s[0], u * s[1]], p = (E, C, P) => Math.max(...o.map((M) => P * M.dot(E) + C * M.dot(c))), [m, g, y, x] = [p(a, d, 1), p(a, d, -1), p(l, f, 1), p(l, f, -1)], b = (m - g) / 2, v = (y - x) / 2, k = Math.max((m + g) / 2 / d, (y + x) / 2 / f), T = i.getCenter(new D()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, b).addScaledVector(l, v).addScaledVector(c, T), e.position.copy(t.target).addScaledVector(c, k - T), t.update();
}
function br(e, t, n, i = Lm) {
  const r = n.getCenter(new D()), s = Dm(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new D().setFromMatrixColumn(e.matrixWorld, 0), l = new D().setFromMatrixColumn(e.matrixWorld, 1), c = new D().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new D();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const p = d.dot(c);
    u = Math.max(
      u,
      p + Math.abs(d.dot(a)) / (o * e.aspect * kd[0]),
      p + Math.abs(d.dot(l)) / (o * kd[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function a3(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Vm(e, t, n) {
  const i = Dm(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Om(e, t) {
  return e.updateMatrixWorld(), new mg().setFromProjectionMatrix(
    new at().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const l3 = /^color-([0-9a-f]{6})-/, c3 = /^piece-\d+-1$/, u3 = /^hardware-(brass|steel|rubber|bulb)$/, vr = (e) => u3.test(e), bt = (e) => e === "context" || vr(e);
function d3(e) {
  const t = l3.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Pa = (e) => e.userData.color, f3 = 1.15, h3 = (e) => new mn().setPositions(Pm(e, e3)), Zl = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Ka).l < 0.2, p3 = 0.42;
function no(e, t = p3) {
  const n = new Ce(e);
  return Zl(n) ? n.lerp(new Ce(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function m3(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: Wk(l.geometry, l.userData.placed) };
  }), s = _k(r), o = new xe(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const p = new jn({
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
    m.raycast = Zk;
    for (const y of [].concat(c.material)) y.dispose();
    m.name = u, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), d && (m.userData.piece = d), c.userData.placed && (m.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), o.add(m);
    const g = (y) => {
      a.has(f) || a.set(f, h3(f)), m.add(new Mt(a.get(f), new Yt({ color: y, linewidth: f3, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (vr(u)) {
      const y = u === "hardware-bulb", x = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      p.color.setHex(x), p.roughness = u === "hardware-rubber" ? 0.8 : 0.45, y ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(no(x));
      const b = new ae(
        f,
        new Ee({ color: x, transparent: !0, opacity: 0.35, depthFunc: qf, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      b.renderOrder = 2, m.add(b);
    } else if (u === "context") {
      const y = Bn(c);
      y?.color ? p.color.set(y.color) : p.color.setHex(n.context), y && (m.userData.look = y), !y || y.clear ? (p.transparent = !0, p.opacity = y ? Sd : y3) : m.castShadow = m.receiveShadow = !0, y?.clear && Ad(m), y && !c.userData.sculpted && g(no(p.color.getHex(), y.clear ? x3 : w3)), p.side = vt;
    } else {
      const y = s[l], x = d3(u) ?? (u === "text" ? n.text : c3.test(u) ? n.pieceAlt : y ?? n.part);
      m.userData.color = x, p.color.setHex(x), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(no(x)), Bn(c)?.clear && (m.userData.look = Bn(c), p.transparent = !0, p.opacity = Sd, Ad(m));
    }
  }
  return o;
}
const Bn = (e) => e.userData.look, g3 = (e) => e.children.some((t) => t.name === "context" && !!Bn(t));
function Md(e, t) {
  const n = e.children.filter((s) => s.isMesh && s.visible && s.name !== "target"), i = n.filter((s) => s.name === "context" && !Bn(s)?.clear);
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
  return new D(...Kk(r(n.filter((s) => s.name !== "context" && !Bn(s)?.clear)), r(i), [t.x, t.y, t.z]));
}
const y3 = 0.9, Sd = 0.4, x3 = 0.3, w3 = 0.25;
function Ad(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const b3 = 0.16;
function Ns(e, t) {
  for (const n of Mr(e)) {
    const { material: i } = n;
    i.transparent === t || Bn(n)?.clear || (i.transparent = t, i.opacity = t ? b3 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const kr = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !bt(t.name));
function v3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of kr(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function k3(e, t) {
  for (const n of kr(e)) n.visible = !t.includes(n.userData.piece.index);
}
const lr = (e, t) => kr(e).filter((n) => n.visible && n.userData.piece.index === t), M3 = 0.06, S3 = 0.25, Or = 1e-3;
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
const T3 = (e, t) => e.lo[0] < t.hi[0] - Or && t.lo[0] < e.hi[0] - Or && e.lo[1] < t.hi[1] - Or && t.lo[1] < e.hi[1] - Or, Td = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Fm(e, t, n = [0, 0, 1]) {
  const i = kr(e), r = new D(...n).normalize(), s = new D().crossVectors(r, Math.abs(r.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), o = [s, new D().crossVectors(r, s), r], a = A3(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), d = M3 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, y], [x, b]) => y.lo[2] - b.lo[2] || Td(b) - Td(y) || g - x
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
function Cd(e, t, n, i) {
  const s = t.intersectObjects(Mr(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const C3 = 5592405, N3 = 0.75;
function P3(e, t) {
  for (const n of kr(e)) {
    const i = !!t && n.userData.piece.part === t, r = n.userData.closed?.material;
    for (const s of [].concat(n.material, r ?? [])) s.emissive.setHex(i ? C3 : 0);
    for (const s of n.children) s instanceof Mt && s.material.color.copy(no(Pa(n), i ? N3 : void 0));
  }
}
const Mr = (e) => e.children.filter((t) => t.isMesh && !bt(t.name) && t.name !== "target");
function E3(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Fe();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Fe();
  for (const a of Mr(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new D()), s = new D(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Pt()) : new Pt();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Po(e, t = !1) {
  const n = new Fe(), i = new D();
  for (const r of Mr(e)) {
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
const Nd = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: hg
};
function D3(e, t) {
  const n = new Ee({
    ...Nd,
    clippingPlanes: [t],
    side: fg,
    stencilFail: Jo,
    stencilZFail: Jo,
    stencilZPass: Jo
  }), i = new Ee({
    ...Nd,
    clippingPlanes: [t],
    side: pg,
    stencilFail: es,
    stencilZFail: es,
    stencilZPass: es
  });
  return [n, i].map((r) => new ae(e.geometry, r));
}
function L3(e, t, n, i) {
  const r = new Bt();
  r.setAttribute("position", new lt(new Float32Array(e), 3));
  const s = new Ee({
    color: Em(t, i),
    transparent: !0,
    opacity: Qk[t],
    side: vt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new ae(r, s);
}
function R3(e, t, n) {
  const i = new Bt();
  i.setAttribute("position", new lt(new Float32Array(e), 3));
  const r = new wi(
    new qa(i, 1),
    new Ot({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function I3(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new Bt();
  o.setAttribute("position", new lt(new Float32Array(s), 3));
  const a = new xe(), l = new wi(o, new Ot({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new wi(
    o,
    new Ot({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new ae(new Ai(1, 12, 8), new Ee({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const Ps = { color: Ue.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function V3(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new ae(new Ai(1, 12, 8), new Ee({ ...Ps, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new Mt(new mn().setPositions(l), new Yt({ ...Ps, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Bt();
  o.setAttribute("position", new lt(e.slice(), 3));
  const a = new ae(o, new Ee({ ...Ps, opacity: s, side: vt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function O3(e, t, n) {
  const i = new xe(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new Mt(new mn().setPositions(a), new Yt({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, jt() ? 10135221 : 4871523, 1.75, 1), r(o, Ue.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Ql(e[a].toArray(), "fail", n, Ue));
  return i;
}
function F3(e, t, n, i) {
  const r = new xe();
  if (e.length === 0) return r;
  const s = new Ai(1, 12, 8), o = new Ee({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new ae(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Bt();
    c.setAttribute("position", new lt(new Float32Array([...a, ...l]), 3));
    const u = new wi(
      c,
      new Ot({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function Ql(e, t, n, i) {
  const r = new Ee({ color: Em(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new ae(new Ai(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const z3 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), z3(n.material));
  });
}
function Ea(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function zm(e, t, n, i = new at()) {
  if ("axis" in e) {
    const r = new D(...e.origin);
    return i.makeRotationAxis(new D(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function $3(e, t) {
  const n = new at();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Ea(t.track, i) : -1;
    t && r >= 0 ? zm(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Xo(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function B3(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Xo) ? "mm" : "°";
}
function j3(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Xo(a)) {
    const l = a[0], c = a[a.length - 1], u = new D(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), p = new kt((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new kt(Math.min(260, s * 0.45), 0);
}
function W3(e, t) {
  const n = Pd(e, t.children.filter((i) => !bt(i.name)));
  return n.path.length ? n : Pd(e, t.children);
}
function Pd(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((p) => "axis" in e ? Ea(e, p) >= 0 : Ea(e, p) === o), l = a.flatMap((p) => {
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
      Xo(p) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((y, x) => x.distanceTo(c) > y.distanceTo(c) ? x : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((p, m) => u.clone().applyMatrix4(zm(e, m, o))), f = d.reduce((p, m, g) => g ? p + m.distanceTo(d[g - 1]) : 0, 0);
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
const U3 = (e) => "matrices" in e && e.matrices.every(Xo);
function H3({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = V({ handle: null, tag: null }), o = V(null), a = V(!1), [l, c] = F(!1), u = () => {
    o.current = null, c(!1);
  }, d = (x) => (b) => {
    s.current[x] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = U3(t), p = Ko(), m = B3(t), g = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(m === "mm" ? 1 : 0));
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
const Jl = 5e3, Es = 1e4, Ds = /* @__PURE__ */ new WeakMap();
function Pi(e) {
  if (Ds.has(e)) return Ds.get(e);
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
  return Ds.set(e, n), n;
}
function Mi(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const et = (e, t) => new D(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function $m(e) {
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
    const [T, E, C] = [et(e, k * 3), et(e, k * 3 + 1), et(e, k * 3 + 2)], P = E.sub(T).cross(C.sub(T));
    r.push(P.length()), i = Math.max(i, r[k]), n.push(P.normalize());
  }
  const s = n.filter((k, T) => r[T] > i * 1e-3);
  let o = new D();
  for (const k of s) {
    const T = new D().crossVectors(s[0], k);
    T.lengthSq() > o.lengthSq() && (o = T);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((k) => Math.abs(k) > 1e-3) < 0 && o.negate(), s.some((k) => Math.abs(k.dot(o)) > 4e-3))) return null;
  const l = new D().crossVectors(o, Math.abs(o.z) < 0.9 ? new D(0, 0, 1) : new D(1, 0, 0)).normalize(), c = new D().crossVectors(o, l), u = [];
  let [d, f] = [1 / 0, -1 / 0];
  for (let k = 0; k < t * 3; k++) {
    const T = et(e, k);
    u.push([T.dot(l), T.dot(c)]), d = Math.min(d, T.dot(o)), f = Math.max(f, T.dot(o));
  }
  const p = $m(u);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(u.map(([k, T]) => Math.round(Math.atan2(T - p.y, k - p.x) * 18e3 / Math.PI) / 100))].sort((k, T) => k - T);
  if (m.length < 4) return null;
  const g = m.map((k, T) => (m[(T + 1) % m.length] - k + 360) % 360 || 360).sort((k, T) => T - k), y = g[0] < 60 && g[0] < g[1] * 1.8, x = et(e, 0).add(et(e, 1)).add(et(e, 2)).divideScalar(3), b = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = x.sub(b);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: b, radius: p.r, hollow: n[0].dot(v) < 0, lo: d, hi: f, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function Si(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Jl ? null : G3(Mi(e, t.faces[n]))), t.round.get(n);
}
const Bm = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, st = (e) => [e.x, e.y, e.z], Nt = (e) => `${Math.round(e.x * Es)},${Math.round(e.y * Es)},${Math.round(e.z * Es)}`;
function jm(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [et(e, n * 3), et(e, n * 3 + 1), et(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(Nt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Da([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function q3(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const p of f) n.set(Nt(p), [...n.get(Nt(p)) ?? [], f]);
  const i = (f, p) => {
    const m = (n.get(Nt(f)) ?? []).filter((x) => x !== p);
    if (m.length !== 1) return null;
    const [g, y] = m[0];
    return Nt(g) === Nt(f) ? [g, y] : [y, g];
  }, r = ([f, p]) => p.clone().sub(f).normalize(), s = (f, p) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(p))))) * 180 / Math.PI, o = ([f, p]) => f.distanceTo(p), a = ([f, p]) => [p, f], l = [t, a(t)].some((f) => {
    const p = i(f[1], t);
    return !!p && s(f, p) > 0.3 && s(f, p) < 25 && o(p) < o(f) * 3 && o(f) < o(p) * 3;
  }), c = (f) => {
    const p = [];
    let m = t, g = f;
    for (let y = 0; y < e.length; y++) {
      const x = (n.get(Nt(g[1])) ?? []).filter((k) => k !== m), b = i(g[1], m);
      if (!b || x[0] === t) break;
      const v = s(g, b);
      if (l ? v > 25 || o(b) > o(g) * 3 : v > 0.5) break;
      p.push(b[1]), m = x[0], g = b;
    }
    return p;
  }, u = c(t);
  return { points: l && u.length > 0 && Nt(u[u.length - 1]) === Nt(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const ni = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...st(e[n]), ...st(t), ...st(t)]) : [0, 1, 2].flatMap(() => st(e[0]))), Ed = (e) => e[0].distanceTo(e[e.length - 1]);
function cr(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: st(n.clone().applyMatrix4(e.matrix)), normal: st(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (x) => st(x.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: ni([n]) }), f = Pi(o);
  if (!f) return d();
  const p = f.of[t];
  if (p === void 0 || f.faces[p].length > Jl) return d();
  const m = Mi(o, f.faces[p]);
  if (r > 0) {
    let x = null;
    f.border.has(p) || f.border.set(p, jm(m));
    const b = f.border.get(p);
    for (const v of b) {
      const k = Da(v, n).distanceTo(n);
      k <= r && (!x || k < x.far) && (x = { line: v, far: k });
    }
    if (x) {
      const { points: v, curved: k } = q3(b, x.line), T = [v[0], v[v.length - 1]].find((U) => U.distanceTo(n) <= r), E = Nt(v[0]) === Nt(v[v.length - 1]);
      if (T && !E && Ed(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(T) }, mesh: e, shape: ni([T]) };
      if (!k) return { feature: { ...c, kind: "edge", length: Ed(v) }, mesh: e, shape: ni(v) };
      const [C, P, M] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], A = P.clone().sub(C).cross(M.clone().sub(C)).normalize(), R = P.clone().sub(C).normalize(), O = new D().crossVectors(A, R), $ = A.lengthSq() ? $m(v.map((U) => [U.dot(R), U.dot(O)])) : null, ne = v.every((U) => Math.abs(U.clone().sub(C).dot(A)) < 0.01), te = Math.max(...v.slice(1).map((U, j) => U.distanceTo(v[j]))), B = v.slice(1).reduce((U, j, Q) => U + j.distanceTo(v[Q]), 0);
      if ($ && ne && $.off < 5e-3 + $.r * 5e-4) {
        const U = R.clone().multiplyScalar($.x).addScaledVector(O, $.y).addScaledVector(A, C.dot(A)), j = $.r - Math.sqrt(Math.max(0, $.r ** 2 - (te / 2) ** 2));
        return {
          feature: { ...c, kind: E ? "rim" : "arc", across: $.r * 2, axis: st(A.transformDirection(e.matrix)), center: u(U), slack: j },
          mesh: e,
          shape: ni(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: te / 8 }, mesh: e, shape: ni(v) };
    }
  }
  const g = Si(o, f, p);
  if (g) {
    const x = f.faces.flatMap((E, C) => {
      const P = Si(o, f, C);
      return P && Bm(g, P) && P.lo < g.hi - 0.01 && P.hi > g.lo + 0.01 ? [{ i: C, other: P }] : [];
    }), v = Math.min(360, x.reduce((E, C) => E + C.other.turn, 0)) > 350, [k, T] = [Math.min(...x.map((E) => E.other.lo)), Math.max(...x.map((E) => E.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: T - k,
        axis: st(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (k + T) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: x.length > 1 ? Mi(o, x.flatMap((E) => f.faces[E.i])) : m
    };
  }
  let y = !0;
  for (let x = 0; y && x < m.length / 3; x++) y = Math.abs(et(m, x).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: m };
}
function K3({ feature: e, mesh: t }) {
  const n = new D(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: ni([n]) };
}
function Y3(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = Pi(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = Si(o.geometry, l, u);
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
  const r = e.at(i.far, new D()).applyMatrix4(i.mesh.matrix.clone().invert()), s = cr(i.mesh, i.triangle, r, new D(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: st(e.direction.clone().negate()) } }, far: i.far } : null;
}
function X3(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = Pi(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : Si(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = Mi(o.geometry, c.slice(0, 1)), p = et(f, 0).add(et(f, 1)).add(et(f, 2)).divideScalar(3), m = cr(o, c[0], p, new D(0, 0, 1), 0);
      a.faces.forEach((y, x) => {
        const b = Si(o.geometry, a, x);
        b && Bm(d, b) && b.lo < d.hi - 0.01 && b.hi > d.lo + 0.01 && l.add(x);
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
function Dd(e, t, n) {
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
    const [c, u] = [Dd(i[l], i[(l + 1) % 3], t), Dd(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new D()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new D()), l);
  return s;
}
function Ld(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => et(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Kf(r, s, o), lo: st(a), hi: st(l) };
  });
}
const Rd = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function tM(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Ld(e.shape, e.mesh.matrix), Ld(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Rd(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Rd(a, c) >= o.far ** 2 || (o = eM(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: st(o.from), to: st(o.to) };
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
const iM = 20, rM = 40, Id = 1.8, oM = 60, Ls = (e) => [e.x, e.y, e.z];
function Vd(e, t, n, i) {
  const r = Pi(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = Si(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Mi(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new D().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function sM(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new D(), new D(), new D()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Pi(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((b, v) => b.fromBufferAttribute(u, c.getX(f * 3 + v)));
      const p = a.filter((b) => !o(b, r) && !o(b, s));
      if (p.length !== 1) continue;
      const m = r.clone().add(s).multiplyScalar(0.5), g = Vd(t, n, i, m), y = Vd(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? iM : rM) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function aM(e, t, n, i, r, s) {
  const o = Pi(t.geometry);
  if (!o) return null;
  const a = (m, g, y, x = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: m, at: Ls(g), normal: Ls(r), shown: Ls(g.clone().applyMatrix4(t.matrix)), tight: x }
  }), l = cr(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, x] = [0, 3].map((k) => new D().fromArray(l.shape, g + k)), b = Da([y, x], i), v = b.distanceTo(i);
      (!m || v < m.far) && (m = { at: b, a: y, b: x, far: v });
    }
    if (m && sM(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = cr(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = jm(Mi(t.geometry, u)), f = (m) => d.reduce((g, y) => Math.min(g, Da(y, m).distanceTo(m)), 1 / 0);
  if (f(i) >= Id) return a("hole", i.clone(), c);
  const p = Math.ceil(u.length / oM);
  for (let m = 0; m < u.length; m += p) {
    const [g, y, x] = [0, 3, 6].map((b) => new D().fromArray(c.shape, m * 9 + b));
    if (f(g.add(y).add(x).divideScalar(3)) >= Id) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function n7(e, t, n) {
  const i = new qs().setFromQuaternion(new Pt().setFromUnitVectors(new D(0, 0, 1), new D(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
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
function Od(e, t) {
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
    const x = Od(g, y);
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
    const m = Od(p[0], p[1]);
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
const Fd = 0.9, zd = 2.4, hM = 1.6, pM = 1.5, $d = 300, mM = 1e3, ii = [], gM = [0, 0, 0, 0, 0, 0], Wm = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let ot = null, ec = -1 / 0, Bd = 0, _m = -1 / 0;
const tc = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return ii.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, nc = () => performance.now() - _m < mM || !!document.querySelector("dialog[open], [aria-modal='true']");
function jd(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (_m = performance.now());
}
function i7({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Bd;
  Bd = t, e.some((s) => s) && (ec = performance.now());
  const r = tc();
  if (!r || nc()) {
    ot = null;
    return;
  }
  ot = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** pM * n), steps: Wm, at: performance.now() } : null, ot && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function r7(e, t = 1) {
  ec = performance.now();
  const n = tc();
  if (!n || nc()) return;
  const i = (s) => (ot?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  ot = { axes: gM, steps: r, at: performance.now() }, n.wake();
}
function yM(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  ii.length || window.addEventListener("keydown", jd, !0), ii.push(i);
  const s = (o) => {
    performance.now() - ec > $d || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!ot && !r) return !1;
      const o = performance.now();
      if (ot && (o - ot.at > $d || nc()) && (ot = null), !ot || !t.enabled || tc() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: p } = ot;
      ot = { ...ot, steps: Wm };
      const m = t.domElement.clientHeight;
      return t.push(
        (l * Fd * a + p.right) * m,
        (u * Fd * a + p.sink) * m,
        -(f * zd * a + p.twist),
        d * zd * a + p.tip,
        Math.exp(c * hM * a + p.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), ii.splice(ii.indexOf(i), 1), !ii.length && (window.removeEventListener("keydown", jd, !0), ot = null);
    }
  };
}
const cn = 8;
function xM(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (p) => Math.max(cn, Math.min(p, n.width - cn - t.width)), a = e.top - s - cn, l = n.height - e.bottom - s - cn, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(cn, n.height - e.top + s) } : { top: Math.max(cn, e.bottom + s) },
    maxWidth: n.width - 2 * cn,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * cn))
  };
}
function Um(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  Je(() => {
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
  const [m, g] = F(!1), [y, x] = F(""), b = V(null), v = V(null), k = V(null), T = St(), E = V(f);
  E.current = f, z(() => {
    E.current?.(m), m || x("");
  }, [m]);
  const C = y.trim().toLowerCase(), P = C ? t.filter((M) => typeof M.label == "string" && M.label.toLowerCase().includes(C)) : t;
  return Um(v, k, m, { align: n, above: i, gap: r }), Je(() => {
    const M = v.current, A = m && p ? M?.querySelector("[aria-checked=true]") : null;
    M && A && A.offsetTop + 3 * A.offsetHeight > M.clientHeight && (M.scrollTop = A.offsetTop - (M.clientHeight - A.offsetHeight) / 2);
  }, [m]), z(() => {
    if (!m) return;
    const M = (R) => {
      const O = R.target;
      !b.current?.contains(O) && !v.current?.contains(O) && g(!1);
    }, A = (R) => {
      R.key === "Escape" && (g(!1), k.current?.focus());
    };
    return document.addEventListener("pointerdown", M), document.addEventListener("keydown", A), () => {
      document.removeEventListener("pointerdown", M), document.removeEventListener("keydown", A);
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
        "aria-controls": T,
        disabled: u,
        onClick: (M) => {
          M.preventDefault(), M.stopPropagation(), g((A) => !A);
        },
        onKeyDown: (M) => {
          if ((M.key !== "Escape" || m) && M.stopPropagation(), M.key === "Escape" && g(!1), M.key === "Tab" && !M.shiftKey && m) {
            const A = Wd(v.current)[0];
            if (!A) return;
            M.preventDefault(), A.focus({ preventScroll: !0 });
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
    qm(
      /* @__PURE__ */ h(nt, { children: m ? /* @__PURE__ */ S(
        Gm,
        {
          id: T,
          ref: v,
          onKeyDown: (M) => {
            const A = Wd(v.current);
            if (M.key === "ArrowDown" || M.key === "ArrowUp") {
              M.preventDefault();
              const R = A.indexOf(document.activeElement);
              return A[(R + (M.key === "ArrowDown" ? 1 : -1) + A.length) % A.length]?.focus();
            }
            M.key === "Tab" && document.activeElement === (M.shiftKey ? A[0] : A[A.length - 1]) && (k.current?.focus({ preventScroll: !0 }), M.shiftKey ? M.preventDefault() : g(!1));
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
                    M.key === "Enter" && P[0] && (P[0].onSelect(), g(!1));
                  },
                  placeholder: p,
                  "aria-label": p,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            p && P.length === 0 ? /* @__PURE__ */ h("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ h(
              La,
              {
                items: P,
                onPick: (M) => {
                  M.onSelect(), M.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              La,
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
function Hm() {
  const [e, t] = F(null), [n, i] = F(), r = V(null), s = St();
  Je(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), z(() => {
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
  }, a = qm(
    /* @__PURE__ */ h(nt, { children: e ? /* @__PURE__ */ h(
      Gm,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          La,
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
function La({ items: e, onPick: t }) {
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
function Gm({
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
      transition: { duration: Z.tick, ease: wM },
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
const Wd = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function qm(e) {
  return typeof document < "u" ? Xa(e, document.body) : e;
}
const Xe = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Km = Object.keys(Xe);
function Qn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Xe[e].map((d, f) => d + a * n[f] + l * i[f]), u = Km.filter((d) => Xe[d].some((f, p) => f && f === c[p])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const vM = [
  Qn("Front", "rotateY(0deg)", Xe.Right, Xe.Top),
  Qn("Right", "rotateY(90deg)", Xe.Back, Xe.Top),
  Qn("Back", "rotateY(180deg)", Xe.Left, Xe.Top),
  Qn("Left", "rotateY(-90deg)", Xe.Front, Xe.Top),
  Qn("Top", "rotateX(90deg)", Xe.Right, Xe.Back),
  Qn("Bottom", "rotateX(-90deg)", Xe.Right, Xe.Front)
];
function kM(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function MM({ onSave: e, onClose: t }) {
  const [n, i] = F(""), [r, s] = F(!1), [o, a] = F(null);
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
  const [a, l] = F(""), [c, u] = F(!1), d = n.find((f) => f.name === i);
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
                ...Km.map((f, p) => ({ label: f, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(Xe[f]) }))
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
    const o = new D().setComponent(e.axis, s), a = new ae(
      new gg(i - r / 2, i + r / 2, 96),
      new Ee({
        toneMapped: !1,
        color: 1517367,
        side: vt,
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
const NM = 5088255, Ra = () => jt() ? 7189503 : 2847945, Ia = 9226495, _d = 1.5, Tn = Math.PI / 180, PM = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function EM({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Ai(t / 2, 24, 16);
  if (e === "cylinder") return new yg(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new kt(c, u));
    return new xg(l, 40).rotateX(Math.PI / 2);
  }
  return new Ga(t, n, i);
}
function Ym(e) {
  let t = [new D()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new D(...i), o)));
  return t;
}
function Va(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new xe(), r = new xe(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Ee({ color: NM, opacity: n, ...s }), a = new Yt({ color: t ? Ia : Ra(), linewidth: _d, ...s }), l = new Yt({ color: t ? Ia : Ra(), linewidth: _d, ...s, opacity: 0.4 }), { motion: c } = e, u = new xe();
  if (c?.kind === "hinge") {
    const d = new Pt().setFromAxisAngle(new D(...PM[c.axis]), c.angle * Tn), f = new D(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], p = new at().makeRotationFromEuler(new qs(d.rotate[0] * Tn, d.rotate[1] * Tn, d.rotate[2] * Tn, "XYZ")).multiply(new at().makeRotationFromEuler(new qs(f[0] * Tn, f[1] * Tn, f[2] * Tn))).setPosition(...d.at), m = EM(d).applyMatrix4(p), g = new mn().fromEdgesGeometry(new qa(m, 25));
    for (const y of Ym(d)) {
      const x = new ae(m, o), b = new Mt(g, a);
      if (x.position.copy(y), b.position.copy(y), x.renderOrder = 3, b.renderOrder = 4, r.add(x, b), c?.moves.includes(d.label)) {
        const v = new Mt(g, l);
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
    t instanceof Mt && t.material.color.getHex() !== Ia && t.material.color.setHex(Ra());
  });
}
function LM(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Ym(o).map((a) => a.add(new D(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new D()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const RM = ["x", "y", "z"], IM = 0.25;
function Xm(e, t) {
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
  const n = [], i = new Kf(), r = new D();
  for (const s of e.children) {
    if (!s.isMesh || bt(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const u = (f) => a ? a.getX(c + f) : c + f;
      i.setFromAttributeAndIndices(o.position, u(0), u(1), u(2));
      const d = [i.a, i.b, i.c];
      if (!d.some((f) => Math.abs(f.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const f of d) n.push(f.x, f.y, f.z);
    }
  }
  return n.length ? new Bt().setAttribute("position", new lt(new Float32Array(n), 3)) : null;
}
function OM(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Xm(n, e.outline);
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
  const o = new xe().add(
    Va({ shapes: i, motion: null }, !1, IM),
    Va({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = VM(t, l);
    if (!u) continue;
    const d = new ae(u, new Ee({ color: 5088255, opacity: 0.45, side: vt, ...a })), f = new Mt(
      new mn().fromEdgesGeometry(new qa(u)),
      new Yt({ color: 9226495, linewidth: 1.5, ...a })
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
      const T = Math.hypot(o[v][0] - o[k][0], o[v][1] - o[k][1], o[v][2] - o[k][2]);
      a[v].push([k, T]), a[k].push([v, T]);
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
  const i = lr(e, t), r = new Fe();
  for (const o of lr(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new D()));
      a.setAttribute("along", new lt(zM(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new Ce(FM) }, u.vertexShader = `attribute float along;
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
const Ud = 0.6, BM = 0.8, Hd = 0.88, Rs = 2;
function jM(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * Rs;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(Rs, Rs), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function WM(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [s, o, a, l, c] = [0, 0, 0, 0, 0].map(() => new D()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, p, m] = [s, o, a].map((k, T) => k.fromArray(e, 3 * (t ? t[d + T] : d + T)));
    c.subVectors(p, f).cross(l.subVectors(m, f));
    const g = c.length() / 2;
    if (g < 1e-6 || Math.abs(c.normalize().z) > 0.3) continue;
    const y = new D(-c.y, c.x, 0).normalize(), x = new D().crossVectors(c, y), b = [c.x, c.y, c.z, c.dot(f)].map((k) => Math.round(k * 50)).join(), v = r.get(b) ?? { facing: c.clone(), low: [1 / 0, 1 / 0], top: [-1 / 0, -1 / 0], area: 0 };
    for (const k of [f, p, m]) [k.dot(y), k.dot(x)].forEach((T, E) => {
      v.low[E] = Math.min(v.low[E], T), v.top[E] = Math.max(v.top[E], T);
    });
    v.area += g, r.set(b, v);
  }
  for (const [d, { facing: f, low: p, top: m, area: g }] of r) {
    const [y, x] = [m[0] - p[0], m[1] - p[1]];
    if (Math.abs(y - n) > Ud || Math.abs(x - i) > Ud || g < 0.7 * y * x) continue;
    const b = new D(-f.y, f.x, 0).normalize(), v = new D().crossVectors(f, b), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(b, (p[0] + m[0]) / 2).addScaledVector(v, (p[1] + m[1]) / 2), facing: f, high: x };
  }
  return null;
}
function _M(e, { piece: t, size: n, dots: i }) {
  const r = lr(e, t).flatMap((u) => {
    const d = WM(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? jM(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new wg(s);
  a.colorSpace = Ka;
  const l = new ae(new dr(o.high * Hd, o.high * Hd), new Ee({ map: a, toneMapped: !1 })), c = new D(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new at().makeBasis(c, new D().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, BM))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const Gd = 2.25;
class UM {
  constructor() {
    this.mask = new bg(1, 1, { samples: 4 }), this.flat = new Ee({ color: 16777215 }), this.pieces = new fo(), this.screen = new fo(), this.eye = new vg(-1, 1, 1, -1, 0, 1), this.ink = new Yf({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new kt() }, color: { value: new Ce() } },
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
    }), this.screen.add(new ae(new dr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new kt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Gd * t.getPixelRatio() / s.x, Gd * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new ae(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const HM = 5857901, qd = 0.03, GM = 0.2, Zm = (e) => new Jf(e.map(([t, n]) => new kt(t, n)));
function Kd(e, t, [n, i, r, s]) {
  const o = new Qf(Zm(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new Sg(l, 2)), o;
}
function qM(e, t) {
  const n = new xe();
  n.applyMatrix4(new at().fromArray(e.matrix));
  const i = new jn({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new ae(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(Kd(e.board, qd, e.picture), i);
  for (const s of e.blocks) {
    const o = new Mg(Zm(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new jn({ color: s.side, metalness: 0, roughness: 0.6, side: vt })), r(Kd(s.outline, s.high + qd, e.picture), i);
  }
  return n;
}
function KM(e, t, n) {
  const i = new xe(), r = new kg();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = Ka, o.anisotropy = 8, i.add(qM(s, o));
  }
  for (const s of e.cables) {
    const o = new Xf(s.points.map((l) => new D(...l)), !1, "centripetal"), a = new ae(new Zf(o, s.points.length * 10, s.r, 12), new jn({ color: jt() && Zl(new Ce(s.color)) ? HM : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const Qm = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, YM = (e, t) => e.children.filter((n) => n.name !== "context" && !vr(n.name) && Qm(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), XM = 0.15, ZM = 0.75;
function QM(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = Qm(i), s = r.map(
      ({ place: l, name: c }) => vr(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const p = l.clone();
        return p.clippingPlanes = [...l.clippingPlanes ?? [], ...JM(i, t.faces.find((m) => m.piece === d))], p.visible = s[f] !== "gone", s[f] !== "case" || (p.transparent = !0, p.depthWrite = !1, p.side = vt), p;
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
const Yd = 22;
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
    [["x1", x[0]], ["y1", x[1]], ["x2", b[0]], ["y2", b[1]]].forEach(([O, $]) => k.setAttribute(O, String($))), g.querySelectorAll("circle").forEach((O, $) => {
      O.setAttribute("cx", String([x, b][$][0])), O.setAttribute("cy", String([x, b][$][1]));
    });
    const [T, E] = [y.offsetWidth, y.offsetHeight], C = (x[0] + b[0]) / 2, M = (Math.abs(C - f) < 12 ? u.some(([O]) => O < f) : C > f) ? Math.max(x[0], b[0]) + Yd : Math.min(x[0], b[0]) - Yd - T, A = Math.max(s.left + 8, Math.min(M, s.left + s.width - T - 8));
    let R = (x[1] + b[1]) / 2 - E / 2;
    for (const [O, $, ne, te] of [...u].sort((B, U) => B[1] - U[1])) A < ne + 8 && O < A + T + 8 && R < te + 8 && $ < R + E + 8 && (R = te + 8);
    R = Math.max(s.top + 8, Math.min(R, s.top + s.height - E - 8)), u.push([A, R, A + T, R + E]), y.style.transform = `translate(${Math.round(A)}px, ${Math.round(R)}px)`;
  });
}
const n4 = 0.42, i4 = 1.75, r4 = 2.28, o4 = new D(0.4, -0.9, 2.9).normalize();
class Jm {
  constructor(t, n = jt) {
    this.scene = t, this.dark = n, this.lamp = new Ag(16777215, i4), this.ground = new ae(
      new dr(1, 1),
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
const Xd = /* @__PURE__ */ new WeakSet();
function e0(e = !0) {
  const t = Do;
  if (Do = null, t && Xd.has(t) !== e && !t.getContext().isContextLost()) return t;
  t && n0(t);
  const n = document.createElement("canvas");
  n.addEventListener("webglcontextrestored", (r) => {
    const s = i.getContext();
    (!s.getShaderPrecisionFormat(s.VERTEX_SHADER, s.HIGH_FLOAT) || s.isContextLost()) && r.stopImmediatePropagation();
  });
  const i = new Dg({ canvas: n, antialias: e, stencil: !0 });
  return e || Xd.add(i), i;
}
function t0(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), Do ? n0(e) : Do = e;
}
function n0(e) {
  e.forceContextLoss(), e.dispose();
}
const Zd = { x: new D(1, 0, 0), y: new D(0, 1, 0), z: new D(0, 0, 1) }, s4 = 0.07, a4 = 0.32, Qd = 2e-3;
function l4(e, t, n) {
  const i = new Ce(e), r = Zl(i), s = new ae(
    new dr(1, 1),
    new Yf({
      side: vt,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new Ce(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFail: ts,
      stencilZFail: ts,
      stencilZPass: ts
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class c4 {
  constructor(t) {
    this.plane = t, this.group = new xe(), this.on = !1, this.away = new Ya(), this.caps = [], this.drawn = [], this.frame = new Mt(new mn(), new Yt({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Pa(o), [...n.get(Pa(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of D3(c, this.plane)) this.follow(d, c, r);
        this.follow(new ae(c.geometry, new Ee({ color: o, opacity: s4, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof Mt);
        u && this.follow(new Mt(u.geometry, new Yt({ color: u.material.color, linewidth: 1, opacity: a4, ...i })), c, 3);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Qd, Math.max(Qd, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Zd[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new D()).length(), c = n.getCenter(new D());
    for (const d of this.caps)
      d.scale.set(l, l, 1), d.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, d.position), d.lookAt(d.position.clone().sub(this.plane.normal));
    const u = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new mn().setPositions(u.flatMap((d, f) => [...d.toArray(), ...u[(f + 1) % 4].toArray()]));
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
    const l = s(a.p.clone().addScaledVector(Zd[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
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
const i0 = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function d4(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * i0(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function r0(e, t, n) {
  const i = new D(...e.at), r = new D(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / i0(n))), target: t.localToWorld(i) };
}
const o0 = 1e6, Jd = 10, f4 = 42, h4 = 4e3, p4 = Math.PI / 12, m4 = [0.8, 0.83], ef = 1.8, g4 = 2, tf = 0.9, y4 = 320, Gn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Sr(e, t) {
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
const nf = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, rf = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function x4(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? nf(t) : [], a = e ? nf(e) : [];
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
    d = !1, rf(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), rf(o));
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
  if (!Vm(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new D()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Om(e.camera, n);
}
function s0(e, t) {
  return !e.controls || !Vm(e.camera.position, e.controls.target, t) ? !1 : Om(e.camera, t);
}
function Cn(e, t) {
  e.plate && (e.scene.remove(e.plate), Me(e.plate), e.plate = null);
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
function Is(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Fm(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Ei(e), Oa(e);
}
function Vs(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Po(e.part, e.previewing) : null;
  $3(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  Ei(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Po(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    Dn(e, l), n.onSection?.(l);
  }
  e.render();
}
function io(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (Me(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = oc(e, i);
  o.length && e.trail.add(O3(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(Ql(u.where, a === "catch" ? "warn" : "fail", s * 1.2, Ue));
  }
  e.render(!0);
}
function oc(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, W3(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function a0(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), oc(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Un = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function of(e, t) {
  !e.controls || !e.part || (e.leaving = Un(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Un(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function sf(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Un(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? r0(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new D(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), xi(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const sc = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new xe();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(V3(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function l0(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Me(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(sc(e, i));
      const n = t?.gap;
      n && e.ruler.add(F3([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, Ue));
    }
    e.render(!0);
  }
}
function c0(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Me(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(sc(e, n));
    }
    e.render(!0);
  }
}
function En(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Me(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(sc(e, t, !0))), e.render(!0));
}
function af(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, l0(e, null), c0(e, null), En(e, null), io(e, void 0, !1);
}
const S4 = 1.1;
function Qi(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new D(), added: 0 };
}
function Oa(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Qi(e), e.explode) {
    const t = Po(e.part), n = t.getCenter(new D()).sub(e.box.getCenter(new D())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new Vg()).radius / Math.sin(r) * S4, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const ac = (e) => !!(e.keptClear || e.tower);
function lc(e) {
  e.controls && (ac(e) && e.plateSize ? a3(e.camera, e.controls, e.plateSize) : u0(e));
}
function u0(e) {
  e.controls && (e.part && g3(e.part) ? Im(e.camera, e.controls, e.part.children, e.box, Md(e.part, Rm)) : br(e.camera, e.controls, e.box, e.part ? Md(e.part, Lm) : void 0));
}
function lf(e, t) {
  if (!e.part) return;
  Qi(e), e.explode && Fm(e.part, 0), e.box = E3(e.part, ac(e)), e.size = e.box.getSize(new D()).length(), e.quiet = !0, (e.framed ? s0(e, e.box) : t && rc(e, t, e.box)) || lc(e), e.quiet = !1, e.framed = !0;
}
function cf(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, br(e.camera, e.controls, new Fe(new D(-50, -50, 0), new D(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function A4(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Ei(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Eo(e.sketch), i = n.getCenter(new D());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Eo(e.sketch), e.size = e.box.getSize(new D()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? s0(e, e.box) : t ? rc(e, t, e.box) : !1;
  o || br(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && xi(e, r);
}
function Os(e, t, n) {
  e.sketch = t ? Va(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), A4(e, n);
}
function zi(e, t) {
  e.change && (e.root.remove(e.change), Me(e.change)), e.change = t && e.part ? OM(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Xm(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Ei(e));
}
function uf(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  Gi(e), ro(e);
  const r = !e.outside;
  e.outside ??= Un(e);
  const s = KM(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || Gn() ? 1 : Math.min(1, (performance.now() - a) / (Z.settle * 1e3));
    QM(n, t, Sr(d, de.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = Un(e), u = new Fe(new D(...t.box[0]), new D(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, Im(e.camera, i, YM(n, t), u, new D(...t.from), m4), e.quiet = !1, xi(e, c);
}
function ro(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), Me(e.inside.group), e.inside = null, e.part && e4(e.part));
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
  if (i || Gn()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Z.settle * 1e3));
    s(Sr(l, de.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const df = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function xi(e, t, n) {
  const i = e.controls;
  if (!i || Gn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = df(t.position, t.target), o = df(r.position, r.target), a = Pe.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (Z.arrive * 1e3)), d = Sr(u, de.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, p = Pe.lerp(s.tilt, o.tilt, d), m = new D(Math.cos(f) * Math.cos(p), Math.sin(f) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, Pe.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Fs(e, t, n, i) {
  if (i || Gn()) {
    if (!t) return;
    e.root.remove(t), Me(t);
    return;
  }
  const r = t ?? new xe();
  e.fading = {
    group: r,
    cancel: x4(t, n, {
      seconds: Z.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Me(r), e.render();
      }
    })
  };
}
function Gi(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Me(t.group));
}
function N4(e) {
  const t = e.controls;
  if (!t || Gn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new D(0, 0, 1), s = performance.now(), o = Z.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, p4 * Sr(l, de.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Fa(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Me(e.purge), e.purge = null);
}
function P4(e) {
  if (!e.plate || !e.plateSize || Gn()) return !1;
  const [t, n] = e.plateSize, i = o3(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * Sr(a / ef, de.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - ef - g4;
    if (r.opacity = c <= 0 ? tf : tf * (1 - Math.min(1, c / Z.settle)), e.render(), c < Z.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Fa(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function ff(e, t, n) {
  !t || n.current || (n.current = P4(e));
}
function E4(e, t, n, i) {
  return (e.localToWorld(new D().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function Dn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Mr(e.part)));
    const n = Po(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: E4(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(o0);
  e.render();
}
function zs(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...CM(r, e.plane, e.size));
    }
    e.render();
  }
}
function $i(e, t, n, i) {
  for (const o of e.marks.children) Me(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = L3(o.face, o.severity, e.plane, Ue);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Jk, c.add(R3(o.face, e.plane, Ue))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Ql(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      Ue
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = I3(o.line, o.at, s, e.plane, Ue);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function hf(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function $s(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Ei(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) vr(n.name) && (n.visible = t);
}
function Bs(e, t, n) {
  k3(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Ei(e);
}
function D4(e) {
  const t = new Fe();
  for (const n of e.children) {
    if (!n.isMesh || bt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const L4 = 10;
function ur(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function R4(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((R) => R !== o), l = t.min.toArray(), c = t.max.toArray(), u = (R) => {
    const O = e.localToWorld(new D(R[0], R[1], R[2])).project(i);
    return { x: (O.x + 1) / 2 * r, y: (1 - O.y) / 2 * s, z: O.z, world: e.localToWorld(new D(R[0], R[1], R[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const R of [l, c])
    for (const O of [l, c]) {
      const $ = (j) => {
        const Q = [0, 0, 0];
        return Q[o] = j[o], Q[a[0]] = R[a[0]], Q[a[1]] = O[a[1]], Q;
      }, ne = u($(l)), te = u($(c)), B = u($(l.map((j, Q) => (j + c[Q]) / 2)));
      if (B.z > 1) continue;
      const U = n === "z" ? B.x : O === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || U > f.score) && (f = { a: ne, b: te, mid: B, score: U, ends: [$(l), $(c)] });
    }
  if (!f) return null;
  const p = c[o] - l[o];
  let m = f.b.x - f.a.x, g = f.b.y - f.a.y;
  const y = Math.hypot(m, g);
  if (!p || y < 1) return null;
  m /= y, g /= y, (m < -0.2 || Math.abs(m) <= 0.2 && g > 0) && (m = -m, g = -g);
  const x = f.ends[0].map((R, O) => (R + f.ends[1][O]) / 2), b = (R) => {
    const O = [...x];
    O[R] += Math.sign(x[R] - (l[R] + c[R]) / 2) * p * 0.1;
    const $ = u(O);
    return { k: R, away: Math.hypot($.x - f.mid.x, $.y - f.mid.y), right: $.x - f.mid.x };
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(b).sort((R, O) => O.right - R.right)[0], T = Math.sign(x[k.k] - (l[k.k] + c[k.k]) / 2) * p * 0.1 * I4 / Math.max(k.away, 0.5), E = f.ends.map((R) => R.map((O, $) => $ === k.k ? O + T : O)), C = [f.ends[0], E[0], E[1], f.ends[1]].map(u).map((R) => [R.x, R.y]);
  let P = f.mid.x - d.x, M = f.mid.y - d.y;
  const A = Math.hypot(P, M) || 1;
  return P /= A, M /= A, {
    edge: [f.mid.x, f.mid.y],
    out: [P, M],
    dir: [m, g],
    pxPerMm: y / p,
    line: C
  };
}
const I4 = 40, Fr = 14, d0 = 800;
function pf(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new D();
  for (const m of lr(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / d0))
      m.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, y) => Math.max(g, Math.min(m, y)), u = l.left + l.width - n.offsetWidth, d = r + Fr <= u ? r + Fr : i - Fr - n.offsetWidth >= l.left ? i - Fr - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = ur(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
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
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = ur(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const F4 = 4;
function z4(e, t, n, i) {
  const r = [], s = new D(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / d0);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let p = 0; p < f.count; p += o)
      d.localToWorld(s.fromBufferAttribute(f, p)).project(e.camera), r.push(new kt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Ig().setFromPoints(r).getCenter(new kt()), l = new kt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + F4));
}
function $4(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? a0(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const A of [l.handle, l.tag]) A && (A.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: p, top: m, width: g, height: y } = e.free, x = (A, R, O, $) => ur(e.covers, Math.max(p, Math.min(A, p + g - O)), Math.max(m, Math.min(R, m + y - $)), O, $), b = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? b, k = z4(e, oc(e, c).meshes, f, v);
    let [T, E] = x(k.x - b / 2, k.y - b / 2, b, b);
    r && Math.hypot(T + b / 2 - r[0], E + b / 2 - r[1]) < b / 2 + 12 && (T = r[0] - b - 14);
    for (let A = 0; A < 6 && s.some(([R, O]) => Math.hypot(R - T, O - E) < b); A++) T += 12;
    s.push([T, E]);
    const C = u[Math.max(0, d - 1)], P = u[Math.min(u.length - 1, d + 1)], M = Math.atan2(P.y - C.y, P.x - C.x);
    if (l.handle.style.transform = `translate(${T}px, ${E}px) rotate(${Math.abs(M) > Math.PI / 2 ? M + Math.PI : M}rad)`, l.tag) {
      const A = E - l.tag.offsetHeight - 8, R = x(T + b / 2 - l.tag.offsetWidth / 2, A < m ? E + b + 8 : A, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(R[0])}px, ${Math.round(R[1])}px)`;
    }
  }
}
const js = ({ scenery: e = !0, explode: t }) => e && !t;
function o7(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: p, className: m } = e, g = js(e), [y, x] = F(!1), b = y || !!e.gridfinity, v = V(null), k = V(null), T = V(null), E = V(null), C = V(null), P = V(null), M = V(e);
  M.current = e;
  const A = V(!1), R = V([]), O = V([]), $ = V(/* @__PURE__ */ new WeakSet()), ne = V([]), te = V(null), B = V(null), U = V(null), j = V([]), [Q, re] = F(0), [$e, De] = F(null), Rt = V([]), _t = V([]), mt = V([]), Qe = Dt(() => LM(e.sketch), [e.sketch?.id]), pe = V(Qe);
  pe.current = Qe;
  const gt = e.anchors ?? [], rn = e.sizes ?? [];
  z(() => {
    for (const { current: w } of e.covers ?? [])
      !w || $.current.has(w) || !T.current?.watch || ($.current.add(w), T.current.watch(w));
  });
  const J = [...gt.map((w) => `${w.key}@${w.point.join(",")}`), ...rn.map((w) => `${w.key}@${w.axis}`)].join("|");
  Je(() => {
    e.anchors?.length && T.current?.place();
  }, [e.anchors]), z(() => {
    T.current?.render();
  }, [J]), z(() => {
    const w = k.current;
    if (!w) return;
    const L = new fo();
    L.background = new Ce(ki().stage);
    const I = new eh(45, 1, 0.1, 1e4);
    I.up.set(0, 0, 1);
    const H = new xe(), Y = new xe(), [W, X, se, he] = [new xe(), new xe(), new xe(), new xe()];
    H.add(Y, W, X, se, he), L.add(H);
    const ge = new Ya(new D(0, 0, -1), o0), He = new c4(ge);
    L.add(He.group);
    const ye = new Jm(L), N = {
      renderer: null,
      scene: L,
      camera: I,
      controls: null,
      plane: ge,
      studio: ye,
      cut: He,
      shade: !0,
      root: H,
      rims: new xe(),
      marks: Y,
      ruler: W,
      picks: X,
      hover: se,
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
      tower: e.tower,
      plateSize: null,
      pitch: Jd,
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
    T.current = N, w.__nurbViewer = N;
    try {
      N.renderer = e0();
    } catch {
      w.setAttribute("data-nogl", "");
    }
    const it = N.renderer?.domElement ?? null;
    let sn, an;
    const Ri = () => {
      ye.furnish(N.renderer), N.render();
    };
    if (N.renderer && it) {
      N.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), N.renderer.localClippingEnabled = !0, it.className = "block h-full w-full";
      const { renderer: we } = N;
      ye.furnish(we), it.addEventListener("webglcontextrestored", Ri), w.appendChild(it), N.controls = new fM(I, it), sn = dM(it, N.controls, () => {
        E.current = C.current = null;
      }), an = yM(w, N.controls, { wake: () => N.render(!0), whole: X0 });
    }
    const Be = () => {
      if (N.raf = 0, !N.renderer || !N.controls) return;
      const we = an.push(), be = N.controls.update() || we;
      be || N.controls.stopMotion(), N.shade && (N.shade = !1, ye.cast(N.renderer, V4(N))), N.renderer.render(L, I);
      const qe = M.current.piece;
      qe && N.part && N.loaded === N.generation && (N.outline ??= new UM(), N.outline.draw(N.renderer, I, lr(N.part, qe.index), jt() ? 15593974 : 1185825)), v.current && kM(v.current, I), N.place(), be && N.render(!0);
    };
    N.place = () => {
      const we = w.getBoundingClientRect();
      N.covers = (M.current.covers ?? []).flatMap(({ current: rt }) => {
        const We = rt?.getBoundingClientRect();
        return We?.width ? [[We.left - we.left, We.top - we.top, We.bottom - we.top]] : [];
      });
      const be = N.part?.children.find((rt) => rt.isMesh && !bt(rt.name));
      let qe = null;
      for (const [rt, We] of (M.current.anchors ?? []).entries()) {
        const oe = R.current[rt];
        if (!oe) continue;
        const Ke = We.asShown ? N.part : be, Ae = Ke ? Ke.localToWorld(new D(...We.point)).project(I) : null;
        if (!Ae || Ae.z > 1 || !We.asShown && (N.explode || N.previewing) || N.loaded !== N.generation) {
          oe.style.visibility = "hidden";
          continue;
        }
        const xt = (Ae.x + 1) / 2 * N.lastW, wt = N.free.left + N.free.width, _e = xt > wt - y4;
        oe.toggleAttribute("data-flip", _e), oe.style.visibility = "visible";
        const Ye = (1 - Ae.y) / 2 * N.lastH;
        if (We.asShown && (qe = [xt, Ye]), We.keepVisible) {
          const ln = xt - (_e ? oe.offsetWidth : 0), kn = Math.max(N.free.left + 10, Math.min(ln, wt - oe.offsetWidth - 10)), Kn = N.free.top + N.free.height, Yn = Ye + oe.offsetHeight + 24 < Kn, Tr = ln === kn ? 0 : Yn ? 20 : -oe.offsetHeight - 10, Cr = Math.max(N.free.top + 12, Math.min(Ye + Tr, Kn - oe.offsetHeight - 10));
          oe.style.setProperty("--pin-x", `${ln - kn}px`), oe.style.setProperty("--pin-y", `${Ye - Cr}px`), oe.style.transform = `translate(${kn}px, ${Cr}px)`;
        } else
          oe.style.transform = `translate(${xt}px, ${Ye}px)${_e ? " translateX(-100%)" : ""}`;
      }
      for (const [rt, We] of (M.current.sizes ?? []).entries()) {
        const oe = O.current[rt], Ke = ne.current[rt];
        if (Ke && (Ke.style.visibility = "hidden"), !oe) continue;
        const Ae = !be || !N.localBox || N.explode ? null : R4(be, N.changeBox ?? N.localBox, We.axis, I, N.lastW, N.lastH);
        if (!Ae || Ae.edge[0] < 0 || Ae.edge[0] > N.lastW || Ae.edge[1] < 0 || Ae.edge[1] > N.lastH) {
          oe.style.visibility = "hidden";
          continue;
        }
        oe.style.visibility = "visible", oe.dataset.dx = String(Ae.dir[0]), oe.dataset.dy = String(Ae.dir[1]), oe.dataset.pxMm = String(Ae.pxPerMm);
        const [xt, wt] = Ae.out, _e = oe.offsetWidth / 2, Ye = oe.offsetHeight / 2;
        if (We.line && Ke) {
          const [Q0, Xn, Zn, J0] = Ae.line, [eg, tg, ng] = Ke.querySelectorAll("line");
          for (const [Mn, Oi, Cc] of [[eg, Q0, Xn], [tg, Xn, Zn], [ng, Zn, J0]])
            Mn.setAttribute("x1", String(Oi[0])), Mn.setAttribute("y1", String(Oi[1])), Mn.setAttribute("x2", String(Cc[0])), Mn.setAttribute("y2", String(Cc[1]));
          Ke.querySelectorAll("circle").forEach((Mn, Oi) => {
            Mn.setAttribute("cx", String([Xn, Zn][Oi][0])), Mn.setAttribute("cy", String([Xn, Zn][Oi][1]));
          }), Ke.style.visibility = "visible";
          const { left: Sc, top: Ac, width: ig, height: rg } = N.free, Tc = ur(N.covers, Math.max(Sc + 4, Math.min((Xn[0] + Zn[0]) / 2 - _e, Sc + ig - 2 * _e - 4)), Math.max(Ac + 4, Math.min((Xn[1] + Zn[1]) / 2 - Ye, Ac + rg - 2 * Ye - 4)), 2 * _e, 2 * Ye);
          oe.style.transform = `translate(${Tc[0]}px, ${Tc[1]}px)`;
          continue;
        }
        const ln = L4 + Math.min(xt ? _e / Math.abs(xt) : 1 / 0, wt ? Ye / Math.abs(wt) : 1 / 0), kn = Ae.edge[0] + xt * ln - _e, Kn = Ae.edge[1] + wt * ln - Ye, { left: Yn, top: Tr, width: Cr, height: Z0 } = N.free, Mc = ur(N.covers, Math.max(Yn + 4, Math.min(kn, Yn + Cr - 2 * _e - 4)), Math.max(Tr + 4, Math.min(Kn, Tr + Z0 - 2 * Ye - 4)), 2 * _e, 2 * Ye);
        oe.style.transform = `translate(${Mc[0]}px, ${Mc[1]}px)`;
      }
      t4(M.current.rulers ?? [], N.inside ? N.part : null, I, [N.lastW, N.lastH], N.free, typeof M.current.inside == "object" ? M.current.inside?.box ?? null : null, _t.current, mt.current), pf(N, M.current.piece?.index, B.current), O4(N, U.current), $4(N, M.current.playback, j.current, U.current, qe);
      const je = [];
      for (const [rt, We] of pe.current.entries()) {
        const oe = Rt.current[rt];
        if (!oe) continue;
        const Ke = N.sketch?.visible ? N.sketch.localToWorld(We.point.clone()).project(I) : null, [Ae, xt] = [oe.offsetWidth, oe.offsetHeight], wt = Ke ? (Ke.x + 1) / 2 * N.lastW - Ae / 2 : 0, _e = Ke ? (1 - Ke.y) / 2 * N.lastH - xt / 2 : 0, Ye = !!Ke && Ke.z <= 1 && je.every(([ln, kn, Kn, Yn]) => wt > Kn || wt + Ae < ln || _e > Yn || _e + xt < kn);
        oe.style.visibility = Ye ? "visible" : "hidden", Ye && (oe.style.transform = `translate(${wt}px, ${_e}px)`, je.push([wt - 4, _e - 4, wt + Ae + 4, _e + xt + 4]));
      }
    }, N.render = (we) => {
      we || (N.shade = !0), !(!N.renderer || N.raf) && (N.raf = requestAnimationFrame(Be));
    };
    const Ii = (we, be) => {
      const qe = Math.floor(we), je = Math.floor(be);
      !qe || !je || qe === N.lastW && je === N.lastH || (N.lastW = qe, N.lastH = je, N.renderer?.setSize(qe, je, !1), Vi(!0));
    }, Vi = (we) => {
      const be = M.current.free?.current?.getBoundingClientRect(), qe = w.getBoundingClientRect(), je = be?.width && be.height ? { left: be.left - qe.left, top: be.top - qe.top, width: be.width, height: be.height } : { left: 0, top: 0, width: N.lastW, height: N.lastH }, rt = (M.current.covers ?? []).flatMap(({ current: We }) => {
        const oe = We?.getBoundingClientRect();
        return oe?.width && oe.height > je.height * (N.beside ? 0.28 : 0.34) ? [oe.left - qe.left - 16 - je.left] : [];
      });
      N.beside = rt.length > 0, be && (je.width = Math.max(je.width / 2, Math.min(je.width, ...rt))), be && (w.style.setProperty("--free-left", `${je.left}px`), w.style.setProperty("--free-bottom", `${N.lastH - je.top - je.height}px`)), C4(N, je, !!M.current.camera || N.touched || !!N.nudgeRaf || !!N.before, we || !N.free.width);
    }, bn = new ResizeObserver((we) => {
      const be = we[we.length - 1].contentRect;
      Ii(be.width, be.height);
    });
    bn.observe(w), Ii(w.clientWidth, w.clientHeight);
    const Ge = M.current.free?.current, vn = Ge ? new ResizeObserver(() => {
      w.clientWidth === N.lastW && w.clientHeight === N.lastH && Vi(!1);
    }) : null;
    Ge && vn?.observe(Ge), N.watch = (we) => vn?.observe(we);
    const xc = N.report = () => {
      N.camTimer = null, N.controls && M.current.onCamera?.({
        position: N.camera.position.toArray(),
        target: N.controls.target.toArray()
      });
    }, Qo = () => {
      N.before && (N.before = null, M.current.onTurned?.());
    }, wc = () => {
      N.render(!0), !(N.quiet || !N.part && !N.sketch) && (N.touched = !0, De(null), Qo(), N.camTimer && clearTimeout(N.camTimer), N.camTimer = setTimeout(xc, 250));
    };
    N.controls?.addEventListener("change", wc);
    function X0(we) {
      if (!N.controls || !(N.part || N.sketch)) return;
      const be = Un(N), qe = be.position.clone().sub(be.target);
      N.controls.stopMotion(), N.quiet = !0, Qi(N), we && !ac(N) ? br(N.camera, N.controls, N.box, qe) : lc(N), Oa(N), N.quiet = !1, N.touched = !0, De(null), Qo(), xi(N, be, N.report);
    }
    const bc = () => {
      N.hand = !0, N.nudgeRaf && (cancelAnimationFrame(N.nudgeRaf), N.nudgeRaf = 0, N.quiet = !1, Qo());
    }, vc = () => {
      N.hand = !!N.controls?.hasPointer() || !!an?.holds();
    };
    N.controls?.addEventListener("start", bc), N.controls?.addEventListener("end", vc);
    const kc = new MutationObserver(() => {
      L.background = new Ce(ki().stage), N.plate && Cn(N, N.plateSize), N.sketch && DM(N.sketch), io(N, N.previewing || M.current.trail ? M.current.playback : void 0, M.current.trail), ye.tint(), N.render();
    });
    return kc.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      kc.disconnect(), bn.disconnect(), vn?.disconnect(), N.freeRaf && cancelAnimationFrame(N.freeRaf), N.outline?.dispose(), N.raf && cancelAnimationFrame(N.raf), N.nudgeRaf && cancelAnimationFrame(N.nudgeRaf), N.camTimer && (clearTimeout(N.camTimer), xc()), N.generation++, N.targetGeneration++;
      for (const we of [N.rims, N.ruler, N.picks, N.hover, N.trail]) Me(we);
      N.controls?.removeEventListener("change", wc), N.controls?.removeEventListener("start", bc), N.controls?.removeEventListener("end", vc), sn?.(), an?.leave(), N.controls?.dispose(), He.dispose(), ye.dispose(), Fa(N);
      for (const we of Y.children) Me(we);
      Gi(N), ro(N), N.part && Me(N.part), N.sketch && Me(N.sketch), N.change && Me(N.change), N.ghost && (N.ghost.geometry.dispose(), N.ghost.material.dispose()), N.plate && Me(N.plate), it?.removeEventListener("webglcontextrestored", Ri), N.renderer && t0(N.renderer), delete w.__nurbViewer, T.current = null;
    };
  }, []), z(() => {
    const w = T.current;
    if (!w || !w.controls) return;
    const L = ++w.generation;
    Gi(w);
    const I = () => {
      w.part && (w.root.remove(w.part), w.ghost && w.part.remove(w.ghost), Me(w.part), w.part = null, w.localBox = null);
    };
    if (!t && !e.comparison) {
      af(w), I(), zi(w, null), on(w, null), w.pieces = 0, M.current.onPieces?.([]), Cn(w, M.current.bed), cf(w), w.cut.detach(), $i(w, [], null, null), Dn(w, M.current.section);
      return;
    }
    const H = new Nc();
    (e.comparison ? H.parseAsync(Uint8Array.from(atob(e.comparison.glb), (W) => W.charCodeAt(0)).buffer, "") : H.loadAsync(t)).then((W) => {
      if (L !== w.generation) {
        Me(W.scene);
        return;
      }
      const X = m3(W.scene, w.plane, Ue);
      if (w.loaded = L, w.loadedUrl = t ?? void 0, !X.children.length) {
        I(), Me(X), w.cut.detach(), $i(w, [], null, null), Dn(w, M.current.section);
        return;
      }
      af(w);
      const se = w.part;
      se && w.ghost && se.remove(w.ghost), w.ghost && X.add(w.ghost), $s(X, js(M.current)), M.current.comparison && hf(X, M.current.comparison.layer), w.hardware = M.current.hardware ?? !0, M.current.seeThrough && Ns(X, !0), w.root.add(X, w.rims), w.part = X, w.localBox = D4(X), zi(w, null), on(w, null);
      const he = v3(X);
      w.pieces = he.length, Bs(w, X, M.current.hiddenPieces ?? []), lf(w, M.current.camera), Is(w, M.current.explode ?? 0, M.current.up), w.posed = "", Vs(w, M.current.playback, { ...M.current, section: null }), io(w, M.current.playback, M.current.trail), M.current.onPieces?.(he), re((N) => N + 1), Cn(w, M.current.bed), ff(w, M.current.purge, A), P.current = M.current.camera ?? null, zi(w, M.current.change), w.cut.detach(), Dn(w, M.current.section), zs(w, M.current), $i(w, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges);
      const ge = w.sketch;
      Os(w, M.current.sketch, null);
      const He = se && ge ? new xe().add(se, ge) : se ?? ge;
      He && (w.root.add(He), Fs(w, He, X, !!M.current.instantSwap));
      const { inside: ye } = M.current;
      ye && ye !== "soon" ? uf(w, ye) : ro(w), M.current.follow && (of(w, !0), sf(w, M.current.follow, M.current.onTurned)), w.render();
    }).catch((W) => {
      if (L !== w.generation) return;
      zi(w, M.current.change), M.current.comparison?.failed();
      const X = w.sketch;
      Os(w, M.current.sketch, null), Fs(w, X, w.sketch, !0), w.render(), console.warn(`ViewerIsland: could not load ${t}`, W);
    });
  }, [t, e.comparison?.glb]), z(() => {
    const w = T.current;
    !w || !e.comparison || (hf(w.part, e.comparison.layer), w.render());
  }, [e.comparison?.layer]), z(() => {
    const w = T.current;
    if (!w) return;
    const { sketch: L } = M.current;
    if (t && w.loaded !== w.generation || !L && !w.sketch) return;
    Gi(w);
    const I = w.sketch;
    Os(w, L, M.current.camera), w.part || Cn(w, M.current.bed), Fs(w, I, w.sketch, !1), w.render();
  }, [e.sketch?.id]);
  const fe = JSON.stringify(e.change ?? null);
  z(() => {
    const w = T.current;
    !w || t && w.loaded !== w.generation || !e.change && !w.change || (zi(w, e.change), w.render());
  }, [fe]);
  const ce = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const w = T.current;
    if (!w || !w.controls) return;
    const L = ++w.targetGeneration;
    if (w.ghost && (w.ghost.parent?.remove(w.ghost), w.ghost.geometry.dispose(), w.ghost.material.dispose(), w.ghost = null), !n) {
      w.render();
      return;
    }
    new Nc().loadAsync(n).then((I) => {
      if (L !== w.targetGeneration) {
        Me(I.scene);
        return;
      }
      const H = b4(I.scene);
      if (!H) return;
      H.attributes.normal || H.computeVertexNormals();
      const Y = new ae(
        H,
        new jn({
          color: Ue.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: vt,
          clippingPlanes: [w.plane]
        })
      );
      Y.name = "target";
      const W = ce.split(",").map(Number);
      Y.position.set(W[0], W[1], W[2]), w.ghost = Y, w.part?.add(Y), w.render();
    }).catch(() => {
    });
  }, [n, ce]), Je(() => {
    const w = T.current;
    w && zs(w, M.current);
  }, [t, e.holes, e.activeSize]), Je(() => {
    E.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Ut = e.follow?.id;
  Je(() => {
    const w = T.current;
    w && of(w, !!Ut);
  }, [Ut]);
  const yt = V(e.posedBy);
  Je(() => {
    const w = T.current;
    if (!w) return;
    const L = w.loadedUrl === t ? e.playback : void 0, I = yt.current !== e.posedBy;
    I && !yt.current && (w.recut = w.cut.keep()), I && !e.posedBy && (w.recut?.(), w.recut = null), yt.current = e.posedBy, Vs(w, L, I ? { ...M.current, section: null } : M.current), io(w, L, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Je(() => {
    const w = T.current;
    w && l0(w, e.measurement);
  }, [e.measurement]), Je(() => {
    const w = T.current;
    w && c0(w, e.selected);
  }, [e.selected]), z(() => {
    const w = T.current;
    w && !e.measuring && En(w, null);
  }, [e.measuring]), z(() => {
    const w = T.current;
    !w || w.loaded !== w.generation || $i(w, r ?? [], s, o);
  }, [r, s, o]), z(() => {
    const w = T.current;
    w && ($s(w.part, g), w.render());
  }, [g]), z(() => T.current?.render(!0), [e.motionHandles]), z(() => {
    const w = T.current;
    w && (w.hardware = e.hardware ?? !0, Ei(w), w.render());
  }, [e.hardware]), z(() => {
    const w = T.current;
    w && (w.floorGrid = e.floorGrid ?? !0, w.openFloor = !!e.openFloor, w.keptClear = e.keptClear, w.tower = e.tower, w.floorGrid || Fa(w), Cn(w, a), cf(w), w.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const qn = !!e.seeThrough;
  z(() => {
    const w = T.current;
    w?.part && (Gi(w), Ns(w.part, qn), w.render());
  }, [qn]);
  const xn = typeof e.inside == "string" ? e.inside : e.inside?.id;
  z(() => {
    const w = T.current;
    if (!w || t && w.loaded !== w.generation) return;
    const { inside: L } = M.current;
    if (L && L !== "soon") return uf(w, L);
    if (!(!w.controls || !w.inside && !w.outside)) {
      if (ro(w), w.part && (Ns(w.part, !!M.current.seeThrough), Bs(w, w.part, M.current.hiddenPieces ?? []), $s(w.part, js(M.current))), w.outside && !L) {
        const I = Un(w);
        w.quiet = !0, w.camera.position.copy(w.outside.position), w.controls.target.copy(w.outside.target), w.controls.update(), w.quiet = !1, w.outside = null, xi(w, I);
      }
      w.render();
    }
  }, [xn]);
  const At = V(d);
  z(() => {
    const w = T.current, L = At.current;
    At.current = d, !(!w || d === void 0 || d === L || w.before) && N4(w);
  }, [d]), z(() => {
    const w = T.current;
    w && ff(w, f, A);
  }, [f, a?.[0], a?.[1]]), z(() => {
    let w = null;
    const L = () => {
      x(!0), w && clearTimeout(w), w = setTimeout(() => x(!1), h4);
    };
    return window.addEventListener("nurb:gridfinity", L), () => {
      window.removeEventListener("nurb:gridfinity", L), w && clearTimeout(w);
    };
  }, []), z(() => {
    const w = T.current;
    w && (w.pitch = b ? f4 : Jd, Cn(w, M.current.bed), w.render());
  }, [b]);
  const Di = (l ?? [0, 0, 1]).join(",");
  z(() => {
    const w = T.current;
    if (!w) return;
    const L = new D(...Di.split(",").map(Number)).normalize();
    w.root.quaternion.setFromUnitVectors(L, new D(0, 0, 1)), w.root.updateMatrixWorld(!0), w.part && (lf(w, M.current.camera), Is(w, w.explode, M.current.up), Cn(w, M.current.bed), Dn(w, M.current.section), zs(w, M.current), $i(w, M.current.findings ?? [], M.current.highlight, M.current.sharpEdges)), w.render();
  }, [Di]), z(() => {
    const w = T.current;
    if (w) {
      w.measured.length && w.explode !== (p ?? 0) && M.current.onMeasure?.(null), Is(w, p ?? 0, M.current.up), !p && w.loadedUrl === t && Vs(w, M.current.playback, { ...M.current, section: null });
      for (const L of w.picks.children) L.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), z(() => {
    const w = T.current;
    w && Dn(w, c);
  }, [c]);
  const Zo = e.screen ? JSON.stringify(e.screen) : null;
  z(() => {
    const w = T.current, L = Zo && w?.part ? _M(w.part, JSON.parse(Zo)) : null;
    if (!(!w || !L))
      return w.render(!0), () => {
        L(), T.current === w && w.render(!0);
      };
  }, [Zo, Q]);
  const wn = e.flow ?? null;
  z(() => {
    const w = T.current, L = wn && w?.part ? $M(w.part, wn) : null;
    if (!w || !L || !wn) return;
    let I = 0;
    const H = performance.now(), Y = Gn(), W = () => {
      L(Y ? 1.01 : Math.min((performance.now() - H) / (wn.seconds * 1e3), 1) * 1.01), w.render(), !Y && performance.now() - H < wn.seconds * 1e3 && (I = requestAnimationFrame(W));
    };
    W();
    const X = setTimeout(() => {
      L(0), w.render();
    }, wn.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(I), clearTimeout(X), L(0), T.current === w && w.render();
    };
  }, [wn?.key]);
  const G0 = (e.hiddenPieces ?? []).join(",");
  z(() => {
    const w = T.current;
    w?.part && (Bs(w, w.part, M.current.hiddenPieces ?? []), Dn(w, M.current.section));
  }, [G0]), z(() => {
    const w = T.current;
    w && sf(w, M.current.follow, M.current.onTurned);
  }, [Ut]), Je(() => {
    const w = T.current;
    w && (pf(w, e.piece?.index, B.current), w.render());
  }, [e.piece]);
  const hc = !!e.onPick || !!e.measuring;
  z(() => {
    const w = T.current;
    w && hc && on(w, null);
  }, [hc]), z(() => {
    const w = T.current;
    if (!w || !(w.part || w.sketch) || !u || w4(u, P.current) || (P.current = u, w.before)) return;
    w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !0;
    const L = rc(w, u, w.box);
    w.quiet = !1, L && w.render();
  }, [u]);
  function q0(w) {
    const L = T.current;
    if (!(!L?.controls || !(L.part || L.sketch))) {
      if (L.nudgeRaf && cancelAnimationFrame(L.nudgeRaf), L.nudgeRaf = 0, L.quiet = !1, L.controls.stopMotion(), Qi(L), w === "home")
        u0(L);
      else {
        const I = L.camera.position.distanceTo(L.controls.target);
        L.box.getCenter(L.controls.target), L.camera.position.fromArray(w), w[0] === 0 && w[1] === 0 && (L.camera.position.y = -1e-6), L.camera.position.setLength(I).add(L.controls.target), L.controls.update();
      }
      Oa(L);
    }
  }
  function K0(w) {
    const L = T.current;
    if (!L?.controls || !L.part) return;
    const I = { position: L.camera.position.clone(), target: L.controls.target.clone() };
    L.controls.stopMotion(), Qi(L);
    const { position: H, target: Y } = r0(w, L.part, L.camera);
    L.quiet = !0, L.camera.position.copy(H), L.controls.target.copy(Y), L.controls.update(), L.quiet = !1, L.touched = !0, L.before && (L.before = null, M.current.onTurned?.()), xi(L, I, () => {
      De(w.name), L.report();
    }), L.render(!0);
  }
  function pc() {
    const w = T.current;
    w?.before && (w.nudgeRaf && cancelAnimationFrame(w.nudgeRaf), w.nudgeRaf = 0, w.quiet = !1, w.before = null, M.current.onTurned?.());
  }
  const Li = (w, L) => {
    const I = k.current?.getBoundingClientRect();
    if (!I?.width || !I.height) return null;
    const H = new Rg();
    return H.setFromCamera(
      new kt((w.clientX - I.left) / I.width * 2 - 1, -((w.clientY - I.top) / I.height) * 2 + 1),
      L.camera
    ), H;
  };
  function Ar(w, L, I, H = !1, Y = I) {
    const W = (w.part?.children ?? []).filter((N) => N.isMesh && N.visible), X = (N) => !w.cut.on || w.plane.distanceToPoint(N.point) >= 0, se = L.intersectObjects(W.filter((N) => !bt(N.name)), !1).find(X), he = Y ? L.intersectObjects(W.filter((N) => N.name === "context"), !1).find(X) : void 0, ge = he && (!se || he.distance < se.distance) ? he : se, He = (N) => 2 * Math.tan(Pe.degToRad(w.camera.fov / 2)) * N / (w.free.height || w.lastH || 1);
    if (w.part && !w.cut.on) {
      const N = Y3(L.ray.clone().applyMatrix4(w.part.matrixWorld.clone().invert()), W.filter((sn) => !bt(sn.name)));
      if (N && (!ge || ge.distance > N.far && N.found.feature.across < He(N.far) * 40)) return N.found;
    }
    if (!ge?.face || ge.faceIndex == null) return null;
    const ye = He(w.camera.position.distanceTo(ge.point));
    return cr(ge.object, ge.faceIndex, ge.object.worldToLocal(ge.point.clone()), ge.face.normal, I ? ye * (H ? 14 : 7) : 0, ge === se ? "part" : "object");
  }
  function mc(w, L, I) {
    const H = I ?? Ar(w, L, !1, !1, !0);
    if (!H) return null;
    const Y = H.feature.on === "object" || ["spot", "curved"].includes(H.feature.kind), W = Y ? K3(H) : H, X = Y ? [W] : X3(W, w.part.children.filter((he) => he.isMesh && !bt(he.name))), se = `${W.mesh.uuid}:${W.shape.slice(0, 9).join()}`;
    return w.chosen = { id: se, found: X }, { ...W.feature, id: se, count: X.length };
  }
  function Y0(w, L, I) {
    if (Ar(w, L, !1)?.feature.kind === "hole") return null;
    const H = (w.part?.children ?? []).filter((se) => se.isMesh && se.visible && !bt(se.name)), Y = (w.part?.children ?? []).filter((se) => se.isMesh && se.visible && se.name === "context"), W = L.intersectObjects([...H, ...Y], !1).find((se) => !w.cut.on || w.plane.distanceToPoint(se.point) >= 0);
    if (!W?.face || W.faceIndex == null || W.object.name === "context") return null;
    const X = 2 * Math.tan(Pe.degToRad(w.camera.fov / 2)) * w.camera.position.distanceTo(W.point) / (w.free.height || w.lastH || 1);
    return aM(H, W.object, W.faceIndex, W.object.worldToLocal(W.point.clone()), W.face.normal, X * (I ? 14 : 7));
  }
  function gc(w, L) {
    const I = (w.part?.children ?? []).filter((W) => W.isMesh && W.visible && !bt(W.name)), H = L.intersectObjects(I, !1)[0];
    if (!H?.face) return;
    const Y = H.object.userData.piece?.index;
    return cM(I.filter((W) => W.userData.piece?.index === Y), {
      mesh: H.object,
      point: H.object.worldToLocal(H.point.clone()),
      normal: H.face.normal
    });
  }
  function yc(w, L) {
    const I = M.current.playback;
    if (!I || !L || !w.part || w.loadedUrl !== t || w.loaded !== w.generation) return;
    const H = L.intersectObjects(w.part.children.filter((X) => X.visible && X.isMesh), !1).find((X) => !w.cut.on || w.plane.distanceToPoint(X.point) >= 0), Y = H?.object.userData.piece;
    if (!H || !Y) return;
    const W = I.tracks.findIndex((X) => X.pieces.includes(Y.index));
    if (W >= 0) return { index: W, piece: Y, point: H.point };
  }
  const on = (w, L, I, H = "") => {
    const Y = te.current, W = k.current?.getBoundingClientRect();
    if (Y && W && L && I) {
      Y.textContent = dt(L) + H;
      const X = Math.min(I.clientX - W.left + 14, W.width - Y.offsetWidth - 8), se = Math.min(I.clientY - W.top + 14, W.height - Y.offsetHeight - 8);
      Y.style.transform = `translate(${X}px, ${se}px)`, Y.style.visibility = "visible";
    } else Y && (Y.style.visibility = "hidden");
    k.current && (k.current.style.cursor = L ? "pointer" : ""), !(L === w.lit || !w.part) && (w.lit = L, P3(w.part, L), w.render(!0));
  };
  return /* @__PURE__ */ S(
    "div",
    {
      ref: k,
      className: G("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onPointerDown: (w) => {
        const L = T.current, I = M.current.playback;
        if (E.current = null, C.current = w.isPrimary === !1 || L?.controls?.enabled === !1 ? null : [w.clientX, w.clientY], !C.current || !I || !L?.part || w.target !== L.renderer?.domElement || w.button !== 0 || w.shiftKey || w.ctrlKey || w.metaKey) return;
        const H = yc(L, Li(w, L));
        if (!H) return;
        L.controls?.stopMotion();
        const Y = I.tracks[H.index], { width: W, height: X } = w.currentTarget.getBoundingClientRect();
        E.current = {
          id: w.pointerId,
          origin: new kt(w.clientX, w.clientY),
          index: H.index,
          active: !1,
          start: Y === I.track ? I.frame : Y.positions.indexOf(Y.at),
          path: j3(Y, H.piece.index, H.point, L.part, L.camera, W, X)
        };
      },
      onLostPointerCapture: () => {
        E.current = null;
      },
      onPointerCancel: () => {
        E.current = C.current = null;
      },
      onPointerMove: (w) => {
        const L = T.current, I = E.current, { onPiece: H, onPick: Y, playback: W } = M.current;
        if (I && W && I.id === w.pointerId) {
          const he = new kt(w.clientX, w.clientY).sub(I.origin);
          if (!I.active) {
            if (he.length() <= 5) return w.stopPropagation();
            if (C.current = null, L && on(L, null), Math.abs(he.cross(I.path)) > Math.abs(he.dot(I.path))) {
              E.current = null;
              return;
            }
            I.active = !0, w.currentTarget.style.cursor = "grabbing";
          }
          w.stopPropagation();
          const ge = W.tracks[I.index], He = ge.positions.length - 1, ye = Math.round(he.dot(I.path) / I.path.lengthSq() * He);
          pc(), W.seek(ge, Math.max(0, Math.min(He, I.start + ye)), !0);
          return;
        }
        if (M.current.onSide) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const he = Li(w, L);
          return En(L, he && gc(L, he) || null);
        }
        if (M.current.measuring) {
          if (!L?.part || w.buttons || w.target !== L.renderer?.domElement) return;
          const he = Li(w, L);
          return En(L, he && Ar(L, he, !0));
        }
        if (!L?.part || !L.pieces || !H && !W || Y || w.buttons) return;
        const X = Li(w, L), se = yc(L, X);
        se ? (on(L, se.piece.part || null, w, " · Drag to move"), w.currentTarget.style.cursor = "grab") : on(L, X && H && Cd(L.part, X, L.plane, L.cut.on)?.part || null, w);
      },
      onPointerLeave: () => {
        const w = T.current;
        w && (on(w, null), En(w, null));
      },
      onPointerUp: (w) => {
        E.current && (w.currentTarget.style.cursor = ""), E.current = null;
        const L = C.current;
        C.current = null;
        const I = T.current, { onHighlight: H, onPick: Y, onPiece: W, measuring: X, onMeasure: se, onSelect: he, onSide: ge, onHand: He } = M.current;
        if (!L || !I || !H && !Y && !W && !X && !he && !ge || Math.hypot(w.clientX - L[0], w.clientY - L[1]) > 5) return;
        const ye = Li(w, I);
        if (!ye) return;
        if (ge) {
          if (w.button !== 0 || I.loaded !== I.generation) return;
          const Be = gc(I, ye);
          return Be === void 0 ? void 0 : (En(I, null), ge(Be && { normal: Be.feature.normal, piece: Be.feature.piece }));
        }
        if (X) {
          if (w.button !== 0 || I.loaded !== I.generation) return;
          const Be = Ar(I, ye, !0, w.pointerType === "touch");
          if (!Be) return;
          I.measured = I.measured.length === 1 ? [I.measured[0], Be] : [Be], En(I, null), se?.(nM(I.measured[0], I.measured[1], I.explode > 0 || I.previewing));
          return;
        }
        if (Y) {
          if (w.button !== 0 || I.loaded !== I.generation) return;
          const Be = (I.part?.children ?? []).filter((Ge) => Ge.isMesh && Ge.visible), Ii = (Ge) => !I.cut.on || I.plane.distanceToPoint(Ge.point) >= 0, Vi = ye.intersectObjects(Be.filter((Ge) => !bt(Ge.name)), !1).find(Ii), bn = Vi ?? ye.intersectObjects(Be.filter((Ge) => Ge.name === "context"), !1).find(Ii);
          if (bn?.face) {
            const Ge = bn.object.worldToLocal(bn.point.clone()), vn = bn.face.normal;
            Y({ point: [Ge.x, Ge.y, Ge.z], normal: [vn.x, vn.y, vn.z], on: Vi ? "part" : "object" });
          }
          return;
        }
        const N = I.marks.visible ? ye.intersectObjects(I.glows, !1).find((Be) => !I.cut.on || I.plane.distanceToPoint(Be.point) >= 0) : void 0, it = w.shiftKey;
        if (N && !it) {
          H?.(N.object.userData.finding);
          return;
        }
        const sn = W && I.part ? Cd(I.part, ye, I.plane, I.cut.on) : null, an = He && w.button === 0 && I.loaded === I.generation ? Y0(I, ye, w.pointerType === "touch") : null;
        He?.(!it && an?.spot || null, sn);
        const Ri = an?.spot.kind === "round" ? an.found : void 0;
        if (sn && W && !it) {
          on(I, null), W(sn, I.loaded === I.generation ? mc(I, ye, Ri) : null);
          return;
        }
        if (W?.(null), he && w.button === 0 && I.loaded === I.generation) {
          const Be = mc(I, ye, Ri);
          (Be || !it) && he(Be, it);
        }
        H?.(null);
      },
      children: [
        gt.map((w, L) => /* @__PURE__ */ h(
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
        rn.some((w) => w.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: rn.map((w, L) => /* @__PURE__ */ S("g", { ref: (I) => {
          ne.current[L] = I;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, w.key)) }) : null,
        rn.map((w, L) => /* @__PURE__ */ h(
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
            children: w.node
          },
          w.key
        )),
        e.rulers?.length ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: e.rulers.map((w, L) => /* @__PURE__ */ S("g", { ref: (I) => {
          _t.current[L] = I;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, w.key)) }) : null,
        e.rulers?.map((w, L) => /* @__PURE__ */ h("div", { ref: (I) => {
          mt.current[L] = I;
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
        Qe.map(({ text: w }, L) => /* @__PURE__ */ h(
          "div",
          {
            ref: (I) => {
              Rt.current[L] = I;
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
            ref: (I) => {
              j.current[L] = I;
            },
            track: w,
            frame: w === e.playback.track ? e.playback.frame : w.positions.indexOf(w.at),
            path: () => T.current ? a0(T.current, w) : [],
            onSeek: (I) => {
              pc(), M.current.playback?.seek(w, I, !0);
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
              const w = T.current;
              return w ? w.cut.handle(w.camera, w.lastW, w.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ h(
          "div",
          {
            ref: te,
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
                  at: $e,
                  onView: K0,
                  onSave: e.onSaveView && t ? async (w) => {
                    const L = T.current;
                    !L?.controls || !L.part || (await e.onSaveView?.(d4(w, L.part, L.camera, L.controls.target)), De(w));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (w) => {
                    await e.onRemoveView?.(w), De(null);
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
const Ln = [
  { smooth: !0, thin: !1, plain: !1, shadow: !0, pixels: 1 / 0 },
  { smooth: !1, thin: !0, plain: !1, shadow: !0, pixels: 13e5 },
  { smooth: !1, thin: !0, plain: !0, shadow: !1, pixels: 6e5 }
], [f0, B4] = [40, 120], j4 = /swiftshader|llvmpipe|softpipe|basic render|software/i;
let zr;
function W4() {
  if (zr !== void 0) return zr;
  const e = document.createElement("canvas").getContext("webgl2"), t = e?.getExtension("WEBGL_debug_renderer_info");
  return zr = !!t && j4.test(String(e.getParameter(t.UNMASKED_RENDERER_WEBGL))), e?.getExtension("WEBGL_lose_context")?.loseContext(), zr;
}
let mf = 0;
const gf = /* @__PURE__ */ new Map();
async function _4(e, t) {
  const n = gf.get(e);
  if (n !== void 0) return Ln[n];
  const i = Ln.length - 1;
  for (let r = W4() ? i : mf; r <= i; r++) {
    const s = await t(Ln[r]);
    if (s === null) return Ln[r];
    if (!(s > (r < i ? f0 : B4)))
      return mf = r, gf.set(e, r), Ln[r];
  }
  return null;
}
const me = (e) => new D(e[0], e[1], e[2]);
function h0(e, t, n, i) {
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
const Ft = h0(0.65, 0, 0.35, 1), ri = h0(0.23, 1, 0.32, 1), Ws = (e) => e, ie = (e, t, n) => Pe.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class U4 {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = me(t.about), this.rows = t.way.map(({ off: o, turn: a, give: l }) => ({ off: me(o), turn: a ? new Pt().setFromAxisAngle(me(a).normalize(), a[3]) : new Pt(), give: l ?? 0 }));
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
    return r.pitch ? u.setFromAxisAngle(this.axis, 2 * Math.PI * Math.min(c.dot(this.axis), r.threaded ?? 0) / r.pitch) : r.kind === "screw" && r.held && u.setFromAxisAngle(this.axis, Math.min(c.length() / r.held, 1) * 6 * Math.PI), { off: c, turn: u, give: Pe.lerp(o.give, a.give, l) };
  }
  /** When it is where: each stretch eased by itself, and the last bit by what holds it. */
  plan(t) {
    const n = [];
    let i = 0;
    const r = (f, p, m, g = Ft) => {
      n.push({ t0: i, t1: i += m, from: f, to: p, ease: g });
    }, s = (f) => Pe.clamp(0.55 + 0.9 * f / t, 0.55, 1.35), { kind: o, held: a, threaded: l } = this.part, { rows: c, at: u, stops: d } = this;
    for (let f = 1; f < d.length; f++) {
      const [p, m] = [d[f - 1], d[f]];
      f > 1 && (i += 0.14);
      const g = Math.max(p, m - Math.max(a ?? 0, 0.03 * t));
      if (f < d.length - 1) r(p, m, s(m - p));
      else if (o === "screw")
        r(p, g, 0.4), i += 0.04, r(g, m, 1.3, Ws);
      else if (o === "thread") {
        const y = Math.max(p, m - (l ?? 0));
        r(p, y, 0.7), i += 0.08, r(y, m, 1.6);
      } else if (o === "heat")
        r(p, g, 0.5), i += 0.2, r(g, m, 1.3, Ws);
      else if (o === "snap" && c.some((y) => y.give)) {
        const y = c.flatMap((v, k) => v.give ? [k] : []), [x, b] = [Math.max(p, u[Math.max(y[0] - 1, 0)]), u[Math.min(y[y.length - 1] + 1, u.length - 1)]];
        r(p, x, s(x - p)), i += 0.1, r(x, b, 0.75, Ws), r(b, m, 0.16, ri);
      } else o === "press" ? (r(p, g, s(g - p)), i += 0.14, r(g, m, 0.45)) : r(p, m, s(m - p));
    }
    return { legs: n, seconds: i || (o === "there" ? 0.9 : 0.5) };
  }
}
function H4(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Pe.lerp(r.from, r.to, r.ease(ie(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const G4 = (e) => {
  const [t, n] = [me(e.along), me(e.out)];
  return { ...e, at: me(e.at), along: t, out: n, side: new D().crossVectors(t, n) };
};
function q4(e, t, n) {
  const i = new D();
  for (const r of t) {
    i.copy(e).sub(r.at);
    const [s, o] = [r.deep * n, i.dot(r.along)];
    if (r.kind === "ring") {
      i.addScaledVector(r.along, -o);
      const u = i.length();
      Math.abs(u - r.long / 2) < 5 && e.addScaledVector(i, s * Pe.clamp(1 - o / r.reach, 0, 1.3) / Math.max(u, 1e-9));
      continue;
    }
    const [a, l] = [i.dot(r.out), i.dot(r.side)];
    if (!(a > -r.thick - 0.06 && a < r.deep + 0.2 && Math.abs(l) < r.wide / 2 + 0.3)) continue;
    let c;
    if (r.kind === "bow") c = (1 - Math.min(Math.abs(o) / (r.long / 2), 1) ** 2) ** 2;
    else {
      if (o >= r.long * 1.5) continue;
      {
        const u = Pe.clamp(o / r.long, 0, 1);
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
  const n = ({ box: s }) => me(s[0]).add(me(s[1])).multiplyScalar(0.5), i = ({ box: s }) => Math.max(me(s[0]).distanceTo(me(s[1])) / 2, 1e-6), r = Math.acos(Pe.clamp(me(e.toward).normalize().dot(me(t.toward).normalize()), -1, 1));
  return Pe.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
const Y4 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), X4 = 4, Lo = ["screw", "heat"];
function Z4(e, t) {
  const n = e.looks.flatMap((u, d) => {
    const f = e.parts.filter(({ part: p }) => p.group === d).map((p) => ({ ...p, box: u.box }));
    return f.length ? [{ look: u, items: f }] : [];
  }), i = ({ look: u }) => me(u.toward).normalize(), r = (u, d) => u.items[0].part.kind === d.items[0].part.kind && u.items[0].part.name === d.items[0].part.name && u.look.over === d.look.over, s = (u) => {
    const d = u.map((m) => u.filter((g) => i(m).dot(i(g)) > 0.9).length), { look: f } = u[d.indexOf(Math.max(...d))], p = (m, g) => [0, 1, 2].map((y) => g(...u.map((x) => x.look.box[m][y])));
    return { look: { ...f, box: [p(0, Math.min), p(1, Math.max)], pale: [...new Set(u.flatMap((m) => m.look.pale ?? []))] }, items: u.flatMap(({ items: m }) => m) };
  }, o = [];
  for (let u = 0; u < n.length; ) {
    let d = u + 1;
    for (; d < n.length && r(n[u], n[d]); ) d++;
    if (d - u <= X4) for (d = u + 1; d < n.length && r(n[u], n[d]) && i(n[u]).dot(i(n[d])) > 0.9; ) d++;
    o.push(d - u > 1 ? s(n.slice(u, d)) : n[u]), u = d;
  }
  if (!t) return o;
  const a = o.filter(({ items: u }) => u.every(({ part: d }) => Lo.includes(d.kind))), l = o[o.indexOf(a[0]) - 1];
  if (!a.length || a.length < 2 && (!l || l.look.over === a[0].look.over)) return o;
  const c = a.filter((u) => !l || u.look.over === l.look.over).sort((u, d) => d.items.length - u.items.length)[0];
  return c ? o.flatMap((u) => u === c ? [{ look: u.look, items: [...u.items, ...a.filter((d) => d !== c).flatMap(({ items: d }) => d)] }] : a.includes(u) ? [] : [u]) : o.flatMap((u) => u === l ? [{ look: u.look, items: [...u.items, ...a.flatMap(({ items: d }) => d.map((f) => ({ ...f, later: !0 })))] }] : a.includes(u) ? [] : [u]);
}
const oo = 0.7, p0 = 0.3;
function Q4(e, t, n, i, r = !1) {
  let s = 0;
  const o = [];
  return Z4(e, r).forEach(({ look: a, items: l }, c) => {
    const u = s, d = K4(n, a);
    n = a;
    const f = l.some(({ part: k }) => k.glue?.length) ? [u + d * 0.8, u + d * 0.8 + 0.6] : null, p = f ? f[1] + (i ? 0.2 : 1.2) : u + d + (i ? 0.2 : 0.5), m = new Set(l.filter(({ later: k }) => !k).map(({ part: k }) => k.group)).size > 1, y = m || l.length > 1 && ["screw", "heat", "press"].includes(l[0].part.kind) && !(e.first && c === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / l.length) : 0, x = [];
    let b = 0;
    const v = l.map(({ part: k, way: T, box: E, later: C }, P) => {
      const { legs: M, seconds: A } = T.plan(t), R = Math.max(p + P * (C ? 0.04 : y), C ? b + 0.1 : 0, ...x.filter((O) => O.group !== k.group && !Y4(O.box, E)).map(({ end: O }) => O));
      return x.push({ box: E, group: k.group, end: R + A }), C || (b = Math.max(b, R + A)), { part: k, way: T, legs: M, shown: Math.max(u + d * (e.first && c === 0 ? 0.4 : 0.7) + P * Math.min(y, 0.06), m || C ? R - 0.4 : 0), start: R, end: R + A };
    });
    s = Math.max(...v.map(({ end: k }) => k)) + (i ? 0.1 : 0.3), o.push({ look: a, from: u, until: s, travel: d, items: v, glue: f });
  }), { phases: o, seconds: s + (i ? 0.1 : oo + p0) };
}
const [m0, oi, za] = [30, 1.1, 4.2], J4 = 1.15, e6 = 0.9, yf = 28;
function g0(e, t = m0 - oi - za) {
  const n = (l) => l.reduce((c, u) => c + u, 0), i = e.map((l) => l / J4);
  if (n(i) <= t) return i;
  const r = Math.min(e6, t / e.length * 0.8), s = (l) => i.map((c) => Math.min(c, Math.max(r, l * c ** 0.6)));
  let [o, a] = [0, 100];
  for (let l = 0; l < 40; l++) {
    const c = (o + a) / 2;
    n(s(c)) > t ? a = c : o = c;
  }
  return s(o);
}
function t6(e) {
  const t = e.parts.map(({ part: o }) => o).filter(({ kind: o }) => !Lo.includes(o)), n = t.filter(({ kind: o }) => o !== "stick"), i = [...new Set((n.length ? n : t).map(({ name: o }) => o.split(/[,(]/)[0].trim()))].filter((o) => o && o.length <= yf && !/^Piece [A-Z]{1,2}$/.test(o)), r = i.join(" and ");
  return (i.length > 2 ? "" : r.length > yf ? i[0] : r).replace(/^./, (o) => o.toUpperCase());
}
const $r = Math.tan(Pe.degToRad(12)), n6 = Math.tan(Pe.degToRad(0.75)), xf = 0.3, wf = 0.45, _s = 2.2, i6 = 0.5, [so, ao, r6, o6] = [1.1, 4.2, 39, 60], s6 = 1.3, a6 = 1.6, l6 = [0.589, -0.631, 0.505], { lerp: si, clamp: Rn } = Pe, bf = /* @__PURE__ */ new WeakMap();
function c6(e) {
  const t = bf.get(e);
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
  return bf.set(e, s), s;
}
function Br(e, t, n, i = 0) {
  const r = new Pt().slerpQuaternions(new Pt(), new Pt().setFromUnitVectors(e.dir, t.dir), n), s = (c) => si(e.room[c], t.room[c], n), o = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (o * t.room.width), l = Rn(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / o))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: si(e.over, t.over, n),
    low: si(e.low, t.low, n),
    lens: si(e.lens, t.lens, n),
    scale: Math.exp(si(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: s("left"), top: s("top"), width: s("width"), height: s("height") }
  };
}
function u6(e) {
  const t = () => e.film.map((a) => e.timeline(a, !0).seconds), n = Rn(e.film.length * s6, r6 - so - ao, o6 - so - ao);
  t().reduce((a, l) => a + l, 0) / n > a6 && e.shorten();
  const i = t(), r = g0(i, n);
  let s = so;
  const o = r.map((a) => {
    const l = s;
    return s += a, l;
  });
  return { rates: i.map((a, l) => a / r[l]), marks: o, end: s, seconds: s + ao };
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
class d6 {
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r, s = Ln[0], o = Math.min(window.devicePixelRatio || 1, 2)) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.grade = s, this.sharp = o, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new fo(), this.lens = new eh(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.room = null, this.onLost = () => this.heard.lost(), this.frame = (c) => {
      this.raf = 0;
      const u = this.last ? Math.min((c - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = c, this.advance(u)) {
        const m = performance.now();
        this.draw(), this.spent.push(performance.now() - m), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: d, paused: f, mode: p } = this.state;
      p !== "off" && !this.raf && (d && !f || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
    }, this.film = u6(i), i.draw(s), this.renderer = e0(s.smooth), this.renderer.setClearColor(0, 0);
    const a = this.renderer.domElement;
    a.className = "block h-full w-full", a.addEventListener("webglcontextlost", this.onLost), t.appendChild(a), t.__nurbSteps = this, this.studio = new Jm(this.scene, i.dark), this.studio.furnish(this.renderer, !s.plain), this.studio.simple(this.renderer, s), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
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
      if (t.deleteSync(s), i && (n = Math.min(n, performance.now() - r)), n <= f0) break;
    }
    return this.posed = !1, this.eye = null, document.hidden ? null : n;
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.domElement.style.opacity = "", this.renderer.setClearColor(0, 1), t0(this.renderer);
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
    this.at = Rn(t, 0, this.film.seconds), this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds });
  }
  hold(t) {
    this.say({ paused: t });
  }
  /** One moment of the film for a video, without a clock. The eye takes in all that is there, and not only what moves. `draws` is false for whoever only measures. */
  still(t, n, i = !0) {
    this.room = n, this.at = Rn(t, 0, this.film.seconds), this.state = { ...this.state, mode: "film", playing: !0, paused: !0, beat: this.beatAt(this.at) }, this.posed = !1, i ? this.draw() : this.aim();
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
      if (!(!(l instanceof ae) || "isInstancedMesh" in l || !l.visible || l.material.opacity < 0.05))
        for (const c of c6(l.geometry))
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
    const o = Rn(r.zoom * t, 0.5, 12), a = o / r.zoom, [l, c] = [s.room.left + s.room.width / 2, s.room.top + s.room.height / 2];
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
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? xf : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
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
      return i.t += t, i.t < wf ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: s, mode: o, seen: a } = this.state;
    if (!r || s) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (o === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
    return this.t += t * (o === "step" && a > 1 ? i6 : 1), this.t > (o === "step" ? this.thing.timeline(this.step, !1).seconds : _s) && this.say({ playing: !1, seen: a + 1 }), !0;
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
    const s = this.live(), o = Array.from({ length: 8 }, (g, y) => this.onTable(new D(n[y & 1][0], n[y >> 1 & 1][1], n[y >> 2 & 1][2]), i ? 1 : 0, r)), a = o.reduce((g, y) => g.add(y), new D()).multiplyScalar(1 / 8), l = me(t).normalize(), c = new D(-l.y, l.x, 0).normalize(), u = new D().crossVectors(l, c), d = this.host.clientHeight || 1, [f, p] = [$r * s.width / d, $r * s.height / d];
    let m = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, p)));
    for (const g of o)
      g.sub(a), m = Math.max(m, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / p) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * m * $r / d, room: s };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: l6, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
  }
  seenAs({ eye: t, room: n }) {
    const i = this.thing.box.min.z;
    return { dir: me(t.toward).normalize(), at: this.onTable(me(t.middle), 0, i), over: 0, low: i, lens: 0, scale: t.tall / n.height, room: n };
  }
  through(t, n, i, r) {
    let [s, o] = [r, r];
    const a = this.thing.timeline(t, i), l = this.whole().scale;
    for (const c of a.phases) {
      const u = Ft(ie(n, c.from, c.from + c.travel));
      if (u <= 0) break;
      const d = this.seen(this.taken(t, c.look), this.thing.stood(t, a, c));
      s = u < 1 ? Br(o, d, u, l) : d, o = d;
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
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return Br(this.from, n.to, Ft(ie(n.t, 0, wf)));
    const s = (a) => ({ all: new Set(t.after(a)), fresh: new Set(a.parts.flatMap(({ part: l }) => l.objects)), wires: a.wires.after }), o = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), wires: t.told.laid ?? [], own: !0 };
    if (i.mode === "film") {
      const { marks: a, rates: l, end: c } = this.film, u = this.beatAt(this.at), d = t.film, f = (m, g) => ({ ...m, dir: m.dir.clone().applyAxisAngle(new D(0, 0, 1), g) });
      if (u < 0 || u >= d.length) {
        const m = u < 0 ? 99 : this.at - c;
        return r && t.finish(m, u < 0 ? null : s(d[u - 1])), this.there = o, u < 0 ? f(this.whole(), (1 - this.at / so) * -0.25) : f(Br(this.lastOf(d[u - 1]), this.whole(), Ft(ie(m, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(m / ao, 1) * Math.PI)));
      }
      const p = (this.at - a[u]) * l[u];
      return r && t.pose(d[u], p, !0, 0, u ? s(d[u - 1]) : o), this.there = s(d[u]), this.through(d[u], p, !0, u ? this.lastOf(d[u - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / xf : 0, this.was), this.there = s(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? _s : this.t, this.was), this.there = o, this.from ? Br(this.from, this.whole(), Ft(ie(this.t, 0, 1.1))) : this.whole());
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
    o.root.matrix.makeTranslation(-d.x, -d.y, -d.z), o.root.matrix.premultiply(new at().makeRotationX(c.over * Math.PI)).premultiply(new at().makeTranslation(0, 0, d.z - c.low + u)), o.root.matrixWorldNeedsUpdate = !0;
    const f = Math.asin(Rn(c.dir.z, -1, 1)), p = r.pitch ? Rn(f + r.pitch, -1.5, 1.5) : f;
    r.pitch && (r.pitch = p - f);
    const m = Math.atan2(c.dir.y, c.dir.x) + r.yaw, g = new D(Math.cos(p) * Math.cos(m), Math.cos(p) * Math.sin(m), Math.sin(p)), y = si(n6, $r, c.lens), x = c.scale * l / (2 * y), b = o.told.whole;
    i.fov = Pe.radToDeg(Math.atan(y) * 2), i.aspect = a / l, i.zoom = r.zoom, i.near = Math.max(x - b * 3, x * 0.02), i.far = x + b * 6, i.position.copy(c.at).addScaledVector(g, x), i.lookAt(c.at);
    const { room: v } = c;
    return i.setViewOffset(a, l, a / 2 - (v.left + v.width / 2 + r.x), l / 2 - (v.top + v.height / 2 + r.y), a, l), i.updateProjectionMatrix(), i.updateMatrixWorld(), !0;
  }
}
const Ro = () => new Promise((e) => {
  const { port1: t, port2: n } = new MessageChannel();
  t.onmessage = () => {
    t.close(), e();
  }, n.postMessage(0);
}), f6 = Math.cos(0.5), h6 = 0.05, p6 = 0.012;
function m6(e, t) {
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
    Math.hypot(...d.map((f, p) => f - u[p])) > t * (c ? p6 : h6) && s.push(...l);
  }
  const o = new Float32Array(s.length * 6);
  return s.forEach((a, l) => o.set(e.subarray(a * 6, a * 6 + 6), l * 6)), o;
}
function vf(e, t, n = !1) {
  const i = new Uint16Array(t, e.corners[0], e.corners[1] * 3), r = new Float32Array(i.length);
  for (let x = 0; x < i.length; x++) r[x] = i[x] / 65535 * e.size;
  const s = new (e.wide ? Uint32Array : Uint16Array)(t, e.triangles[0], e.triangles[1] * 3), o = s.length / 3, a = new Float32Array(s.length), l = new Uint32Array(r.length / 3 + 1);
  for (let x = 0; x < o; x++) {
    const [b, v, k] = [s[x * 3] * 3, s[x * 3 + 1] * 3, s[x * 3 + 2] * 3], [T, E, C] = [r[v] - r[b], r[v + 1] - r[b + 1], r[v + 2] - r[b + 2]], [P, M, A] = [r[k] - r[b], r[k + 1] - r[b + 1], r[k + 2] - r[b + 2]], [R, O, $] = [E * A - C * M, C * P - T * A, T * M - E * P], ne = Math.hypot(R, O, $) || 1;
    a[x * 3] = R / ne, a[x * 3 + 1] = O / ne, a[x * 3 + 2] = $ / ne;
    for (let te = 0; te < 3; te++) l[s[x * 3 + te] + 1]++;
  }
  for (let x = 1; x < l.length; x++) l[x] += l[x - 1];
  const [c, u] = [l.slice(), new Uint32Array(s.length)];
  for (let x = 0; x < s.length; x++) u[c[s[x]]++] = Math.floor(x / 3);
  const [d, f] = [new Float32Array(s.length * 3), new Float32Array(s.length * 3)];
  for (let x = 0; x < s.length; x++) {
    const [b, v] = [s[x], Math.floor(x / 3) * 3];
    let [k, T, E] = [0, 0, 0];
    for (let P = l[b]; P < l[b + 1]; P++) {
      const M = u[P] * 3;
      a[v] * a[M] + a[v + 1] * a[M + 1] + a[v + 2] * a[M + 2] < f6 && v !== M || (k += a[M], T += a[M + 1], E += a[M + 2]);
    }
    const C = Math.hypot(k, T, E) || 1;
    d.set(r.subarray(b * 3, b * 3 + 3), x * 3), f[x * 3] = k / C, f[x * 3 + 1] = T / C, f[x * 3 + 2] = E / C;
  }
  const p = new Bt();
  p.setAttribute("position", new lt(d, 3)), p.setAttribute("normal", new lt(f, 3));
  const m = new Bt();
  m.setAttribute("position", new lt(r, 3)), m.setIndex(new lt(s, 1));
  const g = Pm(m, 25), y = n ? m6(g, e.size) : g;
  return { mesh: p, edges: new mn().setPositions(y), lines: y };
}
const lo = 10726841, g6 = 16183780, kf = 1.15, Bi = 0.26, y6 = 6, x6 = 0.25, Mf = new D(0, 0, 1), Sf = 0.5, w6 = 0.18, b6 = { during: [], after: [] }, Us = 0.3, ji = (e, t) => e.clone().multiplyScalar(t ? 0.45 : 0.62);
function v6(e) {
  if (!e) return new Ce(lo);
  const t = new Ce(e);
  if (t.getHex() === Xl || t.getHex() === No) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new Ce(lo) : t.lerp(new Ce(lo), 0.55);
}
class k6 {
  constructor(t, n, i, r = null, s = jt) {
    this.told = t, this.numbers = n, this.dark = s, this.root = new xe(), this.box = new Fe(), this.steps = [], this.film = [], this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.wires = [], this.glue = new Og(new Ai(1, 10, 8), new jn({ color: g6, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.faint = 1, this.real = !1, this.grade = { thin: !1, plain: !1 }, this.short = !1, this.shapes = r && !r.gone ? r.shapes : { by: /* @__PURE__ */ new Map(), users: 0 }, this.shapes.users++;
    for (const o of t.shapes) if (o.corners[0] + o.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: o, at: a, color: l, soft: c }) => {
      const { corners: u, size: d } = t.shapes[o], f = new Uint16Array(n, u[0], u[1] * 3), [p, m] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let y = 0; y < f.length; y++)
        f[y] < p[y % 3] && (p[y % 3] = f[y]), f[y] > m[y % 3] && (m[y % 3] = f[y]);
      const g = me(a);
      return { at: g, box: new Fe(me(p).multiplyScalar(d / 65535).add(g), me(m).multiplyScalar(d / 65535).add(g)), color: new Ce(l ?? dn), calm: v6(l), soft: !!c, drawn: null };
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
        wires: a.wires ?? b6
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
    if (n.some((u) => u.group === i && !Lo.includes(u.kind))) return t;
    const s = n.filter((u) => !Lo.includes(u.kind)).flatMap(({ objects: u }) => u), { min: o, max: a } = this.around(s.length ? s : r.length ? r : this.end), l = new Fe(me(t.box[0]), me(t.box[1])), c = l.getCenter(new D());
    return l.expandByPoint(new D(...[0, 1, 2].map((u) => (Math.abs(o.getComponent(u) - c.getComponent(u)) < Math.abs(a.getComponent(u) - c.getComponent(u)) ? o : a).getComponent(u)))), l.expandByVector(l.getSize(new D()).multiplyScalar(-0.5).addScalar(this.told.whole * w6).max(new D())), { ...t, box: [l.min.toArray(), l.max.toArray()] };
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
    for (const i of t.looks) n.union(new Fe(me(i.box[0]), me(i.box[1])));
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
      }, s = (o, a) => Q4(t, this.told.whole, r(o), a, a && this.short);
      this.lines.set(i, { slow: s(this.steps, !1), brisk: s(this.film, !0) });
    }
    return this.lines.get(i)[n ? "brisk" : "slow"];
  }
  /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
   * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
  wearOwn() {
    const t = ({ box: r }) => {
      const { x: s, y: o, z: a } = r.getSize(new D());
      return s * o + o * a + a * s;
    }, [n, i] = this.end.reduce(([r, s], o) => {
      const [a, { color: l }] = [t(this.pieces[o]), this.told.objects[o]];
      return [r + a, s + (l && ![Xl, No, dn].includes(new Ce(l).getHex()) ? a : 0)];
    }, [0, 0]);
    if (this.real = i > n * x6, this.real) for (const r of this.pieces) r.calm = r.color.clone();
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
        if (performance.now() - i > y6) {
          if (await Ro(), this.gone || !n()) return !1;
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
    return this.grade.plain ? new Fg(n) : new jn({ metalness: 0, roughness: t, ...n });
  }
  edged(t) {
    return this.grade.thin ? (t.thin ??= new Bt().setAttribute("position", new lt(t.lines.slice(), 3)), new wi(t.thin, new Ot({ toneMapped: !1 }))) : new Mt(t.edges, new Yt({ linewidth: kf, toneMapped: !1 }));
  }
  /** From now on it is drawn like this, with all that is made already. */
  draw(t) {
    t.thin === this.grade.thin && t.plain === this.grade.plain || (this.grade = t, this.pieces.forEach(({ drawn: n }, i) => {
      n && (n.mesh.material.dispose(), n.mesh.material = this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), n.line && (n.line.removeFromParent(), n.line.material.dispose(), n.line = this.edged(n.rest?.shape ?? this.shapes.by.get(this.named(this.told.objects[i].shape))), n.rest && (n.line.frustumCulled = !1), n.mesh.add(n.line)));
    }), this.wires.forEach(({ mesh: n }) => {
      n.material.dispose(), n.material = this.lit(0.7, { side: vt });
    }));
  }
  make(t) {
    const n = this.pieces[t];
    if (n.drawn || this.gone) return;
    const i = this.told.objects[t].shape, r = this.bends.has(t);
    let s = this.shapes.by.get(this.named(i));
    s || this.shapes.by.set(this.named(i), s = vf(this.told.shapes[i], this.numbers, this.real));
    const o = r ? vf(this.told.shapes[i], this.numbers, this.real) : s, a = new ae(o.mesh, this.lit(0.85, { polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = o.lines.length && !n.soft ? this.edged(o) : null, c = new ae(s.mesh, new Ee({ transparent: !0, depthWrite: !1, toneMapped: !1, color: dn, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    this.real && c.material.color.copy(n.color);
    const u = new ae(o.mesh, new Ee({ transparent: !0, depthWrite: !1, depthFunc: qf, toneMapped: !1, color: this.real ? n.color : dn }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: o.mesh.attributes.position.array.slice(), lines: o.lines, shape: o, bent: 0 } : null };
  }
  /** Makes a wire, a round line along its points. */
  lead(t) {
    const { color: n, r: i, points: r } = this.told.wires[t], s = new Xf(r.map(me)), o = new Ce(n), a = new ae(new Zf(s, Math.max(r.length - 1, 2), i, 8), this.lit(0.7, { side: vt }));
    a.castShadow = a.receiveShadow = !0, a.visible = !1, this.root.add(a), this.wires[t] = { mesh: a, color: o, calm: this.real ? o : o.clone().lerp(new Ce(lo), 0.5), high: r.reduce((l, [, , c]) => l + c, 0) / r.length };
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
      const d = new Jf(), [f, p] = [0.13, 0.62];
      (s === "hex" ? Array.from({ length: 6 }, (g, y) => [0.55 * Math.cos(y * Math.PI / 3), 0.55 * Math.sin(y * Math.PI / 3)]) : s === "slot" ? [[-p, -f], [p, -f], [p, f], [-p, f]] : [[-f, -p], [f, -p], [f, -f], [p, -f], [p, f], [f, f], [f, p], [-f, p], [-f, f], [-p, f], [-p, -f], [-f, -f]]).forEach(([g, y], x) => x ? d.lineTo(g, y) : d.moveTo(g, y)), this.marks.set(s, new Qf(d));
    }
    const { box: o, at: a } = this.pieces[t], l = o.getSize(new D()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new ae(this.marks.get(s), new Ee({ toneMapped: !1, side: vt, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(o.getCenter(new D()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new Pt().setFromUnitVectors(Mf, i), new D(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, s) {
    const { phases: o } = this.timeline(t, i);
    if (this.faint = 1, s?.own && t.first) {
      const x = Math.min(...o[0].items.map(({ shown: b }) => b));
      if (n < x) {
        this.finish(99), this.faint = 1 - ri(ie(n, 0, Math.min(Bi, x)));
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
      let k = 0, T = ji(x.calm, this.dark());
      const E = x.calm.clone();
      if (a.has(b)) {
        k = !s || s.all.has(b) ? 1 : ri(ie(n, 0, Bi)), s?.fresh.has(b) && !this.real && (T = new Ce(dn).lerp(T, ie(n, 0, Bi)));
        for (const C of o) {
          const P = Math.min(ie(n, C.from + C.travel * 0.5, C.from + C.travel), 1 - ie(n, C.until - 0.1, C.until + 0.25));
          C.look.pale?.includes(b) && (k = Math.min(k, Pe.lerp(1, 0.16, P)));
          const M = C.items.find(({ part: A }) => A.aside?.includes(b));
          M && (k = Math.min(k, 1 - Math.min(ie(n, C.from, C.from + 0.3), 1 - ie(n, M.end, M.end + 0.3))));
        }
      } else s?.all.has(b) && (k = 1 - ie(n, 0, Bi));
      if (s?.own) {
        const C = a.has(b) ? ie(n, 0, Bi) : 0;
        E.lerp(x.color, 1 - C), T = ji(E, this.dark());
      }
      this.wear(b, { color: E, edge: T, alpha: k, veil: k < 0.996 });
    }), this.glueOn(o, n);
    const c = o.flatMap((x) => x.items), [u, d] = [Math.min(...c.map(({ start: x }) => x)), Math.max(...c.map(({ end: x }) => x)) + (i ? 0 : oo)], f = i ? 0.2 : Us, [p, m] = [ie(n, 0, Math.min(f, u)), ie(n, d, d + f)], { during: g, after: y } = t.wires;
    this.laid((x) => {
      const b = g.includes(x) ? !s || s.wires.includes(x) ? 1 : p : s?.wires.includes(x) ? 1 - p : 0;
      return Pe.lerp(b, y.includes(x) ? 1 : 0, m);
    }, () => s?.own ? 1 - p : 0);
  }
  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t, n = null) {
    this.faint = 1;
    const i = new Set(this.end), r = Math.max(this.box.max.z - this.box.min.z, 1), s = (a) => Ft(ie(t, 0.35 + a * 0.8, 0.95 + a * 0.8)), o = this.told.laid ?? [];
    this.laid((a) => o.includes(a) ? !n || n.wires.includes(a) ? 1 : ie(t, 0, Us) : n?.wires.includes(a) ? 1 - ie(t, 0, Us) : 0, (a) => s((a - this.box.min.z) / r)), this.pieces.forEach((a, l) => {
      if (!a.drawn) return;
      const c = (a.box.min.z / 2 + a.box.max.z / 2 - this.box.min.z) / r, u = a.calm.clone().lerp(a.color, s(c));
      this.wear(l, { color: u, edge: ji(u, this.dark()), alpha: i.has(l) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: s, start: o, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, p = n.kind === "there", m = Math.max(ri(u), p ? Ft(ie(l, s, s + Sf)) : ri(ie(l, s, s + 0.24))), { off: g, turn: y, give: x } = i.pose(H4(r, l - o, i.long)), b = p ? ie(l, s + Sf, a + 0.2) : c ? ie(l, a, a + 0.2) : ie(l, a + oo, a + oo + p0), v = this.real ? d.color : new Ce(dn);
    this.wear(t, { color: v.clone().lerp(d.calm, b), edge: this.real ? ji(v, this.dark()) : ji(v, this.dark()).lerp(v, b), alpha: m, veil: !1, heavy: b > 0.5 && !this.real, through: 0.35 * (1 - b) * m, ghost: i.long ? m * (1 - ie(ie(l, o, a), 0.55, 0.95)) * (this.dark() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new at().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new at().makeRotationFromQuaternion(y)), f.matrix.premultiply(new at().makeTranslation(i.about.clone().add(g)));
    for (const { objects: k } of n.gives ?? []) for (const T of k) this.bend(T, x);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: s, heavy: o = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u } = this.pieces[t], { mesh: d, line: f, mark: p, ghost: m, through: g } = u;
    if (d.visible = r > 4e-3, m.visible = l > 0.01, !d.visible) return;
    d.matrix.makeTranslation(c);
    const y = r < 0.996 || a > 0.01;
    for (const x of [d.material, f?.material])
      x && (x.opacity = r, x.transparent !== y && (x.transparent = y, x.needsUpdate = !0), x.depthWrite = !s);
    d.material.color.copy(n), d.renderOrder = s ? 0.5 : y ? 2 : 0, d.castShadow = r > 0.6, f && (f.renderOrder = d.renderOrder, f.material.color.copy(i), this.grade.thin || (f.material.linewidth = o ? 2 : kf)), g.visible = a > 0.01, g.material.opacity = a, m.material.opacity = l, p && (p.visible = r > 0.5, p.material.color.copy(i).multiplyScalar(0.6));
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
        const f = u / d.length * 0.7, p = o * ri(ie(ie(n, ...r), f, f + 0.3)), m = ie(n, l - 0.35, l), g = p * (1 + 0.9 * m);
        p > 0 && m < 1 && i < 1600 && this.glue.setMatrixAt(i++, new at().compose(me(c), new Pt().setFromUnitVectors(Mf, this.faces(a, me(c))), new D(g, g, p * 0.1 * (1 - 0.8 * m))));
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
const y0 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Wi = 0.1, M6 = 0.5, Af = [0.9, 0.94], S6 = 0.96, Hs = (e, [t, n, i]) => {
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
  const r = [t.left + t.width / 2, t.top + t.height / 2], s = Math.ceil(e / Wi) + 1, o = [];
  for (let g = 0; g < s; g++) {
    let y = o[g - 1] ?? [...r, 0];
    for (let x = 0; x < (g ? 2 : 5); x++) {
      const b = n(Math.min(g * Wi, e), Hs(t, y)), v = Math.log(Math.min(t.width * Af[0] / b.width, t.height * Af[1] / b.height));
      if (!Number.isFinite(v)) break;
      const k = Math.exp(v);
      y = [r[0] + (y[0] - b.left - b.width / 2) * k, r[1] + (y[1] - b.top - b.height / 2) * k, y[2] + v];
    }
    o.push(y), g % 8 === 7 && await i();
  }
  const a = Math.round(M6 / Wi), l = (g) => Array.from({ length: a * 2 + 1 }, (y, x) => Math.max(0, Math.min(s - 1, g + x - a))), c = o.map((g, y) => Math.min(...l(y).map((x) => o[x][2]))), u = l(0).map((g, y) => 1 + Math.cos((y - a) / (a + 1) * Math.PI)), d = u.reduce((g, y) => g + y, 0), f = o.map((g, y) => {
    const x = l(y), b = (E) => x.reduce((C, P, M) => C + E(P) * u[M], 0) / d, v = b((E) => c[E]), [k, T] = [0, 1].map((E) => r[E] + b((C) => (o[C][E] - r[E]) / Math.exp(o[C][2])) * Math.exp(v));
    return [k, T, v];
  }), p = [];
  for (let g = 0; g < s; g++) {
    const y = n(Math.min(g * Wi, e), Hs(t, f[g]));
    p.push(x0(t, y)), g % 8 === 7 && await i();
  }
  const m = p.map((g, y) => Math.max(...l(y).map((x) => p[x])));
  return m.forEach((g, y) => {
    const x = l(y).reduce((T, E, C) => T + m[E] * u[C], 0) / d, [b, v, k] = f[y];
    f[y] = [r[0] + (b - r[0]) * Math.exp(-x), r[1] + (v - r[1]) * Math.exp(-x), k - x];
  }), (g) => {
    const y = Math.min(Math.max(g / Wi, 0), s - 1), [x, b] = [f[Math.floor(y)], f[Math.ceil(y)]];
    return Hs(t, x.map((v, k) => v + (b[k] - v) * (y % 1)));
  };
}
const pn = 30, ai = (e) => Uint8Array.from(e, (t) => t.charCodeAt(0)), Ht = (...e) => e.flatMap((t) => [t >> 8 & 255, t & 255]), Le = (...e) => e.flatMap((t) => [t >>> 24, t >> 16 & 255, t >> 8 & 255, t & 255]), Nn = (e) => new Array(e).fill(0), Tf = Le(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824);
function ve(e, ...t) {
  const n = t.reduce((s, o) => s + o.length, 8), i = new Uint8Array(n);
  i.set(Le(n)), i.set(ai(e), 4);
  let r = 8;
  for (const s of t)
    i.set(s, r), r += s.length;
  return i;
}
function C6(e, t, n, i, r, s, { curve: o, matrix: a }) {
  const l = r.length, c = ve("avcC", [1, n[1], n[2], n[3], 255, 225, ...Ht(n.length)], n, [1, ...Ht(i.length)], i, n[1] === 100 ? [253, 248, 248, 0] : []), u = ve("avc1", Nn(6), Ht(1), Nn(16), Ht(e, t), Le(4718592, 4718592, 0), Ht(1), Nn(32), Ht(24, 65535), c, ve("colr", ai("nclx"), Ht(1, o, a), [0])), d = (y) => ve("stbl", ve("stsd", Le(0, 1), u), ve("stts", Le(0, 1, l, 1)), ve("stss", Le(0, s.length, ...s)), ve("stsc", Le(0, 1, 1, l, 1)), ve("stsz", Le(0, 0, l, ...r)), ve("stco", Le(0, 1, y))), f = (y) => ve(
    "moov",
    ve("mvhd", Le(0, 0, 0, pn, l, 65536), Ht(256), Nn(10), Tf, Nn(24), Le(2)),
    ve(
      "trak",
      ve("tkhd", Le(3, 0, 0, 1, 0, l), Nn(16), Tf, Le(e * 65536, t * 65536)),
      ve(
        "mdia",
        ve("mdhd", Le(0, 0, 0, pn, l), Ht(21956, 0)),
        ve("hdlr", Le(0, 0), ai("vide"), Nn(13)),
        ve("minf", ve("vmhd", Le(1, 0, 0)), ve("dinf", ve("dref", Le(0, 1), ve("url ", Le(1)))), d(y))
      )
    )
  ), p = ve("ftyp", ai("isom"), Le(512), ai("isomiso2avc1mp41")), m = p.length + f(0).length + 8, g = new Uint8Array(m);
  return g.set(p), g.set(f(m), p.length), g.set(Le(r.reduce((y, x) => y + x, 8)), m - 8), g.set(ai("mdat"), m - 4), g;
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
}, w0 = { 1080: 4e6, 720: 2e6 }, D6 = 1e6, L6 = 2, R6 = "avc1.640028", I6 = 4, Ba = 0.15, V6 = 'Satoshi, "Instrument Sans", system-ui, sans-serif', b0 = (e, t, n, i = !1) => ({ codec: R6, width: $a[e].w * t / 540, height: $a[e].h * t / 540, bitrate: n, framerate: pn, latencyMode: i ? "realtime" : "quality", avc: { format: "avc" } }), O6 = 2e4;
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
        const u = new VideoFrame(t, { timestamp: Io(c), duration: Io(1) });
        o.encode(u, { keyFrame: c === 0 }), u.close();
      }
      o.flush().then(() => l(s && r === 3), () => l(!1));
    } catch {
      l(!1);
    }
  });
}
const Io = (e) => Math.round(e * 1e6 / pn);
async function $6(e, t, n, { shape: i, title: r, made: s, size: o = 1080, most: a, dark: l, signal: c, progress: u }) {
  const d = o / 540, f = l ?? jt(), { w: p, h: m, room: g, words: y, letters: x, mark: b } = $a[i], v = new k6(e, t, n, null, () => f);
  v.wearOwn();
  const k = document.createElement("div");
  k.style.cssText = `position:fixed;left:-9999px;top:0;width:${p}px;height:${m}px`;
  let T = null, E = !1;
  const C = () => {
    T?.dispose(), v.dispose(), k.remove();
  };
  try {
    const P = () => v.film.map((J) => v.timeline(J, !0).seconds);
    P().reduce((J, fe) => J + fe, 0) / (m0 - oi - za) > 1.6 && v.shorten(), await v.prepare([.../* @__PURE__ */ new Set([...v.needs(), ...v.film.flatMap((J) => v.needs(J))])]), c?.throwIfAborted(), document.body.append(k);
    const M = T = new d6(k, () => k, v, { state: () => {
    }, film: () => {
    }, lost: () => E = !0 }, Ln[0], a ? 2 : d);
    await Ro(), c?.throwIfAborted();
    const A = g0(P()), R = A.reduce((J, fe) => [...J, J[J.length - 1] + fe], [oi]), O = R[A.length], $ = O + (a ? L6 : za), { marks: ne, end: te } = M.film, B = (J) => J < oi ? -1 : J >= O ? A.length : R.findIndex((fe, ce) => J >= fe && J < R[ce + 1]), U = (J) => {
      const fe = B(J);
      return fe < 0 ? J : fe >= A.length ? te + J - O : ne[fe] + (J - R[fe]) / A[fe] * ((ne[fe + 1] ?? te) - ne[fe]) * 0.99999;
    }, j = v.film.map(t6), Q = getComputedStyle(document.documentElement), re = (J, fe, ce) => (f !== jt() ? "" : Q.getPropertyValue(`--color-${J}`).trim()) || (f ? ce : fe), [$e, De, Rt] = [a ? f ? "#141a22" : "#e5f0fb" : re("stage", "#e5f0fb", "#0e1218"), re("ink", "#121821", "#edf1f6"), re("on-stage-muted", "#556174", "#8f9bad")], _t = new Image();
    _t.src = `data:image/svg+xml,${encodeURIComponent(y0.replace('fill="#121821"', `fill="${De}"`))}`, await Promise.all([_t.decode(), document.fonts.load("700 30px Satoshi"), document.fonts.load('500 15px "Instrument Sans"')]);
    const mt = await T6($, g, (J, fe) => (u?.(J / $ * Ba), M.still(U(J), fe, !1), M.reach()), async () => {
      await Ro(), c?.throwIfAborted();
    }), Qe = document.createElement("canvas");
    Qe.width = p * d, Qe.height = m * d;
    const pe = Qe.getContext("2d", { alpha: !1 }), gt = (J, fe, ce = 0) => {
      !J || fe <= 0 || (pe.globalAlpha = fe, pe.fillStyle = De, pe.font = `700 ${x}px ${V6}`, pe.fillText(J, y[0], y[1] + ce, p - y[0] * 2), pe.globalAlpha = 1);
    };
    return { canvas: Qe, seconds: $, draw: (J, fe = s) => {
      if (M.still(U(J), mt(J), !1), M.still(U(J), A6(g, mt(J), M.reach())), E) throw new Error("the graphics chip was taken away");
      pe.setTransform(d, 0, 0, d, 0, 0), pe.fillStyle = $e, pe.fillRect(0, 0, p, m), pe.globalAlpha = M.faint, pe.drawImage(M.canvas, 0, 0, p, m), pe.globalAlpha = 1;
      const ce = B(J);
      if (ce < 0) gt(r, 1 - ie(J, oi - 0.2, oi));
      else if (ce < A.length) {
        const Di = j[ce - 1] === j[ce] ? 1 : Ft(ie(J, R[ce] + 0.05, R[ce] + 0.3));
        gt(j[ce], Math.min(Di, j[ce + 1] === j[ce] ? 1 : 1 - ie(J, R[ce + 1] - 0.12, R[ce + 1])), (1 - Di) * 8);
      } else gt(r, Ft(ie(J, O + 0.5, O + 0.95)));
      if (!fe || ce < A.length) return;
      const Ut = "Made with";
      pe.globalAlpha = Ft(ie(J, O + 1.1, O + 1.6)), pe.font = `500 ${b.size}px "Instrument Sans", system-ui, sans-serif`, pe.fillStyle = Rt;
      const [yt, qn] = [b.size * 4.8, b.size * 0.55], xn = pe.measureText(Ut).width + qn + yt, At = b.right ? p - y[0] - xn : y[0];
      pe.fillText(Ut, At, b.low), pe.drawImage(_t, At + xn - yt, b.low - yt * 0.2, yt, yt * 46 / 166), pe.globalAlpha = 1;
    }, says: j, reach: () => M.reach(), dispose: C };
  } catch (P) {
    throw C(), P;
  }
}
async function c7(e, t, n, i) {
  const { signal: r, progress: s, shape: o, size: a = 1080, most: l } = i, c = await $6(e, t, n, i), u = Math.round(c.seconds * pn), d = async (f, p) => {
    const m = [], g = [];
    let y = null, x, b = null, v = !1;
    const k = new VideoEncoder({
      output: (R, O) => {
        try {
          const $ = O?.decoderConfig?.description;
          $ && (y ??= N6(ArrayBuffer.isView($) ? new Uint8Array($.buffer, $.byteOffset, $.byteLength) : new Uint8Array($))), x ??= O?.decoderConfig?.colorSpace?.matrix, v ||= Math.round(R.timestamp * pn / 1e6) !== m.length;
          const ne = new Uint8Array(R.byteLength);
          R.copyTo(ne);
          const { data: te, key: B } = E6(ne);
          m.push(te), B && g.push(m.length);
        } catch ($) {
          b ??= $;
        }
      },
      error: (R) => {
        b ??= R;
      }
    });
    try {
      k.configure(b0(o, a, f, p));
      for (let R = 0; R < u; R++) {
        c.draw(R / pn);
        const O = new VideoFrame(c.canvas, { timestamp: Io(R), duration: Io(1) });
        k.encode(O, { keyFrame: R % (pn * (l ? 10 : 2)) === 0 }), O.close();
        do
          if (await Ro(), r?.throwIfAborted(), b) throw b;
        while (k.encodeQueueSize > I6);
        s?.(Ba + (1 - Ba) * (R + 1) / u);
      }
      if (await k.flush(), b) throw b;
      if (!y || m.length !== u) throw new Error(`the encoder gave ${m.length} of ${u} pictures${y ? "" : " and no parameters"}`);
    } finally {
      k.state !== "closed" && k.close();
    }
    if (v) return null;
    const [T, E] = y, C = l ? 13 : 1, { sps: P, matrix: M } = P6(T, C, x === "smpte170m" ? 6 : 1), A = C6(c.canvas.width, c.canvas.height, P, E, m.map((R) => R.length), g, { curve: C, matrix: M });
    return new Blob([A, ...m], { type: "video/mp4" });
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
  return `${Jp(e, t)} ${t ?? "mm"}`;
}
function W6(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function u7({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ S("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(Cf, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(Cf, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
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
function Cf({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ S("span", { className: G("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: j6(t, n) })
  ] });
}
const v0 = Ha(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = V(null);
  return Gf(l, () => c.current), Um(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Xa(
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
  const [a, l] = F(_6), [c, u] = F(!1), [d, f] = F(null), [p, m] = F(null), g = V(null), y = V(null), x = V(null), b = V(null), v = V(0);
  Gf(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => x.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = V({ partId: t, revision: r, runId: s });
  z(() => {
    const P = k.current;
    P.partId === t && Object.is(P.revision, r) && Object.is(P.runId, s) || (k.current = { partId: t, revision: r, runId: s }, v.current += 1, f(null), m(null));
  }, [t, r, s]), z(() => {
    if (!c) return;
    const P = (A) => {
      const R = A.target;
      g.current?.contains(R) || b.current?.contains(R) || u(!1);
    }, M = (A) => {
      if (A.key === "Escape") {
        u(!1), y.current?.focus();
        return;
      }
      if (A.key !== "ArrowDown" && A.key !== "ArrowUp") return;
      const R = Array.from(x.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (R.length === 0) return;
      A.preventDefault();
      const O = A.key === "ArrowDown" ? 1 : -1, $ = R.indexOf(document.activeElement), ne = $ === -1 ? O === 1 ? 0 : R.length - 1 : ($ + O + R.length) % R.length;
      R[ne].focus();
    };
    return document.addEventListener("pointerdown", P), document.addEventListener("keydown", M), () => {
      document.removeEventListener("pointerdown", P), document.removeEventListener("keydown", M);
    };
  }, [c]);
  const T = async (P, M) => {
    const A = ++v.current;
    f(P), m(null);
    try {
      await M(), A === v.current && u(!1);
    } catch (R) {
      if (A !== v.current) return;
      m(R instanceof Error ? R.message : "The download did not finish."), u(!0);
    } finally {
      A === v.current && f(null);
    }
  }, E = (P) => T(P, () => n(P)), C = (P) => {
    l(P);
    try {
      localStorage.setItem(M0, P);
    } catch {
    }
    E(P);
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
            o ? T("slicer", o.open) : E(a);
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
          onClick: () => u((P) => !P),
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
                k0.map((P) => {
                  const M = d === P.format, A = !o && a === P.format;
                  return /* @__PURE__ */ S(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": A || void 0,
                      onClick: () => C(P.format),
                      className: G(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        A && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ S("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ h("span", { className: "text-label text-ink", children: P.format.toUpperCase() }),
                          A ? /* @__PURE__ */ h(ee, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          M ? /* @__PURE__ */ S("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ h("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : P.recommended ? /* @__PURE__ */ h("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ h("span", { className: "text-xs leading-4 text-ink-soft", children: P.caption })
                      ]
                    },
                    P.format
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
  return z(() => {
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
const Nf = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Jn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", jr = "text-caption text-muted";
function h7({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const a = oh(), [l, c] = F("catalog"), [u, d] = F(""), [f, p] = F(null), [m, g] = F(""), [y, x] = F("256"), [b, v] = F("256"), [k, T] = F("256"), [E, C] = F(""), [P, M] = F(""), [A, R] = F(null);
  z(() => {
    const B = (U) => {
      U.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const O = Dt(() => {
    const B = u.trim().toLowerCase(), U = B ? e.filter(
      (re) => re.label.toLowerCase().includes(B) || re.brand.toLowerCase().includes(B) || Nf(re.bed).toLowerCase().includes(B)
    ) : e, j = [], Q = /* @__PURE__ */ new Map();
    for (const re of U)
      Q.has(re.brand) || (Q.set(re.brand, []), j.push(re.brand)), Q.get(re.brand).push(re);
    return j.map((re) => ({ brand: re, rows: Q.get(re) }));
  }, [e, u]), $ = (B) => {
    B && !m.trim() && g(B.trim()), R(null), c("custom");
  }, ne = () => {
    if (!s) return;
    const B = m.trim();
    if (!B) {
      R("Give this printer a name.");
      return;
    }
    const U = [Number(y), Number(b), Number(k)];
    if (U.some((j) => !Number.isFinite(j) || j < 10 || j > 2e3)) {
      R("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    R(null), s({
      label: B,
      bed: [U[0], U[1], U[2]],
      ...E.trim() ? { slicer: E.trim() } : {},
      ...P ? { slicer_app: P } : {}
    });
  }, te = A || i;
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
                  trailing: /* @__PURE__ */ h(Yo, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ S("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ S("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  s ? /* @__PURE__ */ h(
                    Na,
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
                /* @__PURE__ */ h("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: O.length === 0 ? /* @__PURE__ */ S("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                  /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                  s ? /* @__PURE__ */ S(
                    "button",
                    {
                      type: "button",
                      onClick: () => $(u),
                      className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                      children: [
                        "+ Add ",
                        u.trim() ? `"${u.trim()}"` : "a custom printer"
                      ]
                    }
                  ) : null
                ] }) : O.map((B) => /* @__PURE__ */ S("div", { className: "flex flex-col", children: [
                  /* @__PURE__ */ h("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: B.brand }),
                  B.rows.map((U) => {
                    const j = f === U.name;
                    return /* @__PURE__ */ S(
                      "button",
                      {
                        type: "button",
                        disabled: n,
                        "aria-pressed": j,
                        onClick: () => p(U.name),
                        className: G(
                          "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                          j ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                        ),
                        children: [
                          /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: j ? /* @__PURE__ */ h(ee, { name: "check" }) : null }),
                          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: U.label }),
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: Nf(U.bed) })
                        ]
                      },
                      U.name
                    );
                  })
                ] }, B.brand)) }),
                te ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: te }) : null,
                /* @__PURE__ */ S("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                  s ? /* @__PURE__ */ S("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                    "Not listed?",
                    " ",
                    /* @__PURE__ */ h(
                      "button",
                      {
                        type: "button",
                        onClick: () => $(u),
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
                    B.preventDefault(), ne();
                  },
                  children: [
                    /* @__PURE__ */ S("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: jr, children: "Printer name" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "custom-printer-name",
                            className: Jn,
                            placeholder: "e.g. Custom CoreXY 270",
                            value: m,
                            onChange: (B) => g(B.target.value),
                            autoFocus: !0
                          }
                        )
                      ] }),
                      /* @__PURE__ */ S("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: jr, children: "Build volume (mm)" }),
                        /* @__PURE__ */ S("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-x",
                                inputMode: "decimal",
                                className: `${Jn} font-mono tabular-nums`,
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
                                className: `${Jn} font-mono tabular-nums`,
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
                                className: `${Jn} font-mono tabular-nums`,
                                value: k,
                                onChange: (B) => T(B.target.value)
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      t && t.length > 0 ? /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: jr, children: "Preferred slicer" }),
                        /* @__PURE__ */ S(
                          "select",
                          {
                            name: "slicer-app",
                            className: Jn,
                            value: P,
                            onChange: (B) => M(B.target.value),
                            children: [
                              /* @__PURE__ */ h("option", { value: "", children: "Automatic" }),
                              t.map((B) => /* @__PURE__ */ h("option", { value: B.name, children: B.label }, B.name))
                            ]
                          }
                        )
                      ] }) : null,
                      /* @__PURE__ */ S("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: jr, children: "Slicer machine profile (optional)" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "slicer-profile",
                            className: Jn,
                            placeholder: "e.g. Voron 2.4 300",
                            value: E,
                            onChange: (B) => C(B.target.value)
                          }
                        ),
                        /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                      ] })
                    ] }),
                    te ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: te }) : null,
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
  return { lo: Pf(Math.floor(n / r) * r, r), hi: Pf(Math.ceil(i / r) * r, r), step: r };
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
function cc(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < ja, s = i === "int" ? 1 : (t === "mm" ? 1 : ja / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? _o(l * n, !0) : String(+(l * n).toFixed(2));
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
  const n = cc(e);
  if (n) return n.read(t);
  const i = A0(t);
  return Number.isFinite(i) || C0(e) || N0(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +co(t, "mm").toFixed(6);
}
function g7(e, t) {
  const n = e && cc(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function H6(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Pf(e, t) {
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
  const t = cc(e);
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
const eS = "" + new URL("nurb-lockup.svg", import.meta.url).href, tS = "" + new URL("nurb-mark-16.svg", import.meta.url).href, nS = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, iS = "" + new URL("nurb-mark-small.svg", import.meta.url).href, rS = "" + new URL("favicon.svg", import.meta.url).href, oS = "" + new URL("auth-plane.svg", import.meta.url).href, sS = "" + new URL("ghost-bracket.svg", import.meta.url).href, aS = "" + new URL("404-squiggle.svg", import.meta.url).href, uc = { lockup: eS, mark: tS, markOutline: nS, markSmall: iS, favicon: rS, authPlane: oS, ghostBracket: sS, squiggle: aS }, dc = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), _i = 240, Wr = 148;
function un(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function E0({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((A) => A > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((A) => A / s), c = [
    un(0, 0, 0),
    un(o, 0, 0),
    un(o, a, 0),
    un(0, a, 0),
    un(0, 0, l),
    un(o, 0, l),
    un(o, a, l),
    un(0, a, l)
  ], u = c.map((A) => A[0]), d = c.map((A) => A[1]), f = Math.min(...u), p = Math.max(...u), m = Math.min(...d), g = Math.max(...d), y = Math.min((_i - 60) / (p - f), (Wr - 40) / (g - m)), x = _i / 2 - (f + p) / 2 * y, b = Wr / 2 - (m + g) / 2 * y, v = (A) => `${(c[A][0] * y + x).toFixed(1)},${(c[A][1] * y + b).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, T = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, E = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = _i / 2, P = Math.max(...c.map((A) => A[1])) * y + b + 6, M = (p - f) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${_i} ${Wr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ S("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: k }),
    /* @__PURE__ */ h("polygon", { points: T }),
    /* @__PURE__ */ h("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ S("svg", { viewBox: `0 0 ${_i} ${Wr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: C, cy: P, rx: M, ry: M * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ S("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: T, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const D0 = de.out, L0 = 2.5, _r = 20, lS = 10;
function cS({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [s, o] = F("idle"), a = V("idle"), l = V(!1), c = V(0), u = V(0), d = V(0), f = V(null), p = V(e);
  p.current = e;
  const m = Te((v) => {
    a.current = v, o(v);
  }, []), g = Te(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), m("idle");
  }, [m]), y = Te(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = v ?? null, l.current = !0, m("holding"), bi("press"), d.current)) return;
      u.current = performance.now();
      const k = (T) => {
        const E = Math.max(0, Math.min(64, T - u.current));
        if (u.current = T, c.current += l.current ? E : -E * L0, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r(_r), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(_r, Math.floor(c.current / t * _r));
        r((P) => P === C ? P : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, m]
  ), x = Te(() => {
    a.current === "holding" && (l.current = !1, f.current = null, m("releasing"));
  }, [m]);
  return z(() => {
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
  }, phase: s, progress: i / _r, reset: g };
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
  const { bind: a, phase: l, reset: c } = cS({ onConfirm: i, holdMs: n, disabled: s }), u = Se(), d = St(), f = l === "committed", p = Math.round(n / 100) / 10, m = So(0), g = eo(m, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return z(() => {
    if (!f) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [f, c]), z(() => {
    if (u) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const b = yi(m, 1, { duration: Z.tick, ease: "linear" });
      return () => b.stop();
    }
    const y = m.get();
    if (l === "holding") {
      const b = yi(m, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => b.stop();
    }
    const x = yi(m, 0, { duration: n * y / L0 / 1e3, ease: D0 });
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
        /* @__PURE__ */ h(Ef, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(Ef, { committed: f, label: e, confirmLabel: t })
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
function Ef({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Z.settle, ease: D0 };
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
  const o = oh(), a = V(null);
  return z(() => {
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
const fS = de.out, hS = { duration: 0 }, pS = typeof window > "u" ? z : Je;
function mS({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = V(null), [r, s] = F({ status: "loading", instant: !1 }), o = V(t);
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
  const d = Se() === !0, { ref: f, status: p, instant: m } = mS({ src: e, onReady: l, onError: c }), g = p === "ready", y = d || m, x = y ? hS : { duration: Z.arrive, ease: fS };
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
function fc({ draw: e = !1, size: t = 12, className: n }) {
  const i = Se() === !0;
  return /* @__PURE__ */ h("svg", { "aria-hidden": !0, "data-drawn": e && !i ? "" : void 0, width: t, height: t, viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: n, children: /* @__PURE__ */ h(K.path, { d: "m1.76,7.004l2.25,3L10.24,1.746", initial: e && !i ? { pathLength: 0 } : !1, animate: { pathLength: 1 }, transition: { duration: Z.arrive, ease: yS } }) });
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
const Df = 3e4;
function MS(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + Df - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Df : !1;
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
  const s = Jp(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Qp(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = MS(c, e.buildingSince), [f, p] = F(e.status !== "built");
  z(() => {
    e.status !== "built" && p(!0);
  }, [e.status]);
  const m = e.pieces ? null : kS(e.bbox), g = Hm(), y = rh(), x = e.thumbnailUrl && y ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(fc, { draw: f }) }) : null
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
  const [n, i] = F(e), r = V(!1), s = (o) => {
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
  const i = Hm(), r = rh(), s = Qp(e.builtAt), o = e.pictures.slice(0, 4);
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
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: dc(uc.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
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
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: dc(uc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ S("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const AS = 300, V0 = "nurb.odd-drawer", Lf = 40, O0 = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function TS() {
  try {
    return localStorage.getItem(V0) !== O0();
  } catch {
    return !1;
  }
}
function P7({ query: e, onAsk: t }) {
  const [n, i] = F(null), [r] = F(TS), s = n !== null;
  z(() => {
    const l = setTimeout(() => i(e.trim()), AS);
    return () => clearTimeout(l);
  }, [e]), z(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(V0, O0());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > Lf ? `${o.slice(0, Lf).join("").trimEnd()}…` : n;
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
const hn = "#2B3748", F0 = "#CBD3DE", Ur = "#8E6D3C", Rf = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function Hr({ shaft: e, head: [t, n], slot: i, color: r = F0 }) {
  return /* @__PURE__ */ S(q, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: hn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: hn }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: hn, strokeWidth: "0.9" }) : null
  ] });
}
function CS() {
  return /* @__PURE__ */ S("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ S("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: Ur }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(Hr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(Hr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: hn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: F0, stroke: hn }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: Ur, stroke: hn }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: hn }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: Ur, stroke: hn }),
    /* @__PURE__ */ h("path", { d: Rf, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: Rf, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: Ur, stroke: "#6E5216" }),
    /* @__PURE__ */ h(Hr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(Hr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
const If = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, z0 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function $0(e, t) {
  return z0.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const L7 = (e, t) => z0.has(e.kind) && $0(e, t), PS = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function ES({ count: e, used: t = !1, done: n = !1 }) {
  return n ? /* @__PURE__ */ S("span", { title: "All used", className: "flex h-[18px] shrink-0 items-center text-pass", children: [
    /* @__PURE__ */ h(fc, { draw: !0 }),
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
            style: a.kind === "oring" ? { border: `2px solid ${If.oring}` } : { backgroundColor: If[a.kind] ?? "#5A5E66" }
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
const LS = en(null);
function $7({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Ne(LS);
  return /* @__PURE__ */ S("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      S0,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ S("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(Yo, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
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
const Vf = de.out;
function W7({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(nt, { children: e ? /* @__PURE__ */ h(IS, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function IS({ expected: e, label: t, onStop: n }) {
  const i = Se(), [r] = F(() => performance.now()), [s, o] = F(0), [a, l] = F(!1);
  return z(() => {
    const c = setInterval(() => o((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ S(
    K.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Z.settle, ease: Vf, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: Z.settle, ease: Vf },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Ni(s) }),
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
const VS = de.out, OS = de.inOut, fn = 31, uo = 226, Wa = uo - fn, FS = 700, zS = 7;
function $S(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Wa / e * i >= zS) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: fn - 1 + (r + 1) * n * Wa / e, long: (r + 1) % 5 === 0 }));
}
function BS({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = Se() === !0, o = St(), a = So(fn), l = So(0), c = V(r);
  c.current = r;
  const [u, d] = F(t), f = fn + Wa * Math.min(1, Math.max(0, e / t)), p = V({ to: f, total: t });
  p.current = { to: f, total: t };
  const m = V(fn), g = V(void 0);
  z(() => {
    if (i) return;
    const v = (k) => {
      clearTimeout(g.current), g.current = void 0, m.current = p.current.to, d(p.current.total), s ? a.jump(m.current) : yi(a, m.current, k ? { duration: Z.arrive, ease: OS } : { duration: Z.settle, ease: VS });
    };
    f >= m.current ? v(!1) : g.current ??= setTimeout(() => v(!0), FS);
  }, [f, t, i, s]), z(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), z(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, m.current = fn, s) return c.current?.();
    let v;
    const k = yi(a, fn, {
      duration: 0.14,
      ease: "easeIn",
      onComplete: () => {
        v = yi(l, [0, -2, 0], { duration: 0.1, ease: "easeOut", onComplete: () => c.current?.() });
      }
    });
    return () => {
      k.stop(), v?.stop();
    };
  }, [i, s]);
  const y = eo(a, (v) => Math.min(v + 4, uo)), x = eo(a, (v) => Math.max(0, v - 24)), b = eo(a, (v) => v > fn + 0.5 ? 1 : 0);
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
  return /* @__PURE__ */ h(nt, { children: e ? /* @__PURE__ */ h(_S, { ...t }, "waiting") : null });
}
function _S({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = zl(), [a] = F(() => performance.now()), [l, c] = F(0);
  z(() => {
    const b = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(b);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = F(null), [p, m] = F(!1);
  z(() => {
    if (u)
      return f({ done: n, total: i }), m(!1);
    const b = setTimeout(() => m(!0), WS);
    return () => clearTimeout(b);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, y = V(!1), x = () => {
    if (!s) return o();
    y.current = !0, f(null);
  };
  return z(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ S("div", { "aria-hidden": s ? void 0 : !0, className: G("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: dc(uc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ S("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ S("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ S("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(BS, { ...g, label: e, over: !s || p && !u, onGone: x }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ S(K.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: Z.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Ni(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= jS ? r : null })
    ] })
  ] });
}
const B0 = de.out, US = 3e3;
function U7({ on: e }) {
  const t = Se();
  return /* @__PURE__ */ h(nt, { children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Z.settle, ease: B0 },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function H7({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = Se(), a = V(e), [l, c] = F(!1), [u, d] = F(!1), f = u || r;
  z(() => {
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
    transition: { duration: o ? 0 : Z.settle, ease: B0 }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(nt, { mode: "popLayout", initial: !1, children: p ? /* @__PURE__ */ h(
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
        /* @__PURE__ */ h(fc, { draw: !0, className: "text-pass" }),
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
  const s = Se() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ S(
    K.div,
    {
      ...o,
      transition: { duration: s ? 0 : Z.settle, ease: HS },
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
const GS = de.out, qS = { duration: Z.settle, ease: GS }, KS = { duration: 0 };
function YS({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = V("idle"), s = V(0), o = V(null), a = V(!0), l = V(e);
  l.current = e;
  const c = Te(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), u = Te(() => {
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
  return z(() => (a.current = !0, () => {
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
      transition: e ? void 0 : { duration: Z.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ h("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Of({ d: e, extra: t }) {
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
  const c = Se(), { status: u, run: d, pending: f } = YS({ action: r, resetAfter: s }), p = c ? KS : qS, m = [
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
      icon: /* @__PURE__ */ h(Of, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(Of, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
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
          f || (bi("press"), d());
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
const Ff = de.out;
function ZS(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = V(e), s = V(null);
  return z(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), z(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function K7({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = ZS(e, i), l = Se(), c = t ? t(e) : String(e), [u, d] = F(c);
  z(() => {
    const m = setTimeout(() => d(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const f = { duration: l ? 0 : Z.settle, ease: Ff }, p = { duration: l ? 0 : Z.tick * 2, ease: Ff };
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(nt, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ h(nt, { initial: !1, children: o && s ? /* @__PURE__ */ h(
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
const QS = de.out, zf = [100, 93, 97, 88, 95, 91];
function JS(e, t) {
  return t > 1 && e === t - 1 ? 62 : zf[(e * 7 + 3) % zf.length];
}
function eA({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), s = V(0);
  return z(() => {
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
  const { showSkeleton: c } = eA({ loading: e, delay: s, minVisible: o }), u = Se(), d = V(null), f = V(null), [p, m] = F(!1), g = r ?? n * i, y = { duration: u ? 0 : Z.settle, ease: QS };
  return z(() => {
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
        /* @__PURE__ */ h(nt, { initial: !1, children: c ? /* @__PURE__ */ h(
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
const $f = de.out, Bf = 0.35, tA = 2200;
function X7({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = Se(), l = St(), [c, u] = F(0), d = e === null;
  z(() => {
    if (!d || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function T() {
      const E = Bf * (1 - Math.exp(-(performance.now() - v) / tA));
      u((C) => Math.max(C, E)), Bf - E > 2e-3 && (k = requestAnimationFrame(T));
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(d ? c : 0, f), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), y = !d && m >= 1, x = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, b = { duration: a ? 0 : Z.settle, ease: $f };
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
            transition: { duration: a ? 0 : Z.tick, ease: $f }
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
const Gs = de.out, jf = { duration: 0 }, Wf = {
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
  const [r, s] = F(t), o = e ?? r, a = V(n);
  a.current = n;
  const l = V(i);
  l.current = i;
  const c = Te((m) => {
    s(m), a.current?.(m);
  }, []), u = Te(() => c("folded"), [c]), d = Te(() => c("open"), [c]), f = Te(() => c(o === "open" ? "folded" : "open"), [c, o]), p = Te(() => {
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
  const f = Se() === !0, p = St(), m = `${p}-body`, g = `${p}-title`, { state: y, open: x, dismissed: b, toggle: v, fold: k, dismiss: T } = nA({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), C = { duration: f ? 0 : Z.settle, ease: Gs };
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
            className: G("rounded-[12px] border", Wf[r].surface, d),
            children: [
              /* @__PURE__ */ S("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0", Wf[r].mark), children: /* @__PURE__ */ h(ee, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ S(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (P) => {
                      P.key !== "Escape" || !x || (P.stopPropagation(), k());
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
                          transition: f ? jf : { duration: Z.tick, ease: Gs },
                          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(Yo, { icon: "xmark", label: u, onClick: T }) : null
              ] }),
              E ? /* @__PURE__ */ h(
                K.div,
                {
                  id: m,
                  inert: !x,
                  initial: !1,
                  animate: { height: x ? "auto" : 0, opacity: x ? 1 : 0 },
                  transition: f ? jf : { height: C, opacity: { duration: Z.tick, ease: Gs, delay: x ? 0.05 : 0 } },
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
const iA = de.out, j0 = { duration: 0 }, rA = { duration: Z.coast, ease: "linear", repeat: 1 / 0 };
function Q7({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = V(0), r = V(null), s = Te(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = Te(
    (d) => {
      s(), i.current += 1;
      const f = `activity-${i.current}`;
      return n({ ...d, id: f, tone: "working" }), f;
    },
    [s]
  ), a = Te((d) => {
    n((f) => f && { ...f, ...d });
  }, []), l = Te(() => {
    s(), n(null);
  }, [s]), c = Te(
    (d) => {
      n((f) => f && { ...f, ...d, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), u = Te(
    (d) => {
      s(), n((f) => f && { ...f, ...d, tone: "fail" });
    },
    [s]
  );
  return z(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function J7({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = Se() === !0, s = oA(e, r ? 0 : Z.settle * 1e3), o = !e && s !== null, [a, l] = F(""), c = V(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
  return z(() => {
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
        transition: r ? j0 : { duration: Z.settle, ease: iA },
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
          t && u !== "working" ? /* @__PURE__ */ h(Yo, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function oA(e, t) {
  const [n, i] = F(e);
  return e && e !== n && i(e), z(() => {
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
const aA = de.out, _f = { duration: 0 }, lA = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function e8({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = lA,
  className: r
}) {
  const s = Se() === !0, [o, a] = F(0);
  z(() => {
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
        /* @__PURE__ */ h(nt, { initial: !1, children: e > 0 ? /* @__PURE__ */ S(
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: _f } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? _f : { duration: Z.settle, ease: aA },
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
const W0 = de.out, li = { duration: 0 };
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
      transition: { duration: e ? 0 : Z.settle, ease: W0 }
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
      transition: e ? li : { duration: Z.coast / 2, ease: "linear", repeat: 1 / 0 },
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
  const { rows: s, complete: o, sentence: a } = cA({ steps: e, current: t, failed: n }), l = Se() === !0, [c, u] = F("");
  z(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : Z.settle, ease: W0 };
  return /* @__PURE__ */ S("div", { className: G("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ S(
      "li",
      {
        "data-status": f.status,
        "aria-current": f.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ h("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ h(nt, { initial: !1, children: f.status === "done" ? /* @__PURE__ */ h(
            K.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: li },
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
              exit: { opacity: 0, transition: li },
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
              exit: { opacity: 0, transition: li },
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
              exit: { opacity: 0, transition: li },
              transition: li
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
  const o = gA[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Dt(() => xA(o, a), [o, a]), u = Se() ? { duration: 0 } : { duration: Z.settle, ease: pA };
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
  const t = Se() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(nt, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Z.tick, ease: U0 },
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
  const [i, r] = F(0), s = V(!1), o = e.length;
  z(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, bi("scan"));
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
    /* @__PURE__ */ h(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(nt, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ S(
      K.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Z.settle, ease: U0 },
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
function Uf(e) {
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
  const n = Uf(e), i = Uf(t), r = [];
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
const Hf = 12;
function r8({ input: e, className: t }) {
  const [n, i] = F(null), [r, s] = F(!1), o = _l(n !== null), a = SA(e), l = a?.before !== void 0 ? kA(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = MA(a.before ?? "", a.after), d = r ? u : u.slice(0, Hf);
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
      !r && u.length > Hf ? /* @__PURE__ */ h(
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
  const n = Se() === !0;
  return /* @__PURE__ */ h(nt, { initial: !1, children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Z.tick, ease: H0 },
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
  const [r, s] = F(0), o = Se() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ h(nt, { initial: !1, children: /* @__PURE__ */ h(
    K.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Z.settle, ease: H0 },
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
  fc as DrawnCheck,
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
  Yo as IconButton,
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
  Na as SegmentedControl,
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
  d6 as StepStage,
  t8 as TaskSteps,
  k6 as Thing,
  nm as ToolStepCard,
  q2 as ToolStepGroup,
  Dk as UnitContext,
  G7 as UpdateCard,
  K7 as ValueFlash,
  o7 as ViewerIsland,
  U7 as WorkingFrame,
  QA as askedSizes,
  Nf as bedLine,
  uc as brand,
  l7 as canMakeVideo,
  MA as changedLines,
  Ok as changedSize,
  Zp as clock,
  k7 as colorName,
  w7 as countName,
  bi as cue,
  x7 as currentVariant,
  H6 as decimals,
  kA as diffDefaults,
  Ik as dimensionSource,
  y7 as dirtyValues,
  Z as duration,
  de as ease,
  Ni as elapsedLabel,
  Jp as formatBbox,
  a7 as handOn,
  co as heardMm,
  _o as inches,
  HA as initials,
  C0 as isCount,
  jt as isDark,
  b7 as isLength,
  Uf as keywordDefaults,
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
  Qp as relativeTime,
  Wl as rev,
  cc as saidIn,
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
  Pf as tidy,
  t7 as toolUnits,
  I7 as totalHardware,
  A0 as typedNumber,
  N0 as unitOf,
  YS as useAsyncAction,
  _l as useAutoHeight,
  Um as useBeside,
  mS as useBlurUpImage,
  nA as useCollapsibleBanner,
  Hm as useContextMenu,
  WA as useCopyToClipboard,
  cS as useHoldToConfirm,
  rh as useIsDark,
  Q7 as useLiveActivity,
  oh as useModal,
  Ko as useSizeSaid,
  eA as useSkeletonSwap,
  cA as useTaskSteps,
  Lk as useUnit,
  ZS as useValueFlash,
  $6 as videoOf,
  dt as words
};
