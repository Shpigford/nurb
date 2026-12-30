import * as Po from "react";
import { useSyncExternalStore as X0, useRef as I, useLayoutEffect as Je, useState as O, useEffect as z, useCallback as Ce, createContext as Zt, useId as kt, useContext as Ne, useInsertionEffect as za, useMemo as Pt, Children as Z0, isValidElement as Q0, Fragment as Ba, createElement as J0, forwardRef as $a, Component as eg, useImperativeHandle as $f } from "react";
import { jsx as h, jsxs as M, Fragment as q } from "react/jsx-runtime";
import G from "clsx";
import tg from "react-markdown";
import { MathUtils as Ee, Mesh as oe, Ray as ng, Matrix4 as lt, Vector3 as L, Group as ye, MeshStandardMaterial as pn, MeshBasicMaterial as De, GreaterDepth as jf, DoubleSide as Nt, IncrementWrapStencilOp as Go, BackSide as ig, AlwaysStencilFunc as rg, DecrementWrapStencilOp as qo, FrontSide as og, Color as Pe, LineBasicMaterial as Ut, BufferAttribute as ft, PlaneGeometry as lr, BoxGeometry as ja, SphereGeometry as ki, BufferGeometry as Ht, LineSegments as Yi, EdgesGeometry as Wa, Box3 as Fe, Quaternion as Tt, Frustum as sg, SRGBColorSpace as _a, Vector2 as wt, Triangle as Wf, Euler as Bs, RingGeometry as ag, CylinderGeometry as lg, LatheGeometry as cg, CanvasTexture as ug, WebGLRenderTarget as dg, Scene as so, OrthographicCamera as fg, ShaderMaterial as _f, TextureLoader as hg, CatmullRomCurve3 as Uf, TubeGeometry as Hf, ExtrudeGeometry as pg, ShapeGeometry as Gf, Float32BufferAttribute as mg, Shape as qf, Plane as Ua, DirectionalLight as gg, ShadowMaterial as yg, NeutralToneMapping as xg, PCFShadowMap as wg, PMREMGenerator as bg, WebGLRenderer as vg, ReplaceStencilOp as Ko, NotEqualStencilFunc as kg, PerspectiveCamera as Kf, Raycaster as Mg, Box2 as Sg, Sphere as Ag, InstancedMesh as Tg } from "three";
import { LineMaterial as Gt } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as bt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as mn } from "three/addons/lines/LineSegmentsGeometry.js";
import { OrbitControls as Cg } from "three/addons/controls/OrbitControls.js";
import { createPortal as Ha } from "react-dom";
import { GLTFLoader as Mc } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment as Pg } from "three/addons/environments/RoomEnvironment.js";
const Yf = {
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
function Ng(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Yf, e);
}
const Ga = 0.05, Eg = 0.05, Dg = 1e-3, Lg = 4;
function Rg(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Ga);
}
function Vg(e, t, n, i) {
  const r = n.attack + n.decay + Ga, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let d = 0; d < s; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const u = e.createGain();
  u.gain.setValueAtTime(1e-4, i), u.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), u.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(u).connect(t), l.start(i), l.stop(i + r);
}
function Ig(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Og(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Ga));
}
function Fg(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Dg) / Math.log(e.feedback)));
}
let Yo = null;
function zg(e) {
  if (Yo)
    return Yo;
  const t = e.createGain();
  t.gain.value = Lg;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Yo = t, t;
}
function Sc(e, t, n) {
  const i = e.currentTime, r = zg(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? Ig(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Rg(e, s, l, c) : Vg(e, s, l, c);
  }
  const a = (Og(t) + Fg(t.shimmer) + Eg) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let Ar = null, $s = !0, js = 1;
function Xf(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Bg(e) {
  typeof e == "boolean" && ($s = e);
}
function $g(e) {
  js = Xf(e, js);
}
function jg() {
  if (Ar)
    return Ar;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Ar = new e();
  } catch {
    return null;
  }
  return Ar;
}
function Wg(e = "chime", t) {
  if (!$s || !Ng(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = js * Xf(t?.volume, 1);
  if (n === 0)
    return;
  const i = jg();
  if (!i)
    return;
  const r = Yf[e];
  if (i.state === "running")
    Sc(i, r, n);
  else
    try {
      i.resume().then(() => {
        $s && i.state === "running" && Sc(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const fi = "nurb-sound-enabled", qa = "nurb-sound-volume", Ac = "nurb-completion-sound", Ka = 0.6;
function Vn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function ao(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Ya(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Ka;
}
function iA() {
  const e = Vn(Ac);
  e !== null && (e === "off" && Vn(fi) === null && ao(fi, "off"), ao(Ac, null));
  const t = Vn(fi) !== "off", n = Vn(qa), i = n === null ? Ka : Ya(Number(n));
  return Xa(t, i), { enabled: t, volume: i };
}
function rA(e) {
  ao(fi, e ? null : "off"), Xa(e, _g());
}
function oA(e) {
  const t = Ya(e);
  ao(qa, String(t)), Xa(Vn(fi) !== "off", t);
}
function _g() {
  const e = Vn(qa);
  return e === null ? Ka : Ya(Number(e));
}
function Xa(e, t) {
  try {
    Bg(e), $g(t);
  } catch {
  }
}
function yi(e, t) {
  if (!(typeof window > "u") && Vn(fi) !== "off")
    try {
      Wg(e, t);
    } catch {
    }
}
const Ws = "nurb-theme", Zf = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Ug() {
  let e = null;
  try {
    e = localStorage.getItem(Ws);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function _s() {
  const e = Ug(), t = e === "dark" || e === "system" && !!Zf?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function sA(e) {
  try {
    e === "system" ? localStorage.removeItem(Ws) : localStorage.setItem(Ws, e);
  } catch {
  }
  _s();
}
function aA() {
  _s(), /win/i.test(navigator.platform) && (document.documentElement.dataset.scrollbars = "nurb"), Zf?.addEventListener("change", _s);
}
const vt = () => document.documentElement.dataset.theme === "dark", Hg = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Qf = () => X0(Hg, vt, () => !1), J = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, fe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
}, Gg = 140;
function Jf() {
  const e = I(null);
  return Je(() => {
    const t = e.current;
    return t instanceof HTMLDialogElement && t.showModal(), () => {
      const n = qg() ? Kg(t) : void 0;
      t instanceof HTMLDialogElement && t.close?.(), n?.box.width && queueMicrotask(() => {
        t.isConnected || Yg(t, n);
      });
    };
  }, []), e;
}
const qg = () => typeof Element.prototype.animate == "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function Kg(e) {
  return {
    box: e.getBoundingClientRect(),
    scrim: e instanceof HTMLDialogElement ? getComputedStyle(e, "::backdrop").backgroundColor : "transparent",
    // A list somebody scrolled would jump to its top when it goes back into the page.
    scrolled: [e, ...e.querySelectorAll("*")].filter((t) => t.scrollTop || t.scrollLeft).map((t) => [t, t.scrollTop, t.scrollLeft])
  };
}
function Yg(e, { box: t, scrim: n, scrolled: i }) {
  const r = document.createElement("div");
  r.inert = !0, r.ariaHidden = "true", Object.assign(r.style, { position: "fixed", inset: "0", zIndex: "100", pointerEvents: "none", background: n }), Object.assign(e.style, { position: "fixed", margin: "0", left: `${t.left}px`, top: `${t.top}px`, width: `${t.width}px`, height: `${t.height}px`, maxWidth: "none", maxHeight: "none", animation: "none" }), e instanceof HTMLDialogElement && e.setAttribute("open", ""), r.append(e), ([...document.querySelectorAll("dialog:modal")].pop() ?? document.body).append(r);
  for (const [a, l, c] of i) a.scrollTo({ top: l, left: c, behavior: "instant" });
  const o = () => r.remove();
  r.animate({ opacity: [1, 0] }, { duration: Gg, easing: "ease-out", fill: "forwards" }).finished.then(o, o);
}
function lA({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = O("idle"), s = I(null);
  z(() => () => {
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
        else if (!Xg(l)) throw new Error("clipboard unavailable");
        yi("success"), t?.(l), o("copied");
      } catch (c) {
        yi("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function Xg(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Zg = {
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
      children: Zg[e]
    }
  );
}
const Za = Zt({});
function cr(e) {
  const t = I(null);
  return t.current === null && (t.current = e()), t.current;
}
const Qg = typeof window < "u", Xi = Qg ? Je : z, ur = /* @__PURE__ */ Zt(null);
function Qa(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function jn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Et = (e, t, n) => n > t ? t : n < e ? e : n;
function Us(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Un = () => {
}, mt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Un = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Us(t, n));
}, mt = (e, t, n) => {
  if (!e)
    throw new Error(Us(t, n));
});
const qt = {}, Ja = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), el = (e) => typeof e == "object" && e !== null, tl = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function eh(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const Ct = /* @__NO_SIDE_EFFECTS__ */ (e) => e, dr = (...e) => e.reduce((t, n) => (i) => n(t(i))), xi = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class lo {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Qa(this.subscriptions, t), () => this.remove(t);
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
const ct = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, ht = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, th = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Tc = /* @__PURE__ */ new Set();
function No(e, t, n) {
  e || Tc.has(t) || (console.warn(Us(t, n)), Tc.add(t));
}
const Jg = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, nh = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, e1 = 1e-7, t1 = 12;
function n1(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = nh(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > e1 && ++a < t1);
  return o;
}
// @__NO_SIDE_EFFECTS__
function fr(e, t, n, i) {
  if (e === t && n === i)
    return Ct;
  const r = (s) => n1(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : nh(r(s), t, i);
}
const ih = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, nl = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), rh = /* @__PURE__ */ fr(0.33, 1.53, 0.69, 0.99), il = /* @__PURE__ */ nl(rh), oh = /* @__PURE__ */ ih(il), sh = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * il(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), rl = (e) => 1 - Math.sin(Math.acos(e)), ah = /* @__PURE__ */ nl(rl), lh = /* @__PURE__ */ ih(rl), i1 = /* @__PURE__ */ fr(0.42, 0, 1, 1), r1 = /* @__PURE__ */ fr(0, 0, 0.58, 1), ch = /* @__PURE__ */ fr(0.42, 0, 0.58, 1), uh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function dh(e, t) {
  return /* @__PURE__ */ uh(e) ? e[Jg(0, e.length, t)] : e;
}
const fh = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Cc = {
  linear: Ct,
  easeIn: i1,
  easeInOut: ch,
  easeOut: r1,
  circIn: rl,
  circInOut: lh,
  circOut: ah,
  backIn: il,
  backInOut: oh,
  backOut: rh,
  anticipate: sh
}, o1 = (e) => typeof e == "string", Pc = (e) => {
  if (/* @__PURE__ */ fh(e)) {
    mt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ fr(t, n, i, r);
  } else if (o1(e))
    return mt(Cc[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Cc[e];
  return e;
}, Tr = [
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
function s1(e) {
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
      const m = d && i ? t : n;
      return u && s.add(c), m.add(c), c;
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
const a1 = 40;
function hh(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Tr.reduce((v, k) => (v[k] = s1(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: u, update: d, preRender: f, render: m, postRender: p } = o, g = () => {
    const v = qt.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, a1), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), u.process(r), d.process(r), f.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, y = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Tr.reduce((v, k) => {
    const S = o[k];
    return v[k] = (N, C = !1, E = !1) => (n || y(), S.schedule(N, C, E)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < Tr.length; k++)
      o[Tr[k]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: se, cancel: Kt, state: Ie, steps: Xo } = /* @__PURE__ */ hh(typeof requestAnimationFrame < "u" ? requestAnimationFrame : Ct, !0);
let _r;
function l1() {
  _r = void 0;
}
const Qe = {
  now: () => (_r === void 0 && Qe.set(Ie.isProcessing || qt.useManualTiming ? Ie.timestamp : performance.now()), _r),
  set: (e) => {
    _r = e, queueMicrotask(l1);
  }
}, hi = (e) => Math.round(e * 1e5) / 1e5, ph = (e) => (t) => typeof t == "string" && t.startsWith(e), mh = /* @__PURE__ */ ph("--"), c1 = /* @__PURE__ */ ph("var(--"), ol = (e) => c1(e) ? u1.test(e.split("/*")[0].trim()) : !1, u1 = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Nc(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Mi = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Zi = {
  ...Mi,
  transform: (e) => Et(0, 1, e)
}, Cr = {
  ...Mi,
  default: 1
}, sl = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function d1(e) {
  return e == null;
}
const f1 = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, al = (e, t) => (n) => !!(typeof n == "string" && f1.test(n) && n.startsWith(e) || t && !d1(n) && Object.prototype.hasOwnProperty.call(n, t)), gh = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(sl);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, h1 = (e) => Et(0, 255, e), Zo = {
  ...Mi,
  transform: (e) => Math.round(h1(e))
}, In = {
  test: /* @__PURE__ */ al("rgb", "red"),
  parse: /* @__PURE__ */ gh("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Zo.transform(e) + ", " + Zo.transform(t) + ", " + Zo.transform(n) + ", " + hi(Zi.transform(i)) + ")"
};
function p1(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Hs = {
  test: /* @__PURE__ */ al("#"),
  parse: p1,
  transform: In.transform
}, hr = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), jt = /* @__PURE__ */ hr("deg"), Ot = /* @__PURE__ */ hr("%"), W = /* @__PURE__ */ hr("px"), m1 = /* @__PURE__ */ hr("vh"), g1 = /* @__PURE__ */ hr("vw"), Ec = {
  ...Ot,
  parse: (e) => Ot.parse(e) / 100,
  transform: (e) => Ot.transform(e * 100)
}, ai = {
  test: /* @__PURE__ */ al("hsl", "hue"),
  parse: /* @__PURE__ */ gh("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Ot.transform(hi(t)) + ", " + Ot.transform(hi(n)) + ", " + hi(Zi.transform(i)) + ")"
}, Oe = {
  test: (e) => In.test(e) || Hs.test(e) || ai.test(e),
  parse: (e) => In.test(e) ? In.parse(e) : ai.test(e) ? ai.parse(e) : Hs.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? In.transform(e) : ai.transform(e),
  getAnimatableNone: (e) => {
    const t = Oe.parse(e);
    return t.alpha = 0, Oe.transform(t);
  }
}, y1 = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, yh = /* @__PURE__ */ new RegExp(sl.source), xh = /* @__PURE__ */ new RegExp(y1.source, "i");
function x1(e) {
  return isNaN(e) && typeof e == "string" && (yh.test(e) || xh.test(e));
}
const wh = "number", bh = "color", w1 = "var", b1 = "var(", Dc = "${}", v1 = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function k1(e) {
  const t = e.toString();
  return yh.test(t) || xh.test(t);
}
function Qi(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(v1, (l) => (Oe.test(l) ? (i.color.push(s), r.push(bh), n.push(Oe.parse(l))) : l.startsWith(b1) ? (i.var.push(s), r.push(w1), n.push(l)) : (i.number.push(s), r.push(wh), n.push(parseFloat(l))), ++s, Dc)).split(Dc);
  return { values: n, split: a, indexes: i, types: r };
}
function M1(e) {
  return Qi(e).values;
}
function vh({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === wh ? r += hi(i[s]) : o === bh ? r += Oe.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function S1(e) {
  return vh(Qi(e));
}
const A1 = (e) => typeof e == "number" ? 0 : Oe.test(e) ? Oe.getAnimatableNone(e) : e, T1 = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : A1(e);
function C1(e) {
  const t = Qi(e);
  return vh(t)(t.values.map((i, r) => T1(i, t.split[r])));
}
const pt = {
  test: x1,
  parse: M1,
  createTransformer: S1,
  getAnimatableNone: C1
};
function Qo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function P1({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = Qo(l, a, e + 1 / 3), s = Qo(l, a, e), o = Qo(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function co(e, t) {
  return (n) => n > 0 ? t : e;
}
const ce = (e, t, n) => e + (t - e) * n, Jo = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, N1 = [Hs, In, ai], E1 = (e) => N1.find((t) => t.test(e));
function Lc(e) {
  const t = E1(e);
  if (!t)
    return Un(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === ai && (n = P1(n)), n;
}
const Rc = (e, t) => {
  const n = Lc(e), i = Lc(t);
  if (!n || !i)
    return co(e, t);
  const r = { ...n };
  return (s) => (r.red = Jo(n.red, i.red, s), r.green = Jo(n.green, i.green, s), r.blue = Jo(n.blue, i.blue, s), r.alpha = ce(n.alpha, i.alpha, s), In.transform(r));
}, Gs = /* @__PURE__ */ new Set(["none", "hidden"]);
function D1(e, t) {
  return Gs.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function L1(e, t) {
  return (n) => ce(e, t, n);
}
function ll(e) {
  return typeof e == "number" ? L1 : typeof e == "string" ? ol(e) ? co : Oe.test(e) ? Rc : I1 : Array.isArray(e) ? kh : typeof e == "object" ? Oe.test(e) ? Rc : R1 : co;
}
function kh(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => ll(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function R1(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = ll(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function V1(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const I1 = (e, t) => {
  const n = pt.createTransformer(t), i = Qi(e), r = Qi(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Gs.has(e) && !r.values.length || Gs.has(t) && !i.values.length ? D1(e, t) : dr(kh(V1(i, r), r.values), n) : (Un(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), co(e, t));
}, Vc = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function O1(e, t) {
  const n = Vc.exec(e);
  if (!n)
    return;
  const i = Vc.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => hi(ce(s, o, a)) + r;
}
function cl(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return ce(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = O1(e, t);
    if (r)
      return r;
  }
  return ll(e)(e, t);
}
const F1 = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => se.update(t, n),
    stop: () => Kt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Ie.isProcessing ? Ie.timestamp : Qe.now()
  };
}, Mh = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, ul = 2e4;
function dl(e, t = 50, n = ul, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Sh(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(dl(i), ul);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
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
function qs(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const z1 = 12;
function B1(e, t, n) {
  let i = n;
  for (let r = 1; r < z1; r++)
    i = i - e(i) / t(i);
  return i;
}
const es = 1e-3;
function $1({ duration: e = ke.duration, bounce: t = ke.bounce, velocity: n = ke.velocity, mass: i = ke.mass }) {
  let r, s;
  Un(e <= /* @__PURE__ */ ct(ke.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Et(ke.minDamping, ke.maxDamping, o), e = Et(ke.minDuration, ke.maxDuration, /* @__PURE__ */ ht(e)), o < 1 ? (r = (c) => {
    const u = c * o, d = u * e, f = u - n, m = qs(c, o), p = Math.exp(-d);
    return es - f / m * p;
  }, s = (c) => {
    const d = c * o * e, f = d * n + n, m = o * o * c * c * e, p = Math.exp(-d), g = qs(c * c, o);
    return (-r(c) + es > 0 ? -1 : 1) * ((f - m) * p) / g;
  }) : (r = (c) => {
    const u = Math.exp(-c * e), d = (c - n) * e + 1;
    return -es + u * d;
  }, s = (c) => {
    const u = Math.exp(-c * e), d = (n - c) * (e * e);
    return u * d;
  });
  const a = 5 / e, l = B1(r, s, a);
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
const Ah = ["duration", "bounce"], Th = ["stiffness", "damping", "mass"];
function uo(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function j1(e) {
  let t = {
    velocity: ke.velocity,
    stiffness: ke.stiffness,
    damping: ke.damping,
    mass: ke.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!uo(e, Th) && uo(e, Ah))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Et(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ke.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = $1({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ke.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Ji(e = ke.visualDuration, t = ke.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: u, isResolvedFromDuration: d } = j1({
    ...n,
    velocity: -/* @__PURE__ */ ht(n.velocity || 0)
  }), f = a / (2 * Math.sqrt(o * l)), m = /* @__PURE__ */ ht(Math.sqrt(o / l)), p = f * m, g = {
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
  let w, b, v;
  if (f < 1) {
    const C = qs(m, f), E = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      E.A = (g.velocity + p * g.delta) / C, E.sinC = p * E.A + g.delta * C, E.cosC = p * g.delta - E.A * C;
    };
    const A = (T) => {
      T !== E.t && (E.t = T, E.env = Math.exp(-p * T), E.sin = Math.sin(C * T), E.cos = Math.cos(C * T));
    };
    w = (T) => (A(T), g.target - E.env * (E.A * E.sin + g.delta * E.cos)), b = (T) => (A(T), E.env * (E.sinC * E.sin + E.cosC * E.cos));
  } else if (f === 1) {
    w = (E) => g.target - Math.exp(-m * E) * (g.delta + (g.velocity + m * g.delta) * E);
    const C = { C: 0 };
    v = () => {
      C.C = g.velocity + m * g.delta;
    }, b = (E) => Math.exp(-m * E) * (m * C.C * E - g.velocity);
  } else {
    const C = m * Math.sqrt(f * f - 1);
    w = (A) => {
      const T = Math.exp(-p * A), V = Math.min(C * A, 300);
      return g.target - T * ((g.velocity + p * g.delta) * Math.sinh(V) + C * g.delta * Math.cosh(V)) / C;
    };
    const E = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      E.P = (g.velocity + p * g.delta) / C, E.sinh = p * E.P - g.delta * C, E.cosh = p * g.delta - E.P * C;
    }, b = (A) => {
      const T = Math.exp(-p * A), V = Math.min(C * A, 300);
      return T * (E.sinh * Math.sinh(V) + E.cosh * Math.cosh(V));
    };
  }
  v();
  const k = !uo(n, Th) && uo(n, Ah), S = d && c || null, N = {
    calculatedDuration: S,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, E) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = k ? 0 : -/* @__PURE__ */ ht(E), n.restSpeed && n.restDelta || y(), N.calculatedDuration = S, s.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ ct(b(C)),
    next: (C) => {
      const E = w(C);
      if (d)
        s.done = C >= c;
      else {
        const A = /* @__PURE__ */ ct(b(C));
        s.done = Math.abs(A) <= g.restSpeed && Math.abs(g.target - E) <= g.restDelta;
      }
      return s.value = s.done ? g.target : E, s;
    },
    toString: () => {
      const C = Math.min(dl(N), ul), E = Mh((A) => N.next(C * A).value, C, 30);
      return C + "ms " + E;
    },
    toTransition: () => {
    }
  };
  return N;
}
Ji.applyToOptions = (e) => {
  const t = Sh(e, 100, Ji);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ ct(t.duration), e.type = "keyframes", e;
};
function Ks({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: u }) {
  const d = e[0], f = {
    done: !1,
    value: d
  }, m = (C) => C < a || C > l, p = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const y = d + g, w = o === void 0 ? y : o(y);
  w !== y && (g = w - d);
  const b = (C) => -g * Math.exp(-C / i), v = (C) => {
    const E = b(C);
    f.done = Math.abs(E) <= c, f.value = f.done ? w : w + E;
  };
  let k, S;
  const N = (C) => {
    m(f.value) && (k = C, S = Ji({
      keyframes: [f.value, p(f.value)],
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
  return N(0), {
    calculatedDuration: null,
    next: (C) => {
      let E = !1;
      return !S && k === void 0 && (E = !0, v(C), N(C)), k !== void 0 && C >= k ? S.next(C - k) : (!E && v(C), f);
    }
  };
}
function W1(e, t, n) {
  const i = [], r = n || qt.mix || cl, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || Ct : t;
      a = dr(l, a);
    }
    i.push(a);
  }
  return i;
}
function Ch(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (mt(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = W1(t, i, r), l = a.length, c = (u) => {
    if (o && u < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(u < e[d + 1]); d++)
        ;
    const f = /* @__PURE__ */ xi(e[d], e[d + 1], u);
    return a[d](f);
  };
  return n ? (u) => c(Et(e[0], e[s - 1], u)) : c;
}
function Ph(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ xi(0, t, i);
    e.push(ce(n, 1, r));
  }
}
function Nh(e) {
  const t = [0];
  return Ph(t, e.length - 1), t;
}
function _1(e, t) {
  return e.map((n) => n * t);
}
function U1(e, t) {
  return e.map(() => t || ch).splice(0, e.length - 1);
}
function li({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ uh(i) ? i.map(Pc) : Pc(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, u = l === c ? void 0 : (qt.mix || cl)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (s.value = u ? u(r(e > 0 ? Et(0, 1, d / e) : 1)) : c, s.done = d >= e, s)
    };
  }
  const o = _1(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Nh(t),
    e
  ), a = Ch(o, t, {
    ease: Array.isArray(r) ? r : U1(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const H1 = 5;
function G1(e, t, n) {
  const i = Math.max(t - H1, 0);
  return /* @__PURE__ */ th(n - e(i), t - i);
}
function q1(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : G1((i) => e.next(i).value, t, e.next(t).value);
}
const K1 = (e) => e !== null;
function Eo(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(K1), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const Y1 = {
  decay: Ks,
  inertia: Ks,
  tween: li,
  keyframes: li,
  spring: Ji
};
function Eh(e) {
  typeof e.type == "string" && (e.type = Y1[e.type]);
}
function Dh(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Qe.now(),
    frameTimestamp: Ie.timestamp,
    frameIsProcessing: Ie.isProcessing
  };
}
function Lh(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Dh("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function X1(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Dh("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class fl {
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
const Z1 = (e) => e / 100;
class fo extends fl {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Qe.now() && this.tick(Qe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Lh(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Eh(t);
    const { type: n = li, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || li;
    process.env.NODE_ENV !== "production" && l !== li && mt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== li && typeof a[0] != "number" && (this.mixKeyframes = dr(Z1, cl(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = dl(c));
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
    const { delay: c = 0, keyframes: u, repeat: d, repeatType: f, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: y } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const w = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), b = this.playbackSpeed >= 0 ? w < 0 : w > r;
    this.currentTime = Math.max(w, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, k = i;
    if (d) {
      const E = Math.min(this.currentTime, r) / a;
      let A = Math.floor(E), T = E % 1;
      !T && E >= 1 && (T = 1), T === 1 && A--, A = Math.min(A, d + 1), A % 2 && (f === "reverse" ? (T = 1 - T, m && (T -= m / a)) : f === "mirror" && (k = o)), v = Et(0, 1, T) * a;
    }
    let S;
    b ? (this.delayState.value = u[0], S = this.delayState) : S = k.next(v), s && !b && (S.value = s(S.value));
    let { done: N } = S;
    !b && l !== null && (N = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && N);
    return C && p !== Ks && (S.value = Eo(u, this.options, y, this.speed)), g && g(S.value), C && this.finish(), S;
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
    t = /* @__PURE__ */ ct(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return q1(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(Qe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ ht(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = F1, startTime: n } = this.options;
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
const Q1 = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function J1(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(sl) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = Q1.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const ey = /\b([a-z-]*)\(.*?\)/gu, Ys = {
  ...pt,
  getAnimatableNone: (e) => {
    const t = e.match(ey);
    return t ? t.map(J1).join(" ") : e;
  }
}, Xs = {
  ...pt,
  getAnimatableNone: (e) => {
    const t = pt.parse(e);
    return pt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Ic = {
  ...Mi,
  transform: Math.round
}, Zs = {
  rotate: jt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: jt,
  rotateX: jt,
  rotateY: jt,
  rotateZ: jt,
  scale: Cr,
  scaleX: Cr,
  scaleY: Cr,
  scaleZ: Cr,
  skew: jt,
  skewX: jt,
  skewY: jt,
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
  originX: Ec,
  originY: Ec,
  originZ: W
}, Ft = {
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
  ...Zs,
  zIndex: Ic,
  // SVG
  fillOpacity: Zi,
  strokeOpacity: Zi,
  numOctaves: Ic
}, ty = {
  ...Ft,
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
  filter: Ys,
  WebkitFilter: Ys,
  mask: Xs,
  WebkitMask: Xs
}, Rh = (e) => ty[e], ny = /* @__PURE__ */ new Set([Ys, Xs]);
function hl(e, t) {
  let n = Rh(e);
  return ny.has(n) || (n = pt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function iy(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const On = (e) => e * 180 / Math.PI, Qs = (e) => {
  const t = On(Math.atan2(e[1], e[0]));
  return Js(t);
}, ry = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Qs,
  rotateZ: Qs,
  skewX: (e) => On(Math.atan(e[1])),
  skewY: (e) => On(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Js = (e) => (e = e % 360, e < 0 && (e += 360), e), Oc = Qs, Fc = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), zc = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), oy = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Fc,
  scaleY: zc,
  scale: (e) => (Fc(e) + zc(e)) / 2,
  rotateX: (e) => Js(On(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Js(On(Math.atan2(-e[2], e[0]))),
  rotateZ: Oc,
  rotate: Oc,
  skewX: (e) => On(Math.atan(e[4])),
  skewY: (e) => On(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function ea(e) {
  return e.includes("scale") ? 1 : 0;
}
function ta(e, t) {
  if (!e || e === "none")
    return ea(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = oy, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = ry, r = a;
  }
  if (!r)
    return ea(t);
  const s = i[t], o = r[1].split(",").map(sy);
  return typeof s == "function" ? s(o) : o[s];
}
const Vh = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ta(n, t);
};
function sy(e) {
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
], Qt = /* @__PURE__ */ new Set([...gn, "pathRotation"]), Bc = (e) => e === Mi || e === W, ay = /* @__PURE__ */ new Set(["x", "y", "z"]), ly = gn.filter((e) => !ay.has(e));
function cy(e) {
  const t = [];
  return ly.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const uy = /* @__PURE__ */ new Set(["bottom", "right"]);
function $c(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const Fn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => $c(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => $c(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ta(e, "x"),
  y: ({ transform: e }) => ta(e, "y")
};
Fn.translateX = Fn.x;
Fn.translateY = Fn.y;
const zn = /* @__PURE__ */ new Set();
let na = !1, ia = !1, ra = !1;
function Ih() {
  if (ia) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    zn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), uy.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = cy(r);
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
  ia = !1, na = !1, zn.forEach((e) => e.complete(ra)), zn.clear();
}
function Oh() {
  zn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (ia = !0);
  });
}
function dy() {
  ra = !0, Oh(), Ih(), ra = !1;
}
function fy(e, t, n) {
  if (typeof e == "string") {
    if (Ja(e) || tl(e))
      return parseFloat(e);
    if (!pt.test(e) && pt.test(n))
      return hl(t, n);
  }
  return e ?? void 0;
}
class pl {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (zn.add(this), na || (na = !0, se.read(Oh), se.resolveKeyframes(Ih))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = fy(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    iy(t);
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
const ml = (e) => e.startsWith("--");
function Fh(e, t, n) {
  ml(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const hy = {};
function zh(e, t) {
  const n = /* @__PURE__ */ eh(e);
  return () => hy[t] ?? n();
}
const py = /* @__PURE__ */ zh(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Bh = /* @__PURE__ */ zh(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Bi = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, jc = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Bi([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Bi([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Bi([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Bi([0.33, 1.53, 0.69, 0.99])
};
function $h(e, t) {
  if (e)
    return typeof e == "function" ? Bh() ? Mh(e, t) : "ease-out" : /* @__PURE__ */ fh(e) ? Bi(e) : Array.isArray(e) ? e.map((n) => $h(n, t) || jc.easeOut) : jc[e];
}
function my(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const u = {
    [t]: n
  };
  l && (u.offset = l);
  const d = $h(a, r);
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
function gl(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function gy({ type: e, ...t }) {
  return gl(e) && Bh() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class jh extends fl {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, mt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = gy(t);
    this.animation = my(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const u = Eo(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(u), Fh(n, i, u), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Lh(this, t, c);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && py() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), Ct) : r(this);
  }
}
const Wh = {
  anticipate: sh,
  backInOut: oh,
  circInOut: lh
};
function yy(e) {
  return e in Wh;
}
function xy(e) {
  typeof e.ease == "string" && yy(e.ease) && (e.ease = Wh[e.ease]);
}
const ts = 10;
class wy extends jh {
  constructor(t) {
    xy(t), Eh(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new fo({
      ...o,
      autoplay: !1
    }), l = Math.max(ts, Qe.now() - this.startTime), c = Et(0, ts, l - ts), u = a.sample(l).value, { name: d } = this.options;
    s && d && Fh(s, d, u), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, u, c), a.stop();
  }
}
const Wc = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(pt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function by(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function vy(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = Wc(r, t), a = Wc(s, t);
  return !o || !a ? (o !== a && Un(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : by(e) || (n === "spring" || gl(n)) && i;
}
function oa(e) {
  e.duration = 0, e.type = "keyframes";
}
const sa = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), ky = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function My(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && ky.test(e[t]))
      return !0;
  return !1;
}
const _c = /* @__PURE__ */ new Set([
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
]), Sy = /* @__PURE__ */ eh(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Ay(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(sa.has(n) || _c.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: u } = t.owner.getProps();
  return Sy() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (sa.has(n) || _c.has(n) && My(a)) && (n !== "transform" || !u) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const Ty = 40;
class Cy extends fl {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Qe.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || pl;
    this.keyframeResolver = new a(n, (l, c, u) => this.onKeyframesResolved(l, c, o, !u), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: u } = i;
    this.resolvedAt = Qe.now();
    let d = !0;
    vy(t, s, o, a) || (d = !1, (qt.instantAnimations || !l) && u?.(Eo(t, i, n)), t[0] = t[t.length - 1], oa(i), i.repeat = 0);
    const f = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Ty ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = f), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = d && !c && Ay(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new wy(i);
      } catch {
        g = new fo(i);
      }
    } else
      g = new fo(i);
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
    return this._animation || (this.keyframeResolver?.resume(), dy()), this._animation;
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
class Py {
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
    return Uc(this.animations, "duration");
  }
  get iterationDuration() {
    return Uc(this.animations, "iterationDuration");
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
function Uc(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Ny extends Py {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function _h(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, u) => c.sortNodePosition(u)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const Hc = 30, Ey = (e) => !isNaN(parseFloat(e)), _i = {
  current: void 0
};
class Ui {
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
    this.current = t, this.updatedAt = Qe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Ey(this.current));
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
    return process.env.NODE_ENV !== "production" && No(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new lo())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new lo(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    se.read(() => {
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
    return _i.current && _i.current.push(this), this.current;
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Hc)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Hc);
    return /* @__PURE__ */ th(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Yt(e, t) {
  return new Ui(e, t);
}
function Uh(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function yl(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Uh(n, e) : n;
}
const Dy = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Ly = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Ry = {
  type: "keyframes",
  duration: 0.8
}, Vy = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Iy = (e, { keyframes: t }) => t.length > 2 ? Ry : Qt.has(e) ? e.startsWith("scale") ? Ly(t[1]) : Dy : Vy, Oy = /* @__PURE__ */ new Set([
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
function Fy(e) {
  for (const t in e)
    if (!Oy.has(t))
      return !0;
  return !1;
}
const Do = (e, t, n, i = {}, r, s) => (o) => {
  const a = yl(i, e) || {}, l = a.delay || i.delay || 0;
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
  Fy(a) || Object.assign(u, Iy(e, u)), u.duration && (u.duration = /* @__PURE__ */ ct(u.duration)), u.repeatDelay && (u.repeatDelay = /* @__PURE__ */ ct(u.repeatDelay)), u.from !== void 0 && (u.keyframes[0] = u.from);
  let d = !1;
  if ((u.type === !1 || u.duration === 0 && !u.repeatDelay) && (oa(u), u.delay === 0 && (d = !0)), (qt.instantAnimations || qt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, oa(u), u.delay = 0), u.allowFlatten = !a.type && !a.ease, d && !s && t.get() !== void 0) {
    const f = Eo(u.keyframes, a);
    if (f !== void 0) {
      se.update(() => {
        u.onUpdate(f), u.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new fo(u) : new Cy(u);
}, zy = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function By(e) {
  const t = zy.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const $y = 4;
function Hh(e, t, n = 1) {
  mt(n <= $y, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = By(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return Ja(o) ? parseFloat(o) : o;
  }
  return ol(r) ? Hh(r, t, n + 1) : r;
}
function Gc(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function xl(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Gc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Gc(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function Bn(e, t, n) {
  const i = e.getProps();
  return xl(i, t, n !== void 0 ? n : i.custom, e);
}
const wl = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...gn
]), aa = (e) => Array.isArray(e);
function jy(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Yt(n));
}
function Wy(e) {
  return aa(e) ? e[e.length - 1] || 0 : e;
}
function _y(e, t) {
  const n = Bn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = Wy(s[o]);
    jy(e, o, a);
  }
}
const ze = (e) => !!(e && e.getVelocity);
function Uy(e) {
  return !!(ze(e) && e.add);
}
function la(e, t) {
  const n = e.getValue("willChange");
  if (Uy(n))
    return n.add(t);
  if (!n && qt.WillChange) {
    const i = new qt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function pr(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Hy = "framerAppearId", Gh = "data-" + pr(Hy);
function qh(e) {
  return e.props[Gh];
}
const Gy = typeof window < "u";
function qy({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Kh(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Uh(s, l) : l;
  const c = s?.reduceMotion, u = s?.skipAnimations;
  i && (s = i);
  const d = [], f = r && e.animationState && e.animationState.getState()[r], m = s?.path;
  m && m.animateVisualElement(e, a, s, n, d);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), y = a[p];
    if (y === void 0 || f && qy(f, p))
      continue;
    const w = {
      delay: n,
      ...yl(s || {}, p)
    };
    u && (w.skipAnimations = !0);
    const b = g.get();
    if (b !== void 0 && !g.isAnimating() && !Array.isArray(y) && y === b && !w.velocity) {
      se.update(() => g.set(y));
      continue;
    }
    let v = !1;
    if (Gy && window.MotionHandoffAnimation) {
      const N = qh(e);
      if (N) {
        const C = window.MotionHandoffAnimation(N, p, se);
        C !== null && (w.startTime = C, v = !0);
      }
    }
    la(e, p);
    const k = c ?? e.shouldReduceMotion;
    g.start(Do(p, g, y, k && wl.has(p) ? { type: !1 } : w, e, v));
    const S = g.animation;
    S && d.push(S);
  }
  if (o) {
    const p = () => se.update(() => {
      o && _y(e, o);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function ca(e, t, n = {}) {
  const i = Bn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Kh(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: u, staggerDirection: d } = r;
    return Ky(e, t, l, c, u, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function Ky(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ca(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + _h(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Yy(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => ca(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ca(e, t, n);
  else {
    const r = typeof t == "function" ? Bn(e, t, n.custom) : t;
    i = Promise.all(Kh(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Xy = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Zy = (e) => (t) => t.test(e), Qy = [Mi, W, Ot, jt, g1, m1, Xy], qc = (e) => Qy.find(Zy(e));
function Jy(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || tl(e) : !0;
}
const ex = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function tx(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !ex.has(s) && k1(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = hl(n, r));
}
class Yh extends pl {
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
      if (typeof d == "string" && (d = d.trim(), ol(d))) {
        const f = Hh(d, n.current);
        f !== void 0 && (t[u] = f), u === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !wl.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = qc(r), a = qc(s), l = Nc(r), c = Nc(s);
    if (l !== c && Fn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (Bc(o) && Bc(a))
        for (let u = 0; u < t.length; u++) {
          const d = t[u];
          typeof d == "string" && (t[u] = parseFloat(d));
        }
      else Fn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Jy(t[r])) && i.push(r);
    i.length && tx(t, i, n);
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
const bl = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], vl = [];
function nx(e) {
  mt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Xh(e), vl.unshift(e);
}
function Xh(e) {
  jn(vl, e);
}
function ix(e) {
  return vl.find((t) => t.test(e));
}
function Zh(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const u = e(l), d = u.get();
    if (d !== void 0 && !u.isAnimating() && !Array.isArray(c) && c === d && !s) {
      se.update(() => u.set(c));
      continue;
    }
    u.start(Do(l, u, c, o && wl.has(l) ? { type: !1 } : n, i)), u.animation && r.push(u.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => se.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function Qh(e, t, n, i, r) {
  return Zh((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = rx(l) ?? e.read(t, s, l), mt(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = Yt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function rx(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function pi(e) {
  return el(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Si(e) {
  return el(e) && "ownerSVGElement" in e;
}
const Xt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function kl(e, t, n) {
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
class ox {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = se.render) {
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
function Ml(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new ox(t);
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
const sx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Kc = {};
function ax(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Kc[o] || (Kc[o] = (sx[o] || o) + "(")) + Xt(a, Zs[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Xt(r, Zs.pathRotation) + ")"), t || "none";
}
const lx = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), ns = (e, t) => Xt(e.get(t)?.get(), Ft[t]), Sl = (e, t, n, i) => {
  let r, s;
  if (Qt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => gn.indexOf(a) - gn.indexOf(l)));
    }
    t.get("transform") || (!pi(e) && !t.get("transformBox") && Sl(e, t, "transformBox", new Ui("fill-box")), t.set("transform", new Ui("none"), () => {
      e.style.transform = ax(t);
    })), s = t.get("transform");
  } else lx.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Ui(""), () => {
    const o = ns(t, "originX") ?? "50%", a = ns(t, "originY") ?? "50%", l = ns(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : ml(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Xt(i.get(), Ft[n]);
  };
  return t.set(n, i, r, s);
}, cx = (e) => pi(e) || Si(e), Jh = (e, t) => {
  if (Qt.has(t))
    return Vh(e, t);
  const n = getComputedStyle(e), i = ml(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, ux = /* @__PURE__ */ Ml(Sl, {
  test: cx,
  read: Jh
}), dx = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, fx = gn.length;
function hx(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < fx; o++) {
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
      const u = Xt(l, Ft[a]);
      if (!c) {
        r = !1;
        const d = dx[a] || a;
        i += `${d}(${u}) `;
      }
      n && (t[a] = u);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Xt(s, Ft.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Al(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Qt.has(l)) {
      o = !0;
      continue;
    } else if (mh(l)) {
      r[l] = c;
      continue;
    } else {
      const u = Xt(c, Ft[l]);
      l.startsWith("origin") ? (a = !0, s[l] = u) : i[l] = u;
    }
  }
  if (t.transform || (o || n ? i.transform = hx(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: u = 0 } = s;
    i.transformOrigin = `${l} ${c} ${u}`;
  }
}
const px = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, mx = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function gx(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? px : mx;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Tl = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function ep(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, u) {
  if (Al(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: f } = e;
  for (const m of Tl)
    d[m] !== void 0 && (f[m] = d[m], delete d[m]);
  (f.transform || d.transformOrigin) && (f.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), f.transform && (f.transformBox = u?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && gx(d, r, s, o, !1);
}
function yx(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Yc = (e, t, n, i, r = n) => {
  const s = yx(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = pr(r));
  const o = Ft[n] || Ft[r], a = s ? () => {
    e[r] = Xt(i.get(), Ft[n]);
  } : () => {
    const l = Xt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function xx(e, t, n, i) {
  return se.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Ui("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const wx = (e, t, n, i) => n.startsWith("path") ? xx(e, t, n, i) : n.startsWith("attr") ? Yc(e, t, n, i, tp(n)) : (n in e.style ? Sl : Yc)(e, t, n, i), bx = (e, t) => Qt.has(t) ? Ft[t]?.default || 0 : Tl.includes(t) ? Jh(e, t) : (t = tp(t), e.getAttribute(pr(t)) ?? e.getAttribute(t) ?? void 0), vx = /* @__PURE__ */ Ml(wx, {
  test: Si,
  read: bx
});
function tp(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function np({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function kx({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function Mx(e, t) {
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
function is(e) {
  return e === void 0 || e === 1;
}
function ua({ scale: e, scaleX: t, scaleY: n }) {
  return !is(e) || !is(t) || !is(n);
}
function Dn(e) {
  return ua(e) || ip(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function ip(e) {
  return Xc(e.x) || Xc(e.y);
}
function Xc(e) {
  return e && e !== "0%";
}
function ho(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Zc(e, t, n, i, r) {
  return r !== void 0 && (e = ho(e, r, i)), ho(e, n, i) + t;
}
function da(e, t = 0, n = 1, i, r) {
  e.min = Zc(e.min, t, n, i, r), e.max = Zc(e.max, t, n, i, r);
}
function rp(e, { x: t, y: n }) {
  da(e.x, t.translate, t.scale, t.originPoint), da(e.y, n.translate, n.scale, n.originPoint);
}
const Qc = 0.999999999999, Jc = 1.0000000000001;
function Sx(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (Vt(e.x, -s.scroll.offset.x), Vt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, rp(e, o)), i && Dn(s.latestValues) && Ur(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < Jc && t.x > Qc && (t.x = 1), t.y < Jc && t.y > Qc && (t.y = 1);
}
function Vt(e, t) {
  e.min += t, e.max += t;
}
function eu(e, t, n, i, r = 0.5) {
  const s = ce(e.min, e.max, r);
  da(e, t, n, s, i);
}
function tu(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Ur(e, t, n) {
  const i = n ?? e;
  eu(e.x, tu(t.x, i.x), t.scaleX, t.scale, t.originX), eu(e.y, tu(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Cl(e, t) {
  return np(Mx(e.getBoundingClientRect(), t));
}
function Ax(e, t, n) {
  const i = Cl(e, n), { scroll: r } = t;
  return r && (Vt(i.x, r.offset.x), Vt(i.y, r.offset.y)), i;
}
const Tx = {}, Cx = (e) => Si(e) ? vx : ux;
class Px {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Yh;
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
    return Cl(this.current);
  }
  getProps() {
    return Tx;
  }
}
function Nx(e, t, n, i) {
  if (i)
    return Zh((s) => i.getValue(s, null), t, n, i);
  const r = Cx(e);
  return Qh(r, e, t, n, new Px(r, e));
}
const Ex = /* @__PURE__ */ Ml((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => el(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Pl } = /* @__PURE__ */ hh(queueMicrotask, !1), St = {
  x: !1,
  y: !1
};
function op() {
  return St.x || St.y;
}
function Dx(e) {
  return e === "x" || e === "y" ? St[e] ? null : (St[e] = !0, () => {
    St[e] = !1;
  }) : St.x || St.y ? null : (St.x = St.y = !0, () => {
    St.x = St.y = !1;
  });
}
function sp(e, t) {
  const n = kl(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Lx(e) {
  return !(e.pointerType === "touch" || op());
}
function Rx(e, t, n = {}) {
  const [i, r, s] = sp(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const u = () => {
      o.removeEventListener("pointerleave", p);
    }, d = (y) => {
      c && (c(y), c = void 0), u();
    }, f = (y) => {
      a = !1, window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", f), l && (l = !1, d(y));
    }, m = () => {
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
      if (!Lx(y))
        return;
      l = !1;
      const w = t(o, y);
      typeof w == "function" && (c = w, o.addEventListener("pointerleave", p, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", m, r);
  }), s;
}
const ap = (e, t) => t ? e === t ? !0 : ap(e, t.parentElement) : !1, Nl = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Vx = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Ix(e) {
  return Vx.has(e.tagName) || e.isContentEditable === !0;
}
const Ox = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Fx(e) {
  return Ox.has(e.tagName) || e.isContentEditable === !0;
}
const Hr = /* @__PURE__ */ new WeakSet();
function nu(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function rs(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const zx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = nu(() => {
    if (Hr.has(n))
      return;
    rs(n, "down");
    const r = nu(() => {
      rs(n, "up");
    }), s = () => rs(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function iu(e) {
  return Nl(e) && !op();
}
const ru = /* @__PURE__ */ new WeakSet();
function Bx(e, t, n = {}) {
  const [i, r, s] = sp(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!iu(a) || ru.has(a))
      return;
    Hr.add(l), n.stopPropagation && ru.add(a);
    const c = t(l, a), u = { ...r, capture: !0 }, d = (p, g) => {
      window.removeEventListener("pointerup", f, u), window.removeEventListener("pointercancel", m, u), Hr.has(l) && Hr.delete(l), iu(p) && typeof c == "function" && c(p, { success: g });
    }, f = (p) => {
      d(p, l === window || l === document || n.useGlobalTarget || ap(l, p.target));
    }, m = (p) => {
      d(p, !1);
    };
    window.addEventListener("pointerup", f, u), window.addEventListener("pointercancel", m, u);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), pi(a) && (a.addEventListener("focus", (c) => zx(c, r)), !Ix(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const Gr = /* @__PURE__ */ new WeakMap();
let qr;
const lp = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Si(i) && "getBBox" in i ? i.getBBox()[t] : i[n], $x = /* @__PURE__ */ lp("inline", "width", "offsetWidth"), jx = /* @__PURE__ */ lp("block", "height", "offsetHeight");
function Wx({ target: e, borderBoxSize: t }) {
  Gr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return $x(e, t);
      },
      get height() {
        return jx(e, t);
      }
    });
  });
}
function _x(e) {
  e.forEach(Wx);
}
function Ux() {
  typeof ResizeObserver > "u" || (qr = new ResizeObserver(_x));
}
function Hx(e, t) {
  qr || Ux();
  const n = kl(e);
  return n.forEach((i) => {
    let r = Gr.get(i);
    r || (r = /* @__PURE__ */ new Set(), Gr.set(i, r)), r.add(t), qr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Gr.get(i);
      r?.delete(t), r?.size || qr?.unobserve(i);
    });
  };
}
const Kr = /* @__PURE__ */ new Set();
let ci;
function Gx() {
  ci = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Kr.forEach((t) => t(e));
  }, window.addEventListener("resize", ci);
}
function qx(e) {
  return Kr.add(e), ci || Gx(), () => {
    Kr.delete(e), !Kr.size && typeof ci == "function" && (window.removeEventListener("resize", ci), ci = void 0);
  };
}
function ou(e, t) {
  return typeof e == "function" ? qx(e) : Hx(e, t);
}
function Kx(e) {
  return Si(e) && e.tagName === "svg";
}
function Yx(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = Ch(r, s, o);
  return t ? a(i) : a;
}
const su = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), ui = () => ({
  x: su(),
  y: su()
}), au = () => ({ min: 0, max: 0 }), Ve = () => ({
  x: au(),
  y: au()
}), cp = /* @__PURE__ */ new WeakMap();
function Lo(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function er(e) {
  return typeof e == "string" || Array.isArray(e);
}
const El = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], po = ["initial", ...El];
function Ro(e) {
  if (Lo(e.animate))
    return !0;
  for (let t = 0; t < po.length; t++)
    if (er(e[po[t]]))
      return !0;
  return !1;
}
function up(e) {
  return !!(Ro(e) || e.variants);
}
function Xx(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (ze(r))
      e.addValue(i, r);
    else if (ze(s))
      e.addValue(i, Yt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, Yt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const mo = { current: null }, Dl = { current: !1 }, Zx = typeof window < "u";
function dp() {
  if (Dl.current = !0, !!Zx)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => mo.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      mo.current = !1;
}
const lu = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let go = {};
function fp(e) {
  go = e;
}
function Qx() {
  return go;
}
class Jx {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = pl, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = Qe.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, se.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: u } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = u, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = Ro(n), this.isVariantNode = up(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...f } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in f) {
      const p = f[m];
      c[m] !== void 0 && ze(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, cp.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Dl.current || dp(), this.shouldReduceMotion = mo.current), process.env.NODE_ENV !== "production" && No(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Kt(this.notifyUpdate), Kt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && sa.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: u } = n.accelerate, d = new jh({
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
    const i = Qt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (o) => {
      this.latestValues[t] = o, this.props.onUpdate && se.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in go) {
      const n = go[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Ve();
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
    for (let i = 0; i < lu.length; i++) {
      const r = lu[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = Xx(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Yt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Ja(i) || tl(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !pt.test(i) && pt.test(n) && (i = hl(t, n))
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
      const s = xl(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ze(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new lo()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Pl.render(this.render);
  }
}
class hp extends Jx {
  constructor() {
    super(...arguments), this.KeyframeResolver = Yh;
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
function pp(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function cu(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Ri = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = cu(e, t.target.x), i = cu(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, ew = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = pt.parse(e);
    if (r.length > 5)
      return i;
    const s = pt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = ce(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, fa = {
  borderRadius: {
    ...Ri,
    applyTo: [...bl]
  },
  borderTopLeftRadius: Ri,
  borderTopRightRadius: Ri,
  borderBottomLeftRadius: Ri,
  borderBottomRightRadius: Ri,
  boxShadow: ew
};
function mp(e, { layout: t, layoutId: n }) {
  return Qt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!fa[e] || e === "opacity");
}
function Ll(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (ze(i[o]) || r && ze(r[o]) || mp(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function tw(e) {
  return window.getComputedStyle(e);
}
class nw extends hp {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = pp;
  }
  mount(t) {
    mt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Qt.has(n))
      return this.projection?.isProjecting ? ea(n) : Vh(t, n);
    {
      const i = tw(t), r = (mh(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Cl(t, n);
  }
  build(t, n, i) {
    Al(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Ll(t, n, i);
  }
}
const gp = /* @__PURE__ */ new Set([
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
]), yp = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function iw(e, t, n, i) {
  pp(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(gp.has(r) ? r : pr(r), t.attrs[r]);
}
function xp(e, t, n) {
  const i = Ll(e, t, n);
  for (const r in e)
    if (ze(e[r]) || ze(t[r])) {
      const s = gn.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class rw extends hp {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Ve;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Qt.has(n)) {
      const i = Rh(n);
      return i && i.default || 0;
    }
    if (Tl.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = gp.has(n) ? n : pr(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return xp(t, n, i);
  }
  build(t, n, i) {
    ep(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    iw(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = yp(t.tagName), super.mount(t);
  }
}
const ow = po.length;
function wp(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? wp(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < ow; n++) {
    const i = po[n], r = e.props[i];
    (er(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function bp(e, t) {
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
const sw = [...El].reverse(), aw = El.length;
function lw(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Yy(e, n, i)));
}
function cw(e) {
  let t = lw(e), n = uu(), i = !0, r = !1;
  const s = (c) => (u, d) => {
    const f = Bn(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (f) {
      const { transition: m, transitionEnd: p, ...g } = f;
      u = { ...u, ...g, ...p };
    }
    return u;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: u } = e, d = wp(e.parent) || {}, f = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let w = 0; w < aw; w++) {
      const b = sw[w], v = n[b], k = u[b] !== void 0 ? u[b] : d[b], S = er(k), N = b === c ? v.isActive : null;
      N === !1 && (g = w);
      let C = k === d[b] && k !== u[b] && S;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && N === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      Lo(k) || typeof k == "boolean")
        continue;
      if (b === "exit" && v.isActive && N !== !0) {
        v.prevResolvedValues && (p = {
          ...p,
          ...v.prevResolvedValues
        });
        continue;
      }
      const E = uw(v.prevProp, k);
      let A = E || // If we're making this variant active, we want to always make it active
      b === c && v.isActive && !C && S || // If we removed a higher-priority variant (i is in reverse order)
      w > g && S, T = !1;
      const V = Array.isArray(k) ? k : [k];
      let F = V.reduce(s(b), {});
      N === !1 && (F = {});
      const { prevResolvedValues: $ = {} } = v, ue = {
        ...$,
        ...F
      }, ae = (_) => {
        A = !0, m.has(_) && (T = !0, m.delete(_)), v.needsAnimating[_] = !0;
        const Q = e.getValue(_);
        Q && (Q.liveStyle = !1);
      };
      for (const _ in ue) {
        const Q = F[_], ie = $[_];
        if (p.hasOwnProperty(_))
          continue;
        let Be = !1;
        aa(Q) && aa(ie) ? Be = !bp(Q, ie) || E : Be = Q !== ie, Be ? Q != null ? ae(_) : m.add(_) : Q !== void 0 && m.has(_) ? ae(_) : v.protectedKeys[_] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = F, v.isActive && (p = { ...p, ...F }), (i || r) && e.blockInitialAnimation && (A = !1);
      const B = C && E;
      A && (!B || T) && f.push(...V.map((_) => {
        const Q = { type: b };
        if (typeof _ == "string" && (i || r) && !B && e.manuallyAnimateOnMount && e.parent) {
          const { parent: ie } = e, Be = Bn(ie, _);
          if (ie.enteringChildren && Be) {
            const { delayChildren: Ae } = Be.transition || {};
            Q.delay = _h(ie.enteringChildren, e, Ae);
          }
        }
        return {
          animation: _,
          options: Q
        };
      }));
    }
    if (m.size) {
      const w = {};
      if (typeof u.initial != "boolean") {
        const b = Bn(e, Array.isArray(u.initial) ? u.initial[0] : u.initial);
        b && b.transition && (w.transition = b.transition);
      }
      m.forEach((b) => {
        const v = e.getBaseTarget(b), k = e.getValue(b);
        k && (k.liveStyle = !0), w[b] = v ?? null;
      }), f.push({ animation: w });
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
      n = uu(), r = !0;
    }
  };
}
function uw(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !bp(t, e) : !1;
}
function Tn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function uu() {
  return {
    animate: Tn(!0),
    whileInView: Tn(),
    whileHover: Tn(),
    whileTap: Tn(),
    whileDrag: Tn(),
    whileFocus: Tn(),
    exit: Tn()
  };
}
function ha(e, t) {
  e.min = t.min, e.max = t.max;
}
function Mt(e, t) {
  ha(e.x, t.x), ha(e.y, t.y);
}
function du(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const vp = 1e-4, dw = 1 - vp, fw = 1 + vp, kp = 0.01, hw = 0 - kp, pw = 0 + kp;
function tt(e) {
  return e.max - e.min;
}
function mw(e, t, n) {
  return Math.abs(e - t) <= n;
}
function fu(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = ce(t.min, t.max, e.origin), e.scale = tt(n) / tt(t), e.translate = ce(n.min, n.max, e.origin) - e.originPoint, (e.scale >= dw && e.scale <= fw || isNaN(e.scale)) && (e.scale = 1), (e.translate >= hw && e.translate <= pw || isNaN(e.translate)) && (e.translate = 0);
}
function Hi(e, t, n, i) {
  fu(e.x, t.x, n.x, i ? i.originX : void 0), fu(e.y, t.y, n.y, i ? i.originY : void 0);
}
function hu(e, t, n, i = 0) {
  const r = i ? ce(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + tt(t);
}
function gw(e, t, n, i) {
  hu(e.x, t.x, n.x, i?.x), hu(e.y, t.y, n.y, i?.y);
}
function pu(e, t, n, i = 0) {
  const r = i ? ce(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + tt(t);
}
function yo(e, t, n, i) {
  pu(e.x, t.x, n.x, i?.x), pu(e.y, t.y, n.y, i?.y);
}
function mu(e, t, n, i, r) {
  return e -= t, e = ho(e, 1 / n, i), r !== void 0 && (e = ho(e, 1 / r, i)), e;
}
function yw(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Ot.test(t) && (t = parseFloat(t), t = ce(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = ce(s.min, s.max, i);
  e === s && (a -= t), e.min = mu(e.min, t, n, a, r), e.max = mu(e.max, t, n, a, r);
}
function gu(e, t, [n, i, r], s, o) {
  yw(e, t[n], t[i], t[r], t.scale, s, o);
}
const xw = ["x", "scaleX", "originX"], ww = ["y", "scaleY", "originY"];
function yu(e, t, n, i) {
  gu(e.x, t, xw, n ? n.x : void 0, i ? i.x : void 0), gu(e.y, t, ww, n ? n.y : void 0, i ? i.y : void 0);
}
function xu(e) {
  return e.translate === 0 && e.scale === 1;
}
function Mp(e) {
  return xu(e.x) && xu(e.y);
}
function wu(e, t) {
  return e.min === t.min && e.max === t.max;
}
function bw(e, t) {
  return wu(e.x, t.x) && wu(e.y, t.y);
}
function bu(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Sp(e, t) {
  return bu(e.x, t.x) && bu(e.y, t.y);
}
function vu(e) {
  return tt(e.x) / tt(e.y);
}
function ku(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Rt(e) {
  return [e("x"), e("y")];
}
function vw(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: u, pathRotation: d, rotateX: f, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), u && (i += `rotate(${u}deg) `), d && (i += `rotate(${d}deg) `), f && (i += `rotateX(${f}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const kw = bl.length, Mu = (e) => typeof e == "string" ? parseFloat(e) : e, Su = (e) => typeof e == "number" || W.test(e);
function Mw(e, t, n, i, r, s) {
  r ? (e.opacity = ce(0, n.opacity ?? 1, Sw(i)), e.opacityExit = ce(t.opacity ?? 1, 0, Aw(i))) : s && (e.opacity = ce(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < kw; o++) {
    const a = bl[o];
    let l = Au(t, a), c = Au(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Su(l) === Su(c) ? (e[a] = Math.max(ce(Mu(l), Mu(c), i), 0), (Ot.test(c) || Ot.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = ce(t.rotate || 0, n.rotate || 0, i));
}
function Au(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Sw = /* @__PURE__ */ Ap(0, 0.5, ah), Aw = /* @__PURE__ */ Ap(0.5, 0.95, Ct);
function Ap(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ xi(e, t, i));
}
function Tp(e, t, n) {
  const i = ze(e) ? e : Yt(e);
  return i.start(Do("", i, t, n)), i.animation;
}
function tr(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Tw = (e, t) => e.depth - t.depth;
class Cw {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Qa(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    jn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Tw), this.isDirty = !1, this.children.forEach(t);
  }
}
function Pw(e, t) {
  const n = Qe.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Kt(i), e(s - t));
  };
  return se.setup(i, !0), () => Kt(i);
}
function Yr(e) {
  return ze(e) ? e.get() : e;
}
class Nw {
  constructor() {
    this.members = [];
  }
  add(t) {
    Qa(this.members, t);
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
const Xr = {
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
}, os = ["", "X", "Y", "Z"], Ew = 1e3;
let Dw = 0;
function ss(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Cp(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = qh(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", se, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Cp(i);
}
function Pp({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = Dw++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Vw), this.nodes.forEach($w), this.nodes.forEach(jw), this.nodes.forEach(Iw);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Cw());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new lo()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Si(o) && !Kx(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let u, d = 0;
        const f = () => this.root.updateBlockedByResize = !1;
        se.read(() => {
          d = window.innerWidth;
        }), e(o, () => {
          const m = window.innerWidth;
          m !== d && (d = m, this.root.updateBlockedByResize = !0, u && u(), u = Pw(f, 250), Xr.hasAnimatedSinceResize && (Xr.hasAnimatedSinceResize = !1, this.nodes.forEach(Pu)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: u, hasLayoutChanged: d, hasRelativeLayoutChanged: f, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || Gw, { onLayoutAnimationStart: g, onLayoutAnimationComplete: y } = c.getProps(), w = !this.targetLayout || !Sp(this.targetLayout, m), b = !d && f;
        if (this.options.layoutRoot || this.resumeFrom || b || d && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...yl(p, "layout"),
            onPlay: g,
            onComplete: y
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(u, b, v.path);
        } else
          d || Pu(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Kt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Ww), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Cp(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Fw), this.nodes.forEach(Tu);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Cu);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(zw), this.nodes.forEach(Bw), this.nodes.forEach(Lw), this.nodes.forEach(Rw)) : this.nodes.forEach(Cu), this.clearAllSnapshots();
      const a = Qe.now();
      Ie.delta = Et(0, 1e3 / 60, a - Ie.timestamp), Ie.timestamp = a, Ie.isProcessing = !0, Xo.update.process(Ie), Xo.preRender.process(Ie), Xo.render.process(Ie), Ie.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Pl.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Ow), this.sharedNodes.forEach(_w);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, se.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      se.postRender(() => {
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
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Ve()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Mp(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, u = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || Dn(this.latestValues) || u) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), qw(l), {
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
        return Ve();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Kw))) {
        const { scroll: c } = this.root;
        c && (Vt(a.x, c.offset.x), Vt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = Ve();
      if (Mt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: u, options: d } = c;
        c !== this.root && u && d.layoutScroll && (u.wasRoot && Mt(a, o), Vt(a.x, u.offset.x), Vt(a.y, u.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || Ve();
      Mt(c, o);
      for (let u = 0; u < this.path.length; u++) {
        const d = this.path[u];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (Vt(c.x, -d.scroll.offset.x), Vt(c.y, -d.scroll.offset.y)), Dn(d.latestValues) && Ur(c, d.latestValues, d.layout?.layoutBox);
      }
      return Dn(this.latestValues) && Ur(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = Ve();
      Mt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Dn(c.latestValues))
          continue;
        let u;
        c.instance && (ua(c.latestValues) && c.updateSnapshot(), u = Ve(), Mt(u, c.measurePageBox())), yu(a, c.latestValues, c.snapshot?.layoutBox, u);
      }
      return Dn(this.latestValues) && yu(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Ie.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Ie.timestamp;
      const f = this.getClosestProjectingParent();
      f && this.linkedParentVersion !== f.layoutVersion && !f.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && f && f.layout ? this.createRelativeTarget(f, this.layout.layoutBox, f.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Ve(), this.targetWithTransforms = Ve()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), gw(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Mt(this.target, this.layout.layoutBox), rp(this.target, this.targetDelta)) : Mt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && f && !!f.resumingFrom == !!this.resumingFrom && !f.options.layoutScroll && f.target && this.animationProgress !== 1 ? this.createRelativeTarget(f, this.target, f.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || ua(this.parent.latestValues) || ip(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Ve(), this.relativeTargetOrigin = Ve(), yo(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Mt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Ie.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: u } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || u))
        return;
      Mt(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, f = this.treeScale.y;
      Sx(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = Ve());
      const { target: m } = o;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (du(this.prevProjectionDelta.x, this.projectionDelta.x), du(this.prevProjectionDelta.y, this.projectionDelta.y)), Hi(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== f || !ku(this.projectionDelta.x, this.prevProjectionDelta.x) || !ku(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      const m = Ve(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, y = p !== g, w = this.getStack(), b = !w || w.members.length <= 1, v = !!(y && !b && this.options.crossfade === !0 && !this.path.some(Hw));
      this.animationProgress = 0;
      let k;
      const S = l?.interpolateProjection(o);
      this.mixTargetDelta = (N) => {
        const C = N / 1e3, E = S?.(C);
        E ? (f.x.translate = E.x, f.x.scale = ce(o.x.scale, 1, C), f.x.origin = o.x.origin, f.x.originPoint = o.x.originPoint, f.y.translate = E.y, f.y.scale = ce(o.y.scale, 1, C), f.y.origin = o.y.origin, f.y.originPoint = o.y.originPoint) : (Nu(f.x, o.x, C), Nu(f.y, o.y, C)), this.setTargetDelta(f), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (yo(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Uw(this.relativeTarget, this.relativeTargetOrigin, m, C), k && bw(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = Ve()), Mt(k, this.relativeTarget)), y && (this.animationValues = d, Mw(d, u, this.latestValues, C, v, b)), E && E.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = E.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Kt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = se.update(() => {
        Xr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Yt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Tp(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), X1(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Ew), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: u } = o;
      if (!(!a || !u || !l)) {
        if (this !== o && this.layout && l && Np(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          u = this.target || Ve();
          const d = tt(this.layout.layoutBox.x);
          u.x.min = o.target.x.min, u.x.max = u.x.min + d;
          const f = tt(this.layout.layoutBox.y);
          u.y.min = o.target.y.min, u.y.max = u.y.min + f;
        }
        Mt(a, u), Ur(a, c), Hi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new Nw()), this.sharedNodes.get(o).add(a);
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
      l.z && ss("z", o, c, this.animationValues);
      for (let u = 0; u < os.length; u++)
        ss(`rotate${os[u]}`, o, c, this.animationValues), ss(`skew${os[u]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = Yr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = Yr(a?.pointerEvents) || ""), this.hasProjected && !Dn(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const u = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = vw(this.projectionDeltaWithTransform, this.treeScale, u);
      l && (d = l(u, d)), o.transform = d;
      const { x: f, y: m } = this.projectionDelta;
      o.transformOrigin = `${f.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? u.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : u.opacityExit : o.opacity = c === this ? u.opacity !== void 0 ? u.opacity : "" : u.opacityExit !== void 0 ? u.opacityExit : 0;
      for (const p in fa) {
        if (u[p] === void 0)
          continue;
        const { correct: g, applyTo: y, isCSSVariable: w } = fa[p], b = d === "none" ? u[p] : g(u[p], c);
        if (y) {
          const v = y.length;
          for (let k = 0; k < v; k++)
            o[y[k]] = b;
        } else
          w ? this.options.visualElement.renderState.vars[p] = b : o[p] = b;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? Yr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Tu), this.root.sharedNodes.clear();
    }
  };
}
function Lw(e) {
  e.updateLayout();
}
function Rw(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Rt((u) => {
        const d = s ? t.measuredBox[u] : t.layoutBox[u], f = tt(d);
        d.min = n[u].min, d.max = d.min + f;
      });
    else if (r === "x" || r === "y") {
      const u = r === "x" ? "y" : "x";
      ha(s ? t.measuredBox[u] : t.layoutBox[u], n[u]);
    } else Np(r, t.layoutBox, n) && Rt((u) => {
      const d = s ? t.measuredBox[u] : t.layoutBox[u], f = tt(n[u]);
      d.max = d.min + f, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[u].max = e.relativeTarget[u].min + f);
    });
    const o = ui();
    Hi(o, n, t.layoutBox);
    const a = ui();
    s ? Hi(a, e.applyTransform(i, !0), t.measuredBox) : Hi(a, n, t.layoutBox);
    const l = !Mp(o);
    let c = !1;
    if (!e.resumeFrom) {
      const u = e.getClosestProjectingParent();
      if (u && !u.resumeFrom) {
        const { snapshot: d, layout: f } = u;
        if (d && f) {
          const m = e.options.layoutAnchor || void 0, p = Ve();
          yo(p, t.layoutBox, d.layoutBox, m);
          const g = Ve();
          yo(g, n, f.layoutBox, m), Sp(p, g) || (c = !0), u.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = u);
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
function Vw(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Iw(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Ow(e) {
  e.clearSnapshot();
}
function Tu(e) {
  e.clearMeasurements();
}
function Fw(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Cu(e) {
  e.isLayoutDirty = !1;
}
function zw(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Bw(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Pu(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function $w(e) {
  e.resolveTargetDelta();
}
function jw(e) {
  e.calcProjection();
}
function Ww(e) {
  e.resetSkewAndRotation();
}
function _w(e) {
  e.removeLeadSnapshot();
}
function Nu(e, t, n) {
  e.translate = ce(t.translate, 0, n), e.scale = ce(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Eu(e, t, n, i) {
  e.min = ce(t.min, n.min, i), e.max = ce(t.max, n.max, i);
}
function Uw(e, t, n, i) {
  Eu(e.x, t.x, n.x, i), Eu(e.y, t.y, n.y, i);
}
function Hw(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Gw = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Du = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Lu = Du("applewebkit/") && !Du("chrome/") ? Math.round : Ct;
function Ru(e) {
  e.min = Lu(e.min), e.max = Lu(e.max);
}
function qw(e) {
  Ru(e.x), Ru(e.y);
}
function Np(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !mw(vu(t), vu(n), 0.2);
}
function Kw(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Yw = Pp({
  attachResizeListener: (e, t) => tr(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), as = {
  current: void 0
}, Ep = Pp({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!as.current) {
      const e = new Yw({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), as.current = e;
    }
    return as.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Vo = Zt({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Vu(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Xw(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = Vu(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : Vu(e[r], null);
        }
      };
  };
}
function Zw(...e) {
  return Po.useCallback(Xw(...e), e);
}
class Qw extends Po.Component {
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
function Jw({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = kt(), a = I(null), l = I({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Ne(Vo), u = s !== !1 ? e.props?.ref ?? e?.ref : void 0, d = Zw(a, u);
  return za(() => {
    const { width: f, height: m, top: p, left: g, right: y, bottom: w, direction: b } = l.current;
    if (t || s === !1 || !a.current || !f || !m)
      return;
    const v = b === "rtl", k = n === "left" ? v ? `right: ${y}` : `left: ${g}` : v ? `left: ${g}` : `right: ${y}`, S = i === "bottom" ? `bottom: ${w}` : `top: ${p}`;
    a.current.dataset.motionPopId = o;
    const N = document.createElement("style");
    c && (N.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(N), N.sheet && N.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${f}px !important;
            height: ${m}px !important;
            ${k}px !important;
            ${S}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(N) && C.removeChild(N);
    };
  }, [t]), h(Qw, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Po.cloneElement(e, { ref: d }) });
}
const eb = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const u = cr(tb), d = kt(), f = I(n), m = I(i);
  Xi(() => {
    f.current = n, m.current = i;
  });
  let p = !0, g = Pt(() => (p = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (y) => {
      u.set(y, !0);
      for (const w of u.values())
        if (!w)
          return;
      i && i();
    },
    register: (y) => (u.set(y, !1), () => {
      u.delete(y), !f.current && !u.size && m.current?.();
    })
  }), [n, u, i]);
  return s && p && (g = { ...g }), Pt(() => {
    u.forEach((y, w) => u.set(w, !1));
  }, [n]), Po.useEffect(() => {
    !n && !u.size && i && i();
  }, [n]), e = h(Jw, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), h(ur.Provider, { value: g, children: e });
};
function tb() {
  return /* @__PURE__ */ new Map();
}
function Rl(e = !0) {
  const t = Ne(ur);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = kt();
  z(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = Ce(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function nb() {
  return ib(Ne(ur));
}
function ib(e) {
  return e === null ? !0 : e.isPresent;
}
const Pr = (e) => e.key || "";
function Iu(e) {
  const t = [];
  return Z0.forEach(e, (n) => {
    Q0(n) && t.push(n);
  }), t;
}
const nt = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [u, d] = Rl(o), f = Pt(() => Iu(e), [e]), m = o && !u ? [] : f.map(Pr), p = I(!0), g = I(f), y = cr(() => /* @__PURE__ */ new Map()), w = I(/* @__PURE__ */ new Set()), [b, v] = O(f), [k, S] = O(f);
  Xi(() => {
    o && !u && !k.length && d?.();
  }, [u, o, k.length, d]), Xi(() => {
    p.current = !1, g.current = f;
    for (let E = 0; E < k.length; E++) {
      const A = Pr(k[E]);
      m.includes(A) ? (y.delete(A), w.current.delete(A)) : y.get(A) !== !0 && y.set(A, !1);
    }
  }, [k, m.length, m.join("-")]);
  const N = [];
  if (f !== b) {
    let E = [...f], A = 0;
    for (const T of k) {
      const V = m.indexOf(Pr(T));
      V === -1 ? (E.splice(A++, 0, T), N.push(T)) : A = V + N.length + 1;
    }
    return s === "wait" && N.length && (E = N), S(Iu(E)), v(f), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Ne(Za);
  return h(q, { children: k.map((E) => {
    const A = Pr(E), T = o && !u ? !1 : f === k || m.includes(A), V = () => {
      if (w.current.has(A))
        return;
      if (y.has(A))
        w.current.add(A), y.set(A, !0);
      else
        return;
      let F = !0;
      y.forEach(($) => {
        $ || (F = !1);
      }), F && (C?.(), S(g.current), o && d?.(), i && i());
    };
    return h(eb, { isPresent: T, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: T ? void 0 : V, anchorX: a, anchorY: l, children: E }, A);
  }) });
}, Dp = Zt({ strict: !1 }), Ou = {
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
let Fu = !1;
function rb() {
  if (Fu)
    return;
  const e = {};
  for (const t in Ou)
    e[t] = {
      isEnabled: (n) => Ou[t].some((i) => !!n[i])
    };
  fp(e), Fu = !0;
}
function Lp() {
  return rb(), Qx();
}
function ob(e) {
  const t = Lp();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  fp(t);
}
const Io = /* @__PURE__ */ Zt({});
function sb(e, t) {
  if (Ro(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || er(n) ? n : void 0,
      animate: er(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function ab(e) {
  const { initial: t, animate: n } = sb(e, Ne(Io));
  return Pt(() => ({ initial: t, animate: n }), [zu(t), zu(n)]);
}
function zu(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Vl = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Rp(e, t, n) {
  for (const i in t)
    !ze(t[i]) && !mp(i, n) && (e[i] = t[i]);
}
function lb({ transformTemplate: e }, t) {
  return Pt(() => {
    const n = Vl();
    return Al(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function cb(e, t) {
  const n = e.style || {}, i = {};
  return Rp(i, n, e), Object.assign(i, lb(e, t)), i;
}
function ub(e, t) {
  const n = {}, i = cb(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Vp = () => ({
  ...Vl(),
  attrs: {}
});
function db(e, t, n, i) {
  const r = Pt(() => {
    const s = Vp();
    return ep(s, t, yp(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    Rp(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const fb = /* @__PURE__ */ new Set([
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
function xo(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || fb.has(e);
}
function hb(e, t) {
  return e.startsWith("on") ? !xo(e) : t?.(e) ?? !xo(e);
}
function pb(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || ze(e[s]) || (hb(s, i) || n === !0 && xo(s) || !t && !xo(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const mb = [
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
function Il(e) {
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
      !!(mb.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function gb(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Il(e) ? db : ub)(t, i, r, e), u = pb(t, typeof e == "string", s, a), d = e !== Ba ? { ...u, ...c, ref: n } : {}, { children: f } = t, m = Pt(() => ze(f) ? f.get() : f, [f]);
  return J0(e, {
    ...d,
    children: m
  });
}
function yb({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: xb(n, i, r, e),
    renderState: t()
  };
}
function xb(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const f in s)
    r[f] = Yr(s[f]);
  let { initial: o, animate: a } = e;
  const l = Ro(e), c = up(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let u = n ? n.initial === !1 : !1;
  u = u || o === !1;
  const d = u ? a : o;
  if (d && typeof d != "boolean" && !Lo(d)) {
    const f = Array.isArray(d) ? d : [d];
    for (let m = 0; m < f.length; m++) {
      const p = xl(e, f[m]);
      if (p) {
        const { transitionEnd: g, transition: y, ...w } = p;
        for (const b in w) {
          let v = w[b];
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
const Ip = (e) => (t, n) => {
  const i = Ne(Io), r = Ne(ur), s = () => yb(e, t, i, r);
  return n ? s() : cr(s);
}, wb = /* @__PURE__ */ Ip({
  scrapeMotionValuesFromProps: Ll,
  createRenderState: Vl
}), bb = /* @__PURE__ */ Ip({
  scrapeMotionValuesFromProps: xp,
  createRenderState: Vp
}), vb = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function kb(e, t, n) {
  const i = I(n);
  za(() => {
    i.current = n;
  });
  const r = I(null);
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
const Op = Zt({});
function Qn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function Mb(e, t, n, i, r, s) {
  const { visualElement: o } = Ne(Io), a = Ne(Dp), l = Ne(ur), c = Ne(Vo), u = c.reducedMotion, d = c.skipAnimations, f = I(null), m = I(!1);
  i = i || a.renderer, !f.current && i && (f.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: u,
    skipAnimations: d,
    isSVG: s
  }), m.current && f.current && (f.current.manuallyAnimateOnMount = !0));
  const p = f.current, g = Ne(Op);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && Sb(f.current, n, r, g);
  const y = I(!1);
  za(() => {
    p && y.current && p.update(n, l);
  });
  const w = n[Gh], b = I(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return Xi(() => {
    m.current = !0, p && (y.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), b.current && p.animationState && p.animationState.animateChanges());
  }), z(() => {
    p && (!b.current && p.animationState && p.animationState.animateChanges(), b.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), b.current = !1), p.enteringChildren = void 0);
  }), p;
}
function Sb(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: u, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Fp(e.parent)), e.projection.setOptions({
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
function Fp(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Fp(e.parent);
}
function ls(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && ob(i);
  const s = n ? n === "svg" : Il(e), o = s ? bb : wb;
  function a(c, u) {
    let d;
    const f = {
      ...Ne(Vo),
      ...c,
      layoutId: Ab(c)
    }, { isStatic: m, isValidProp: p } = f, g = ab(c), y = o(c, m);
    if (!m && typeof window < "u") {
      Tb(f, i);
      const w = Cb(f);
      d = w.MeasureLayout, g.visualElement = Mb(e, y, f, r, w.ProjectionNode, s);
    }
    return M(Io.Provider, { value: g, children: [d && g.visualElement ? h(d, { visualElement: g.visualElement, ...f }) : null, gb(e, c, kb(y, g.visualElement, u), y, m, t, s, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = $a(a);
  return l[vb] = e, l;
}
function Ab({ layoutId: e }) {
  const t = Ne(Za).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Tb(e, t) {
  const n = Ne(Dp).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Un(!1, i, "lazy-strict-mode") : mt(!1, i, "lazy-strict-mode");
  }
}
function Cb(e) {
  const t = Lp(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Pb(e, t) {
  if (typeof Proxy > "u")
    return ls;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => ls(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && No(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, ls(o, void 0, e, t)), n.get(o))
  });
}
const Nb = (e, t) => t.isSVG ?? Il(e) ? new rw(t) : new nw(t, {
  allowProjection: e !== Ba
});
class Eb extends yn {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = cw(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Lo(t) && (this.unmountControls = t.subscribe(this.node));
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
let Db = 0;
class Lb extends yn {
  constructor() {
    super(...arguments), this.id = Db++, this.isExitComplete = !1;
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
const Rb = {
  animation: {
    Feature: Eb
  },
  exit: {
    Feature: Lb
  }
};
function mr(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const Vb = (e) => (t) => Nl(t) && e(t, mr(t));
function Gi(e, t, n, i) {
  return tr(e, t, Vb(n), i);
}
const zp = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Bu = (e, t) => Math.abs(e - t);
function Ib(e, t) {
  const n = Bu(e.x, t.x), i = Bu(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const $u = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Bp {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Nr(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = cs(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, y = Ib(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !y)
        return;
      const { point: w } = p, { timestamp: b } = Ie;
      this.history.push({ ...w, timestamp: b });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Nr(g, this.transformPagePoint), se.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: y, onSessionEnd: w, resumeAnimation: b } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && b && b(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = cs(p.type === "pointercancel" ? this.lastMoveEventInfo : Nr(g, this.transformPagePoint), this.history);
      this.startEvent && y && y(p, v), w && w(p, v);
    }, !Nl(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = mr(t), c = Nr(l, this.transformPagePoint), { point: u } = c, { timestamp: d } = Ie;
    this.history = [{ ...u, timestamp: d }];
    const { onSessionStart: f } = n;
    f && f(t, cs(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = dr(Gi(this.contextWindow, "pointermove", this.handlePointerMove, m), Gi(this.contextWindow, "pointerup", this.handlePointerUp, m), Gi(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      ($u.has(i.overflowX) || $u.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    s.x === 0 && s.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += s.x, this.lastMoveEventInfo.point.y += s.y) : this.history.length > 0 && (this.history[0].x -= s.x, this.history[0].y -= s.y), this.scrollPositions.set(t, r), se.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Kt(this.updatePoint);
  }
}
function Nr(e, t) {
  return t ? { point: t(e.point) } : e;
}
function ju(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function cs({ point: e }, t) {
  return {
    point: e,
    delta: ju(e, $p(t)),
    offset: ju(e, Ob(t)),
    velocity: Fb(t, 0.1)
  };
}
function Ob(e) {
  return e[0];
}
function $p(e) {
  return e[e.length - 1];
}
function Fb(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = $p(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ ct(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ ct(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ ht(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function zb(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? ce(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? ce(n, e, i.max) : Math.min(e, n)), e;
}
function Wu(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Bb(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Wu(e.x, n, r),
    y: Wu(e.y, t, i)
  };
}
function _u(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function $b(e, t) {
  return {
    x: _u(e.x, t.x),
    y: _u(e.y, t.y)
  };
}
function jb(e, t) {
  let n = 0.5;
  const i = tt(e), r = tt(t);
  return r > i ? n = /* @__PURE__ */ xi(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ xi(e.min, e.max - r, t.min)), Et(0, 1, n);
}
function Wb(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const pa = 0.35;
function _b(e = pa) {
  return e === !1 ? e = 0 : e === !0 && (e = pa), {
    x: Uu(e, "left", "right"),
    y: Uu(e, "top", "bottom")
  };
}
function Uu(e, t, n) {
  return {
    min: Hu(e, t),
    max: Hu(e, n)
  };
}
function Hu(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Ub = /* @__PURE__ */ new WeakMap();
class Hb {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Ve(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (d) => {
      n && this.snapToCursor(mr(d).point), this.stopAnimation();
    }, o = (d, f) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = Dx(m), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = f, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Rt((w) => {
        let b = this.getAxisMotionValue(w).get() || 0;
        if (Ot.test(b)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[w];
            k && (b = tt(k) * (parseFloat(b) / 100));
          }
        }
        this.originPoint[w] = b;
      }), g && se.update(() => g(d, f), !1, !0), la(this.visualElement, "transform");
      const { animationState: y } = this.visualElement;
      y && y.setActive("whileDrag", !0);
    }, a = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: y } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: w } = f;
      if (p && this.currentDirection === null) {
        this.currentDirection = qb(w), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", f.point, w), this.updateAxis("y", f.point, w), this.visualElement.render(), y && se.update(() => y(d, f), !1, !0);
    }, l = (d, f) => {
      this.latestPointerEvent = d, this.latestPanInfo = f, this.stop(d, f), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: u } = this.getProps();
    this.panSession = new Bp(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: u,
      distanceThreshold: i,
      contextWindow: zp(this.visualElement),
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
    a && se.postRender(() => a(i, r));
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
    if (!i || !Er(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = zb(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && Qn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Bb(i.layoutBox, t) : this.constraints = !1, this.elastic = _b(n), r !== this.constraints && !Qn(t) && i && this.constraints && !this.hasMutatedConstraints && Rt((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = Wb(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !Qn(t))
      return !1;
    const i = t.current;
    mt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = Ax(i, r.root, this.visualElement.getTransformPagePoint());
    let o = $b(r.layout.layoutBox, s);
    if (n) {
      const a = n(kx(o));
      this.hasMutatedConstraints = !!a, a && (o = np(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Rt((u) => {
      if (!Er(u, n, this.currentDirection))
        return;
      let d = l && l[u] || {};
      (o === !0 || o === u) && (d = { min: 0, max: 0 });
      const f = r ? 200 : 1e6, m = r ? 40 : 1e7, p = {
        type: "inertia",
        velocity: i ? t[u] : 0,
        bounceStiffness: f,
        bounceDamping: m,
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
    return la(this.visualElement, t), i.start(Do(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Rt((t) => this.getAxisMotionValue(t).stop());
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
    Rt((n) => {
      const { drag: i } = this.getProps();
      if (!Er(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, s = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: o, max: a } = r.layout.layoutBox[n], l = s.get() || 0;
        s.set(t[n] - ce(o, a, 0.5) + l);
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
    Rt((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = jb({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Rt((o) => {
      if (!Er(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(ce(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Ub.set(this.visualElement, this);
    const t = this.visualElement.current, n = Gi(t, "pointerdown", (c) => {
      const { drag: u, dragListener: d = !0 } = this.getProps(), f = c.target, m = f !== t && Fx(f);
      u && d && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      Qn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Gb(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), se.read(r);
    const a = tr(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: u }) => {
      this.isDragging && u && (Rt((d) => {
        const f = this.getAxisMotionValue(d);
        f && (this.originPoint[d] += c[d].translate, f.set(f.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = pa, dragMomentum: a = !0 } = t;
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
function Gu(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Gb(e, t, n) {
  const i = ou(e, Gu(n)), r = ou(t, Gu(n));
  return () => {
    i(), r();
  };
}
function Er(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function qb(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Kb extends yn {
  constructor(t) {
    super(t), this.removeGroupControls = Ct, this.removeListeners = Ct, this.controls = new Hb(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || Ct;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const us = (e) => (t, n) => {
  e && se.update(() => e(t, n), !1, !0);
};
class Yb extends yn {
  constructor() {
    super(...arguments), this.removePointerDownListener = Ct;
  }
  onPointerDown(t) {
    this.session = new Bp(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: zp(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: us(t),
      onStart: us(n),
      onMove: us(i),
      onEnd: (s, o) => {
        delete this.session, r && se.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Gi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let ds = !1;
class Xb extends eg {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), ds && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Xr.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), ds = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || se.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Pl.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    ds = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function jp(e) {
  const [t, n] = Rl(), i = Ne(Za);
  return h(Xb, { ...e, layoutGroup: i, switchLayoutGroup: Ne(Op), isPresent: t, safeToRemove: n });
}
const Zb = {
  pan: {
    Feature: Yb
  },
  drag: {
    Feature: Kb,
    ProjectionNode: Ep,
    MeasureLayout: jp
  }
};
function qu(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && se.postRender(() => s(t, mr(t)));
}
class Qb extends yn {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Rx(t, (n, i) => (qu(this.node, i, "Start"), (r) => qu(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Jb extends yn {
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
    this.unmount = dr(tr(this.node.current, "focus", () => this.onFocus()), tr(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Ku(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && se.postRender(() => s(t, mr(t)));
}
class e2 extends yn {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Bx(t, (r, s) => (Ku(this.node, s, "Start"), (o, { success: a }) => Ku(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const ma = /* @__PURE__ */ new WeakMap(), fs = /* @__PURE__ */ new WeakMap(), t2 = (e) => {
  const t = ma.get(e.target);
  t && t(e);
}, n2 = (e) => {
  e.forEach(t2);
};
function i2({ root: e, ...t }) {
  const n = e || document;
  fs.has(n) || fs.set(n, {});
  const i = fs.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(n2, { root: e, ...t })), i[r];
}
function r2(e, t, n) {
  const i = i2(t);
  return ma.set(e, n), i.observe(e), () => {
    ma.delete(e), i.unobserve(e);
  };
}
const o2 = {
  some: 0,
  all: 1
};
class s2 extends yn {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : o2[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: u, onViewportLeave: d } = this.node.getProps(), f = c ? u : d;
      f && f(l);
    };
    this.stopObserver = r2(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(a2(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function a2({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const l2 = {
  inView: {
    Feature: s2
  },
  tap: {
    Feature: e2
  },
  focus: {
    Feature: Jb
  },
  hover: {
    Feature: Qb
  }
}, c2 = {
  layout: {
    ProjectionNode: Ep,
    MeasureLayout: jp
  }
}, u2 = {
  ...Rb,
  ...l2,
  ...Zb,
  ...c2
}, d2 = /* @__PURE__ */ Pb(u2, Nb);
function wo(e) {
  const t = cr(() => Yt(e)), { isStatic: n } = Ne(Vo);
  if (n) {
    const [, i] = O(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function Wp(e, t) {
  const n = wo(t()), i = () => n.set(t());
  return i(), Xi(() => {
    const r = () => se.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Kt(i);
    };
  }), n;
}
function f2(e) {
  _i.current = [], e();
  const t = Wp(_i.current, e);
  return _i.current = void 0, t;
}
function Zr(e, t, n, i) {
  if (typeof e == "function")
    return f2(e);
  const s = typeof t == "function" ? t : Yx(t, n, i), o = Array.isArray(e) ? Yu(e, s) : Yu([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Yu(e, t) {
  const n = cr(() => []);
  return Wp(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function Se() {
  !Dl.current && dp();
  const [e] = O(mo.current);
  return process.env.NODE_ENV !== "production" && No(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function Ol(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function _p(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && Ol(t) ? kl(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function h2(e, t, n) {
  return e * (t + 1) + n * t;
}
function Xu(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function p2(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (jn(e, r), i--);
  }
}
function m2(e, t, n, i, r, s) {
  p2(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: ce(r, s, i[o]),
      easing: /* @__PURE__ */ dh(n, o)
    });
}
function g2(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function y2(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const x2 = "easeInOut", hs = 20;
function w2(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let u = 0, d = 0, f = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, d);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, Xu(d, p.at, u, c));
      continue;
    }
    let [g, y, w = {}] = p;
    w.at !== void 0 && (d = Xu(d, w.at, u, c));
    let b = 0;
    const v = (k, S, N, C = 0, E = 0) => {
      const A = b2(k), { delay: T = 0, times: V = Nh(A), type: F = t.type || "keyframes", repeat: $, repeatType: ue, repeatDelay: ae = 0, ...B } = S;
      let { ease: U = t.ease || "easeOut", duration: _ } = S;
      const Q = typeof T == "function" ? T(C, E) : T, ie = A.length, Be = gl(F) ? F : r?.[F || "keyframes"];
      if (ie <= 2 && Be) {
        let he = 100;
        if (ie === 2 && M2(A)) {
          const X = A[1] - A[0];
          he = Math.abs(X);
        }
        const it = {
          ...t,
          ...B
        };
        _ !== void 0 && (it.duration = /* @__PURE__ */ ct(_));
        const en = Sh(it, he, Be);
        U = en.ease, _ = en.duration;
      }
      _ ?? (_ = s);
      const Ae = d + Q;
      V.length === 1 && V[0] === 0 && (V[1] = 1);
      const Dt = V.length - A.length;
      if (Dt > 0 && Ph(V, Dt), A.length === 1 && A.unshift(null), $ && Un($ < hs, `Sequence segments can't repeat ${$} times — ignoring repeat option. Use a value below ${hs} or apply repeat at the sequence level instead.`), $ && $ < hs) {
        const he = _ > 0 ? ae / _ : 0;
        _ = h2(_, $, ae);
        const it = [...A], en = [...V];
        U = Array.isArray(U) ? [...U] : [U];
        const X = [...U], le = ue === "reverse" || ue === "mirror";
        let be = it, xn = X;
        le && (be = [...it].reverse(), ue === "reverse" && (xn = [...X].reverse().map((je) => typeof je == "function" ? /* @__PURE__ */ nl(je) : je)));
        for (let je = 0; je < $; je++) {
          const tn = le && je % 2 === 0, Bt = tn ? be : it, wn = tn ? xn : X, bn = (je + 1) * (1 + he);
          he > 0 && (A.push(A[A.length - 1]), V.push(bn), U.push("linear")), A.push(...Bt);
          for (let nn = 0; nn < Bt.length; nn++)
            V.push(en[nn] + bn), U.push(nn === 0 ? "linear" : /* @__PURE__ */ dh(wn, nn - 1));
        }
        g2(V, $, he);
      }
      const Lt = Ae + _;
      m2(N, A, U, V, Ae, Lt), b = Math.max(Q + _, b), f = Math.max(Lt, f);
    };
    if (ze(g)) {
      const k = Zu(g, a);
      v(y, w, Qu("default", k));
    } else {
      const k = _p(g, y, i, l), S = k.length;
      for (let N = 0; N < S; N++) {
        y = y, w = w;
        const C = k[N], E = Zu(C, a);
        for (const A in y)
          v(y[A], v2(w, A), Qu(A, E), N, S);
      }
    }
    u = d, d += b;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const y = m[g];
      y.sort(y2);
      const w = [], b = [], v = [];
      for (let C = 0; C < y.length; C++) {
        const { at: E, value: A, easing: T } = y[C];
        w.push(A), b.push(/* @__PURE__ */ xi(0, f, E)), v.push(T || "easeOut");
      }
      b[0] !== 0 && (b.unshift(0), w.unshift(w[0]), v.unshift(x2)), b[b.length - 1] !== 1 && (b.push(1), w.push(null)), o.has(p) || o.set(p, {
        keyframes: {},
        transition: {}
      });
      const k = o.get(p);
      k.keyframes[g] = w;
      const { type: S, ...N } = t;
      k.transition[g] = {
        ...N,
        duration: f,
        ease: v,
        times: b,
        ...n
      };
    }
  }), o;
}
function Zu(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Qu(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function b2(e) {
  return Array.isArray(e) ? e : [e];
}
function v2(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const k2 = (e) => typeof e == "number", M2 = (e) => e.every(k2);
function S2(e, t) {
  return ze(e) || typeof e == "number" || typeof e == "string" && !Ol(t);
}
function Up(e, t, n, i) {
  const r = [];
  if (S2(e, t))
    r.push(Tp(e, Ol(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = _p(e, t, i), o = s.length;
    mt(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...Nx(l, t, c, cp.get(l))) : r.push(...Qh(ix(l) ?? Ex, l, t, c));
    }
  }
  return r;
}
function A2(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = Yt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return w2(r, t, n, { spring: Ji }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Up(l, o, a));
  }), i;
}
function T2(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function C2(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const u = {};
    if (n !== void 0 && (u.reduceMotion = n), i !== void 0 && (u.skipAnimations = i), T2(s)) {
      const { onComplete: f, ...m } = o || {};
      typeof f == "function" && (c = f), l = A2(s, { ...u, ...m }, t);
    } else {
      const { onComplete: f, ...m } = a || {};
      typeof f == "function" && (c = f), l = Up(s, o, { ...u, ...m }, t);
    }
    const d = new Ny(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      jn(t.animations, d);
    })), d;
  }
  return r;
}
const mi = Object.assign(C2(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: nx,
  removeEffect: Xh
}), K = d2;
function Fl(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function uA(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Hp(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ai(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Hp(t);
}
function Gp(e, t = Date.now()) {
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
function Oo(e, t = !1) {
  if (e < 0) return `-${Oo(-e, t)}`;
  const n = e / 25.4, i = (e < 1.5 && !t ? [] : [16, 64]).find((a) => Math.abs(Math.round(n * a) / a - n) <= (a === 16 && !t ? n * 5e-3 : 4e-4));
  if (!i) return String(Number(n.toFixed(e < (t ? 1.6 : 0.25) ? 4 : 3)));
  const r = Math.floor(Math.round(n * i) / i);
  let [s, o] = [Math.round(n * i) - r * i, i];
  for (; s && s % 2 === 0; ) [s, o] = [s / 2, o / 2];
  return [r || !s ? r : null, s ? `${s}/${o}` : null].filter((a) => a !== null).join("-");
}
function P2(e, t, n = 1) {
  return t === "in" ? `${Oo(e)} in` : `${Number(e.toFixed(n))} mm`;
}
function qp(e, t = "mm") {
  return !e || e.length !== 3 ? null : t === "in" ? e.map((n) => Oo(n)).join(" × ") : e.map((n) => Math.round(n * 10) / 10).join(" × ");
}
function dA(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function dt(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const N2 = typeof window > "u" ? z : Je, E2 = fe.out;
function zl(e) {
  const t = I(null), [n, i] = O(0), [r, s] = O(!1), [o, a] = O(e), l = I(e);
  l.current !== e && (l.current = e, o && a(!1)), N2(() => {
    const u = t.current;
    if (!u) return;
    const d = () => {
      const m = u.getBoundingClientRect().height;
      i((p) => Math.abs(p - m) < 0.5 ? p : m);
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
    transition: { duration: c ? 0 : J.settle, ease: E2 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const D2 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function bo(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function L2({ startedAt: e, className: t }) {
  const [n, i] = O(() => Date.now());
  z(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ h("span", { "aria-hidden": "true", className: t, children: Ai(r) });
}
function Kp({ open: e }) {
  const t = Se() === !0;
  return /* @__PURE__ */ h(
    K.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : J.tick, ease: fe.out },
      children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
    }
  );
}
function Yp({ open: e, id: t, className: n, children: i }) {
  const r = zl(e);
  return /* @__PURE__ */ h(K.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function R2(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(bo(e, Date.now()))} seconds`;
  const n = bo(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Xp({ step: e, defaultOpen: t }) {
  const [n, i] = O(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = kt(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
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
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ h(ee, { name: D2[e.status] }) }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ h(L2, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Ai(bo(e, Date.now())) }),
          c ? /* @__PURE__ */ h(Kp, { open: n }) : null,
          /* @__PURE__ */ h("span", { className: "sr-only", children: R2(e) })
        ]
      }
    ),
    /* @__PURE__ */ M(Yp, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function V2(e) {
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
function I2({ steps: e, defaultCollapsed: t }) {
  const [n, i] = O(!t), r = kt();
  z(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + bo(a, Date.now()), 0);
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
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ h(ee, { name: "dots" }) }),
          /* @__PURE__ */ M("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ M("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ h("span", { "aria-hidden": "true", children: "· " }),
            Ai(s)
          ] }),
          /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ h(Kp, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ h(Yp, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ h(Xp, { step: o }, o.id)) })
  ] });
}
function O2({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ h("div", { className: "flex flex-col gap-[2px]", children: V2(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ h(I2, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ h(Xp, { step: n.step }, n.step.id)
  ) });
}
function F2({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ M("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ M("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(ee, { name: "check" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ M("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(ee, { name: "xmark" }) }),
      /* @__PURE__ */ M("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ M("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ h("span", { className: G("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ h(ee, { name: "warning" }) }),
      /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ h("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function z2({ startedAt: e }) {
  const [t, n] = O(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ h(q, { children: Ai(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function fA({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Fl(e.revision) : null,
    n ? /* @__PURE__ */ h(z2, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Hp(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : n ? null : /* @__PURE__ */ h("span", { className: "text-fail", children: /* @__PURE__ */ h(ee, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ M("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ h(O2, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ h(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ h(F2, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function Ju(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const nr = zo(/[A-Za-z]/), Bl = zo(/[\dA-Za-z]/);
function B2(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function di(e) {
  return e !== null && e < -2;
}
function ut(e) {
  return e !== null && (e < 0 || e === 32);
}
function Wt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Fo = zo(new RegExp("\\p{P}|\\p{S}", "u")), Wn = zo(/\s/);
function zo(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function $2(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Bo = (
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
      return U2;
    if (typeof e == "function")
      return $o(e);
    if (typeof e == "object")
      return Array.isArray(e) ? j2(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        W2(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return _2(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function j2(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Bo(e[n]);
  return $o(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function W2(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return $o(n);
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
function _2(e) {
  return $o(t);
  function t(n) {
    return n && n.type === e;
  }
}
function $o(e) {
  return t;
  function t(n, i, r) {
    return !!(H2(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function U2() {
  return !0;
}
function H2(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Zp = [], G2 = !0, qi = !1, ga = "skip";
function Qp(e, t, n, i) {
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
  const c = Bo(s), u = r ? 1 : -1;
  d(e, void 0, [])();
  function d(f, m, p) {
    const g = (
      /** @type {Record<string, unknown>} */
      f && typeof f == "object" ? f : {}
    );
    if (typeof g.type == "string") {
      const w = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(y, "name", {
        value: "node (" + (f.type + (w ? "<" + w + ">" : "")) + ")"
      });
    }
    return y;
    function y() {
      const w = !s || c(f, m, p[p.length - 1] || void 0);
      let b = Zp;
      if (a && w && (b = ed(a(f, p, m)), b[0] === qi))
        return b;
      if ("children" in f && f.children) {
        const v = (
          /** @type {UnistParent} */
          f
        );
        if (v.children && b[0] !== ga) {
          let k = (r ? -1 : v.children.length) + u;
          const S = [...p, v];
          for (; k > -1 && k < v.children.length; ) {
            const N = v.children[k], C = d(N, k, S)();
            if (C[0] === qi)
              return C;
            k = typeof C[1] == "number" ? C[1] : k + u;
          }
        }
      }
      if (l && w) {
        const v = ed(l(f, p, m));
        if (v[0] === ga)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === qi || typeof v[1] == "number")
          return v;
      }
      return b;
    }
  }
}
function ed(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [G2, e] : e == null ? Zp : [e];
}
function q2(e, t, n) {
  const r = Bo((n || {}).ignore || []), s = K2(t);
  let o = -1;
  for (; ++o < s.length; )
    Qp(e, a);
  function a(c, u, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, u, d);
    if (r(c, d, u[u.length - 1])) return ga;
  }
  function l(c, u, d) {
    const f = u[u.length - 1], m = s[o][0], p = s[o][1];
    let g = 0, y = !1, w = [];
    m.lastIndex = 0;
    let b = m.exec(c.value);
    for (; b; ) {
      const k = b.index, S = {
        index: b.index,
        input: b.input,
        stack: [...u, c]
      };
      let N = p(...b, S);
      if (typeof N == "string" && (N = N.length > 0 ? { type: "text", value: N } : void 0), N === !1)
        m.lastIndex = k + 1;
      else {
        if (g !== k && v({ type: "text", value: c.value.slice(g, k) }), Array.isArray(N))
          for (const C of N) v(C);
        else N && v(N);
        g = k + b[0].length, y = !0;
      }
      if (!m.global)
        break;
      b = m.exec(c.value);
    }
    return y ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), f.children.splice(d, 1, ...w)) : w = [c], d + w.length;
    function v(k) {
      const S = w[w.length - 1];
      S && S.type === "text" && k.type === "text" ? S.value += k.value : w.push(k);
    }
  }
}
function K2(e) {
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
    t.push([Y2(r[0]), X2(r[1])]);
  }
  return t;
}
function Y2(e) {
  return typeof e == "string" ? new RegExp($2(e), "g") : e;
}
function X2(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const ps = "phrasing", ms = ["autolink", "link", "image", "label"];
function Z2() {
  return {
    transforms: [rv],
    enter: {
      literalAutolink: J2,
      literalAutolinkEmail: gs,
      literalAutolinkHttp: gs,
      literalAutolinkWww: gs
    },
    exit: {
      literalAutolink: iv,
      literalAutolinkEmail: nv,
      literalAutolinkHttp: ev,
      literalAutolinkWww: tv
    }
  };
}
function Q2() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: ps,
        notInConstruct: ms
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: ps,
        notInConstruct: ms
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: ps,
        notInConstruct: ms
      }
    ]
  };
}
function J2(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function gs(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function ev(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function tv(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function nv(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function iv(e) {
  this.exit(e);
}
function rv(e) {
  q2(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, ov],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, sv]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function ov(e, t, n, i, r) {
  let s = "";
  if (!Jp(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !av(n)))
    return !1;
  const o = lv(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function sv(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Jp(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function av(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function lv(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Ju(e, "(");
  let s = Ju(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Jp(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Wn(n) || Fo(n)) && (!t || n !== 47);
}
function gr(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
em.peek = yv;
function cv() {
  this.buffer();
}
function uv(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function dv() {
  this.buffer();
}
function fv(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function hv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = gr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function pv(e) {
  this.exit(e);
}
function mv(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = gr(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function gv(e) {
  this.exit(e);
}
function yv() {
  return "[";
}
function em(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function xv() {
  return {
    enter: {
      gfmFootnoteCallString: cv,
      gfmFootnoteCall: uv,
      gfmFootnoteDefinitionLabelString: dv,
      gfmFootnoteDefinition: fv
    },
    exit: {
      gfmFootnoteCallString: hv,
      gfmFootnoteCall: pv,
      gfmFootnoteDefinitionLabelString: mv,
      gfmFootnoteDefinition: gv
    }
  };
}
function wv(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: em },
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
        t ? tm : bv
      )
    )), c(), l;
  }
}
function bv(e, t, n) {
  return t === 0 ? e : tm(e, t, n);
}
function tm(e, t, n) {
  return (n ? "" : "    ") + e;
}
const vv = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
$l.attention = Tv;
$l.peek = Cv;
function kv() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Sv },
    exit: { strikethrough: Av }
  };
}
function Mv() {
  return {
    handlers: { delete: $l },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: vv
      }
    ]
  };
}
function Sv(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Av(e) {
  this.exit(e);
}
function $l(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function Tv() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Cv() {
  return "~";
}
function Pv(e) {
  return e.length;
}
function Nv(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Pv, s = [], o = [], a = [], l = [];
  let c = 0, u = -1;
  for (; ++u < e.length; ) {
    const g = [], y = [];
    let w = -1;
    for (e[u].length > c && (c = e[u].length); ++w < e[u].length; ) {
      const b = Ev(e[u][w]);
      if (n.alignDelimiters !== !1) {
        const v = r(b);
        y[w] = v, (l[w] === void 0 || v > l[w]) && (l[w] = v);
      }
      g.push(b);
    }
    o[u] = g, a[u] = y;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      s[d] = td(i[d]);
  else {
    const g = td(i);
    for (; ++d < c; )
      s[d] = g;
  }
  d = -1;
  const f = [], m = [];
  for (; ++d < c; ) {
    const g = s[d];
    let y = "", w = "";
    g === 99 ? (y = ":", w = ":") : g === 108 ? y = ":" : g === 114 && (w = ":");
    let b = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - y.length - w.length
    );
    const v = y + "-".repeat(b) + w;
    n.alignDelimiters !== !1 && (b = y.length + b + w.length, b > l[d] && (l[d] = b), m[d] = b), f[d] = v;
  }
  o.splice(1, 0, f), a.splice(1, 0, m), u = -1;
  const p = [];
  for (; ++u < o.length; ) {
    const g = o[u], y = a[u], w = n.fillRows === !1 ? Math.max(1, o[u === 1 ? 0 : u].length) : c;
    d = -1;
    const b = [];
    for (; ++d < w; ) {
      const v = g[d] || "";
      let k = "", S = "";
      if (n.alignDelimiters !== !1) {
        const N = l[d] - (y[d] || 0), C = s[d];
        if (C === 114)
          k = " ".repeat(N);
        else if (C === 99) {
          const E = N / 2;
          N % 2 ? (k = " ".repeat(E + 0.5), S = " ".repeat(E - 0.5)) : (k = " ".repeat(E), S = k);
        } else
          S = " ".repeat(N);
      }
      n.delimiterStart !== !1 && !d && b.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || d) && b.push(" "), n.alignDelimiters !== !1 && b.push(k), b.push(v), n.alignDelimiters !== !1 && b.push(S), n.padding !== !1 && b.push(" "), (n.delimiterEnd !== !1 || d !== w - 1) && b.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? b.join("").replace(/ +$/, "") : b.join("")
    );
  }
  return p.join(`
`);
}
function Ev(e) {
  return e == null ? "" : String(e);
}
function td(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Dv(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    Lv
  );
  return r(), o;
}
function Lv(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Rv(e, t) {
  return nd(e, t.inConstruct, !0) && !nd(e, t.notInConstruct, !1);
}
function nd(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function id(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Rv(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Vv(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function Iv(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function Ov(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function Fv(e, t, n, i) {
  const r = Ov(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (Iv(e, n)) {
    const d = n.enter("codeIndented"), f = n.indentLines(s, zv);
    return d(), f;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Vv(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function zv(e, t, n) {
  return (n ? "" : "    ") + e;
}
function jl(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Bv(e, t, n, i) {
  const r = jl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function $v(e) {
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
function vo(e) {
  if (e === null || ut(e) || Wn(e))
    return 1;
  if (Fo(e))
    return 2;
}
function ko(e, t, n) {
  const i = vo(e), r = vo(t);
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
nm.peek = jv;
function nm(e, t, n, i) {
  const r = $v(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = ko(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = ir(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = ko(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + ir(d));
  const m = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + m;
}
function jv(e, t, n) {
  return n.options.emphasis || "*";
}
function im(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Qp(e, s, a, r);
  function a(l, c) {
    const u = c[c.length - 1], d = u ? u.children.indexOf(l) : void 0;
    return o(l, d, u);
  }
}
const Wv = {};
function Wl(e, t) {
  const n = Wv, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return rm(e, i, r);
}
function rm(e, t, n) {
  if (_v(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return rd(e.children, t, n);
  }
  return Array.isArray(e) ? rd(e, t, n) : "";
}
function rd(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = rm(e[r], t, n);
  return i.join("");
}
function _v(e) {
  return !!(e && typeof e == "object");
}
function Uv(e, t) {
  let n = !1;
  return im(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, qi;
  }), !!((!e.depth || e.depth < 3) && Wl(e) && (t.options.setext || n));
}
function Hv(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Uv(e, n)) {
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
om.peek = Gv;
function om(e) {
  return e.value || "";
}
function Gv() {
  return "<";
}
sm.peek = qv;
function sm(e, t, n, i) {
  const r = jl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function qv() {
  return "!";
}
am.peek = Kv;
function am(e, t, n, i) {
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
function Kv() {
  return "!";
}
lm.peek = Yv;
function lm(e, t, n) {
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
function Yv() {
  return "`";
}
function cm(e, t) {
  const n = Wl(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
um.peek = Xv;
function um(e, t, n, i) {
  const r = jl(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (cm(e, n)) {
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
function Xv(e, t, n) {
  return cm(e, n) ? "<" : "[";
}
dm.peek = Zv;
function dm(e, t, n, i) {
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
function Zv() {
  return "[";
}
function _l(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Qv(e) {
  const t = _l(e), n = e.options.bulletOther;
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
function Jv(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function fm(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function e5(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? Jv(n) : _l(n);
  const a = e.ordered ? o === "." ? ")" : "." : Qv(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const u = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      u && (!u.children || !u.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), fm(n) === o && u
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
function t5(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function n5(e, t, n, i) {
  const r = t5(n);
  let s = n.bulletCurrent || _l(n);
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
  function u(d, f, m) {
    return f ? (m ? "" : " ".repeat(o)) + d : (m ? s : s + " ".repeat(o - s.length)) + d;
  }
}
function i5(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const r5 = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Bo([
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
function o5(e, t, n, i) {
  return (e.children.some(function(o) {
    return r5(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function s5(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
hm.peek = a5;
function hm(e, t, n, i) {
  const r = s5(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), u = ko(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  u.inside && (l = ir(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), f = ko(i.after.charCodeAt(0), d, r);
  f.inside && (l = l.slice(0, -1) + ir(d));
  const m = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: f.outside,
    before: u.outside
  }, a + l + m;
}
function a5(e, t, n) {
  return n.options.strong || "*";
}
function l5(e, t, n, i) {
  return n.safe(e.value, i);
}
function c5(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function u5(e, t, n) {
  const i = (fm(n) + (n.options.ruleSpaces ? " " : "")).repeat(c5(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const ya = {
  blockquote: Dv,
  break: id,
  code: Fv,
  definition: Bv,
  emphasis: nm,
  hardBreak: id,
  heading: Hv,
  html: om,
  image: sm,
  imageReference: am,
  inlineCode: lm,
  link: um,
  linkReference: dm,
  list: e5,
  listItem: n5,
  paragraph: i5,
  root: o5,
  strong: hm,
  text: l5,
  thematicBreak: u5
};
function d5() {
  return {
    enter: {
      table: f5,
      tableData: od,
      tableHeader: od,
      tableRow: p5
    },
    exit: {
      codeText: m5,
      table: h5,
      tableData: ys,
      tableHeader: ys,
      tableRow: ys
    }
  };
}
function f5(e) {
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
function h5(e) {
  this.exit(e), this.data.inTable = void 0;
}
function p5(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function ys(e) {
  this.exit(e);
}
function od(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function m5(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, g5));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function g5(e, t) {
  return t === "|" ? t : e;
}
function y5(e) {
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
    join: [x5],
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
    const w = u(m, g, y), b = w[0];
    if (b) {
      let v = m.align ? m.align.length : 0, k = -1;
      if (!v)
        for (; ++k < w.length; )
          w[k].length > v && (v = w[k].length);
      for (; b.length < v; ) b.push("");
    }
    return c(w, m.align);
  }
  function a(m, p, g, y) {
    const w = d(m, g, y), b = c([w]);
    return b.slice(0, b.indexOf(`
`));
  }
  function l(m, p, g, y) {
    const w = g.enter("tableCell"), b = g.enter("phrasing"), v = g.containerPhrasing(m, {
      ...y,
      before: s,
      after: s
    });
    return b(), w(), v;
  }
  function c(m, p) {
    return Nv(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function u(m, p, g) {
    const { children: y } = m;
    let w = -1;
    const b = [], v = p.enter("table");
    for (; ++w < y.length; )
      b[w] = d(y[w], p, g);
    return v(), b;
  }
  function d(m, p, g) {
    const { children: y } = m;
    let w = -1;
    const b = [], v = p.enter("tableRow");
    for (; ++w < y.length; )
      b[w] = l(y[w], m, p, g);
    return v(), b;
  }
  function f(m, p, g) {
    const y = ya.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return y;
    const w = [];
    let b = 0, v = y.indexOf("|");
    for (; v !== -1; ) {
      let k = v;
      for (; k > b && y.charCodeAt(k - 1) === 92; )
        k--;
      w.push(y.slice(b, v)), (v - k) % 2 === 0 && w.push("\\"), b = v, v = y.indexOf("|", v + 1);
    }
    return w.push(y.slice(b)), w.join("");
  }
}
function x5(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && w5(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function w5(e, t) {
  let n = !1;
  return im(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, qi;
  }), !!((!e.depth || e.depth < 3) && Wl(e) && (t.options.setext || n));
}
function b5() {
  return {
    exit: {
      taskListCheckValueChecked: sd,
      taskListCheckValueUnchecked: sd,
      paragraph: k5
    }
  };
}
function v5() {
  return {
    handlers: { paragraph: M5 },
    join: [S5]
  };
}
function sd(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function k5(e) {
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
function M5(e, t, n, i) {
  if (!t || t.type !== "listItem" || pm(t) !== e)
    return ya.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = ya.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function S5(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = pm(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function pm(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function A5() {
  return [
    Z2(),
    xv(),
    kv(),
    d5(),
    b5()
  ];
}
function T5(e) {
  return {
    extensions: [
      Q2(),
      wv(e),
      Mv(),
      y5(e),
      v5()
    ]
  };
}
function Qr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const ad = {}.hasOwnProperty;
function C5(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    P5(t, e[n]);
  return t;
}
function P5(e, t) {
  let n;
  for (n in t) {
    const r = (ad.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        ad.call(r, o) || (r[o] = []);
        const a = s[o];
        N5(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function N5(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Qr(e, 0, 0, i);
}
const E5 = {
  tokenize: O5,
  partial: !0
}, mm = {
  tokenize: F5,
  partial: !0
}, gm = {
  tokenize: z5,
  partial: !0
}, ym = {
  tokenize: B5,
  partial: !0
}, D5 = {
  tokenize: $5,
  partial: !0
}, xm = {
  name: "wwwAutolink",
  tokenize: V5,
  previous: bm
}, wm = {
  name: "protocolAutolink",
  tokenize: I5,
  previous: vm
}, Jt = {
  name: "emailAutolink",
  tokenize: R5,
  previous: km
}, zt = {};
function L5() {
  return {
    text: zt
  };
}
let Cn = 48;
for (; Cn < 123; )
  zt[Cn] = Jt, Cn++, Cn === 58 ? Cn = 65 : Cn === 91 && (Cn = 97);
zt[43] = Jt;
zt[45] = Jt;
zt[46] = Jt;
zt[95] = Jt;
zt[72] = [Jt, wm];
zt[104] = [Jt, wm];
zt[87] = [Jt, xm];
zt[119] = [Jt, xm];
function R5(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(d) {
    return !xa(d) || !km.call(i, i.previous) || Ul(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return xa(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(D5, u, c)(d) : d === 45 || d === 95 || Bl(d) ? (s = !0, e.consume(d), l) : u(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function u(d) {
    return s && r && nr(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function V5(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !bm.call(i, i.previous) || Ul(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(E5, e.attempt(mm, e.attempt(gm, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function I5(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(d) {
    return (d === 72 || d === 104) && vm.call(i, i.previous) && !Ul(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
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
    return d === null || B2(d) || ut(d) || Wn(d) || Fo(d) ? n(d) : e.attempt(mm, e.attempt(gm, u), n)(d);
  }
  function u(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function O5(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function F5(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(ym, l, a)(c) : c === null || ut(c) || Wn(c) || c !== 45 && Fo(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function z5(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(ym, t, s)(o) : o === null || ut(o) || Wn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function B5(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || ut(a) || Wn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || ut(a) || Wn(a) ? t(a) : i(a);
  }
  function s(a) {
    return nr(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : nr(a) ? (e.consume(a), o) : n(a);
  }
}
function $5(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Bl(s) ? n(s) : t(s);
  }
}
function bm(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || ut(e);
}
function vm(e) {
  return !nr(e);
}
function km(e) {
  return !(e === 47 || xa(e));
}
function xa(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Bl(e);
}
function Ul(e) {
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
function j5(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function _t(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Wt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Wt(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const W5 = {
  partial: !0,
  tokenize: _5
};
function _5(e, t, n) {
  return i;
  function i(s) {
    return Wt(s) ? _t(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || di(s) ? t(s) : n(s);
  }
}
const U5 = {
  tokenize: Q5,
  partial: !0
};
function H5() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Y5,
        continuation: {
          tokenize: X5
        },
        exit: Z5
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: K5
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: G5,
        resolveTo: q5
      }
    }
  };
}
function G5(e, t, n) {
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
    const c = gr(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function q5(e, t) {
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
function K5(e, t, n) {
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
      return r.includes(gr(i.sliceSerialize(f))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return ut(d) || (o = !0), s++, e.consume(d), d === 92 ? u : c;
  }
  function u(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), s++, c) : c(d);
  }
}
function Y5(e, t, n) {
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
      p === null || p === 91 || ut(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = gr(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), f;
    }
    return ut(p) || (a = !0), o++, e.consume(p), p === 92 ? d : u;
  }
  function d(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), o++, u) : u(p);
  }
  function f(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(s) || r.push(s), _t(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function X5(e, t, n) {
  return e.check(W5, t, e.attempt(U5, t, n));
}
function Z5(e) {
  e.exit("gfmFootnoteDefinition");
}
function Q5(e, t, n) {
  const i = this;
  return _t(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function J5(e) {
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
            }, f = [["enter", u, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", d, a]], m = a.parser.constructs.insideSpan.null;
            m && Qr(f, f.length, 0, j5(m, o.slice(c + 1, l), a)), Qr(f, f.length, 0, [["exit", d, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", u, a]]), Qr(o, c - 1, l - c + 3, f), l = c + f.length - 2;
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
      return c === 126 && u[u.length - 1][1].type !== "characterEscape" ? l(p) : (o.enter("strikethroughSequenceTemporary"), m(p));
    }
    function m(p) {
      const g = vo(c);
      if (p === 126)
        return d > 1 ? l(p) : (o.consume(p), d++, m);
      if (d < 2 && !n) return l(p);
      const y = o.exit("strikethroughSequenceTemporary"), w = vo(p);
      return y._open = !w || w === 2 && !!g, y._close = !g || g === 2 && !!w, a(p);
    }
  }
}
class ek {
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
    tk(this, t, n, i);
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
function tk(e, t, n, i) {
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
function nk(e, t) {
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
function ik() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: rk,
        resolveAll: ok
      }
    }
  };
}
function rk(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(T) {
    let V = i.events.length - 1;
    for (; V > -1; ) {
      const {
        type: ue
      } = i.events[V][1];
      if (ue === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ue === "linePrefix")
        V--;
      else
        break;
    }
    const F = V > -1 ? i.events[V][1].type : null, $ = F === "tableHead" || F === "tableRow" ? N : l;
    return $ === N && i.parser.lazy[i.now().line] ? n(T) : $(T);
  }
  function l(T) {
    return e.enter("tableHead"), e.enter("tableRow"), c(T);
  }
  function c(T) {
    return T === 124 || (o = !0, s += 1), u(T);
  }
  function u(T) {
    return T === null ? n(T) : di(T) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(T), e.exit("lineEnding"), m) : n(T) : Wt(T) ? _t(e, u, "whitespace")(T) : (s += 1, o && (o = !1, r += 1), T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), o = !0, u) : (e.enter("data"), d(T)));
  }
  function d(T) {
    return T === null || T === 124 || ut(T) ? (e.exit("data"), u(T)) : (e.consume(T), T === 92 ? f : d);
  }
  function f(T) {
    return T === 92 || T === 124 ? (e.consume(T), d) : d(T);
  }
  function m(T) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(T) : (e.enter("tableDelimiterRow"), o = !1, Wt(T) ? _t(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(T) : p(T));
  }
  function p(T) {
    return T === 45 || T === 58 ? y(T) : T === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), g) : S(T);
  }
  function g(T) {
    return Wt(T) ? _t(e, y, "whitespace")(T) : y(T);
  }
  function y(T) {
    return T === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), w) : T === 45 ? (s += 1, w(T)) : T === null || di(T) ? k(T) : S(T);
  }
  function w(T) {
    return T === 45 ? (e.enter("tableDelimiterFiller"), b(T)) : S(T);
  }
  function b(T) {
    return T === 45 ? (e.consume(T), b) : T === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(T), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(T));
  }
  function v(T) {
    return Wt(T) ? _t(e, k, "whitespace")(T) : k(T);
  }
  function k(T) {
    return T === 124 ? p(T) : T === null || di(T) ? !o || r !== s ? S(T) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(T)) : S(T);
  }
  function S(T) {
    return n(T);
  }
  function N(T) {
    return e.enter("tableRow"), C(T);
  }
  function C(T) {
    return T === 124 ? (e.enter("tableCellDivider"), e.consume(T), e.exit("tableCellDivider"), C) : T === null || di(T) ? (e.exit("tableRow"), t(T)) : Wt(T) ? _t(e, C, "whitespace")(T) : (e.enter("data"), E(T));
  }
  function E(T) {
    return T === null || T === 124 || ut(T) ? (e.exit("data"), C(T)) : (e.consume(T), T === 92 ? A : E);
  }
  function A(T) {
    return T === 92 || T === 124 ? (e.consume(T), E) : E(T);
  }
}
function ok(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, u, d;
  const f = new ek();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (ld(f, t, l, c, u), u = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, f.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, d = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, u = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, f.add(n, 0, [["enter", u, t]])), r = p.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], d = Dr(f, t, s, r, void 0, d), s = [0, 0, 0, 0]), o[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], d = Dr(f, t, s, r, void 0, d)), s = o, o = [s[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], d = Dr(f, t, s, r, n, d)) : o[1] !== 0 && (d = Dr(f, t, o, r, n, d)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && ld(f, t, l, c, u), f.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = nk(t.events, n));
  }
  return e;
}
function Dr(e, t, n, i, r, s) {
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
      const f = t.events[n[2]], m = t.events[n[3]];
      if (f[1].end = Object.assign({}, m[1].end), f[1].type = "chunkText", f[1].contentType = "text", n[3] > n[2] + 1) {
        const p = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(p, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, Jn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function ld(e, t, n, i, r) {
  const s = [], o = Jn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Jn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const sk = {
  name: "tasklistCheck",
  tokenize: lk
};
function ak() {
  return {
    text: {
      91: sk
    }
  };
}
function lk(e, t, n) {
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
    return di(l) ? t(l) : Wt(l) ? e.check({
      tokenize: ck
    }, t, n)(l) : n(l);
  }
}
function ck(e, t, n) {
  return _t(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function uk(e) {
  return C5([
    L5(),
    H5(),
    J5(e),
    ik(),
    ak()
  ]);
}
const dk = {};
function fk(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || dk, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(uk(n)), s.push(A5()), o.push(T5(n));
}
const hk = ["img"], pk = Zt(() => {
});
function mk({ number: e, children: t }) {
  const n = Ne(pk)(e);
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
const wa = "#message-", gk = (e) => e?.startsWith(wa) ? Number(e.slice(wa.length)) : void 0;
function yk() {
  const e = (t) => {
    !t.children || t.type === "link" || (t.children = t.children.flatMap((n) => n.type !== "text" ? (e(n), [n]) : (n.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((i) => {
      const r = /^messages? (\d+)$/i.exec(i)?.[1];
      return r ? { type: "link", url: wa + r, children: [{ type: "text", value: i }] } : { type: "text", value: i };
    })));
  };
  return e;
}
const xk = {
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
    const n = gk(t.href);
    return n ? /* @__PURE__ */ h(mk, { number: n, children: t.children }) : /* @__PURE__ */ h("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t });
  }
}, wk = [fk, yk];
function hA({ content: e, streaming: t = !1 }) {
  const n = Pt(
    () => /* @__PURE__ */ h(
      tg,
      {
        skipHtml: !0,
        remarkPlugins: wk,
        disallowedElements: hk,
        components: xk,
        children: e
      }
    ),
    [e]
  );
  return /* @__PURE__ */ h("div", { className: G(t && "md-streaming"), children: n });
}
const bk = Zt(void 0), vk = () => Ne(bk);
function jo() {
  const e = vk();
  return (t, n = 3) => P2(t, e, n);
}
const kk = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Mk(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Sk({ children: e }) {
  return /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ h("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function pA({ spec: e }) {
  const t = jo();
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ h("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ h(ee, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ h("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ h("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((n) => {
        const i = n.drawing;
        if (i) return /* @__PURE__ */ M("div", { children: [
          /* @__PURE__ */ M("dt", { className: "sr-only", children: [
            dt(n.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ h("dd", { children: /* @__PURE__ */ M("details", { className: "group", children: [
            /* @__PURE__ */ M("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 break-words", children: dt(n.name) }),
              /* @__PURE__ */ h("span", { className: "mono-value text-ink", children: t(n.value_mm) }),
              /* @__PURE__ */ M("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                i.page,
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ h(ee, { name: "chevron-down" }) })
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
                dt(i.view),
                " view · ",
                i.label,
                i.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, n.name);
        const r = Mk(n);
        return /* @__PURE__ */ M(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: n.provisional ? `${n.how} · a best guess until it is measured` : n.how,
            children: [
              /* @__PURE__ */ h("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: dt(n.name) }),
              /* @__PURE__ */ M("dd", { className: "mono-value text-ink", children: [
                n.provisional ? "~" : "",
                t(n.value_mm)
              ] }),
              /* @__PURE__ */ h("dd", { className: r === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: kk[r] })
            ]
          },
          n.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ h(Sk, { children: "Done when" }),
        /* @__PURE__ */ h("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((n, i) => /* @__PURE__ */ h("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: n.criterion }, i)) })
      ] }) : null
    ] })
  ] });
}
function Ak(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function mA({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = Ak(e), c = jo(), u = e.provisional && n;
  return /* @__PURE__ */ M("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ M("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ h(ee, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ h("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ M("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: dt(e.name) }),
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
function gA(e) {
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
function yA({ designs: e, onChoose: t }) {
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
const Tk = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Ck = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, Re = $a(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ M(
    "button",
    {
      ref: c,
      type: a,
      className: G(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        Tk[t],
        t !== "accent" && "disabled:opacity-50",
        Ck[n],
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
function Wo({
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
        /* @__PURE__ */ h(ee, { name: e }),
        /* @__PURE__ */ h("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Pk = fe.out;
function ba({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  fit: r = !1,
  tall: s = !1,
  className: o
}) {
  const a = kt(), l = Se(), c = I([]), [u, d] = O(null), f = e.findIndex((w) => w.value === n), m = f < 0 && n ? 0 : f, p = u ?? Math.max(m, 0), g = (w) => {
    const b = (w + e.length) % e.length;
    c.current[b]?.focus();
  }, y = (w) => {
    w !== n && (yi("toggle"), i(w));
  };
  return /* @__PURE__ */ h(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (w) => {
        w.currentTarget.contains(w.relatedTarget) || d(null);
      },
      className: G(
        "chrome grid grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r ? "auto-cols-auto" : "auto-cols-fr",
        o
      ),
      children: e.map((w, b) => /* @__PURE__ */ M(
        "button",
        {
          ref: (v) => {
            c.current[b] = v;
          },
          type: "button",
          role: "radio",
          "aria-checked": b === m,
          tabIndex: b === p ? 0 : -1,
          onFocus: () => d(b),
          onClick: () => y(w.value),
          onKeyDown: (v) => {
            if (v.key === "ArrowRight" || v.key === "ArrowDown") g(b + 1);
            else if (v.key === "ArrowLeft" || v.key === "ArrowUp") g(b - 1);
            else if (v.key === "Home") g(0);
            else if (v.key === "End") g(e.length - 1);
            else if (v.key === "Enter" || v.key === " ") y(w.value);
            else return;
            v.preventDefault();
          },
          className: G(
            "text-label relative flex items-center justify-center rounded-[3px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            s ? "h-[30px]" : "h-6",
            s ? "px-[11px]" : r ? "px-2" : "px-2.5",
            b === m ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === m ? /* @__PURE__ */ h(
              K.span,
              {
                layoutId: a,
                "aria-hidden": !0,
                transition: { duration: l ? 0 : J.settle, ease: Pk },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ h("span", { className: "relative", children: w.label })
          ]
        },
        w.value
      ))
    }
  );
}
const Nk = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Ek = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function xA(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function wA({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const r = jo(), [s, o] = O(""), [a, l] = O(null), [c, u] = O(""), [d, f] = O(null), [m, p] = O(null), g = e.filter((C) => C.state !== "open"), y = e.find((C) => C.state === "open"), [w, b] = O(y?.id);
  if (y && w !== y.id && (b(y.id), o(""), f(null)), !y) return null;
  const v = a ?? y.unit, k = m === y.id || !!i, S = async (C) => {
    if (!(!t || k)) {
      p(y.id), f(null);
      try {
        await t(y, C);
      } catch (E) {
        f(E instanceof Error ? E.message : String(E));
      } finally {
        p(null);
      }
    }
  }, N = (C) => {
    C.preventDefault(), s.trim() && S({ size: s.trim(), unit: v, how: c || void 0 });
  };
  return /* @__PURE__ */ M("section", { "aria-label": `Size needed: ${dt(y.name)}`, className: "flex flex-col gap-3", children: [
    g.length > 0 ? /* @__PURE__ */ h("dl", { className: "flex flex-col gap-1.5", children: g.map((C) => /* @__PURE__ */ M("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ h("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: dt(C.name) }),
      /* @__PURE__ */ M("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        r(C.value_mm ?? 0)
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ M("form", { onSubmit: N, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ h("span", { className: "text-label truncate text-ink", children: dt(y.name) }),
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
              "aria-label": `Skip ${dt(y.name)}`,
              disabled: k,
              onClick: () => {
                S({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ M("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-[3px]", children: [
          y.diagram ? /* @__PURE__ */ h("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${y.diagram}`, alt: `Where to measure ${dt(y.name)}` }) : null,
          /* @__PURE__ */ h("p", { className: "text-chat text-ink", children: y.measure }),
          /* @__PURE__ */ h("p", { className: "text-xs leading-[17px] text-muted", children: y.why })
        ] }),
        t ? /* @__PURE__ */ M(q, { children: [
          /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ M("div", { className: "flex items-stretch gap-2", children: [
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
              /* @__PURE__ */ h(ba, { label: "Unit", options: Nk, value: v, onValueChange: l, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ h("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ h(ba, { label: "Measured with", options: Ek, value: c, onValueChange: u }),
          /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ h(Re, { type: "submit", variant: "accent", size: "md", disabled: k || !s.trim(), children: "Use this size" }),
            /* @__PURE__ */ M("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ M(Re, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                S({ guess: !0 });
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
const bA = "3D printer";
function vA(e) {
  return e ?? (/-(US|LR|MM)\b/.test(navigator.language) ? "in" : "mm");
}
const un = 16732720, Hl = 7306123, Mo = 14015200, cd = 0.3, xs = 0.01;
function Dk(e, t) {
  const n = e.attributes.position, i = (a) => e.index ? e.index.getX(a) : a, r = (e.index ?? n).count / 3;
  let [s, o] = [0, 0];
  for (const a of t ?? [{ faces: r }]) {
    const l = Math.min(o + a.faces, r);
    for (a.how === "bought" && (o = l); o < l; o++) {
      const [c, u, d] = [i(o * 3), i(o * 3 + 1), i(o * 3 + 2)], [f, m, p] = [n.getX(c), n.getY(c), n.getZ(c)], [g, y, w] = [n.getX(u) - f, n.getY(u) - m, n.getZ(u) - p], [b, v, k] = [n.getX(d) - f, n.getY(d) - m, n.getZ(d) - p];
      s += Math.hypot(y * k - w * v, w * b - g * k, g * v - y * b) / 2;
    }
  }
  return s;
}
function Lk(e) {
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
    const l = i.find((c) => c.part === o && (o || Math.abs(c.surface - a) <= xs * Math.max(c.surface, a)));
    l ? (l.surface = Math.max(l.surface, a), l.places.push(s)) : i.push({ part: o, surface: a, places: [s] });
  }
  const r = /* @__PURE__ */ new Map();
  if (i.length === 1) i[0].places.forEach((s, o) => r.set(s, o % 2 ? Mo : un));
  else if (i.length) {
    const s = Math.max(...i.map((u) => u.surface)), o = i.find((u) => u.surface >= s * (1 - xs)), a = i.filter((u) => u !== o), l = Math.min(...a.map((u) => u.surface)), c = l < s * cd ? a.filter((u) => u.surface < s * cd) : a.filter((u) => u.surface <= l * (1 + xs)).slice(-1);
    for (const u of i) for (const d of u.places) r.set(d, u === o ? Hl : c.includes(u) ? un : Mo);
  }
  return e.map((s) => {
    const o = t(s);
    return o !== null && /^(part$|body-)/.test(s.paint) ? r.get(o) ?? null : null;
  });
}
const ws = 120, Rk = 0.35, Vk = 0.25, Ik = 0.1, Ok = 0.5;
function ud(e, [t, n, i]) {
  const r = Math.hypot(t, n), s = Math.hypot(r, i), o = new Float64Array(e.length);
  for (let a = 0; a < o.length; a += 3) {
    const l = (e[a] * t + e[a + 1] * n) / r;
    o[a] = (e[a + 1] * t - e[a] * n) / r, o[a + 1] = (e[a + 2] * r - l * i) / s, o[a + 2] = (l * r + e[a + 2] * i) / s;
  }
  return o;
}
const dd = (e, t) => (e[t + 3] - e[t]) * (e[t + 7] - e[t + 1]) - (e[t + 6] - e[t]) * (e[t + 4] - e[t + 1]);
function fd(e, t, n) {
  const i = ud(e, n), r = ud(t, n), s = [], o = [];
  let a = 0;
  for (let c = 0; c < i.length; c += 9) {
    const u = dd(i, c);
    u <= 0 || (s.push(c), o.push(a += u));
  }
  if (!s.length || !r.length) return 1;
  let l = 0;
  for (let c = 0, u = 0; c < ws; c++) {
    for (; u < s.length - 1 && o[u] < (c + 0.5) / ws * a; ) u++;
    let d = c * 0.618034 % 1, f = c * 0.754878 % 1;
    d + f > 1 && ([d, f] = [1 - d, 1 - f]);
    const m = s[u], p = (b) => i[m + b] + d * (i[m + 3 + b] - i[m + b]) + f * (i[m + 6 + b] - i[m + b]), [g, y, w] = [p(0), p(1), p(2) + Ok];
    for (let b = 0; b < r.length; b += 9) {
      const v = dd(r, b);
      if (Math.abs(v) < 1e-9) continue;
      const k = g - r[b], S = y - r[b + 1], N = (k * (r[b + 7] - r[b + 1]) - (r[b + 6] - r[b]) * S) / v, C = ((r[b + 3] - r[b]) * S - k * (r[b + 4] - r[b + 1])) / v;
      if (!(N < 0 || C < 0 || N + C > 1) && !(r[b + 2] + N * (r[b + 5] - r[b + 2]) + C * (r[b + 8] - r[b + 2]) <= w)) {
        l++;
        break;
      }
    }
  }
  return 1 - l / ws;
}
function Fk(e, t, n) {
  const i = fd(e, t, n);
  if (i >= Rk) return n;
  const [r, s, o] = n, a = [n, [-r, s, o], [-r, -s, o], [r, -s, o]], l = [i, ...a.slice(1).map((u) => fd(e, t, u))], c = Math.max(...l);
  return c < i + Vk ? n : a[l.findIndex((u) => u >= c - Ik)];
}
const bs = 1e4, hd = (e) => new Int32Array(1 << Math.max(4, Math.ceil(Math.log2(e * 2 + 1)))).fill(-1), pd = (e, t, n) => {
  let i = Math.imul(e, 73856093) ^ Math.imul(t, 19349663) ^ Math.imul(n, 83492791);
  return i = Math.imul(i ^ i >>> 15, 739982445), i ^ i >>> 13;
};
function Mm(e, t) {
  const n = e.getAttribute("position"), i = e.getIndex(), r = i ? i.count : n.count, s = Math.cos(Ee.DEG2RAD * t), o = new Int32Array(n.count), [a, l, c] = [new Int32Array(n.count), new Int32Array(n.count), new Int32Array(n.count)], u = hd(n.count);
  for (let S = 0; S < n.count; S++) {
    const N = a[S] = Math.round(n.getX(S) * bs), C = l[S] = Math.round(n.getY(S) * bs), E = c[S] = Math.round(n.getZ(S) * bs);
    let A = pd(N, C, E) & u.length - 1;
    for (; u[A] >= 0; A = A + 1 & u.length - 1) {
      const T = u[A];
      if (a[T] === N && l[T] === C && c[T] === E) break;
    }
    u[A] < 0 && (u[A] = S), o[S] = u[A];
  }
  const d = hd(r), f = new Int32Array(r), m = new Int32Array(r), p = new Float64Array(r * 3), g = new Uint8Array(r);
  let y = 0;
  const w = (S, N) => {
    let C = pd(o[S], o[N], 0) & d.length - 1;
    for (; d[C] >= 0; C = C + 1 & d.length - 1) {
      const E = d[C];
      if (o[f[E]] === o[S] && o[m[E]] === o[N]) break;
    }
    return C;
  }, b = [], v = (S, N) => b.push(n.getX(S), n.getY(S), n.getZ(S), n.getX(N), n.getY(N), n.getZ(N)), k = [0, 0, 0];
  for (let S = 0; S + 2 < r; S += 3) {
    for (let Q = 0; Q < 3; Q++) k[Q] = i ? i.getX(S + Q) : S + Q;
    const [N, C, E] = k;
    if (o[N] === o[C] || o[C] === o[E] || o[E] === o[N]) continue;
    const [A, T, V] = [n.getX(E) - n.getX(C), n.getY(E) - n.getY(C), n.getZ(E) - n.getZ(C)], [F, $, ue] = [n.getX(N) - n.getX(C), n.getY(N) - n.getY(C), n.getZ(N) - n.getZ(C)];
    let [ae, B, U] = [T * ue - V * $, V * F - A * ue, A * $ - T * F];
    const _ = Math.sqrt(ae * ae + B * B + U * U);
    _ > 0 && ([ae, B, U] = [ae / _, B / _, U / _]);
    for (let Q = 0; Q < 3; Q++) {
      const [ie, Be] = [k[Q], k[(Q + 1) % 3]], Ae = d[w(Be, ie)];
      if (Ae >= 0 && g[Ae]) {
        ae * p[Ae * 3] + B * p[Ae * 3 + 1] + U * p[Ae * 3 + 2] <= s && v(ie, Be), g[Ae] = 0;
        continue;
      }
      const Dt = w(ie, Be);
      d[Dt] >= 0 || (d[Dt] = y, f[y] = ie, m[y] = Be, p.set([ae, B, U], y * 3), g[y++] = 1);
    }
  }
  for (let S = 0; S < y; S++) g[S] && v(f[S], m[S]);
  return new Float32Array(b);
}
const rr = 256, zk = rr * 8, md = /* @__PURE__ */ new WeakMap();
function Bk(e) {
  const t = md.get(e);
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
  return md.set(e, r), r;
}
function gd(e, t, { origin: n, direction: i }) {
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
function $k(e, t) {
  const { geometry: n } = this, i = n.getIndex();
  if (!i || i.count < zk * 3) return oe.prototype.raycast.call(this, e, t);
  const r = Bk(n), s = new ng().copy(e.ray).applyMatrix4(new lt().copy(this.matrixWorld).invert()), { start: o, count: a } = n.drawRange;
  try {
    for (let l = 0; l < r.length; l += 6) {
      if (!gd(r, l, s)) continue;
      const c = l / 6;
      for (; l + 6 < r.length && gd(r, l + 6, s); ) l += 6;
      n.drawRange = { start: c * rr * 3, count: (l / 6 + 1 - c) * rr * 3 }, oe.prototype.raycast.call(this, e, t);
    }
  } finally {
    n.drawRange = { start: o, count: a };
  }
}
const He = {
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
}, wi = () => vt() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: He.stage, gridMinor: He.gridMinor, gridMajor: He.gridMajor, gridBorder: He.gridBorder }, jk = { fail: 0.4, warn: 0.38 }, Wk = 0.62, _k = 25, Sm = (e, t) => e === "fail" ? t.fail : t.warn, $i = (e, t) => {
  const n = new Ht();
  return n.setAttribute("position", new ft(new Float32Array(e), 3)), new Yi(n, t);
};
function Uk([e, t], n = 10) {
  const i = e / 2, r = t / 2, s = n > 0 ? n : 10, o = s * 5, a = [], l = [];
  for (let m = s; m < i; m += s)
    (m % o === 0 ? l : a).push(m, -r, 0, m, r, 0, -m, -r, 0, -m, r, 0);
  for (let m = s; m < r; m += s)
    (m % o === 0 ? l : a).push(-i, m, 0, i, m, 0, -i, -m, 0, i, -m, 0);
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
  ], d = wi(), f = new ye();
  return f.add(
    $i(a, new Ut({ color: d.gridMinor, toneMapped: !1 })),
    $i(l, new Ut({ color: d.gridMajor, toneMapped: !1 })),
    $i(u, new Ut({ color: d.gridBorder, toneMapped: !1 })),
    $i(c, new Ut({ color: He.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), f;
}
function Hk(e, t = 10) {
  const n = e * 1.2 + t * 2, i = Math.max(e * 2.6, n + t * 8), r = t * ([1, 2.5, 5, 10, 25, 50, 100].find((u) => i / (t * u) <= 30) ?? 250), s = r / 2, o = wi(), a = new ye(), l = [new Pe(o.gridMinor), new Pe(o.gridMajor)].map((u) => ({ color: u, points: [], shades: [] })), c = Math.floor(i / r);
  for (let u = -c; u <= c; u++) {
    const { color: d, points: f, shades: m } = l[u % 5 === 0 ? 1 : 0], p = u * r;
    for (let g = -Math.ceil(i / s); g < i / s; g++) {
      const y = [g * s, (g + 1) * s], w = y.map((b) => Ee.clamp((i - Math.hypot(p, b)) / (i - n), 0, 1));
      if (!(!w[0] && !w[1])) {
        f.push(p, y[0], 0, p, y[1], 0, y[0], p, 0, y[1], p, 0);
        for (const b of [...w, ...w]) m.push(d.r, d.g, d.b, b);
      }
    }
  }
  for (const { points: u, shades: d } of l) {
    const f = $i(u, new Ut({ vertexColors: !0, transparent: !0, depthWrite: !1, toneMapped: !1 }));
    f.geometry.setAttribute("color", new ft(new Float32Array(d), 4)), a.add(f);
  }
  return a;
}
function Gk(e) {
  const t = new ye(), n = new De({ color: wi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new oe(new lr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
function qk([e, t, n, i, r]) {
  const s = Math.max(r, 1), o = new oe(new ja(n - e, i - t, s), new De({ color: wi().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 }));
  return o.position.set((e + n) / 2, (t + i) / 2, s / 2), o;
}
const Lr = 1.2;
function Kk(e) {
  const t = new oe(
    new ja(1, Lr, Lr),
    new De({ color: He.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Lr * 2, Lr / 2), t;
}
const Am = (e) => {
  const t = e.getSize(new L());
  return Math.max(t.x, t.y, t.z) || 10;
}, yd = [0.8, 0.64], Tm = new L(0.7, -0.75, 0.6), Cm = new L(-0.375, -0.927, 0.364), Yk = [0.84, 0.78];
function Pm(e, t, n, i, r = Cm, s = Yk) {
  yr(e, t, i, r), e.updateMatrixWorld();
  const o = [];
  for (const N of n) {
    if (!N.isMesh || !N.visible || N.name === "target") continue;
    const C = N.geometry.getAttribute("position"), E = Math.ceil(C.count / 600);
    for (let A = 0; A < C.count; A += E) o.push(N.localToWorld(new L().fromBufferAttribute(C, A)));
  }
  if (!o.length) return;
  const [a, l, c] = [0, 1, 2].map((N) => new L().setFromMatrixColumn(e.matrixWorld, N)), u = Math.tan(e.fov * Math.PI / 180 / 2), [d, f] = [u * e.aspect * s[0], u * s[1]], m = (N, C, E) => Math.max(...o.map((A) => E * A.dot(N) + C * A.dot(c))), [p, g, y, w] = [m(a, d, 1), m(a, d, -1), m(l, f, 1), m(l, f, -1)], b = (p - g) / 2, v = (y - w) / 2, k = Math.max((p + g) / 2 / d, (y + w) / 2 / f), S = i.getCenter(new L()).dot(c);
  t.target.set(0, 0, 0).addScaledVector(a, b).addScaledVector(l, v).addScaledVector(c, S), e.position.copy(t.target).addScaledVector(c, k - S), t.update();
}
function yr(e, t, n, i = Tm) {
  const r = n.getCenter(new L()), s = Am(n);
  e.up.set(0, 0, 1), e.position.copy(r).add(i), e.lookAt(r), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), a = new L().setFromMatrixColumn(e.matrixWorld, 0), l = new L().setFromMatrixColumn(e.matrixWorld, 1), c = new L().setFromMatrixColumn(e.matrixWorld, 2);
  let u = s / 2;
  const d = new L();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(r);
    const m = d.dot(c);
    u = Math.max(
      u,
      m + Math.abs(d.dot(a)) / (o * e.aspect * yd[0]),
      m + Math.abs(d.dot(l)) / (o * yd[1])
    );
  }
  e.position.copy(r).addScaledVector(c, u), t.target.copy(r), e.near = s / 100, e.far = s * 100, e.updateProjectionMatrix(), t.update();
}
function Xk(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Nm(e, t, n) {
  const i = Am(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Em(e, t) {
  return e.updateMatrixWorld(), new sg().setFromProjectionMatrix(
    new lt().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Zk = /^color-([0-9a-f]{6})-/, Qk = /^piece-\d+-1$/, Jk = /^hardware-(brass|steel|rubber|bulb)$/, xr = (e) => Jk.test(e), xt = (e) => e === "context" || xr(e);
function e3(e) {
  const t = Zk.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const va = (e) => e.userData.color, t3 = 1.15, n3 = (e) => new mn().setPositions(Mm(e, _k)), Gl = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, _a).l < 0.2, i3 = 0.42;
function Jr(e, t = i3) {
  const n = new Pe(e);
  return Gl(n) ? n.lerp(new Pe(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function r3(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, u, d] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: d === void 0 ? void 0 : { part: u, index: Number(d) }, surface: Dk(l.geometry, l.userData.placed) };
  }), s = Lk(r), o = new ye(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: u, piece: d } = r[l], f = c.geometry;
    f.attributes.normal || f.computeVertexNormals();
    const m = new pn({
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
    f.attributes.color && (m.vertexColors = !0);
    const p = new oe(f, m);
    p.raycast = $k;
    for (const y of [].concat(c.material)) y.dispose();
    p.name = u, c.updateWorldMatrix(!0, !1), p.applyMatrix4(c.matrixWorld), d && (p.userData.piece = d), c.userData.placed && (p.userData.placed = c.userData.placed), typeof c.userData.body == "number" && (p.userData.body = c.userData.body), o.add(p);
    const g = (y) => {
      a.has(f) || a.set(f, n3(f)), p.add(new bt(a.get(f), new Gt({ color: y, linewidth: t3, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (xr(u)) {
      const y = u === "hardware-bulb", w = u === "hardware-brass" ? n.brass : u === "hardware-rubber" ? n.rubber : y ? n.bulb : n.steel;
      m.color.setHex(w), m.roughness = u === "hardware-rubber" ? 0.8 : 0.45, y ? (m.transparent = !0, m.opacity = 0.45, m.depthWrite = !1, m.emissive.setHex(n.bulb), m.emissiveIntensity = 0.4) : p.castShadow = p.receiveShadow = !0, g(Jr(w));
      const b = new oe(
        f,
        new De({ color: w, transparent: !0, opacity: 0.35, depthFunc: jf, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      b.renderOrder = 2, p.add(b);
    } else if (u === "context") {
      const y = $n(c);
      y?.color ? m.color.set(y.color) : m.color.setHex(n.context), y && (p.userData.look = y), !y || y.clear ? (m.transparent = !0, m.opacity = y ? wd : s3) : p.castShadow = p.receiveShadow = !0, y?.clear && bd(p), y && !c.userData.sculpted && g(Jr(m.color.getHex(), y.clear ? a3 : l3)), m.side = Nt;
    } else {
      const y = s[l], w = e3(u) ?? (u === "text" ? n.text : Qk.test(u) ? n.pieceAlt : y ?? n.part);
      p.userData.color = w, m.color.setHex(w), p.castShadow = p.receiveShadow = !0, c.userData.sculpted || g(Jr(w)), $n(c)?.clear && (p.userData.look = $n(c), m.transparent = !0, m.opacity = wd, bd(p));
    }
  }
  return o;
}
const $n = (e) => e.userData.look, o3 = (e) => e.children.some((t) => t.name === "context" && !!$n(t));
function xd(e, t) {
  const n = e.children.filter((s) => s.isMesh && s.visible && s.name !== "target"), i = n.filter((s) => s.name === "context" && !$n(s)?.clear);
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
  return new L(...Fk(r(n.filter((s) => s.name !== "context" && !$n(s)?.clear)), r(i), [t.x, t.y, t.z]));
}
const s3 = 0.9, wd = 0.4, a3 = 0.3, l3 = 0.25;
function bd(e) {
  e.material.depthWrite = !1, e.material.roughness = 0.2, e.castShadow = e.receiveShadow = !1, e.renderOrder = 3;
}
const c3 = 0.16;
function vs(e, t) {
  for (const n of br(e)) {
    const { material: i } = n;
    i.transparent === t || $n(n)?.clear || (i.transparent = t, i.opacity = t ? c3 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const wr = (e) => e.children.filter((t) => t.isMesh && t.userData.piece && !xt(t.name));
function u3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of wr(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function d3(e, t) {
  for (const n of wr(e)) n.visible = !t.includes(n.userData.piece.index);
}
const or = (e, t) => wr(e).filter((n) => n.visible && n.userData.piece.index === t), f3 = 0.06, h3 = 0.25, Rr = 1e-3;
function p3(e, t) {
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
const m3 = (e, t) => e.lo[0] < t.hi[0] - Rr && t.lo[0] < e.hi[0] - Rr && e.lo[1] < t.hi[1] - Rr && t.lo[1] < e.hi[1] - Rr, vd = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Dm(e, t, n = [0, 0, 1]) {
  const i = wr(e), r = new L(...n).normalize(), s = new L().crossVectors(r, Math.abs(r.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), o = [s, new L().crossVectors(r, s), r], a = p3(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((y) => y.lo[g]))), u = [0, 1, 2].map((g) => Math.max(...l.map((y) => y.hi[g]))), d = f3 * Math.hypot(u[0] - c[0], u[1] - c[1], u[2] - c[2]), f = [...a].sort(
    ([g, y], [w, b]) => y.lo[2] - b.lo[2] || vd(b) - vd(y) || g - w
  ), m = /* @__PURE__ */ new Map();
  for (const [g, y] of f) {
    let w = 0;
    for (const [b, v] of m) {
      const k = a.get(b);
      m3(y, k) && (w = Math.max(w, k.hi[2] + v + d - y.lo[2]));
    }
    m.set(g, w);
  }
  const p = [(c[0] + u[0]) / 2, (c[1] + u[1]) / 2];
  for (const g of i) {
    const y = g.userData.piece.index, w = a.get(y), b = [0, 1].map((v) => ((w.lo[v] + w.hi[v]) / 2 - p[v]) * h3);
    g.position.copy(o[0]).multiplyScalar(b[0]).addScaledVector(o[1], b[1]).addScaledVector(r, m.get(y)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function kd(e, t, n, i) {
  const s = t.intersectObjects(br(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const g3 = 5592405, y3 = 0.75;
function x3(e, t) {
  for (const n of wr(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? g3 : 0);
    for (const r of n.children) r instanceof bt && r.material.color.copy(Jr(va(n), i ? y3 : void 0));
  }
}
const br = (e) => e.children.filter((t) => t.isMesh && !xt(t.name) && t.name !== "target");
function w3(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Fe();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Fe();
  for (const a of br(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new L()), s = new L(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Tt()) : new Tt();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function So(e, t = !1) {
  const n = new Fe(), i = new L();
  for (const r of br(e)) {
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
const Md = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: rg
};
function b3(e, t) {
  const n = new De({
    ...Md,
    clippingPlanes: [t],
    side: ig,
    stencilFail: Go,
    stencilZFail: Go,
    stencilZPass: Go
  }), i = new De({
    ...Md,
    clippingPlanes: [t],
    side: og,
    stencilFail: qo,
    stencilZFail: qo,
    stencilZPass: qo
  });
  return [n, i].map((r) => new oe(e.geometry, r));
}
function v3(e, t, n, i) {
  const r = new Ht();
  r.setAttribute("position", new ft(new Float32Array(e), 3));
  const s = new De({
    color: Sm(t, i),
    transparent: !0,
    opacity: jk[t],
    side: Nt,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new oe(r, s);
}
function k3(e, t, n) {
  const i = new Ht();
  i.setAttribute("position", new ft(new Float32Array(e), 3));
  const r = new Yi(
    new Wa(i, 1),
    new Ut({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function M3(e, t, n, i, r) {
  const s = [];
  for (let d = 0; d + 5 < e.length; d += 3) s.push(...e.slice(d, d + 6));
  const o = new Ht();
  o.setAttribute("position", new ft(new Float32Array(s), 3));
  const a = new ye(), l = new Yi(o, new Ut({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Yi(
    o,
    new Ut({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const u = new oe(new ki(1, 12, 8), new De({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return u.position.set(t[0], t[1], t[2]), u.scale.setScalar(n * 0.8), u.renderOrder = 999, a.add(l, c, u), a;
}
const ks = { color: He.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function S3(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new oe(new ki(1, 12, 8), new De({ ...ks, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let u = 0; u < e.length; u += 9) l.push(...e.subarray(u, u + 6));
    const c = new bt(new mn().setPositions(l), new Gt({ ...ks, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Ht();
  o.setAttribute("position", new ft(e.slice(), 3));
  const a = new oe(o, new De({ ...ks, opacity: s, side: Nt, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function A3(e, t, n) {
  const i = new ye(), r = (a, l, c, u) => {
    if (!a.length) return;
    const d = new bt(new mn().setPositions(a), new Gt({ color: l, linewidth: c, opacity: u, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    d.renderOrder = 996, i.add(d);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, vt() ? 10135221 : 4871523, 1.75, 1), r(o, He.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(ql(e[a].toArray(), "fail", n, He));
  return i;
}
function T3(e, t, n, i) {
  const r = new ye();
  if (e.length === 0) return r;
  const s = new ki(1, 12, 8), o = new De({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new oe(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Ht();
    c.setAttribute("position", new ft(new Float32Array([...a, ...l]), 3));
    const u = new Yi(
      c,
      new Ut({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    u.renderOrder = 998, r.add(u);
  }
  return r;
}
function ql(e, t, n, i) {
  const r = new De({ color: Sm(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new oe(new ki(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const C3 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Me(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), C3(n.material));
  });
}
function ka(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function Lm(e, t, n, i = new lt()) {
  if ("axis" in e) {
    const r = new L(...e.origin);
    return i.makeRotationAxis(new L(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function P3(e, t) {
  const n = new lt();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? ka(t.track, i) : -1;
    t && r >= 0 ? Lm(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function _o(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function N3(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(_o) ? "mm" : "°";
}
function E3(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && _o(a)) {
    const l = a[0], c = a[a.length - 1], u = new L(c[3] - l[3], c[7] - l[7], c[11] - l[11]), d = i.localToWorld(i.worldToLocal(n.clone()).add(u)).project(r), f = n.clone().project(r), m = new wt((d.x - f.x) * s / 2, (f.y - d.y) * o / 2);
    if (m.length() > 2) return m.setLength(Math.max(48, m.length()));
  }
  return new wt(Math.min(260, s * 0.45), 0);
}
function D3(e, t) {
  const n = Sd(e, t.children.filter((i) => !xt(i.name)));
  return n.path.length ? n : Sd(e, t.children);
}
function Sd(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const a = t.filter((m) => "axis" in e ? ka(e, m) >= 0 : ka(e, m) === o), l = a.flatMap((m) => {
      const p = m.geometry.getAttribute("position"), g = Math.ceil(p.count / 4e3);
      return Array.from({ length: Math.ceil(p.count / g) }, (y, w) => new L().fromBufferAttribute(p, w * g));
    });
    if (!l.length) continue;
    const c = l.reduce((m, p) => m.add(p), new L()).divideScalar(l.length), u = new L();
    if ("axis" in e) {
      const m = new L(...e.axis).normalize(), p = new L(...e.origin), g = (v) => v.clone().sub(p).addScaledVector(m, -v.clone().sub(p).dot(m)), y = Math.max(...l.map((v) => g(v).length()));
      let w = g(c);
      w.length() < y * 0.05 && (w = g(l.reduce((v, k) => g(k).length() > g(v).length() ? k : v)));
      const b = l.map((v) => v.clone().sub(p).dot(m));
      u.copy(p).addScaledVector(m, (Math.min(...b) + Math.max(...b)) / 2).addScaledVector(w.normalize(), y * 1.12);
    } else {
      const m = e.matrices[o], p = m[i === n ? 0 : n], g = new L(p[3] - m[i][3], p[7] - m[i][7], p[11] - m[i][11]);
      _o(m) && g.length() ? (g.normalize(), u.copy(c).addScaledVector(g, Math.max(...l.map((y) => y.clone().sub(c).dot(g))) * 1.1)) : u.copy(l.reduce((y, w) => w.distanceTo(c) > y.distanceTo(c) ? w : y)).sub(c).multiplyScalar(1.05).add(c);
    }
    const d = e.positions.map((m, p) => u.clone().applyMatrix4(Lm(e, p, o))), f = d.reduce((m, p, g) => g ? m + p.distanceTo(d[g - 1]) : 0, 0);
    (!r || f > r.far) && (r = { path: d, far: f, meshes: a });
  }
  return r && r.far > 1e-3 ? r : { path: [], meshes: [] };
}
function L3(e, t, n, i) {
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
const R3 = (e) => "matrices" in e && e.matrices.every(_o);
function V3({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = I({ handle: null, tag: null }), o = I(null), a = I(!1), [l, c] = O(!1), u = () => {
    o.current = null, c(!1);
  }, d = (w) => (b) => {
    s.current[w] = b, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = R3(t), m = jo(), p = N3(t), g = t.positions[n] !== t.at, y = Number(t.positions[n].toFixed(p === "mm" ? 1 : 0));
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
        onPointerDown: (w) => {
          if (a.current = !1, w.button !== 0) return;
          const b = i()[n], v = w.currentTarget.offsetParent?.getBoundingClientRect();
          !b || !v || (w.currentTarget.setPointerCapture(w.pointerId), o.current = { id: w.pointerId, dx: b.x - (w.clientX - v.left), dy: b.y - (w.clientY - v.top), frame: n }, c(!0));
        },
        onPointerMove: (w) => {
          w.stopPropagation();
          const b = o.current, v = w.currentTarget.offsetParent?.getBoundingClientRect();
          if (!b || b.id !== w.pointerId || !v) return;
          const k = L3(i(), b.frame, w.clientX - v.left + b.dx, w.clientY - v.top + b.dy);
          k !== b.frame && (b.frame = k, a.current = !0, r(k));
        },
        onPointerUp: (w) => {
          a.current && w.stopPropagation(), u();
        },
        onWheel: (w) => w.currentTarget.parentElement?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", w.nativeEvent)),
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
        children: p === "mm" ? m(y) : `${y}°`
      }
    )
  ] });
}
const Kl = 5e3, Ms = 1e4, Ss = /* @__PURE__ */ new WeakMap();
function Ti(e) {
  if (Ss.has(e)) return Ss.get(e);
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
  return Ss.set(e, n), n;
}
function bi(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const et = (e, t) => new L(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function Rm(e) {
  const t = e.length, n = e.reduce((p, g) => p + g[0], 0) / t, i = e.reduce((p, g) => p + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [p, g] of e) {
    const [y, w] = [p - n, g - i], b = y * y + w * w;
    r += y * y, s += y * w, o += w * w, a += y * b, l += w * b;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [u, d] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], f = Math.sqrt(u * u + d * d + (r + o) / t), m = Math.max(...e.map(([p, g]) => Math.abs(Math.hypot(p - n - u, g - i - d) - f)));
  return { x: u + n, y: d + i, r: f, off: m };
}
function I3(e) {
  const t = e.length / 9;
  if (t > Kl) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let k = 0; k < t; k++) {
    const [S, N, C] = [et(e, k * 3), et(e, k * 3 + 1), et(e, k * 3 + 2)], E = N.sub(S).cross(C.sub(S));
    r.push(E.length()), i = Math.max(i, r[k]), n.push(E.normalize());
  }
  const s = n.filter((k, S) => r[S] > i * 1e-3);
  let o = new L();
  for (const k of s) {
    const S = new L().crossVectors(s[0], k);
    S.lengthSq() > o.lengthSq() && (o = S);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((k) => Math.abs(k) > 1e-3) < 0 && o.negate(), s.some((k) => Math.abs(k.dot(o)) > 4e-3))) return null;
  const l = new L().crossVectors(o, Math.abs(o.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), c = new L().crossVectors(o, l), u = [];
  let [d, f] = [1 / 0, -1 / 0];
  for (let k = 0; k < t * 3; k++) {
    const S = et(e, k);
    u.push([S.dot(l), S.dot(c)]), d = Math.min(d, S.dot(o)), f = Math.max(f, S.dot(o));
  }
  const m = Rm(u);
  if (!m || m.off > 5e-3 + m.r * 5e-4) return null;
  const p = [...new Set(u.map(([k, S]) => Math.round(Math.atan2(S - m.y, k - m.x) * 18e3 / Math.PI) / 100))].sort((k, S) => k - S);
  if (p.length < 4) return null;
  const g = p.map((k, S) => (p[(S + 1) % p.length] - k + 360) % 360 || 360).sort((k, S) => S - k), y = g[0] < 60 && g[0] < g[1] * 1.8, w = et(e, 0).add(et(e, 1)).add(et(e, 2)).divideScalar(3), b = l.clone().multiplyScalar(m.x).addScaledVector(c, m.y), v = w.sub(b);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: b, radius: m.r, hollow: n[0].dot(v) < 0, lo: d, hi: f, turn: y ? 360 : 360 - g[0], step: y ? g[0] : g[1] };
}
function vi(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Kl ? null : I3(bi(e, t.faces[n]))), t.round.get(n);
}
const Vm = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, at = (e) => [e.x, e.y, e.z], At = (e) => `${Math.round(e.x * Ms)},${Math.round(e.y * Ms)},${Math.round(e.z * Ms)}`;
function Im(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [et(e, n * 3), et(e, n * 3 + 1), et(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(At);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Ma([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function O3(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const f of e) for (const m of f) n.set(At(m), [...n.get(At(m)) ?? [], f]);
  const i = (f, m) => {
    const p = (n.get(At(f)) ?? []).filter((w) => w !== m);
    if (p.length !== 1) return null;
    const [g, y] = p[0];
    return At(g) === At(f) ? [g, y] : [y, g];
  }, r = ([f, m]) => m.clone().sub(f).normalize(), s = (f, m) => Math.acos(Math.max(-1, Math.min(1, r(f).dot(r(m))))) * 180 / Math.PI, o = ([f, m]) => f.distanceTo(m), a = ([f, m]) => [m, f], l = [t, a(t)].some((f) => {
    const m = i(f[1], t);
    return !!m && s(f, m) > 0.3 && s(f, m) < 25 && o(m) < o(f) * 3 && o(f) < o(m) * 3;
  }), c = (f) => {
    const m = [];
    let p = t, g = f;
    for (let y = 0; y < e.length; y++) {
      const w = (n.get(At(g[1])) ?? []).filter((k) => k !== p), b = i(g[1], p);
      if (!b || w[0] === t) break;
      const v = s(g, b);
      if (l ? v > 25 || o(b) > o(g) * 3 : v > 0.5) break;
      m.push(b[1]), p = w[0], g = b;
    }
    return m;
  }, u = c(t);
  return { points: l && u.length > 0 && At(u[u.length - 1]) === At(t[0]) ? [t[0], t[1], ...u] : [...c(a(t)).reverse(), t[0], t[1], ...u], curved: l };
}
const ei = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...at(e[n]), ...at(t), ...at(t)]) : [0, 1, 2].flatMap(() => at(e[0]))), Ad = (e) => e[0].distanceTo(e[e.length - 1]);
function sr(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: at(n.clone().applyMatrix4(e.matrix)), normal: at(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, u = (w) => at(w.clone().applyMatrix4(e.matrix)), d = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: ei([n]) }), f = Ti(o);
  if (!f) return d();
  const m = f.of[t];
  if (m === void 0 || f.faces[m].length > Kl) return d();
  const p = bi(o, f.faces[m]);
  if (r > 0) {
    let w = null;
    f.border.has(m) || f.border.set(m, Im(p));
    const b = f.border.get(m);
    for (const v of b) {
      const k = Ma(v, n).distanceTo(n);
      k <= r && (!w || k < w.far) && (w = { line: v, far: k });
    }
    if (w) {
      const { points: v, curved: k } = O3(b, w.line), S = [v[0], v[v.length - 1]].find((U) => U.distanceTo(n) <= r), N = At(v[0]) === At(v[v.length - 1]);
      if (S && !N && Ad(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: u(S) }, mesh: e, shape: ei([S]) };
      if (!k) return { feature: { ...c, kind: "edge", length: Ad(v) }, mesh: e, shape: ei(v) };
      const [C, E, A] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], T = E.clone().sub(C).cross(A.clone().sub(C)).normalize(), V = E.clone().sub(C).normalize(), F = new L().crossVectors(T, V), $ = T.lengthSq() ? Rm(v.map((U) => [U.dot(V), U.dot(F)])) : null, ue = v.every((U) => Math.abs(U.clone().sub(C).dot(T)) < 0.01), ae = Math.max(...v.slice(1).map((U, _) => U.distanceTo(v[_]))), B = v.slice(1).reduce((U, _, Q) => U + _.distanceTo(v[Q]), 0);
      if ($ && ue && $.off < 5e-3 + $.r * 5e-4) {
        const U = V.clone().multiplyScalar($.x).addScaledVector(F, $.y).addScaledVector(T, C.dot(T)), _ = $.r - Math.sqrt(Math.max(0, $.r ** 2 - (ae / 2) ** 2));
        return {
          feature: { ...c, kind: N ? "rim" : "arc", across: $.r * 2, axis: at(T.transformDirection(e.matrix)), center: u(U), slack: _ },
          mesh: e,
          shape: ei(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: B, slack: ae / 8 }, mesh: e, shape: ei(v) };
    }
  }
  const g = vi(o, f, m);
  if (g) {
    const w = f.faces.flatMap((N, C) => {
      const E = vi(o, f, C);
      return E && Vm(g, E) && E.lo < g.hi - 0.01 && E.hi > g.lo + 0.01 ? [{ i: C, other: E }] : [];
    }), v = Math.min(360, w.reduce((N, C) => N + C.other.turn, 0)) > 350, [k, S] = [Math.min(...w.map((N) => N.other.lo)), Math.max(...w.map((N) => N.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: S - k,
        axis: at(g.axis.clone().transformDirection(e.matrix)),
        center: u(g.foot.clone().addScaledVector(g.axis, (k + S) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: w.length > 1 ? bi(o, w.flatMap((N) => f.faces[N.i])) : p
    };
  }
  let y = !0;
  for (let w = 0; y && w < p.length / 3; w++) y = Math.abs(et(p, w).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: y ? "face" : "curved", slack: y ? 0 : 0.1 }, mesh: e, shape: p };
}
function F3({ feature: e, mesh: t }) {
  const n = new L(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: ei([n]) };
}
function z3(e, t) {
  let n = null;
  for (const o of t) {
    o.updateMatrix();
    const a = e.clone().applyMatrix4(o.matrix.clone().invert());
    if (o.geometry.boundingBox || o.geometry.computeBoundingBox(), !a.intersectsBox(o.geometry.boundingBox)) continue;
    const l = Ti(o.geometry);
    !l || l.faces.length > 4e3 || l.faces.forEach((c, u) => {
      const d = vi(o.geometry, l, u);
      if (!d?.hollow) return;
      const f = a.direction.dot(d.axis);
      if (Math.abs(f) < 0.05) return;
      const m = f < 0 ? d.hi : d.lo, p = (m - a.origin.dot(d.axis)) / f;
      if (p <= 0 || n && p >= n.far) return;
      a.at(p, new L()).sub(d.foot).addScaledVector(d.axis, -m).length() < d.radius && (n = { mesh: o, triangle: c[0], far: p });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new L()).applyMatrix4(i.mesh.matrix.clone().invert()), s = sr(i.mesh, i.triangle, r, new L(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: at(e.direction.clone().negate()) } }, far: i.far } : null;
}
function B3(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = Ti(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, u) => {
      const d = l.has(u) ? null : vi(o.geometry, a, u);
      if (!d || Math.abs(d.radius * 2 - i) > 0.01) return;
      const f = bi(o.geometry, c.slice(0, 1)), m = et(f, 0).add(et(f, 1)).add(et(f, 2)).divideScalar(3), p = sr(o, c[0], m, new L(0, 0, 1), 0);
      a.faces.forEach((y, w) => {
        const b = vi(o.geometry, a, w);
        b && Vm(d, b) && b.lo < d.hi - 0.01 && b.hi > d.lo + 0.01 && l.add(w);
      });
      const g = Math.max(p.feature.length, r) < Math.min(p.feature.length, r) * 1.5;
      p.feature.kind === n && g && s.push(p);
    });
  }
  return s.length ? s : [e];
}
const $3 = new L(), j3 = new L();
function W3(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], u = (m) => Math.max(0, Math.min(1, m));
  let [d, f] = [0, 0];
  if (a < 1e-12) f = l < 1e-12 ? 0 : u(c / l);
  else {
    const m = r.dot(o);
    if (l < 1e-12) d = u(-m / a);
    else {
      const p = r.dot(s), g = a * l - p * p;
      d = g > 1e-12 ? u((p * c - m * l) / g) : 0, f = (p * d + c) / l, f < 0 ? (f = 0, d = u(-m / a)) : f > 1 && (f = 1, d = u((p - m) / a));
    }
  }
  return [r.multiplyScalar(d).add(e), s.multiplyScalar(f).add(n)];
}
function Td(e, t, n) {
  const i = n.getNormal(new L());
  if (!i.lengthSq()) return null;
  const [r, s] = [$3.copy(e).sub(n.a).dot(i), j3.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function _3(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const u = l.distanceTo(c);
    u < (s?.far ?? n) && (s = { far: u, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let d = 0; d < 3; d++) o(...W3(i[l], i[(l + 1) % 3], r[d], r[(d + 1) % 3]));
    const [c, u] = [Td(i[l], i[(l + 1) % 3], t), Td(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), u && o(u, u);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new L()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new L()), l);
  return s;
}
function Cd(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => et(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Wf(r, s, o), lo: at(a), hi: at(l) };
  });
}
const Pd = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function U3(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Cd(e.shape, e.mesh.matrix), Cd(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Pd(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Pd(a, c) >= o.far ** 2 || (o = _3(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: at(o.from), to: at(o.to) };
}
function H3(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new L(...i.at).distanceTo(new L(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, u) => c === t.shape[u]), a = o ? { mm: s, from: i.at, to: r.at } : U3(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new L(...i.axis);
    if (Math.abs(c.dot(new L(...r.axis))) > 0.9999) {
      const u = new L(...r.center).sub(new L(...i.center));
      l.centers = u.addScaledVector(c, -u.dot(c)).length();
    }
  }
  return l;
}
const G3 = 20, q3 = 40, Nd = 1.8, K3 = 60, As = (e) => [e.x, e.y, e.z];
function Ed(e, t, n, i) {
  const r = Ti(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = vi(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = bi(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new L().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function Y3(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new L(), new L(), new L()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, u = l.geometry.getAttribute("position");
    if (!c) continue;
    const d = l === t ? Ti(t.geometry)?.of : void 0;
    for (let f = 0; f < c.count / 3; f++) {
      if (d && d[f] === d[n]) continue;
      a.forEach((b, v) => b.fromBufferAttribute(u, c.getX(f * 3 + v)));
      const m = a.filter((b) => !o(b, r) && !o(b, s));
      if (m.length !== 1) continue;
      const p = r.clone().add(s).multiplyScalar(0.5), g = Ed(t, n, i, p), y = Ed(l, f, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), p);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(y.normal)))) * 180 / Math.PI >= (g.sure && y.sure ? G3 : q3) && m[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function X3(e, t, n, i, r, s) {
  const o = Ti(t.geometry);
  if (!o) return null;
  const a = (p, g, y, w = !1) => ({
    found: y,
    spot: { id: `${t.uuid}:${y.shape.slice(0, 9).join()}`, kind: p, at: As(g), normal: As(r), shown: As(g.clone().applyMatrix4(t.matrix)), tight: w }
  }), l = sr(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let p = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [y, w] = [0, 3].map((k) => new L().fromArray(l.shape, g + k)), b = Ma([y, w], i), v = b.distanceTo(i);
      (!p || v < p.far) && (p = { at: b, a: y, b: w, far: v });
    }
    if (p && Y3(e, t, n, r, p.a, p.b)) return a("round", p.at, l);
  }
  const c = sr(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const u = o.faces[o.of[n]], d = Im(bi(t.geometry, u)), f = (p) => d.reduce((g, y) => Math.min(g, Ma(y, p).distanceTo(p)), 1 / 0);
  if (f(i) >= Nd) return a("hole", i.clone(), c);
  const m = Math.ceil(u.length / K3);
  for (let p = 0; p < u.length; p += m) {
    const [g, y, w] = [0, 3, 6].map((b) => new L().fromArray(c.shape, p * 9 + b));
    if (f(g.add(y).add(w).divideScalar(3)) >= Nd) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function kA(e, t, n) {
  const i = new Bs().setFromQuaternion(new Tt().setFromUnitVectors(new L(0, 0, 1), new L(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const Z3 = 2;
function Q3(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new L(), new L(), new L()];
  for (const f of e) {
    f.updateMatrix();
    const m = f.geometry.getAttribute("position"), p = f.geometry.index, g = p ? p.count : m.count;
    for (let y = 0; y < g; y += 3) {
      let w = 0;
      for (let b = 0; b < 3; b++) {
        const v = l[b].fromBufferAttribute(m, p ? p.getX(y + b) : y + b).applyMatrix4(f.matrix).dot(r) - o;
        if (v > 0.02) return null;
        v > -0.02 && w++;
      }
      if (w === 3) for (const b of l) a.push(b.x, b.y, b.z);
    }
  }
  if (J3(a, r)) return null;
  const c = n.matrix.clone().invert(), u = new Float32Array(a.length);
  for (let f = 0; f < a.length; f += 3) new L(a[f], a[f + 1], a[f + 2]).applyMatrix4(c).toArray(u, f);
  const { piece: d } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: d?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: u
  };
}
function J3(e, t) {
  if (!e.length) return !0;
  const n = new L().crossVectors(t, Math.abs(t.z) < 0.9 ? new L(0, 0, 1) : new L(1, 0, 0)).normalize(), i = new L().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const u = new L(e[c], e[c + 1], e[c + 2]), d = u.dot(n) * s + u.dot(i) * o;
      a = Math.min(a, d), l = Math.max(l, d);
    }
    if (l - a < Z3) return !0;
  }
  return !1;
}
function Dd(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function eM(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let s = null, o = null, a = null;
  function l(f, m) {
    (f.x !== m.x || f.y !== m.y) && t.pan(m.x - f.x, m.y - f.y);
    const p = m.span / f.span;
    p > 0 && Number.isFinite(p) && p !== 1 && t.pinchAt(m.x, m.y, p);
  }
  function c(f) {
    const { start: m, points: p } = f.detail;
    if (!p) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!m && !a) return;
    const [g, y] = p.map(([b, v]) => ({ clientX: b * innerWidth, clientY: v * innerHeight }));
    if (m) {
      if (![g, y].every((b) => document.elementFromPoint(b.clientX, b.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const w = Dd(g, y);
    a && !m && l(a, w), a = w;
  }
  window.addEventListener("nurb-touch", c, r);
  function u(f) {
    if (!t.enabled || t.hasTouchPair()) return;
    const m = f.targetTouches;
    if (m.length !== 2) {
      s = null;
      return;
    }
    f.preventDefault(), n();
    const p = Dd(m[0], m[1]);
    s && f.type === "touchmove" && l(s, p), s = p;
  }
  function d(f) {
    if (f.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: m, clientY: p, scale: g } = f, y = { x: m, y: p, span: g };
    f.type === "gesturechange" && o && !s && l(o, y), o = f.type === "gestureend" ? null : y;
  }
  for (const f of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(f, u, r);
  for (const f of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(f, d, r);
  return () => i.abort();
}
class tM extends Cg {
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
const Ld = 0.9, Rd = 2.4, nM = 1.6, iM = 1.5, Vd = 300, rM = 1e3, ti = [], oM = [0, 0, 0, 0, 0, 0], Om = { right: 0, sink: 0, closer: 0, tip: 0, twist: 0 };
let st = null, Yl = -1 / 0, Id = 0, Fm = -1 / 0;
const Xl = () => {
  const e = [...document.querySelectorAll("[data-screen]:not([hidden])")];
  return ti.filter(({ root: t }) => !t.closest("[hidden]") && e.every((n) => n.contains(t))).pop();
}, Zl = () => performance.now() - Fm < rM || !!document.querySelector("dialog[open], [aria-modal='true']");
function Od(e) {
  e.target?.closest?.("input, textarea, [contenteditable='true']") && (Fm = performance.now());
}
function MA({ axes: e, buttons: t }, n = 1) {
  const i = t & ~Id;
  Id = t, e.some((s) => s) && (Yl = performance.now());
  const r = Xl();
  if (!r || Zl()) {
    st = null;
    return;
  }
  st = e.some((s) => s) ? { axes: e.map((s) => Math.sign(s) * Math.abs(s) ** iM * n), steps: Om, at: performance.now() } : null, st && r.wake(), i & 2 ? r.whole(!0) : i & 1 && r.whole(!1);
}
function SA(e, t = 1) {
  Yl = performance.now();
  const n = Xl();
  if (!n || Zl()) return;
  const i = (s) => (st?.steps[s] ?? 0) + e[s] * t, r = { right: i("right"), sink: i("sink"), closer: i("closer"), tip: i("tip"), twist: i("twist") };
  st = { axes: oM, steps: r, at: performance.now() }, n.wake();
}
function sM(e, t, n) {
  const i = { root: e, ...n };
  let r = 0;
  ti.length || window.addEventListener("keydown", Od, !0), ti.push(i);
  const s = (o) => {
    performance.now() - Yl > Vd || (o.preventDefault(), o.stopPropagation());
  };
  return e.addEventListener("wheel", s, { capture: !0, passive: !1 }), {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push() {
      if (!st && !r) return !1;
      const o = performance.now();
      if (st && (o - st.at > Vd || Zl()) && (st = null), !st || !t.enabled || Xl() !== i) {
        const g = !!r;
        return r = 0, g && t.dispatchEvent({ type: "end" }), !1;
      }
      r || t.dispatchEvent({ type: "start" });
      const a = r ? Math.min(o - r, 50) / 1e3 : 1 / 60;
      r = o;
      const { axes: [l, c, u, d, , f], steps: m } = st;
      st = { ...st, steps: Om };
      const p = t.domElement.clientHeight;
      return t.push(
        (l * Ld * a + m.right) * p,
        (u * Ld * a + m.sink) * p,
        -(f * Rd * a + m.twist),
        d * Rd * a + m.tip,
        Math.exp(c * nM * a + m.closer)
      ), !0;
    },
    holds: () => !!r,
    leave() {
      e.removeEventListener("wheel", s, { capture: !0 }), ti.splice(ti.indexOf(i), 1), !ti.length && (window.removeEventListener("keydown", Od, !0), st = null);
    }
  };
}
const ln = 8;
function aM(e, t, n, { align: i = "right", above: r = !1, gap: s = 4 } = {}) {
  const o = (m) => Math.max(ln, Math.min(m, n.width - ln - t.width)), a = e.top - s - ln, l = n.height - e.bottom - s - ln, [c, u] = r ? [a, l] : [l, a], d = t.height > c && u > c ? !r : r, f = d ? a : l;
  return {
    ...i === "right" ? { right: o(n.width - e.right) } : { left: o(e.left) },
    // An anchor scrolled out of sight leaves its panel at the window's edge.
    ...d ? { bottom: Math.max(ln, n.height - e.top + s) } : { top: Math.max(ln, e.bottom + s) },
    maxWidth: n.width - 2 * ln,
    maxHeight: Math.max(0, Math.min(f, n.height - 2 * ln))
  };
}
function zm(e, t, n, { align: i, above: r, gap: s } = {}, o) {
  Je(() => {
    if (!n) return;
    const a = () => {
      const c = e.current, u = t.current?.getBoundingClientRect();
      if (!c || !u) return;
      Object.assign(c.style, { maxWidth: "", maxHeight: "" });
      const d = getComputedStyle(c), [f, m] = [d.maxWidth, d.maxHeight].map((y) => parseFloat(y) || 1 / 0), p = aM(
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
const lM = fe.out;
function Ql({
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
  filter: m
}) {
  const [p, g] = O(!1), [y, w] = O(""), b = I(null), v = I(null), k = I(null), S = kt(), N = I(f);
  N.current = f, z(() => {
    N.current?.(p), p || w("");
  }, [p]);
  const C = y.trim().toLowerCase(), E = C ? t.filter((A) => typeof A.label == "string" && A.label.toLowerCase().includes(C)) : t;
  return zm(v, k, p, { align: n, above: i, gap: r }), Je(() => {
    const A = v.current, T = p && m ? A?.querySelector("[aria-checked=true]") : null;
    A && T && T.offsetTop + 3 * T.offsetHeight > A.clientHeight && (A.scrollTop = T.offsetTop - (A.clientHeight - T.offsetHeight) / 2);
  }, [p]), z(() => {
    if (!p) return;
    const A = (V) => {
      const F = V.target;
      !b.current?.contains(F) && !v.current?.contains(F) && g(!1);
    }, T = (V) => {
      V.key === "Escape" && (g(!1), k.current?.focus());
    };
    return document.addEventListener("pointerdown", A), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", A), document.removeEventListener("keydown", T);
    };
  }, [p]), /* @__PURE__ */ M("div", { ref: b, className: G("relative", s), children: [
    /* @__PURE__ */ h(
      "button",
      {
        ref: k,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": S,
        disabled: u,
        onClick: (A) => {
          A.preventDefault(), A.stopPropagation(), g((T) => !T);
        },
        onKeyDown: (A) => {
          if ((A.key !== "Escape" || p) && A.stopPropagation(), A.key === "Escape" && g(!1), A.key === "Tab" && !A.shiftKey && p) {
            const T = Fd(v.current)[0];
            if (!T) return;
            A.preventDefault(), T.focus({ preventScroll: !0 });
          }
        },
        className: G(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (a ? "rounded-full" : "size-5"),
          !a && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: a ? a(p) : /* @__PURE__ */ h(ee, { name: "dots" })
      }
    ),
    jm(
      /* @__PURE__ */ h(nt, { children: p ? /* @__PURE__ */ M(
        $m,
        {
          id: S,
          ref: v,
          onKeyDown: (A) => {
            const T = Fd(v.current);
            if (A.key === "ArrowDown" || A.key === "ArrowUp") {
              A.preventDefault();
              const V = T.indexOf(document.activeElement);
              return T[(V + (A.key === "ArrowDown" ? 1 : -1) + T.length) % T.length]?.focus();
            }
            A.key === "Tab" && document.activeElement === (A.shiftKey ? T[0] : T[T.length - 1]) && (k.current?.focus({ preventScroll: !0 }), A.shiftKey ? A.preventDefault() : g(!1));
          },
          className: G(
            "fixed z-30 min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            m ? l || c ? null : "pb-1" : l || c ? "pt-1" : "py-1",
            o
          ),
          children: [
            m ? /* @__PURE__ */ M("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ h(ee, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ h(
                "input",
                {
                  ref: cM,
                  value: y,
                  onChange: (A) => w(A.target.value),
                  onKeyDown: (A) => {
                    A.key === "Enter" && E[0] && (E[0].onSelect(), g(!1));
                  },
                  placeholder: m,
                  "aria-label": m,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            m && E.length === 0 ? /* @__PURE__ */ h("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ h(
              Sa,
              {
                items: E,
                onPick: (A) => {
                  A.onSelect(), A.keepOpen || g(!1);
                }
              }
            ),
            c ? /* @__PURE__ */ h("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-ground py-1", children: /* @__PURE__ */ h(
              Sa,
              {
                items: c,
                onPick: (A) => {
                  A.onSelect(), g(!1);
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
function Bm() {
  const [e, t] = O(null), [n, i] = O(), r = I(null), s = kt();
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
  }, a = jm(
    /* @__PURE__ */ h(nt, { children: e ? /* @__PURE__ */ h(
      $m,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 max-h-[calc(100vh-16px)] min-w-[168px] overflow-x-hidden overflow-y-auto rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ h(
          Sa,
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
function Sa({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ h(q, { children: e.map((i, r) => /* @__PURE__ */ M(Ba, { children: [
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
          n ? /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ h(ee, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ h(ee, { name: i.icon }) : null,
          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ h("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function $m({
  id: e,
  ref: t,
  style: n,
  className: i,
  onKeyDown: r,
  children: s
}) {
  const o = nb();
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
      transition: { duration: J.tick, ease: lM },
      style: n,
      className: i,
      onKeyDown: r,
      children: s
    }
  );
}
function cM(e) {
  e?.focus({ preventScroll: !0 });
}
const Fd = (e) => Array.from(e?.querySelectorAll("input, button:not(:disabled)") ?? []);
function jm(e) {
  return typeof document < "u" ? Ha(e, document.body) : e;
}
const Ze = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Wm = Object.keys(Ze);
function Xn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = Ze[e].map((d, f) => d + a * n[f] + l * i[f]), u = Wm.filter((d) => Ze[d].some((f, m) => f && f === c[m])).join(" ");
    return { direction: c, label: u, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const uM = [
  Xn("Front", "rotateY(0deg)", Ze.Right, Ze.Top),
  Xn("Right", "rotateY(90deg)", Ze.Back, Ze.Top),
  Xn("Back", "rotateY(180deg)", Ze.Left, Ze.Top),
  Xn("Left", "rotateY(-90deg)", Ze.Front, Ze.Top),
  Xn("Top", "rotateX(90deg)", Ze.Right, Ze.Back),
  Xn("Bottom", "rotateX(-90deg)", Ze.Right, Ze.Front)
];
function dM(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function fM({ onSave: e, onClose: t }) {
  const [n, i] = O(""), [r, s] = O(!1), [o, a] = O(null);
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
            ref: hM,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ h("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ M("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ h(Re, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ h(Re, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const hM = (e) => e?.focus({ preventScroll: !0 });
function pM({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = O(""), [c, u] = O(!1), d = n.find((f) => f.name === i);
  return /* @__PURE__ */ M(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (f) => f.stopPropagation(),
      onPointerUp: (f) => f.stopPropagation(),
      onPointerMove: (f) => f.stopPropagation(),
      children: [
        /* @__PURE__ */ h("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ h("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: uM.map(({ name: f, rotation: m, cells: p }) => /* @__PURE__ */ h(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${m} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: p.map(({ label: g, direction: y, center: w }) => /* @__PURE__ */ h(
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
                children: w && /* @__PURE__ */ h("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: f })
              },
              g
            ))
          },
          f
        )) }) }),
        /* @__PURE__ */ M("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ h("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ h(
            Ql,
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
                ...Wm.map((f, m) => ({ label: f, separated: m === 0 && (n.length > 0 || !!s), onSelect: () => t(Ze[f]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ h(fM, { onSave: s, onClose: () => u(!1) }) : null
      ]
    }
  );
}
const mM = (e, t) => Math.min(e / 5, t / 110);
function gM(e, t, n) {
  const i = e.diameter / 2, r = mM(i, n);
  return [-1, 1].map((s) => {
    const o = new L().setComponent(e.axis, s), a = new oe(
      new ag(i - r / 2, i + r / 2, 96),
      new De({
        toneMapped: !1,
        color: 1517367,
        side: Nt,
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
const yM = 5088255, Aa = () => vt() ? 7189503 : 2847945, Ta = 9226495, zd = 1.5, Pn = Math.PI / 180, xM = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function wM({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new ki(t / 2, 24, 16);
  if (e === "cylinder") return new lg(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, u]) => new wt(c, u));
    return new cg(l, 40).rotateX(Math.PI / 2);
  }
  return new ja(t, n, i);
}
function _m(e) {
  let t = [new L()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new L(...i), o)));
  return t;
}
function Ca(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new ye(), r = new ye(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new De({ color: yM, opacity: n, ...s }), a = new Gt({ color: t ? Ta : Aa(), linewidth: zd, ...s }), l = new Gt({ color: t ? Ta : Aa(), linewidth: zd, ...s, opacity: 0.4 }), { motion: c } = e, u = new ye();
  if (c?.kind === "hinge") {
    const d = new Tt().setFromAxisAngle(new L(...xM[c.axis]), c.angle * Pn), f = new L(...c.at);
    u.quaternion.copy(d), u.position.copy(f).sub(f.clone().applyQuaternion(d));
  } else c && u.position.set(...c.travel);
  for (const d of e.shapes) {
    const f = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[d.axis], m = new lt().makeRotationFromEuler(new Bs(d.rotate[0] * Pn, d.rotate[1] * Pn, d.rotate[2] * Pn, "XYZ")).multiply(new lt().makeRotationFromEuler(new Bs(f[0] * Pn, f[1] * Pn, f[2] * Pn))).setPosition(...d.at), p = wM(d).applyMatrix4(m), g = new mn().fromEdgesGeometry(new Wa(p, 25));
    for (const y of _m(d)) {
      const w = new oe(p, o), b = new bt(g, a);
      if (w.position.copy(y), b.position.copy(y), w.renderOrder = 3, b.renderOrder = 4, r.add(w, b), c?.moves.includes(d.label)) {
        const v = new bt(g, l);
        v.position.copy(y), v.renderOrder = 4, u.add(v);
      }
    }
  }
  return i.add(r, u), i;
}
function Ao(e) {
  return e.updateWorldMatrix(!0, !0), new Fe().setFromObject(e.children[0]);
}
function bM(e) {
  e.traverse((t) => {
    t instanceof bt && t.material.color.getHex() !== Ta && t.material.color.setHex(Aa());
  });
}
function vM(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => _m(o).map((a) => a.add(new L(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new L()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const kM = ["x", "y", "z"], MM = 0.25;
function Um(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new L());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function SM(e, t) {
  const n = [], i = new Wf(), r = new L();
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
  return n.length ? new Ht().setAttribute("position", new ft(new Float32Array(n), 3)) : null;
}
function AM(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Um(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new L()).toArray(),
      at: l.getCenter(new L()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: kM[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new ye().add(
    Ca({ shapes: i, motion: null }, !1, MM),
    Ca({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const u = SM(t, l);
    if (!u) continue;
    const d = new oe(u, new De({ color: 5088255, opacity: 0.45, side: Nt, ...a })), f = new bt(
      new mn().fromEdgesGeometry(new Wa(u)),
      new Gt({ color: 9226495, linewidth: 1.5, ...a })
    );
    d.renderOrder = 3, f.renderOrder = 4;
    for (const m of [d, f]) m.position.setComponent(l.axis, c * l.travel);
    o.add(d, f);
  }
  return o;
}
const TM = 5813488;
function CM(e, t, n) {
  const i = e.length / 3, r = /* @__PURE__ */ new Map(), s = new Int32Array(i), o = [];
  for (let g = 0; g < i; g++) {
    const y = [e[3 * g], e[3 * g + 1], e[3 * g + 2]], w = y.map((v) => Math.round(v * 100)).join(), b = r.get(w);
    s[g] = b ?? o.length, b === void 0 && (r.set(w, o.length), o.push(y));
  }
  const a = o.map(() => []), l = t ? t.length : i;
  for (let g = 0; g < l; g += 3) {
    const [y, w, b] = [0, 1, 2].map((v) => s[t ? t[g + v] : g + v]);
    for (const [v, k] of [[y, w], [w, b], [b, y]]) {
      const S = Math.hypot(o[v][0] - o[k][0], o[v][1] - o[k][1], o[v][2] - o[k][2]);
      a[v].push([k, S]), a[k].push([v, S]);
    }
  }
  const c = new Float64Array(o.length).fill(1 / 0);
  let u = 0;
  o.forEach((g, y) => {
    Math.hypot(g[0] - n[0], g[1] - n[1], g[2] - n[2]) < Math.hypot(o[u][0] - n[0], o[u][1] - n[1], o[u][2] - n[2]) && (u = y);
  }), c[u] = 0;
  const d = [[0, u]], f = (g, y) => d[g][0] < d[y][0], m = (g, y) => [d[g], d[y]] = [d[y], d[g]];
  for (; d.length; ) {
    const [g, y] = d[0], w = d.pop();
    if (d.length) {
      d[0] = w;
      for (let b = 0; ; ) {
        const v = 2 * b + 1;
        if (v >= d.length) break;
        const k = v + 1 < d.length && f(v + 1, v) ? v + 1 : v;
        if (!f(k, b)) break;
        m(k, b), b = k;
      }
    }
    if (!(g > c[y])) {
      for (const [b, v] of a[y])
        if (!(g + v >= c[b])) {
          c[b] = g + v, d.push([c[b], b]);
          for (let k = d.length - 1; k && f(k, k - 1 >> 1); k = k - 1 >> 1) m(k, k - 1 >> 1);
        }
    }
  }
  const p = c.reduce((g, y) => Number.isFinite(y) ? Math.max(g, y) : g, 0) || 1;
  return Float32Array.from(s, (g) => Math.min(c[g] / p, 1));
}
function PM(e, { piece: t, from: n }) {
  const i = or(e, t), r = new Fe();
  for (const o of or(e, n)) r.expandByObject(o);
  if (!i.length || r.isEmpty()) return null;
  const s = i.map((o) => {
    const a = o.geometry;
    if (!a.getAttribute("along")) {
      const u = o.worldToLocal(r.getCenter(new L()));
      a.setAttribute("along", new ft(CM(a.getAttribute("position").array, a.index?.array ?? null, [u.x, u.y, u.z]), 1));
    }
    const l = o.material, c = l.userData.reach ??= { value: 0 };
    return l.userData.flows || (l.userData.flows = !0, l.onBeforeCompile = (u) => {
      u.uniforms.reach = c, u.uniforms.water = { value: new Pe(TM) }, u.vertexShader = `attribute float along;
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
const Bd = 0.6, NM = 0.8, $d = 0.88, Ts = 2;
function EM(e) {
  const t = document.createElement("canvas");
  t.width = t.height = 240 * Ts;
  const n = t.getContext("2d");
  if (!n) return null;
  n.scale(Ts, Ts), n.fillStyle = "#000", n.fillRect(0, 0, 240, 240);
  for (const i of e)
    n.fillStyle = "color" in i ? i.color : "#fff", n.beginPath(), "circle" in i ? n.arc(...i.circle, 0, 2 * Math.PI) : "smile" in i ? n.arc(...i.smile, 0, Math.PI) : "bar" in i ? n.rect(...i.bar) : (n.font = "24px 'JetBrains Mono', monospace", n.textAlign = "center", n.fillText(i.words, 120, i.y)), n.fill();
  return t;
}
function DM(e, t, [n, i]) {
  const r = /* @__PURE__ */ new Map(), [s, o, a, l, c] = [0, 0, 0, 0, 0].map(() => new L()), u = t ? t.length : e.length / 3;
  for (let d = 0; d < u; d += 3) {
    const [f, m, p] = [s, o, a].map((k, S) => k.fromArray(e, 3 * (t ? t[d + S] : d + S)));
    c.subVectors(m, f).cross(l.subVectors(p, f));
    const g = c.length() / 2;
    if (g < 1e-6 || Math.abs(c.normalize().z) > 0.3) continue;
    const y = new L(-c.y, c.x, 0).normalize(), w = new L().crossVectors(c, y), b = [c.x, c.y, c.z, c.dot(f)].map((k) => Math.round(k * 50)).join(), v = r.get(b) ?? { facing: c.clone(), low: [1 / 0, 1 / 0], top: [-1 / 0, -1 / 0], area: 0 };
    for (const k of [f, m, p]) [k.dot(y), k.dot(w)].forEach((S, N) => {
      v.low[N] = Math.min(v.low[N], S), v.top[N] = Math.max(v.top[N], S);
    });
    v.area += g, r.set(b, v);
  }
  for (const [d, { facing: f, low: m, top: p, area: g }] of r) {
    const [y, w] = [p[0] - m[0], p[1] - m[1]];
    if (Math.abs(y - n) > Bd || Math.abs(w - i) > Bd || g < 0.7 * y * w) continue;
    const b = new L(-f.y, f.x, 0).normalize(), v = new L().crossVectors(f, b), k = Number(d.split(",").at(-1)) / 50;
    return { middle: f.clone().multiplyScalar(k).addScaledVector(b, (m[0] + p[0]) / 2).addScaledVector(v, (m[1] + p[1]) / 2), facing: f, high: w };
  }
  return null;
}
function LM(e, { piece: t, size: n, dots: i }) {
  const r = or(e, t).flatMap((u) => {
    const d = DM(u.geometry.getAttribute("position").array, u.geometry.index?.array ?? null, n);
    return d ? [{ mesh: u, ...d }] : [];
  }), s = r.length ? EM(i) : null, o = r.sort((u, d) => d.middle.dot(d.facing) - u.middle.dot(u.facing))[0];
  if (!s || !o) return null;
  const a = new ug(s);
  a.colorSpace = _a;
  const l = new oe(new lr(o.high * $d, o.high * $d), new De({ map: a, toneMapped: !1 })), c = new L(-o.facing.y, o.facing.x, 0).normalize();
  return l.applyMatrix4(new lt().makeBasis(c, new L().crossVectors(o.facing, c), o.facing).setPosition(o.middle.clone().addScaledVector(o.facing, NM))), l.position.addScaledVector(c, (n[0] - n[1]) / 2), l.raycast = () => {
  }, o.mesh.add(l), () => {
    l.removeFromParent(), a.dispose(), l.geometry.dispose(), l.material.dispose();
  };
}
const jd = 2.25;
class RM {
  constructor() {
    this.mask = new dg(1, 1, { samples: 4 }), this.flat = new De({ color: 16777215 }), this.pieces = new so(), this.screen = new so(), this.eye = new fg(-1, 1, 1, -1, 0, 1), this.ink = new _f({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new wt() }, color: { value: new Pe() } },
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
    }), this.screen.add(new oe(new lr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new wt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(jd * t.getPixelRatio() / s.x, jd * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new oe(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const VM = 5857901, Wd = 0.03, IM = 0.2, Hm = (e) => new qf(e.map(([t, n]) => new wt(t, n)));
function _d(e, t, [n, i, r, s]) {
  const o = new Gf(Hm(e)), a = o.getAttribute("position"), l = [];
  for (let c = 0; c < a.count; c++)
    l.push((a.getX(c) - n) / r, 1 - (a.getY(c) - i) / s), a.setZ(c, t);
  return o.setAttribute("uv", new mg(l, 2)), o;
}
function OM(e, t) {
  const n = new ye();
  n.applyMatrix4(new lt().fromArray(e.matrix));
  const i = new pn({ map: t, metalness: 0, roughness: 0.7 }), r = (s, o) => {
    const a = new oe(s, o);
    a.castShadow = !0, n.add(a);
  };
  r(_d(e.board, Wd, e.picture), i);
  for (const s of e.blocks) {
    const o = new pg(Hm(s.outline), { depth: s.high - s.low, bevelEnabled: !1 });
    o.translate(0, 0, s.low), r(o, new pn({ color: s.side, metalness: 0, roughness: 0.6, side: Nt })), r(_d(s.outline, s.high + Wd, e.picture), i);
  }
  return n;
}
function FM(e, t, n) {
  const i = new ye(), r = new hg();
  for (const s of e.faces) {
    const o = r.load(t(s.picture_url), n);
    o.colorSpace = _a, o.anisotropy = 8, i.add(OM(s, o));
  }
  for (const s of e.cables) {
    const o = new Uf(s.points.map((l) => new L(...l)), !1, "centripetal"), a = new oe(new Hf(o, s.points.length * 10, s.r, 12), new pn({ color: vt() && Gl(new Pe(s.color)) ? VM : s.color, metalness: 0, roughness: 0.5 }));
    a.castShadow = !0, i.add(a);
  }
  return i;
}
const Gm = (e) => {
  const t = e.userData.placed;
  return t?.length ? t.map((n) => ({ place: n.piece ?? "", name: n.name, corners: n.faces * 3 })) : [{ place: e.userData.piece ? String(e.userData.piece.index) : "", corners: 1 / 0 }];
}, zM = (e, t) => e.children.filter((n) => n.name !== "context" && !xr(n.name) && Gm(n).some(({ place: i }) => t.case.includes(i) || t.held.includes(i))), BM = 0.15, $M = 0.75;
function jM(e, t, n) {
  for (const i of e.children) {
    if (!i.isMesh) continue;
    const r = Gm(i), s = r.map(
      ({ place: l, name: c }) => xr(i.name) ? "gone" : i.name === "context" ? t.beside.includes(c ?? "") ? "held" : "gone" : t.case.includes(l) ? "case" : t.held.includes(l) ? "held" : "gone"
    );
    if (i.visible = s.some((l) => l !== "gone"), !i.visible) continue;
    const o = s.every((l) => l === "case");
    if (!i.userData.closed) {
      const l = i.material, c = r.length > 1;
      i.userData.closed = { material: l, receiveShadow: i.receiveShadow, castShadow: i.castShadow, renderOrder: i.renderOrder, planes: l.clippingPlanes, split: c };
      const u = r.map(({ place: d }, f) => {
        const m = l.clone();
        return m.clippingPlanes = [...l.clippingPlanes ?? [], ...WM(i, t.faces.find((p) => p.piece === d))], m.visible = s[f] !== "gone", s[f] !== "case" || (m.transparent = !0, m.depthWrite = !1, m.side = Nt), m;
      });
      if (c) {
        i.geometry.clearGroups();
        let d = 0;
        r.forEach(({ corners: f }, m) => {
          i.geometry.addGroup(d, f, m), d += f;
        });
      }
      i.material = c ? u : u[0];
      for (const d of i.children)
        d.material.transparent = o, d.material.clippingPlanes = u[s.indexOf("held")]?.clippingPlanes ?? l.clippingPlanes, d.renderOrder = o ? 6 : 0, d.material.needsUpdate = !0;
    }
    const a = [].concat(i.material);
    if (s.forEach((l, c) => {
      l === "case" && (a[c].opacity = 1 + (BM - 1) * n);
    }), !!o) {
      i.receiveShadow = i.castShadow = !1, i.renderOrder = 5;
      for (const l of i.children) l.material.opacity = 1 + ($M - 1) * n;
    }
  }
}
function WM(e, t) {
  if (!t) return [];
  const n = t.matrix, i = new L(n[8], n[9], n[10]).negate();
  return e.updateWorldMatrix(!0, !1), [new Ua().setFromNormalAndCoplanarPoint(i, new L(n[12], n[13], n[14]).addScaledVector(i, IM)).applyMatrix4(e.matrixWorld)];
}
function _M(e) {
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
const Ud = 22;
function UM(e, t, n, [i, r], s, o, a, l) {
  const c = (m) => {
    const p = t.localToWorld(new L(...m)).project(n);
    return [(p.x + 1) / 2 * i, (1 - p.y) / 2 * r, p.z];
  }, u = [], d = t && o ? [0, 1, 2, 3, 4, 5, 6, 7].map((m) => c([o[m & 1][0], o[m >> 1 & 1][1], o[m >> 2 & 1][2]])) : [], f = d.reduce((m, p) => m + p[0], 0) / (d.length || 1);
  e.forEach((m, p) => {
    const [g, y] = [a[p], l[p]];
    if (!g || !y) return;
    const [w, b] = t ? [c(m.from), c(m.to)] : [], v = !!w && !!b && w[2] <= 1 && b[2] <= 1;
    if (g.style.visibility = y.style.visibility = v ? "visible" : "hidden", !v) return;
    const k = g.querySelector("line");
    [["x1", w[0]], ["y1", w[1]], ["x2", b[0]], ["y2", b[1]]].forEach(([F, $]) => k.setAttribute(F, String($))), g.querySelectorAll("circle").forEach((F, $) => {
      F.setAttribute("cx", String([w, b][$][0])), F.setAttribute("cy", String([w, b][$][1]));
    });
    const [S, N] = [y.offsetWidth, y.offsetHeight], C = (w[0] + b[0]) / 2, A = (Math.abs(C - f) < 12 ? u.some(([F]) => F < f) : C > f) ? Math.max(w[0], b[0]) + Ud : Math.min(w[0], b[0]) - Ud - S, T = Math.max(s.left + 8, Math.min(A, s.left + s.width - S - 8));
    let V = (w[1] + b[1]) / 2 - N / 2;
    for (const [F, $, ue, ae] of [...u].sort((B, U) => B[1] - U[1])) T < ue + 8 && F < T + S + 8 && V < ae + 8 && $ < V + N + 8 && (V = ae + 8);
    V = Math.max(s.top + 8, Math.min(V, s.top + s.height - N - 8)), u.push([T, V, T + S, V + N]), y.style.transform = `translate(${Math.round(T)}px, ${Math.round(V)}px)`;
  });
}
const HM = 0.42, GM = 1.75, qM = new L(0.4, -0.9, 2.9).normalize();
class qm {
  constructor(t) {
    this.scene = t, this.lamp = new gg(16777215, GM), this.ground = new oe(
      new lr(1, 1),
      new yg({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = HM, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = xg, t.shadowMap.enabled = !0, t.shadowMap.type = wg, t.shadowMap.autoUpdate = !1;
    const n = new bg(t), i = new Pg();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new L()), r = n.getSize(new L()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(qM, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(vt() ? 0 : 2046556), this.ground.material.opacity = vt() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
let To = null;
function Km() {
  const e = To;
  if (To = null, e && !e.getContext().isContextLost()) return e;
  e && Xm(e);
  const t = document.createElement("canvas");
  t.addEventListener("webglcontextrestored", (i) => {
    n.getContext().isContextLost() && i.stopImmediatePropagation();
  });
  const n = new vg({ canvas: t, antialias: !0, stencil: !0 });
  return n;
}
function Ym(e) {
  e.domElement.remove(), e.setSize(1, 1, !1), To ? Xm(e) : To = e;
}
function Xm(e) {
  e.forceContextLoss(), e.dispose();
}
const Hd = { x: new L(1, 0, 0), y: new L(0, 1, 0), z: new L(0, 0, 1) }, KM = 0.07, YM = 0.32, Gd = 2e-3;
function XM(e, t, n) {
  const i = new Pe(e), r = Gl(i), s = new oe(
    new lr(1, 1),
    new _f({
      side: Nt,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new Pe(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: kg,
      stencilFail: Ko,
      stencilZFail: Ko,
      stencilZPass: Ko
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class ZM {
  constructor(t) {
    this.plane = t, this.group = new ye(), this.on = !1, this.away = new Ua(), this.caps = [], this.drawn = [], this.frame = new bt(new mn(), new Gt({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(va(o), [...n.get(va(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const d of b3(c, this.plane)) this.follow(d, c, r);
        this.follow(new oe(c.geometry, new De({ color: o, opacity: KM, ...i })), c, 3);
        const u = c.children.find((d) => d instanceof bt);
        u && this.follow(new bt(u.geometry, new Gt({ color: u.material.color, linewidth: 1, opacity: YM, ...i })), c, 3);
      }
      const l = XM(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Gd, Math.max(Gd, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(Hd[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: d, mesh: f } of this.drawn) f.visible = d.visible;
    const l = n.getSize(new L()).length(), c = n.getCenter(new L());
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
      const m = f.clone().project(t);
      return { x: (m.x + 1) / 2 * n, y: (1 - m.y) / 2 * i, z: m.z };
    }, o = this.corners(), a = o.map((f, m) => f.clone().lerp(o[(m + 1) % 4], 0.5)).map((f) => ({ p: f, at: s(f) })).filter(({ at: f }) => f.z <= 1).sort((f, m) => m.at.x - m.at.y / 2 - (f.at.x - f.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(Hd[this.axis], r / 100)), [c, u] = [l.x - a.at.x, l.y - a.at.y], d = Math.hypot(c, u);
    return d * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / d, u / d], perPx: 0.01 / d };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function QM({ ref: e, section: t, onSection: n, spot: i }) {
  const r = I(null), s = () => {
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
const Zm = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function JM(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Zm(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Qm(e, t, n) {
  const i = new L(...e.at), r = new L(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Zm(n))), target: t.localToWorld(i) };
}
const Jm = 1e6, qd = 10, e4 = 42, t4 = 4e3, n4 = Math.PI / 12, i4 = [0.8, 0.83], Kd = 1.8, r4 = 2, Yd = 0.9, o4 = 320, Hn = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function vr(e, t) {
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
const Xd = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Zd = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function s4(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), s = n.unschedule ?? ((m) => cancelAnimationFrame(m)), o = t ? Xd(t) : [], a = e ? Xd(e) : [];
  for (const m of o)
    m.material.transparent = !0, m.material.opacity = 0;
  for (const m of a)
    m.material.transparent = !0, m.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let u = 0, d = !0;
  const f = () => {
    if (u = 0, !d) return;
    const m = Math.min(1, (i() - l) / c);
    for (const p of o) p.material.opacity = p.opacity * m;
    for (const p of a) p.material.opacity = p.opacity * (1 - m);
    if (n.render(), m < 1) {
      u = r(f);
      return;
    }
    d = !1, Zd(o), n.onDone();
  };
  return u = r(f), () => {
    d && (d = !1, u && s(u), Zd(o));
  };
}
const a4 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), l4 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Jl(e, t, n) {
  if (!e.controls) return !1;
  const i = new L().fromArray(t.position), r = new L().fromArray(t.target);
  if (!Nm(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new L()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Em(e.camera, n);
}
function e0(e, t) {
  return !e.controls || !Nm(e.camera.position, e.controls.target, t) ? !1 : Em(e.camera, t);
}
function Nn(e, t) {
  e.plate && (e.scene.remove(e.plate), Me(e.plate), e.plate = null);
  const n = e.floorGrid && e.openFloor && (e.part || e.sketch) ? u4(e) : null, i = e.floorGrid && n === null ? t ?? d4(e) : null;
  e.plateSize = i, n !== null && (e.plate = Hk(n, e.pitch), e.plate.position.z = e.part ? c4(e.part) : 0, e.scene.add(e.plate)), i && (e.plate = Uk(i, e.pitch), e.keptClear && e.plate.add(Gk(e.keptClear)), e.tower && e.plate.add(qk(e.tower)), e.scene.add(e.plate));
}
function c4(e) {
  const t = new Fe();
  for (const n of e.children) n.name !== "context" && n.name !== "target" && t.expandByObject(n);
  return t.isEmpty() ? 0 : t.min.z;
}
function u4(e) {
  const { min: t, max: n } = e.part ? new Fe().setFromObject(e.part) : Ao(e.sketch);
  return Math.hypot(Math.max(-t.x, n.x), Math.max(-t.y, n.y));
}
function d4(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Fe().setFromObject(e.part) : Ao(e.sketch)).getSize(new L()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Cs(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Dm(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Ci(e), Pa(e);
}
function Ps(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? So(e.part, e.previewing) : null;
  P3(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  Ci(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = So(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    Rn(e, l), n.onSection?.(l);
  }
  e.render();
}
function eo(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (Me(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const { path: o } = ec(e, i);
  o.length && e.trail.add(A3(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], u = (i.marks ?? []).filter((d) => d.kind === l).sort((d, f) => Math.abs(d.at - c) - Math.abs(f.at - c))[0];
    u && e.trail.add(ql(u.where, a === "catch" ? "warn" : "fail", s * 1.2, He));
  }
  e.render(!0);
}
function ec(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, D3(t, e.part)), e.paths.get(t)) : { path: [], meshes: [] };
}
function t0(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), ec(e, t).path.map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const _n = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function Qd(e, t) {
  !e.controls || !e.part || (e.leaving = _n(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ..._n(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function Jd(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? _n(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Qm(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new L(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), gi(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const tc = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new ye();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(S3(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function n0(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (Me(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(tc(e, i));
      const n = t?.gap;
      n && e.ruler.add(T3([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, He));
    }
    e.render(!0);
  }
}
function i0(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (Me(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(tc(e, n));
    }
    e.render(!0);
  }
}
function Ln(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, Me(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(tc(e, t, !0))), e.render(!0));
}
function ef(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, n0(e, null), i0(e, null), Ln(e, null), eo(e, void 0, !1);
}
const f4 = 1.1;
function Ki(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new L(), added: 0 };
}
function Pa(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Ki(e), e.explode) {
    const t = So(e.part), n = t.getCenter(new L()).sub(e.box.getCenter(new L())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new Ag()).radius / Math.sin(r) * f4, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
const nc = (e) => !!(e.keptClear || e.tower);
function ic(e) {
  e.controls && (nc(e) && e.plateSize ? Xk(e.camera, e.controls, e.plateSize) : r0(e));
}
function r0(e) {
  e.controls && (e.part && o3(e.part) ? Pm(e.camera, e.controls, e.part.children, e.box, xd(e.part, Cm)) : yr(e.camera, e.controls, e.box, e.part ? xd(e.part, Tm) : void 0));
}
function tf(e, t) {
  if (!e.part) return;
  Ki(e), e.explode && Dm(e.part, 0), e.box = w3(e.part, nc(e)), e.size = e.box.getSize(new L()).length(), e.quiet = !0, (e.framed ? e0(e, e.box) : t && Jl(e, t, e.box)) || ic(e), e.quiet = !1, e.framed = !0;
}
function nf(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, yr(e.camera, e.controls, new Fe(new L(-50, -50, 0), new L(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function h4(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Ci(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Ao(e.sketch), i = n.getCenter(new L());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Ao(e.sketch), e.size = e.box.getSize(new L()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? e0(e, e.box) : t ? Jl(e, t, e.box) : !1;
  o || yr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && gi(e, r);
}
function Ns(e, t, n) {
  e.sketch = t ? Ca(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), h4(e, n);
}
function Vi(e, t) {
  e.change && (e.root.remove(e.change), Me(e.change)), e.change = t && e.part ? AM(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Um(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Ci(e));
}
function rf(e, t) {
  const { part: n, controls: i } = e;
  if (!n || !i) return;
  ji(e), to(e);
  const r = !e.outside;
  e.outside ??= _n(e);
  const s = FM(t, t.url, () => e.render());
  s.position.copy(n.position), e.root.add(s);
  const o = e.inside = { group: s, raf: 0 };
  e.marks.visible = !1;
  const a = performance.now(), l = () => {
    o.raf = 0;
    const d = !r || Hn() ? 1 : Math.min(1, (performance.now() - a) / (J.settle * 1e3));
    jM(n, t, vr(d, fe.out)), e.render(), d < 1 && (o.raf = requestAnimationFrame(l));
  };
  if (l(), !r) return;
  const c = _n(e), u = new Fe(new L(...t.box[0]), new L(...t.box[1])).applyMatrix4(n.matrixWorld);
  i.stopMotion(), e.quiet = !0, Pm(e.camera, i, zM(n, t), u, new L(...t.from), i4), e.quiet = !1, gi(e, c);
}
function to(e) {
  e.inside && (e.inside.raf && cancelAnimationFrame(e.inside.raf), e.root.remove(e.inside.group), e.inside.group.traverse((t) => t.material?.map?.dispose()), Me(e.inside.group), e.inside = null, e.part && _M(e.part));
}
function p4(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function m4(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (u) => r[u] + (t[u] - r[u]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, p4(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, ic(e), e.quiet = !1), e.render();
  };
  if (i || Hn()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (J.settle * 1e3));
    s(vr(l, fe.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const of = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function gi(e, t, n) {
  const i = e.controls;
  if (!i || Hn()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = of(t.position, t.target), o = of(r.position, r.target), a = Ee.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const u = Math.min(1, (performance.now() - l) / (J.arrive * 1e3)), d = vr(u, fe.out);
    if (i.target.lerpVectors(t.target, r.target, d), u >= 1) e.camera.position.copy(r.position);
    else {
      const f = s.turn + a * d, m = Ee.lerp(s.tilt, o.tilt, d), p = new L(Math.cos(f) * Math.cos(m), Math.sin(f) * Math.cos(m), Math.sin(m));
      e.camera.position.copy(i.target).addScaledVector(p, Ee.lerp(s.away, o.away, d));
    }
    i.update(), u >= 1 && (e.quiet = !1), e.render(!0), u < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Es(e, t, n, i) {
  if (i || Hn()) {
    if (!t) return;
    e.root.remove(t), Me(t);
    return;
  }
  const r = t ?? new ye();
  e.fading = {
    group: r,
    cancel: s4(t, n, {
      seconds: J.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Me(r), e.render();
      }
    })
  };
}
function ji(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Me(t.group));
}
function g4(e) {
  const t = e.controls;
  if (!t || Hn()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new L(0, 0, 1), s = performance.now(), o = J.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, n4 * vr(l, fe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Na(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Me(e.purge), e.purge = null);
}
function y4(e) {
  if (!e.plate || !e.plateSize || Hn()) return !1;
  const [t, n] = e.plateSize, i = Kk(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * vr(a / Kd, fe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Kd - r4;
    if (r.opacity = c <= 0 ? Yd : Yd * (1 - Math.min(1, c / J.settle)), e.render(), c < J.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Na(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function sf(e, t, n) {
  !t || n.current || (n.current = y4(e));
}
function x4(e, t, n, i) {
  return (e.localToWorld(new L().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function Rn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(br(e.part)));
    const n = So(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: x4(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(Jm);
  e.render();
}
function Ds(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Me(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...gM(r, e.plane, e.size));
    }
    e.render();
  }
}
function Ii(e, t, n, i) {
  for (const o of e.marks.children) Me(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = v3(o.face, o.severity, e.plane, He);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Wk, c.add(k3(o.face, e.plane, He))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = ql(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      He
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = M3(o.line, o.at, s, e.plane, He);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function af(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Ls(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Ci(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) xr(n.name) && (n.visible = t);
}
function Rs(e, t, n) {
  d3(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Ci(e);
}
function w4(e) {
  const t = new Fe();
  for (const n of e.children) {
    if (!n.isMesh || xt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const b4 = 10;
function ar(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, u = a + 8 - n;
    if (l <= 0 || c <= 0 || u <= 0) continue;
    const d = Math.min(l, c, u);
    d === l ? t -= l : n += d === c ? -c : u;
  }
  return [t, n];
}
function v4(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((V) => V !== o), l = t.min.toArray(), c = t.max.toArray(), u = (V) => {
    const F = e.localToWorld(new L(V[0], V[1], V[2])).project(i);
    return { x: (F.x + 1) / 2 * r, y: (1 - F.y) / 2 * s, z: F.z, world: e.localToWorld(new L(V[0], V[1], V[2])) };
  }, d = u([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let f = null;
  for (const V of [l, c])
    for (const F of [l, c]) {
      const $ = (_) => {
        const Q = [0, 0, 0];
        return Q[o] = _[o], Q[a[0]] = V[a[0]], Q[a[1]] = F[a[1]], Q;
      }, ue = u($(l)), ae = u($(c)), B = u($(l.map((_, Q) => (_ + c[Q]) / 2)));
      if (B.z > 1) continue;
      const U = n === "z" ? B.x : F === l ? -B.world.distanceTo(i.position) : -1 / 0;
      (!f || U > f.score) && (f = { a: ue, b: ae, mid: B, score: U, ends: [$(l), $(c)] });
    }
  if (!f) return null;
  const m = c[o] - l[o];
  let p = f.b.x - f.a.x, g = f.b.y - f.a.y;
  const y = Math.hypot(p, g);
  if (!m || y < 1) return null;
  p /= y, g /= y, (p < -0.2 || Math.abs(p) <= 0.2 && g > 0) && (p = -p, g = -g);
  const w = f.ends[0].map((V, F) => (V + f.ends[1][F]) / 2), b = (V) => {
    const F = [...w];
    F[V] += Math.sign(w[V] - (l[V] + c[V]) / 2) * m * 0.1;
    const $ = u(F);
    return { k: V, away: Math.hypot($.x - f.mid.x, $.y - f.mid.y), right: $.x - f.mid.x };
  }, k = (n === "z" ? [0, 1] : [n === "x" ? 1 : 0]).map(b).sort((V, F) => F.right - V.right)[0], S = Math.sign(w[k.k] - (l[k.k] + c[k.k]) / 2) * m * 0.1 * k4 / Math.max(k.away, 0.5), N = f.ends.map((V) => V.map((F, $) => $ === k.k ? F + S : F)), C = [f.ends[0], N[0], N[1], f.ends[1]].map(u).map((V) => [V.x, V.y]);
  let E = f.mid.x - d.x, A = f.mid.y - d.y;
  const T = Math.hypot(E, A) || 1;
  return E /= T, A /= T, {
    edge: [f.mid.x, f.mid.y],
    out: [E, A],
    dir: [p, g],
    pxPerMm: y / m,
    line: C
  };
}
const k4 = 40, Vr = 14, o0 = 800;
function lf(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new L();
  for (const p of or(e.part, t)) {
    const g = p.geometry.getAttribute("position");
    for (let y = 0; y < g.count; y += Math.ceil(g.count / o0))
      p.localToWorld(a.fromBufferAttribute(g, y)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (p, g, y) => Math.max(g, Math.min(p, y)), u = l.left + l.width - n.offsetWidth, d = r + Vr <= u ? r + Vr : i - Vr - n.offsetWidth >= l.left ? i - Vr - n.offsetWidth : u, f = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const m = ar(e.covers, c(d, l.left, u), f, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(m[0])}px, ${Math.round(m[1])}px)`;
}
function M4(e) {
  const t = new Fe();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function S4(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = ar(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
const A4 = 4;
function T4(e, t, n, i) {
  const r = [], s = new L(), o = Math.ceil(t.reduce((d, f) => d + f.geometry.getAttribute("position").count, 0) / o0);
  for (const d of t) {
    const f = d.geometry.getAttribute("position");
    for (let m = 0; m < f.count; m += o)
      d.localToWorld(s.fromBufferAttribute(f, m)).project(e.camera), r.push(new wt((s.x + 1) / 2 * e.lastW, (1 - s.y) / 2 * e.lastH));
  }
  if (!r.length) return n;
  const a = new Sg().setFromPoints(r).getCenter(new wt()), l = new wt(n.x, n.y).sub(a), c = l.length();
  c < 1 ? l.set(0, -1) : l.divideScalar(c);
  const u = Math.max(...r.map((d) => d.sub(a).dot(l)));
  return a.addScaledVector(l, Math.max(c, u + i / 2 + A4));
}
function C4(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], u = c && !e.explode && !e.hiding && e.loaded === e.generation ? t0(e, c) : [], d = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, f = u[d];
    for (const T of [l.handle, l.tag]) T && (T.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: m, top: p, width: g, height: y } = e.free, w = (T, V, F, $) => ar(e.covers, Math.max(m, Math.min(T, m + g - F)), Math.max(p, Math.min(V, p + y - $)), F, $), b = l.handle.offsetWidth, v = l.handle.firstElementChild?.offsetWidth ?? b, k = T4(e, ec(e, c).meshes, f, v);
    let [S, N] = w(k.x - b / 2, k.y - b / 2, b, b);
    r && Math.hypot(S + b / 2 - r[0], N + b / 2 - r[1]) < b / 2 + 12 && (S = r[0] - b - 14);
    for (let T = 0; T < 6 && s.some(([V, F]) => Math.hypot(V - S, F - N) < b); T++) S += 12;
    s.push([S, N]);
    const C = u[Math.max(0, d - 1)], E = u[Math.min(u.length - 1, d + 1)], A = Math.atan2(E.y - C.y, E.x - C.x);
    if (l.handle.style.transform = `translate(${S}px, ${N}px) rotate(${Math.abs(A) > Math.PI / 2 ? A + Math.PI : A}rad)`, l.tag) {
      const T = N - l.tag.offsetHeight - 8, V = w(S + b / 2 - l.tag.offsetWidth / 2, T < p ? N + b + 8 : T, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(V[0])}px, ${Math.round(V[1])}px)`;
    }
  }
}
const Vs = ({ scenery: e = !0, explode: t }) => e && !t;
function AA(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: u, settleKey: d, purge: f, explode: m, className: p } = e, g = Vs(e), [y, w] = O(!1), b = y || !!e.gridfinity, v = I(null), k = I(null), S = I(null), N = I(null), C = I(null), E = I(null), A = I(e);
  A.current = e;
  const T = I(!1), V = I([]), F = I([]), $ = I(/* @__PURE__ */ new WeakSet()), ue = I([]), ae = I(null), B = I(null), U = I(null), _ = I([]), [Q, ie] = O(0), [Be, Ae] = O(null), Dt = I([]), Lt = I([]), he = I([]), it = Pt(() => vM(e.sketch), [e.sketch?.id]), en = I(it);
  en.current = it;
  const X = e.anchors ?? [], le = e.sizes ?? [];
  z(() => {
    for (const { current: x } of e.covers ?? [])
      !x || $.current.has(x) || !S.current?.watch || ($.current.add(x), S.current.watch(x));
  });
  const be = [...X.map((x) => `${x.key}@${x.point.join(",")}`), ...le.map((x) => `${x.key}@${x.axis}`)].join("|");
  Je(() => {
    e.anchors?.length && S.current?.place();
  }, [e.anchors]), z(() => {
    S.current?.render();
  }, [be]), z(() => {
    const x = k.current;
    if (!x) return;
    const D = new so();
    D.background = new Pe(wi().stage);
    const R = new Kf(45, 1, 0.1, 1e4);
    R.up.set(0, 0, 1);
    const H = new ye(), Y = new ye(), [j, Z, re, de] = [new ye(), new ye(), new ye(), new ye()];
    H.add(Y, j, Z, re, de), D.add(H);
    const me = new Ua(new L(0, 0, -1), Jm), Ge = new ZM(me);
    D.add(Ge.group);
    const ge = new qm(D), P = {
      renderer: null,
      scene: D,
      camera: R,
      controls: null,
      plane: me,
      studio: ge,
      cut: Ge,
      shade: !0,
      root: H,
      rims: new ye(),
      marks: Y,
      ruler: j,
      picks: Z,
      hover: re,
      over: "",
      measured: [],
      chosen: null,
      trail: de,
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
      pitch: qd,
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
    S.current = P, x.__nurbViewer = P;
    try {
      P.renderer = Km();
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const rt = P.renderer?.domElement ?? null;
    let on, sn;
    const Ni = () => {
      ge.furnish(P.renderer), P.render();
    };
    if (P.renderer && rt) {
      P.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), P.renderer.localClippingEnabled = !0, rt.className = "block h-full w-full";
      const { renderer: xe } = P;
      ge.furnish(xe), rt.addEventListener("webglcontextrestored", Ni), x.appendChild(rt), P.controls = new tM(R, rt), on = eM(rt, P.controls, () => {
        N.current = C.current = null;
      }), sn = sM(x, P.controls, { wake: () => P.render(!0), whole: j0 });
    }
    const $e = () => {
      if (P.raf = 0, !P.renderer || !P.controls) return;
      const xe = sn.push(), we = P.controls.update() || xe;
      we || P.controls.stopMotion(), P.shade && (P.shade = !1, ge.cast(P.renderer, M4(P))), P.renderer.render(D, R);
      const Ke = A.current.piece;
      Ke && P.part && P.loaded === P.generation && (P.outline ??= new RM(), P.outline.draw(P.renderer, R, or(P.part, Ke.index), vt() ? 15593974 : 1185825)), v.current && dM(v.current, R), P.place(), we && P.render(!0);
    };
    P.place = () => {
      const xe = x.getBoundingClientRect();
      P.covers = (A.current.covers ?? []).flatMap(({ current: ot }) => {
        const _e = ot?.getBoundingClientRect();
        return _e?.width ? [[_e.left - xe.left, _e.top - xe.top, _e.bottom - xe.top]] : [];
      });
      const we = P.part?.children.find((ot) => ot.isMesh && !xt(ot.name));
      let Ke = null;
      for (const [ot, _e] of (A.current.anchors ?? []).entries()) {
        const te = V.current[ot];
        if (!te) continue;
        const Ye = _e.asShown ? P.part : we, Te = Ye ? Ye.localToWorld(new L(..._e.point)).project(R) : null;
        if (!Te || Te.z > 1 || !_e.asShown && (P.explode || P.previewing) || P.loaded !== P.generation) {
          te.style.visibility = "hidden";
          continue;
        }
        const gt = (Te.x + 1) / 2 * P.lastW, yt = P.free.left + P.free.width, Ue = gt > yt - o4;
        te.toggleAttribute("data-flip", Ue), te.style.visibility = "visible";
        const Xe = (1 - Te.y) / 2 * P.lastH;
        if (_e.asShown && (Ke = [gt, Xe]), _e.keepVisible) {
          const an = gt - (Ue ? te.offsetWidth : 0), Sn = Math.max(P.free.left + 10, Math.min(an, yt - te.offsetWidth - 10)), Gn = P.free.top + P.free.height, qn = Xe + te.offsetHeight + 24 < Gn, Mr = an === Sn ? 0 : qn ? 20 : -te.offsetHeight - 10, Sr = Math.max(P.free.top + 12, Math.min(Xe + Mr, Gn - te.offsetHeight - 10));
          te.style.setProperty("--pin-x", `${an - Sn}px`), te.style.setProperty("--pin-y", `${Xe - Sr}px`), te.style.transform = `translate(${Sn}px, ${Sr}px)`;
        } else
          te.style.transform = `translate(${gt}px, ${Xe}px)${Ue ? " translateX(-100%)" : ""}`;
      }
      for (const [ot, _e] of (A.current.sizes ?? []).entries()) {
        const te = F.current[ot], Ye = ue.current[ot];
        if (Ye && (Ye.style.visibility = "hidden"), !te) continue;
        const Te = !we || !P.localBox || P.explode ? null : v4(we, P.changeBox ?? P.localBox, _e.axis, R, P.lastW, P.lastH);
        if (!Te || Te.edge[0] < 0 || Te.edge[0] > P.lastW || Te.edge[1] < 0 || Te.edge[1] > P.lastH) {
          te.style.visibility = "hidden";
          continue;
        }
        te.style.visibility = "visible", te.dataset.dx = String(Te.dir[0]), te.dataset.dy = String(Te.dir[1]), te.dataset.pxMm = String(Te.pxPerMm);
        const [gt, yt] = Te.out, Ue = te.offsetWidth / 2, Xe = te.offsetHeight / 2;
        if (_e.line && Ye) {
          const [_0, Kn, Yn, U0] = Te.line, [H0, G0, q0] = Ye.querySelectorAll("line");
          for (const [An, Li, kc] of [[H0, _0, Kn], [G0, Kn, Yn], [q0, Yn, U0]])
            An.setAttribute("x1", String(Li[0])), An.setAttribute("y1", String(Li[1])), An.setAttribute("x2", String(kc[0])), An.setAttribute("y2", String(kc[1]));
          Ye.querySelectorAll("circle").forEach((An, Li) => {
            An.setAttribute("cx", String([Kn, Yn][Li][0])), An.setAttribute("cy", String([Kn, Yn][Li][1]));
          }), Ye.style.visibility = "visible";
          const { left: wc, top: bc, width: K0, height: Y0 } = P.free, vc = ar(P.covers, Math.max(wc + 4, Math.min((Kn[0] + Yn[0]) / 2 - Ue, wc + K0 - 2 * Ue - 4)), Math.max(bc + 4, Math.min((Kn[1] + Yn[1]) / 2 - Xe, bc + Y0 - 2 * Xe - 4)), 2 * Ue, 2 * Xe);
          te.style.transform = `translate(${vc[0]}px, ${vc[1]}px)`;
          continue;
        }
        const an = b4 + Math.min(gt ? Ue / Math.abs(gt) : 1 / 0, yt ? Xe / Math.abs(yt) : 1 / 0), Sn = Te.edge[0] + gt * an - Ue, Gn = Te.edge[1] + yt * an - Xe, { left: qn, top: Mr, width: Sr, height: W0 } = P.free, xc = ar(P.covers, Math.max(qn + 4, Math.min(Sn, qn + Sr - 2 * Ue - 4)), Math.max(Mr + 4, Math.min(Gn, Mr + W0 - 2 * Xe - 4)), 2 * Ue, 2 * Xe);
        te.style.transform = `translate(${xc[0]}px, ${xc[1]}px)`;
      }
      UM(A.current.rulers ?? [], P.inside ? P.part : null, R, [P.lastW, P.lastH], P.free, typeof A.current.inside == "object" ? A.current.inside?.box ?? null : null, Lt.current, he.current), lf(P, A.current.piece?.index, B.current), S4(P, U.current), C4(P, A.current.playback, _.current, U.current, Ke);
      const We = [];
      for (const [ot, _e] of en.current.entries()) {
        const te = Dt.current[ot];
        if (!te) continue;
        const Ye = P.sketch?.visible ? P.sketch.localToWorld(_e.point.clone()).project(R) : null, [Te, gt] = [te.offsetWidth, te.offsetHeight], yt = Ye ? (Ye.x + 1) / 2 * P.lastW - Te / 2 : 0, Ue = Ye ? (1 - Ye.y) / 2 * P.lastH - gt / 2 : 0, Xe = !!Ye && Ye.z <= 1 && We.every(([an, Sn, Gn, qn]) => yt > Gn || yt + Te < an || Ue > qn || Ue + gt < Sn);
        te.style.visibility = Xe ? "visible" : "hidden", Xe && (te.style.transform = `translate(${yt}px, ${Ue}px)`, We.push([yt - 4, Ue - 4, yt + Te + 4, Ue + gt + 4]));
      }
    }, P.render = (xe) => {
      xe || (P.shade = !0), !(!P.renderer || P.raf) && (P.raf = requestAnimationFrame($e));
    };
    const Ei = (xe, we) => {
      const Ke = Math.floor(xe), We = Math.floor(we);
      !Ke || !We || Ke === P.lastW && We === P.lastH || (P.lastW = Ke, P.lastH = We, P.renderer?.setSize(Ke, We, !1), Di(!0));
    }, Di = (xe) => {
      const we = A.current.free?.current?.getBoundingClientRect(), Ke = x.getBoundingClientRect(), We = we?.width && we.height ? { left: we.left - Ke.left, top: we.top - Ke.top, width: we.width, height: we.height } : { left: 0, top: 0, width: P.lastW, height: P.lastH }, ot = (A.current.covers ?? []).flatMap(({ current: _e }) => {
        const te = _e?.getBoundingClientRect();
        return te?.width && te.height > We.height * (P.beside ? 0.28 : 0.34) ? [te.left - Ke.left - 16 - We.left] : [];
      });
      P.beside = ot.length > 0, we && (We.width = Math.max(We.width / 2, Math.min(We.width, ...ot))), we && (x.style.setProperty("--free-left", `${We.left}px`), x.style.setProperty("--free-bottom", `${P.lastH - We.top - We.height}px`)), m4(P, We, !!A.current.camera || P.touched || !!P.nudgeRaf || !!P.before, xe || !P.free.width);
    }, kn = new ResizeObserver((xe) => {
      const we = xe[xe.length - 1].contentRect;
      Ei(we.width, we.height);
    });
    kn.observe(x), Ei(x.clientWidth, x.clientHeight);
    const qe = A.current.free?.current, Mn = qe ? new ResizeObserver(() => {
      x.clientWidth === P.lastW && x.clientHeight === P.lastH && Di(!1);
    }) : null;
    qe && Mn?.observe(qe), P.watch = (xe) => Mn?.observe(xe);
    const hc = P.report = () => {
      P.camTimer = null, P.controls && A.current.onCamera?.({
        position: P.camera.position.toArray(),
        target: P.controls.target.toArray()
      });
    }, Ho = () => {
      P.before && (P.before = null, A.current.onTurned?.());
    }, pc = () => {
      P.render(!0), !(P.quiet || !P.part && !P.sketch) && (P.touched = !0, Ae(null), Ho(), P.camTimer && clearTimeout(P.camTimer), P.camTimer = setTimeout(hc, 250));
    };
    P.controls?.addEventListener("change", pc);
    function j0(xe) {
      if (!P.controls || !(P.part || P.sketch)) return;
      const we = _n(P), Ke = we.position.clone().sub(we.target);
      P.controls.stopMotion(), P.quiet = !0, Ki(P), xe && !nc(P) ? yr(P.camera, P.controls, P.box, Ke) : ic(P), Pa(P), P.quiet = !1, P.touched = !0, Ae(null), Ho(), gi(P, we, P.report);
    }
    const mc = () => {
      P.hand = !0, P.nudgeRaf && (cancelAnimationFrame(P.nudgeRaf), P.nudgeRaf = 0, P.quiet = !1, Ho());
    }, gc = () => {
      P.hand = !!P.controls?.hasPointer() || !!sn?.holds();
    };
    P.controls?.addEventListener("start", mc), P.controls?.addEventListener("end", gc);
    const yc = new MutationObserver(() => {
      D.background = new Pe(wi().stage), P.plate && Nn(P, P.plateSize), P.sketch && bM(P.sketch), eo(P, P.previewing || A.current.trail ? A.current.playback : void 0, A.current.trail), ge.tint(), P.render();
    });
    return yc.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      yc.disconnect(), kn.disconnect(), Mn?.disconnect(), P.freeRaf && cancelAnimationFrame(P.freeRaf), P.outline?.dispose(), P.raf && cancelAnimationFrame(P.raf), P.nudgeRaf && cancelAnimationFrame(P.nudgeRaf), P.camTimer && (clearTimeout(P.camTimer), hc()), P.generation++, P.targetGeneration++;
      for (const xe of [P.rims, P.ruler, P.picks, P.hover, P.trail]) Me(xe);
      P.controls?.removeEventListener("change", pc), P.controls?.removeEventListener("start", mc), P.controls?.removeEventListener("end", gc), on?.(), sn?.leave(), P.controls?.dispose(), Ge.dispose(), ge.dispose(), Na(P);
      for (const xe of Y.children) Me(xe);
      ji(P), to(P), P.part && Me(P.part), P.sketch && Me(P.sketch), P.change && Me(P.change), P.ghost && (P.ghost.geometry.dispose(), P.ghost.material.dispose()), P.plate && Me(P.plate), rt?.removeEventListener("webglcontextrestored", Ni), P.renderer && Ym(P.renderer), delete x.__nurbViewer, S.current = null;
    };
  }, []), z(() => {
    const x = S.current;
    if (!x || !x.controls) return;
    const D = ++x.generation;
    ji(x);
    const R = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), Me(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      ef(x), R(), Vi(x, null), rn(x, null), x.pieces = 0, A.current.onPieces?.([]), Nn(x, A.current.bed), nf(x), x.cut.detach(), Ii(x, [], null, null), Rn(x, A.current.section);
      return;
    }
    const H = new Mc();
    (e.comparison ? H.parseAsync(Uint8Array.from(atob(e.comparison.glb), (j) => j.charCodeAt(0)).buffer, "") : H.loadAsync(t)).then((j) => {
      if (D !== x.generation) {
        Me(j.scene);
        return;
      }
      const Z = r3(j.scene, x.plane, He);
      if (x.loaded = D, x.loadedUrl = t ?? void 0, !Z.children.length) {
        R(), Me(Z), x.cut.detach(), Ii(x, [], null, null), Rn(x, A.current.section);
        return;
      }
      ef(x);
      const re = x.part;
      re && x.ghost && re.remove(x.ghost), x.ghost && Z.add(x.ghost), Ls(Z, Vs(A.current)), A.current.comparison && af(Z, A.current.comparison.layer), x.hardware = A.current.hardware ?? !0, A.current.seeThrough && vs(Z, !0), x.root.add(Z, x.rims), x.part = Z, x.localBox = w4(Z), Vi(x, null), rn(x, null);
      const de = u3(Z);
      x.pieces = de.length, Rs(x, Z, A.current.hiddenPieces ?? []), tf(x, A.current.camera), Cs(x, A.current.explode ?? 0, A.current.up), x.posed = "", Ps(x, A.current.playback, { ...A.current, section: null }), eo(x, A.current.playback, A.current.trail), A.current.onPieces?.(de), ie((P) => P + 1), Nn(x, A.current.bed), sf(x, A.current.purge, T), E.current = A.current.camera ?? null, Vi(x, A.current.change), x.cut.detach(), Rn(x, A.current.section), Ds(x, A.current), Ii(x, A.current.findings ?? [], A.current.highlight, A.current.sharpEdges);
      const me = x.sketch;
      Ns(x, A.current.sketch, null);
      const Ge = re && me ? new ye().add(re, me) : re ?? me;
      Ge && (x.root.add(Ge), Es(x, Ge, Z, !!A.current.instantSwap));
      const { inside: ge } = A.current;
      ge && ge !== "soon" ? rf(x, ge) : to(x), A.current.follow && (Qd(x, !0), Jd(x, A.current.follow, A.current.onTurned)), x.render();
    }).catch((j) => {
      if (D !== x.generation) return;
      Vi(x, A.current.change), A.current.comparison?.failed();
      const Z = x.sketch;
      Ns(x, A.current.sketch, null), Es(x, Z, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, j);
    });
  }, [t, e.comparison?.glb]), z(() => {
    const x = S.current;
    !x || !e.comparison || (af(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), z(() => {
    const x = S.current;
    if (!x) return;
    const { sketch: D } = A.current;
    if (t && x.loaded !== x.generation || !D && !x.sketch) return;
    ji(x);
    const R = x.sketch;
    Ns(x, D, A.current.camera), x.part || Nn(x, A.current.bed), Es(x, R, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const xn = JSON.stringify(e.change ?? null);
  z(() => {
    const x = S.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (Vi(x, e.change), x.render());
  }, [xn]);
  const je = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const x = S.current;
    if (!x || !x.controls) return;
    const D = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new Mc().loadAsync(n).then((R) => {
      if (D !== x.targetGeneration) {
        Me(R.scene);
        return;
      }
      const H = l4(R.scene);
      if (!H) return;
      H.attributes.normal || H.computeVertexNormals();
      const Y = new oe(
        H,
        new pn({
          color: He.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Nt,
          clippingPlanes: [x.plane]
        })
      );
      Y.name = "target";
      const j = je.split(",").map(Number);
      Y.position.set(j[0], j[1], j[2]), x.ghost = Y, x.part?.add(Y), x.render();
    }).catch(() => {
    });
  }, [n, je]), Je(() => {
    const x = S.current;
    x && Ds(x, A.current);
  }, [t, e.holes, e.activeSize]), Je(() => {
    N.current = C.current = null, k.current && (k.current.style.cursor = "");
  }, [t, !!e.playback]);
  const tn = e.follow?.id;
  Je(() => {
    const x = S.current;
    x && Qd(x, !!tn);
  }, [tn]);
  const Bt = I(e.posedBy);
  Je(() => {
    const x = S.current;
    if (!x) return;
    const D = x.loadedUrl === t ? e.playback : void 0, R = Bt.current !== e.posedBy;
    R && !Bt.current && (x.recut = x.cut.keep()), R && !e.posedBy && (x.recut?.(), x.recut = null), Bt.current = e.posedBy, Ps(x, D, R ? { ...A.current, section: null } : A.current), eo(x, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), Je(() => {
    const x = S.current;
    x && n0(x, e.measurement);
  }, [e.measurement]), Je(() => {
    const x = S.current;
    x && i0(x, e.selected);
  }, [e.selected]), z(() => {
    const x = S.current;
    x && !e.measuring && Ln(x, null);
  }, [e.measuring]), z(() => {
    const x = S.current;
    !x || x.loaded !== x.generation || Ii(x, r ?? [], s, o);
  }, [r, s, o]), z(() => {
    const x = S.current;
    x && (Ls(x.part, g), x.render());
  }, [g]), z(() => S.current?.render(!0), [e.motionHandles]), z(() => {
    const x = S.current;
    x && (x.hardware = e.hardware ?? !0, Ci(x), x.render());
  }, [e.hardware]), z(() => {
    const x = S.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.openFloor = !!e.openFloor, x.keptClear = e.keptClear, x.tower = e.tower, x.floorGrid || Na(x), Nn(x, a), nf(x), x.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, e.openFloor, JSON.stringify(e.keptClear), JSON.stringify(e.tower)]);
  const wn = !!e.seeThrough;
  z(() => {
    const x = S.current;
    x?.part && (ji(x), vs(x.part, wn), x.render());
  }, [wn]);
  const bn = typeof e.inside == "string" ? e.inside : e.inside?.id;
  z(() => {
    const x = S.current;
    if (!x || t && x.loaded !== x.generation) return;
    const { inside: D } = A.current;
    if (D && D !== "soon") return rf(x, D);
    if (!(!x.controls || !x.inside && !x.outside)) {
      if (to(x), x.part && (vs(x.part, !!A.current.seeThrough), Rs(x, x.part, A.current.hiddenPieces ?? []), Ls(x.part, Vs(A.current))), x.outside && !D) {
        const R = _n(x);
        x.quiet = !0, x.camera.position.copy(x.outside.position), x.controls.target.copy(x.outside.target), x.controls.update(), x.quiet = !1, x.outside = null, gi(x, R);
      }
      x.render();
    }
  }, [bn]);
  const nn = I(d);
  z(() => {
    const x = S.current, D = nn.current;
    nn.current = d, !(!x || d === void 0 || d === D || x.before) && g4(x);
  }, [d]), z(() => {
    const x = S.current;
    x && sf(x, f, T);
  }, [f, a?.[0], a?.[1]]), z(() => {
    let x = null;
    const D = () => {
      w(!0), x && clearTimeout(x), x = setTimeout(() => w(!1), t4);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), x && clearTimeout(x);
    };
  }, []), z(() => {
    const x = S.current;
    x && (x.pitch = b ? e4 : qd, Nn(x, A.current.bed), x.render());
  }, [b]);
  const ac = (l ?? [0, 0, 1]).join(",");
  z(() => {
    const x = S.current;
    if (!x) return;
    const D = new L(...ac.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(D, new L(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (tf(x, A.current.camera), Cs(x, x.explode, A.current.up), Nn(x, A.current.bed), Rn(x, A.current.section), Ds(x, A.current), Ii(x, A.current.findings ?? [], A.current.highlight, A.current.sharpEdges)), x.render();
  }, [ac]), z(() => {
    const x = S.current;
    if (x) {
      x.measured.length && x.explode !== (m ?? 0) && A.current.onMeasure?.(null), Cs(x, m ?? 0, A.current.up), !m && x.loadedUrl === t && Ps(x, A.current.playback, { ...A.current, section: null });
      for (const D of x.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [m]), z(() => {
    const x = S.current;
    x && Rn(x, c);
  }, [c]);
  const Uo = e.screen ? JSON.stringify(e.screen) : null;
  z(() => {
    const x = S.current, D = Uo && x?.part ? LM(x.part, JSON.parse(Uo)) : null;
    if (!(!x || !D))
      return x.render(!0), () => {
        D(), S.current === x && x.render(!0);
      };
  }, [Uo, Q]);
  const vn = e.flow ?? null;
  z(() => {
    const x = S.current, D = vn && x?.part ? PM(x.part, vn) : null;
    if (!x || !D || !vn) return;
    let R = 0;
    const H = performance.now(), Y = Hn(), j = () => {
      D(Y ? 1.01 : Math.min((performance.now() - H) / (vn.seconds * 1e3), 1) * 1.01), x.render(), !Y && performance.now() - H < vn.seconds * 1e3 && (R = requestAnimationFrame(j));
    };
    j();
    const Z = setTimeout(() => {
      D(0), x.render();
    }, vn.seconds * 1e3 + 600);
    return () => {
      cancelAnimationFrame(R), clearTimeout(Z), D(0), S.current === x && x.render();
    };
  }, [vn?.key]);
  const F0 = (e.hiddenPieces ?? []).join(",");
  z(() => {
    const x = S.current;
    x?.part && (Rs(x, x.part, A.current.hiddenPieces ?? []), Rn(x, A.current.section));
  }, [F0]), z(() => {
    const x = S.current;
    x && Jd(x, A.current.follow, A.current.onTurned);
  }, [tn]), Je(() => {
    const x = S.current;
    x && (lf(x, e.piece?.index, B.current), x.render());
  }, [e.piece]);
  const lc = !!e.onPick || !!e.measuring;
  z(() => {
    const x = S.current;
    x && lc && rn(x, null);
  }, [lc]), z(() => {
    const x = S.current;
    if (!x || !(x.part || x.sketch) || !u || a4(u, E.current) || (E.current = u, x.before)) return;
    x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const D = Jl(x, u, x.box);
    x.quiet = !1, D && x.render();
  }, [u]);
  function z0(x) {
    const D = S.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), Ki(D), x === "home")
        r0(D);
      else {
        const R = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(R).add(D.controls.target), D.controls.update();
      }
      Pa(D);
    }
  }
  function B0(x) {
    const D = S.current;
    if (!D?.controls || !D.part) return;
    const R = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), Ki(D);
    const { position: H, target: Y } = Qm(x, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(H), D.controls.target.copy(Y), D.controls.update(), D.quiet = !1, D.touched = !0, D.before && (D.before = null, A.current.onTurned?.()), gi(D, R, () => {
      Ae(x.name), D.report();
    }), D.render(!0);
  }
  function cc() {
    const x = S.current;
    x?.before && (x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !1, x.before = null, A.current.onTurned?.());
  }
  const Pi = (x, D) => {
    const R = k.current?.getBoundingClientRect();
    if (!R?.width || !R.height) return null;
    const H = new Mg();
    return H.setFromCamera(
      new wt((x.clientX - R.left) / R.width * 2 - 1, -((x.clientY - R.top) / R.height) * 2 + 1),
      D.camera
    ), H;
  };
  function kr(x, D, R, H = !1, Y = R) {
    const j = (x.part?.children ?? []).filter((P) => P.isMesh && P.visible), Z = (P) => !x.cut.on || x.plane.distanceToPoint(P.point) >= 0, re = D.intersectObjects(j.filter((P) => !xt(P.name)), !1).find(Z), de = Y ? D.intersectObjects(j.filter((P) => P.name === "context"), !1).find(Z) : void 0, me = de && (!re || de.distance < re.distance) ? de : re, Ge = (P) => 2 * Math.tan(Ee.degToRad(x.camera.fov / 2)) * P / (x.free.height || x.lastH || 1);
    if (x.part && !x.cut.on) {
      const P = z3(D.ray.clone().applyMatrix4(x.part.matrixWorld.clone().invert()), j.filter((on) => !xt(on.name)));
      if (P && (!me || me.distance > P.far && P.found.feature.across < Ge(P.far) * 40)) return P.found;
    }
    if (!me?.face || me.faceIndex == null) return null;
    const ge = Ge(x.camera.position.distanceTo(me.point));
    return sr(me.object, me.faceIndex, me.object.worldToLocal(me.point.clone()), me.face.normal, R ? ge * (H ? 14 : 7) : 0, me === re ? "part" : "object");
  }
  function uc(x, D, R) {
    const H = R ?? kr(x, D, !1, !1, !0);
    if (!H) return null;
    const Y = H.feature.on === "object" || ["spot", "curved"].includes(H.feature.kind), j = Y ? F3(H) : H, Z = Y ? [j] : B3(j, x.part.children.filter((de) => de.isMesh && !xt(de.name))), re = `${j.mesh.uuid}:${j.shape.slice(0, 9).join()}`;
    return x.chosen = { id: re, found: Z }, { ...j.feature, id: re, count: Z.length };
  }
  function $0(x, D, R) {
    if (kr(x, D, !1)?.feature.kind === "hole") return null;
    const H = (x.part?.children ?? []).filter((re) => re.isMesh && re.visible && !xt(re.name)), Y = (x.part?.children ?? []).filter((re) => re.isMesh && re.visible && re.name === "context"), j = D.intersectObjects([...H, ...Y], !1).find((re) => !x.cut.on || x.plane.distanceToPoint(re.point) >= 0);
    if (!j?.face || j.faceIndex == null || j.object.name === "context") return null;
    const Z = 2 * Math.tan(Ee.degToRad(x.camera.fov / 2)) * x.camera.position.distanceTo(j.point) / (x.free.height || x.lastH || 1);
    return X3(H, j.object, j.faceIndex, j.object.worldToLocal(j.point.clone()), j.face.normal, Z * (R ? 14 : 7));
  }
  function dc(x, D) {
    const R = (x.part?.children ?? []).filter((j) => j.isMesh && j.visible && !xt(j.name)), H = D.intersectObjects(R, !1)[0];
    if (!H?.face) return;
    const Y = H.object.userData.piece?.index;
    return Q3(R.filter((j) => j.userData.piece?.index === Y), {
      mesh: H.object,
      point: H.object.worldToLocal(H.point.clone()),
      normal: H.face.normal
    });
  }
  function fc(x, D) {
    const R = A.current.playback;
    if (!R || !D || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const H = D.intersectObjects(x.part.children.filter((Z) => Z.visible && Z.isMesh), !1).find((Z) => !x.cut.on || x.plane.distanceToPoint(Z.point) >= 0), Y = H?.object.userData.piece;
    if (!H || !Y) return;
    const j = R.tracks.findIndex((Z) => Z.pieces.includes(Y.index));
    if (j >= 0) return { index: j, piece: Y, point: H.point };
  }
  const rn = (x, D, R, H = "") => {
    const Y = ae.current, j = k.current?.getBoundingClientRect();
    if (Y && j && D && R) {
      Y.textContent = dt(D) + H;
      const Z = Math.min(R.clientX - j.left + 14, j.width - Y.offsetWidth - 8), re = Math.min(R.clientY - j.top + 14, j.height - Y.offsetHeight - 8);
      Y.style.transform = `translate(${Z}px, ${re}px)`, Y.style.visibility = "visible";
    } else Y && (Y.style.visibility = "hidden");
    k.current && (k.current.style.cursor = D ? "pointer" : ""), !(D === x.lit || !x.part) && (x.lit = D, x3(x.part, D), x.render(!0));
  };
  return /* @__PURE__ */ M(
    "div",
    {
      ref: k,
      className: G("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", p),
      onPointerDown: (x) => {
        const D = S.current, R = A.current.playback;
        if (N.current = null, C.current = x.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !C.current || !R || !D?.part || x.target !== D.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const H = fc(D, Pi(x, D));
        if (!H) return;
        D.controls?.stopMotion();
        const Y = R.tracks[H.index], { width: j, height: Z } = x.currentTarget.getBoundingClientRect();
        N.current = {
          id: x.pointerId,
          origin: new wt(x.clientX, x.clientY),
          index: H.index,
          active: !1,
          start: Y === R.track ? R.frame : Y.positions.indexOf(Y.at),
          path: E3(Y, H.piece.index, H.point, D.part, D.camera, j, Z)
        };
      },
      onLostPointerCapture: () => {
        N.current = null;
      },
      onPointerCancel: () => {
        N.current = C.current = null;
      },
      onPointerMove: (x) => {
        const D = S.current, R = N.current, { onPiece: H, onPick: Y, playback: j } = A.current;
        if (R && j && R.id === x.pointerId) {
          const de = new wt(x.clientX, x.clientY).sub(R.origin);
          if (!R.active) {
            if (de.length() <= 5) return x.stopPropagation();
            if (C.current = null, D && rn(D, null), Math.abs(de.cross(R.path)) > Math.abs(de.dot(R.path))) {
              N.current = null;
              return;
            }
            R.active = !0, x.currentTarget.style.cursor = "grabbing";
          }
          x.stopPropagation();
          const me = j.tracks[R.index], Ge = me.positions.length - 1, ge = Math.round(de.dot(R.path) / R.path.lengthSq() * Ge);
          cc(), j.seek(me, Math.max(0, Math.min(Ge, R.start + ge)), !0);
          return;
        }
        if (A.current.onSide) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const de = Pi(x, D);
          return Ln(D, de && dc(D, de) || null);
        }
        if (A.current.measuring) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const de = Pi(x, D);
          return Ln(D, de && kr(D, de, !0));
        }
        if (!D?.part || !D.pieces || !H && !j || Y || x.buttons) return;
        const Z = Pi(x, D), re = fc(D, Z);
        re ? (rn(D, re.piece.part || null, x, " · Drag to move"), x.currentTarget.style.cursor = "grab") : rn(D, Z && H && kd(D.part, Z, D.plane, D.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = S.current;
        x && (rn(x, null), Ln(x, null));
      },
      onPointerUp: (x) => {
        N.current && (x.currentTarget.style.cursor = ""), N.current = null;
        const D = C.current;
        C.current = null;
        const R = S.current, { onHighlight: H, onPick: Y, onPiece: j, measuring: Z, onMeasure: re, onSelect: de, onSide: me, onHand: Ge } = A.current;
        if (!D || !R || !H && !Y && !j && !Z && !de && !me || Math.hypot(x.clientX - D[0], x.clientY - D[1]) > 5) return;
        const ge = Pi(x, R);
        if (!ge) return;
        if (me) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const $e = dc(R, ge);
          return $e === void 0 ? void 0 : (Ln(R, null), me($e && { normal: $e.feature.normal, piece: $e.feature.piece }));
        }
        if (Z) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const $e = kr(R, ge, !0, x.pointerType === "touch");
          if (!$e) return;
          R.measured = R.measured.length === 1 ? [R.measured[0], $e] : [$e], Ln(R, null), re?.(H3(R.measured[0], R.measured[1], R.explode > 0 || R.previewing));
          return;
        }
        if (Y) {
          if (x.button !== 0 || R.loaded !== R.generation) return;
          const $e = (R.part?.children ?? []).filter((qe) => qe.isMesh && qe.visible), Ei = (qe) => !R.cut.on || R.plane.distanceToPoint(qe.point) >= 0, Di = ge.intersectObjects($e.filter((qe) => !xt(qe.name)), !1).find(Ei), kn = Di ?? ge.intersectObjects($e.filter((qe) => qe.name === "context"), !1).find(Ei);
          if (kn?.face) {
            const qe = kn.object.worldToLocal(kn.point.clone()), Mn = kn.face.normal;
            Y({ point: [qe.x, qe.y, qe.z], normal: [Mn.x, Mn.y, Mn.z], on: Di ? "part" : "object" });
          }
          return;
        }
        const P = R.marks.visible ? ge.intersectObjects(R.glows, !1).find(($e) => !R.cut.on || R.plane.distanceToPoint($e.point) >= 0) : void 0, rt = x.shiftKey;
        if (P && !rt) {
          H?.(P.object.userData.finding);
          return;
        }
        const on = j && R.part ? kd(R.part, ge, R.plane, R.cut.on) : null, sn = Ge && x.button === 0 && R.loaded === R.generation ? $0(R, ge, x.pointerType === "touch") : null;
        Ge?.(!rt && sn?.spot || null, on);
        const Ni = sn?.spot.kind === "round" ? sn.found : void 0;
        if (on && j && !rt) {
          rn(R, null), j(on, R.loaded === R.generation ? uc(R, ge, Ni) : null);
          return;
        }
        if (j?.(null), de && x.button === 0 && R.loaded === R.generation) {
          const $e = uc(R, ge, Ni);
          ($e || !rt) && de($e, rt);
        }
        H?.(null);
      },
      children: [
        X.map((x, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (R) => {
              V.current[D] = R;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            children: x.node
          },
          x.key
        )),
        le.some((x) => x.line) ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: le.map((x, D) => /* @__PURE__ */ M("g", { ref: (R) => {
          ue.current[D] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("line", { opacity: 0.45, strokeWidth: 1.25 }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, x.key)) }) : null,
        le.map((x, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (R) => {
              F.current[D] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (R) => R.stopPropagation(),
            onPointerUp: (R) => R.stopPropagation(),
            onWheel: (R) => k.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", R.nativeEvent)),
            children: x.node
          },
          x.key
        )),
        e.rulers?.length ? /* @__PURE__ */ h("svg", { "aria-hidden": "true", className: "pointer-events-none absolute inset-0 z-10 size-full text-ink", stroke: "currentColor", strokeWidth: 1.5, children: e.rulers.map((x, D) => /* @__PURE__ */ M("g", { ref: (R) => {
          Lt.current[D] = R;
        }, style: { visibility: "hidden" }, children: [
          /* @__PURE__ */ h("line", {}),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" }),
          /* @__PURE__ */ h("circle", { r: 2.5, fill: "currentColor", stroke: "none" })
        ] }, x.key)) }) : null,
        e.rulers?.map((x, D) => /* @__PURE__ */ h("div", { ref: (R) => {
          he.current[D] = R;
        }, className: "pointer-events-none absolute top-0 left-0 z-10", style: { visibility: "hidden" }, children: x.node }, x.key)),
        e.piece ? /* @__PURE__ */ h(
          "div",
          {
            ref: B,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (x) => x.stopPropagation(),
            onPointerUp: (x) => x.stopPropagation(),
            onPointerMove: (x) => x.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        it.map(({ text: x }, D) => /* @__PURE__ */ h(
          "div",
          {
            ref: (R) => {
              Dt.current[D] = R;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        e.motionHandles === !1 ? null : e.playback?.tracks.map((x, D) => /* @__PURE__ */ h(
          V3,
          {
            ref: (R) => {
              _.current[D] = R;
            },
            track: x,
            frame: x === e.playback.track ? e.playback.frame : x.positions.indexOf(x.at),
            path: () => S.current ? t0(S.current, x) : [],
            onSeek: (R) => {
              cc(), A.current.playback?.seek(x, R, !0);
            }
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ h(
          QM,
          {
            ref: U,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const x = S.current;
              return x ? x.cut.handle(x.camera, x.lastW, x.lastH) : null;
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
              b && e.floorGrid !== !1 && /* @__PURE__ */ h("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ M("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ h("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ h(
                pM,
                {
                  cube: v,
                  snap: z0,
                  views: e.views,
                  at: Be,
                  onView: B0,
                  onSave: e.onSaveView && t ? async (x) => {
                    const D = S.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(JM(x, D.part, D.camera, D.controls.target)), Ae(x));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (x) => {
                    await e.onRemoveView?.(x), Ae(null);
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
const pe = (e) => new L(e[0], e[1], e[2]);
function s0(e, t, n, i) {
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
const It = s0(0.65, 0, 0.35, 1), Wi = s0(0.23, 1, 0.32, 1), Is = (e) => e, ne = (e, t, n) => Ee.clamp((e - t) / Math.max(n - t, 1e-6), 0, 1);
class P4 {
  constructor(t, n) {
    this.part = t, this.at = [0], this.stops = [0], this.about = pe(t.about), this.rows = t.way.map(({ off: o, turn: a, give: l }) => ({ off: pe(o), turn: a ? new Tt().setFromAxisAngle(pe(a).normalize(), a[3]) : new Tt(), give: l ?? 0 }));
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
  /** When it is where: each stretch eased by itself, and the last bit by what holds it. */
  plan(t) {
    const n = [];
    let i = 0;
    const r = (f, m, p, g = It) => {
      n.push({ t0: i, t1: i += p, from: f, to: m, ease: g });
    }, s = (f) => Ee.clamp(0.55 + 0.9 * f / t, 0.55, 1.35), { kind: o, held: a, threaded: l } = this.part, { rows: c, at: u, stops: d } = this;
    for (let f = 1; f < d.length; f++) {
      const [m, p] = [d[f - 1], d[f]];
      f > 1 && (i += 0.14);
      const g = Math.max(m, p - Math.max(a ?? 0, 0.03 * t));
      if (f < d.length - 1) r(m, p, s(p - m));
      else if (o === "screw")
        r(m, g, 0.4), i += 0.04, r(g, p, 1.3, Is);
      else if (o === "thread") {
        const y = Math.max(m, p - (l ?? 0));
        r(m, y, 0.7), i += 0.08, r(y, p, 1.6);
      } else if (o === "heat")
        r(m, g, 0.5), i += 0.2, r(g, p, 1.3, Is);
      else if (o === "snap" && c.some((y) => y.give)) {
        const y = c.flatMap((v, k) => v.give ? [k] : []), [w, b] = [Math.max(m, u[Math.max(y[0] - 1, 0)]), u[Math.min(y[y.length - 1] + 1, u.length - 1)]];
        r(m, w, s(w - m)), i += 0.1, r(w, b, 0.75, Is), r(b, p, 0.16, Wi);
      } else o === "press" ? (r(m, g, s(g - m)), i += 0.14, r(g, p, 0.45)) : r(m, p, s(p - m));
    }
    return { legs: n, seconds: i || (o === "there" ? 0.9 : 0.5) };
  }
}
function N4(e, t, n) {
  let i = t < 0 ? 0 : n;
  for (const r of e) t >= r.t0 && (i = Ee.lerp(r.from, r.to, r.ease(ne(t, r.t0, r.t1))));
  return t < 0 ? 0 : i;
}
const E4 = (e) => {
  const [t, n] = [pe(e.along), pe(e.out)];
  return { ...e, at: pe(e.at), along: t, out: n, side: new L().crossVectors(t, n) };
};
function D4(e, t, n) {
  const i = new L();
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
function L4(e, t) {
  if (!e) return 0.62;
  if (e.over !== t.over) return 1.2;
  const n = ({ box: s }) => pe(s[0]).add(pe(s[1])).multiplyScalar(0.5), i = ({ box: s }) => Math.max(pe(s[0]).distanceTo(pe(s[1])) / 2, 1e-6), r = Math.acos(Ee.clamp(pe(e.toward).normalize().dot(pe(t.toward).normalize()), -1, 1));
  return Ee.clamp(0.35 + r * 0.7 + Math.abs(Math.log(i(e) / i(t))) * 0.3 + n(e).distanceTo(n(t)) / i(t) * 0.25, 0.35, 1.5);
}
const R4 = (e, t) => [0, 1, 2].some((n) => e[1][n] < t[0][n] || t[1][n] < e[0][n]), V4 = 4, Co = ["screw", "heat"];
function I4(e, t) {
  const n = e.looks.flatMap((u, d) => {
    const f = e.parts.filter(({ part: m }) => m.group === d).map((m) => ({ ...m, box: u.box }));
    return f.length ? [{ look: u, items: f }] : [];
  }), i = ({ look: u }) => pe(u.toward).normalize(), r = (u, d) => u.items[0].part.kind === d.items[0].part.kind && u.items[0].part.name === d.items[0].part.name && u.look.over === d.look.over, s = (u) => {
    const d = u.map((p) => u.filter((g) => i(p).dot(i(g)) > 0.9).length), { look: f } = u[d.indexOf(Math.max(...d))], m = (p, g) => [0, 1, 2].map((y) => g(...u.map((w) => w.look.box[p][y])));
    return { look: { ...f, box: [m(0, Math.min), m(1, Math.max)], pale: [...new Set(u.flatMap((p) => p.look.pale ?? []))] }, items: u.flatMap(({ items: p }) => p) };
  }, o = [];
  for (let u = 0; u < n.length; ) {
    let d = u + 1;
    for (; d < n.length && r(n[u], n[d]); ) d++;
    if (d - u <= V4) for (d = u + 1; d < n.length && r(n[u], n[d]) && i(n[u]).dot(i(n[d])) > 0.9; ) d++;
    o.push(d - u > 1 ? s(n.slice(u, d)) : n[u]), u = d;
  }
  if (!t) return o;
  const a = o.filter(({ items: u }) => u.every(({ part: d }) => Co.includes(d.kind))), l = o[o.indexOf(a[0]) - 1];
  if (!a.length || a.length < 2 && (!l || l.look.over === a[0].look.over)) return o;
  const c = a.filter((u) => !l || u.look.over === l.look.over).sort((u, d) => d.items.length - u.items.length)[0];
  return c ? o.flatMap((u) => u === c ? [{ look: u.look, items: [...u.items, ...a.filter((d) => d !== c).flatMap(({ items: d }) => d)] }] : a.includes(u) ? [] : [u]) : o.flatMap((u) => u === l ? [{ look: u.look, items: [...u.items, ...a.flatMap(({ items: d }) => d.map((f) => ({ ...f, later: !0 })))] }] : a.includes(u) ? [] : [u]);
}
const no = 0.7, a0 = 0.3;
function O4(e, t, n, i, r = !1) {
  let s = 0;
  const o = [];
  return I4(e, r).forEach(({ look: a, items: l }, c) => {
    const u = s, d = L4(n, a);
    n = a;
    const f = l.some(({ part: k }) => k.glue?.length) ? [u + d * 0.8, u + d * 0.8 + 0.6] : null, m = f ? f[1] + (i ? 0.2 : 1.2) : u + d + (i ? 0.2 : 0.5), p = new Set(l.filter(({ later: k }) => !k).map(({ part: k }) => k.group)).size > 1, y = p || l.length > 1 && ["screw", "heat", "press"].includes(l[0].part.kind) && !(e.first && c === 0) ? i ? 0.04 : Math.min(0.45, 2.7 / l.length) : 0, w = [];
    let b = 0;
    const v = l.map(({ part: k, way: S, box: N, later: C }, E) => {
      const { legs: A, seconds: T } = S.plan(t), V = Math.max(m + E * (C ? 0.04 : y), C ? b + 0.1 : 0, ...w.filter((F) => F.group !== k.group && !R4(F.box, N)).map(({ end: F }) => F));
      return w.push({ box: N, group: k.group, end: V + T }), C || (b = Math.max(b, V + T)), { part: k, way: S, legs: A, shown: Math.max(u + d * (e.first && c === 0 ? 0.4 : 0.7) + E * Math.min(y, 0.06), p || C ? V - 0.4 : 0), start: V, end: V + T };
    });
    s = Math.max(...v.map(({ end: k }) => k)) + (i ? 0.1 : 0.3), o.push({ look: a, from: u, until: s, travel: d, items: v, glue: f });
  }), { phases: o, seconds: s + (i ? 0.1 : no + a0) };
}
const Ir = Math.tan(Ee.degToRad(12)), F4 = Math.tan(Ee.degToRad(0.75)), cf = 0.3, uf = 0.45, df = 2.2, z4 = 0.5, [Ea, Da, B4] = [1.1, 4.2, 39], $4 = 1.6, j4 = [0.589, -0.631, 0.505], { lerp: ni, clamp: ii } = Ee, ff = /* @__PURE__ */ new WeakMap();
function W4(e) {
  const t = ff.get(e);
  if (t) return t;
  const n = e.attributes.position, i = Array.from({ length: 60 }, (o, a) => {
    const l = 1 - (2 * a + 1) / 60, c = a * Math.PI * (3 - Math.sqrt(5));
    return [Math.sqrt(1 - l * l) * Math.cos(c), Math.sqrt(1 - l * l) * Math.sin(c), l];
  }), r = i.map(() => [-1 / 0, 0]);
  for (let o = 0, a = Math.max(1, Math.floor(n.count / 6e3)); o < n.count; o += a) {
    const [l, c, u] = [n.getX(o), n.getY(o), n.getZ(o)];
    i.forEach(([d, f, m], p) => {
      const g = d * l + f * c + m * u;
      g > r[p][0] && (r[p] = [g, o]);
    });
  }
  const s = [...new Set(r.map(([, o]) => o))].map((o) => new L().fromBufferAttribute(n, o));
  return ff.set(e, s), s;
}
function Or(e, t, n, i = 0) {
  const r = new Tt().slerpQuaternions(new Tt(), new Tt().setFromUnitVectors(e.dir, t.dir), n), s = (c) => ni(e.room[c], t.room[c], n), o = Math.max(e.scale, t.scale), a = e.at.distanceTo(t.at) / (o * t.room.width), l = ii(e.dir.angleTo(t.dir) * 0.35 + a * 0.5, 0, Math.max(0, Math.log(i / o))) * Math.sin(n * Math.PI) ** 2;
  return {
    dir: e.dir.clone().applyQuaternion(r).normalize(),
    at: e.at.clone().lerp(t.at, n),
    over: ni(e.over, t.over, n),
    low: ni(e.low, t.low, n),
    lens: ni(e.lens, t.lens, n),
    scale: Math.exp(ni(Math.log(e.scale), Math.log(t.scale), n) + (i ? l : 0)),
    room: { left: s("left"), top: s("top"), width: s("width"), height: s("height") }
  };
}
function _4(e) {
  const t = () => e.film.map((a) => e.timeline(a, !0).seconds), n = (a) => a.reduce((l, c) => l + c, 0) / (B4 - Ea - Da);
  n(t()) > $4 && e.shorten();
  const i = t(), r = Math.max(1.15, n(i));
  let s = Ea;
  const o = i.map((a) => {
    const l = s;
    return s += a / r, l;
  });
  return { rate: r, marks: o, end: s, seconds: s + Da };
}
class U4 {
  /** Throws where there is no WebGL. `region` is the room that the words leave. */
  constructor(t, n, i, r, s = Math.min(window.devicePixelRatio || 1, 2)) {
    this.host = t, this.region = n, this.thing = i, this.heard = r, this.state = { mode: "off", playing: !1, paused: !1, seen: 0, turned: !1, beat: -1 }, this.at = 0, this.spent = [], this.scene = new so(), this.lens = new Kf(24, 1, 1, 5e3), this.step = null, this.t = 0, this.wait = 0, this.crosses = !1, this.from = null, this.eye = null, this.was = null, this.there = null, this.hand = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }, this.going = null, this.bare = !1, this.posed = !1, this.raf = 0, this.last = 0, this.size = { w: 0, h: 0 }, this.room = null, this.onLost = () => this.heard.lost(), this.frame = (l) => {
      this.raf = 0;
      const c = this.last ? Math.min((l - this.last) / 1e3, 0.1) : 1 / 60;
      if (this.last = l, this.advance(c)) {
        const m = performance.now();
        this.draw(), this.spent.push(performance.now() - m), this.spent.length > 600 && this.spent.shift();
      }
      const { playing: u, paused: d, mode: f } = this.state;
      f !== "off" && !this.raf && (u && !d || this.going || this.hand.home) && (this.raf = requestAnimationFrame(this.frame));
    }, this.film = _4(i), this.renderer = Km(), this.renderer.setPixelRatio(s), this.renderer.setClearColor(0, 0);
    const o = this.renderer.domElement;
    o.className = "block h-full w-full", o.addEventListener("webglcontextlost", this.onLost), t.appendChild(o), t.__nurbSteps = this, this.studio = new qm(this.scene), this.studio.furnish(this.renderer), this.lens.up.set(0, 0, 1), this.scene.add(i.root);
    const a = i.told.whole;
    this.studio.cast(this.renderer, new Fe(new L(-a / 2, -a / 2, 0), new L(a / 2, a / 2, a * 0.8))), this.watch = new ResizeObserver(() => this.state.mode !== "off" && this.draw()), this.watch.observe(t), this.theme = new MutationObserver(() => {
      this.studio.tint(), this.wake(!0);
    }), this.theme.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] });
  }
  dispose() {
    cancelAnimationFrame(this.raf), this.watch.disconnect(), this.theme.disconnect(), this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost), this.thing.root.removeFromParent(), this.studio.dispose(), this.renderer.setClearColor(0, 1), Ym(this.renderer);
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
    this.at = ii(t, 0, this.film.seconds), this.say({ beat: this.beatAt(this.at), playing: this.at < this.film.seconds });
  }
  hold(t) {
    this.say({ paused: t });
  }
  /** One moment of the film for a video, without a clock. The eye takes in all that is there, and not only what moves. `draws` is false for whoever only measures. */
  still(t, n, i = !0) {
    this.room = n, this.at = ii(t, 0, this.film.seconds), this.state = { ...this.state, mode: "film", playing: !0, paused: !0, beat: this.beatAt(this.at) }, this.posed = !1, i ? this.draw() : this.aim();
  }
  get canvas() {
    return this.renderer.domElement;
  }
  /** How far all that is there goes in the picture, in CSS pixels, as the last moment had it. */
  reach() {
    const { w: t, h: n } = this.size;
    let [i, r, s, o] = [1 / 0, 1 / 0, -1 / 0, -1 / 0];
    const a = new L();
    this.scene.updateMatrixWorld();
    for (const l of this.thing.root.children)
      if (!(!(l instanceof oe) || "isInstancedMesh" in l || !l.visible || l.material.opacity < 0.05))
        for (const c of W4(l.geometry))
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
    const o = ii(r.zoom * t, 0.5, 12), a = o / r.zoom, [l, c] = [s.room.left + s.room.width / 2, s.room.top + s.room.height / 2];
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
    this.going = null, this.was = t ? null : this.there, this.t = 0, this.wait = t ? cf : 0, this.crosses = !!t, t && (Object.assign(this.hand, { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, home: !1 }), this.eye = this.seenAs(t)), this.from = this.eye, this.turnBack();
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
      return i.t += t, i.t < uf ? !0 : (this.draw(), this.going = null, i.done(), !1);
    const { playing: r, paused: s, mode: o, seen: a } = this.state;
    if (!r || s) return !0;
    if (this.posed = !1, this.wait > 0)
      return this.wait -= t, !0;
    if (o === "film") {
      this.at = Math.min(this.at + t, this.film.seconds), this.heard.film(this.at);
      const l = this.beatAt(this.at);
      return (l !== this.state.beat || this.at >= this.film.seconds) && this.say({ beat: l, playing: this.at < this.film.seconds }), !0;
    }
    return this.t += t * (o === "step" && a > 1 ? z4 : 1), this.t > (o === "step" ? this.thing.timeline(this.step, !1).seconds : df) && this.say({ playing: !1, seen: a + 1 }), !0;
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
    return new L(t.x - r.x, o * Math.cos(s) - a * Math.sin(s), o * Math.sin(s) + a * Math.cos(s) + r.z - i);
  }
  /** What a look has to have in the picture: what moves, and for a video all else there too. */
  taken(t, n) {
    return this.room ? { toward: n.toward, box: this.thing.whereabouts(t) } : n;
  }
  /** How the eye stands for a look: as near as everything that moves in it allows, and never nearer than a fifth of the thing. */
  seen({ toward: t, box: n }, { over: i, low: r }) {
    const s = this.live(), o = Array.from({ length: 8 }, (g, y) => this.onTable(new L(n[y & 1][0], n[y >> 1 & 1][1], n[y >> 2 & 1][2]), i ? 1 : 0, r)), a = o.reduce((g, y) => g.add(y), new L()).multiplyScalar(1 / 8), l = pe(t).normalize(), c = new L(-l.y, l.x, 0).normalize(), u = new L().crossVectors(l, c), d = this.host.clientHeight || 1, [f, m] = [Ir * s.width / d, Ir * s.height / d];
    let p = this.thing.told.whole * 0.2 / Math.sin(Math.atan(Math.min(f, m)));
    for (const g of o)
      g.sub(a), p = Math.max(p, g.dot(l) + Math.max(Math.abs(g.dot(c)) / f, Math.abs(g.dot(u)) / m) * 1.08);
    return { dir: l, at: a, over: i ? 1 : 0, low: r, lens: 1, scale: 2 * p * Ir / d, room: s };
  }
  whole() {
    const { box: t, end: n } = this.thing;
    return this.seen({ toward: j4, box: [t.min.toArray(), t.max.toArray()] }, { over: !1, low: this.thing.lowest(n, !1) });
  }
  seenAs({ eye: t, room: n }) {
    const i = this.thing.box.min.z;
    return { dir: pe(t.toward).normalize(), at: this.onTable(pe(t.middle), 0, i), over: 0, low: i, lens: 0, scale: t.tall / n.height, room: n };
  }
  through(t, n, i, r) {
    let [s, o] = [r, r];
    const a = this.thing.timeline(t, i), l = this.whole().scale;
    for (const c of a.phases) {
      const u = It(ne(n, c.from, c.from + c.travel));
      if (u <= 0) break;
      const d = this.seen(this.taken(t, c.look), this.thing.stood(t, a, c));
      s = u < 1 ? Or(o, d, u, l) : d, o = d;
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
    if (this.posed = !0, r && (this.renderer.shadowMap.needsUpdate = !0), n) return Or(this.from, n.to, It(ne(n.t, 0, uf)));
    const s = (a) => ({ all: new Set(t.after(a)), fresh: new Set(a.parts.flatMap(({ part: l }) => l.objects)), wires: a.wires.after }), o = { all: new Set(t.end), fresh: /* @__PURE__ */ new Set(), wires: t.told.laid ?? [], own: !0 };
    if (i.mode === "film") {
      const { marks: a, rate: l, end: c } = this.film, u = this.beatAt(this.at), d = t.film, f = (p, g) => ({ ...p, dir: p.dir.clone().applyAxisAngle(new L(0, 0, 1), g) });
      if (u < 0 || u >= d.length) {
        const p = u < 0 ? 99 : this.at - c;
        return r && t.finish(p, u < 0 ? null : s(d[u - 1])), this.there = o, u < 0 ? f(this.whole(), (1 - this.at / Ea) * -0.25) : f(Or(this.lastOf(d[u - 1]), this.whole(), It(ne(p, 0, 1.1))), -0.35 * (1 - Math.cos(Math.min(p / Da, 1) * Math.PI)));
      }
      const m = (this.at - a[u]) * l;
      return r && t.pose(d[u], m, !0, 0, u ? s(d[u - 1]) : o), this.there = s(d[u]), this.through(d[u], m, !0, u ? this.lastOf(d[u - 1]) : this.whole());
    }
    return this.step ? (r && t.pose(this.step, this.t, !1, this.crosses ? 1 - Math.max(this.wait, 0) / cf : 0, this.was), this.there = s(this.step), this.through(this.step, this.t, !1, this.from ?? this.whole())) : (r && t.finish(this.bare ? df : this.t, this.was), this.there = o, this.from ? Or(this.from, this.whole(), It(ne(this.t, 0, 1.1))) : this.whole());
  }
  draw() {
    this.aim() && this.renderer.render(this.scene, this.lens);
  }
  /** Puts everything in its place, the eye too. `false` where the page has no room. */
  aim() {
    const { renderer: t, lens: n, hand: i, host: r, thing: s } = this, [o, a] = [r.clientWidth, r.clientHeight];
    if (!o || !a) return !1;
    (this.size.w !== o || this.size.h !== a) && (this.size = { w: o, h: a }, t.setSize(o, a, !1));
    const l = this.eye = this.set(), c = Math.sin(l.over * Math.PI) * s.told.whole * 0.22, { middle: u } = s;
    s.root.matrix.makeTranslation(-u.x, -u.y, -u.z), s.root.matrix.premultiply(new lt().makeRotationX(l.over * Math.PI)).premultiply(new lt().makeTranslation(0, 0, u.z - l.low + c)), s.root.matrixWorldNeedsUpdate = !0;
    const d = Math.asin(ii(l.dir.z, -1, 1)), f = i.pitch ? ii(d + i.pitch, -1.5, 1.5) : d;
    i.pitch && (i.pitch = f - d);
    const m = Math.atan2(l.dir.y, l.dir.x) + i.yaw, p = new L(Math.cos(f) * Math.cos(m), Math.cos(f) * Math.sin(m), Math.sin(f)), g = ni(F4, Ir, l.lens), y = l.scale * a / (2 * g), w = s.told.whole;
    n.fov = Ee.radToDeg(Math.atan(g) * 2), n.aspect = o / a, n.zoom = i.zoom, n.near = Math.max(y - w * 3, y * 0.02), n.far = y + w * 6, n.position.copy(l.at).addScaledVector(p, y), n.lookAt(l.at);
    const { room: b } = l;
    return n.setViewOffset(o, a, o / 2 - (b.left + b.width / 2 + i.x), a / 2 - (b.top + b.height / 2 + i.y), o, a), n.updateProjectionMatrix(), n.updateMatrixWorld(), !0;
  }
}
const H4 = Math.cos(0.5);
function hf(e, t) {
  const n = new Uint16Array(t, e.corners[0], e.corners[1] * 3), i = new Float32Array(n.length);
  for (let g = 0; g < n.length; g++) i[g] = n[g] / 65535 * e.size;
  const r = new (e.wide ? Uint32Array : Uint16Array)(t, e.triangles[0], e.triangles[1] * 3), s = r.length / 3, o = new Float32Array(r.length), a = new Uint32Array(i.length / 3 + 1);
  for (let g = 0; g < s; g++) {
    const [y, w, b] = [r[g * 3] * 3, r[g * 3 + 1] * 3, r[g * 3 + 2] * 3], [v, k, S] = [i[w] - i[y], i[w + 1] - i[y + 1], i[w + 2] - i[y + 2]], [N, C, E] = [i[b] - i[y], i[b + 1] - i[y + 1], i[b + 2] - i[y + 2]], [A, T, V] = [k * E - S * C, S * N - v * E, v * C - k * N], F = Math.hypot(A, T, V) || 1;
    o[g * 3] = A / F, o[g * 3 + 1] = T / F, o[g * 3 + 2] = V / F;
    for (let $ = 0; $ < 3; $++) a[r[g * 3 + $] + 1]++;
  }
  for (let g = 1; g < a.length; g++) a[g] += a[g - 1];
  const [l, c] = [a.slice(), new Uint32Array(r.length)];
  for (let g = 0; g < r.length; g++) c[l[r[g]]++] = Math.floor(g / 3);
  const [u, d] = [new Float32Array(r.length * 3), new Float32Array(r.length * 3)];
  for (let g = 0; g < r.length; g++) {
    const [y, w] = [r[g], Math.floor(g / 3) * 3];
    let [b, v, k] = [0, 0, 0];
    for (let N = a[y]; N < a[y + 1]; N++) {
      const C = c[N] * 3;
      o[w] * o[C] + o[w + 1] * o[C + 1] + o[w + 2] * o[C + 2] < H4 && w !== C || (b += o[C], v += o[C + 1], k += o[C + 2]);
    }
    const S = Math.hypot(b, v, k) || 1;
    u.set(i.subarray(y * 3, y * 3 + 3), g * 3), d[g * 3] = b / S, d[g * 3 + 1] = v / S, d[g * 3 + 2] = k / S;
  }
  const f = new Ht();
  f.setAttribute("position", new ft(u, 3)), f.setAttribute("normal", new ft(d, 3));
  const m = new Ht();
  m.setAttribute("position", new ft(i, 3)), m.setIndex(new ft(r, 1));
  const p = Mm(m, 25);
  return { mesh: f, edges: new mn().setPositions(p), lines: p };
}
const io = 10726841, G4 = 16183780, pf = 1.15, Fr = 0.26, q4 = 6, K4 = 0.25, mf = new L(0, 0, 1), gf = 0.5, Y4 = { during: [], after: [] }, Os = 0.3, Oi = (e) => e.clone().multiplyScalar(vt() ? 0.45 : 0.62);
function X4(e) {
  if (!e) return new Pe(io);
  const t = new Pe(e);
  if (t.getHex() === Hl || t.getHex() === Mo) return t;
  const { h: n, s: i, l: r } = t.getHSL({ h: 0, s: 0, l: 0 });
  return (n < 0.11 || n > 0.97) && i > 0.45 && r > 0.15 ? new Pe(io) : t.lerp(new Pe(io), 0.55);
}
class Z4 {
  constructor(t, n, i) {
    this.told = t, this.numbers = n, this.root = new ye(), this.box = new Fe(), this.steps = [], this.film = [], this.shapes = /* @__PURE__ */ new Map(), this.bends = /* @__PURE__ */ new Map(), this.screws = /* @__PURE__ */ new Map(), this.marks = /* @__PURE__ */ new Map(), this.wires = [], this.glue = new Tg(new ki(1, 10, 8), new pn({ color: G4, roughness: 0.35 }), 1600), this.lines = /* @__PURE__ */ new Map(), this.gone = !1, this.real = !1, this.short = !1;
    for (const r of t.shapes) if (r.corners[0] + r.corners[1] * 6 > n.byteLength) throw new Error("the shapes are cut short");
    this.pieces = t.objects.map(({ shape: r, at: s, color: o, soft: a }) => {
      const { corners: l, size: c } = t.shapes[r], u = new Uint16Array(n, l[0], l[1] * 3), [d, f] = [[65535, 65535, 65535], [0, 0, 0]];
      for (let p = 0; p < u.length; p++)
        u[p] < d[p % 3] && (d[p % 3] = u[p]), u[p] > f[p % 3] && (f[p % 3] = u[p]);
      const m = pe(s);
      return { at: m, box: new Fe(pe(d).multiplyScalar(c / 65535).add(m), pe(f).multiplyScalar(c / 65535).add(m)), color: new Pe(o ?? un), calm: X4(o), soft: !!a, drawn: null };
    });
    for (const r of i) {
      const s = t.steps[r];
      if (!s || !("parts" in s)) continue;
      const { before: o } = s, a = s.parts.filter(({ objects: c }) => c.length);
      for (const { gives: c } of a) for (const { objects: u, springs: d } of c ?? []) for (const f of u) this.bends.set(f, d.map(E4));
      const l = {
        id: r,
        before: o,
        parts: a.map((c) => ({ part: c, way: new P4(c, this.around(c.objects).getSize(new L()).length() / 2) })),
        looks: s.looks.map((c, u) => this.placed(c, a, u, o)),
        first: !o.length,
        wires: s.wires ?? Y4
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
    if (n.some((u) => u.group === i && !Co.includes(u.kind))) return t;
    const s = n.filter((u) => !Co.includes(u.kind)).flatMap(({ objects: u }) => u), { min: o, max: a } = this.around(s.length ? s : r.length ? r : this.end), l = new Fe(pe(t.box[0]), pe(t.box[1])), c = l.getCenter(new L());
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
  /** The room that all of a step takes: what stands there, and the ways of what comes. */
  whereabouts(t) {
    const n = this.around(this.after(t));
    for (const i of t.looks) n.union(new Fe(pe(i.box[0]), pe(i.box[1])));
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
      }, s = (o, a) => O4(t, this.told.whole, r(o), a, a && this.short);
      this.lines.set(i, { slow: s(this.steps, !1), brisk: s(this.film, !0) });
    }
    return this.lines.get(i)[n ? "brisk" : "slow"];
  }
  /** For a video that somebody posts: orange for what moves is a help in the app, and there it's only a wrong color. So each piece has its own from the
   * start, when the design has any. One in nurb's automatic colors stays as it is. Before anything is made. */
  wearOwn() {
    const t = ({ box: r }) => {
      const { x: s, y: o, z: a } = r.getSize(new L());
      return s * o + o * a + a * s;
    }, [n, i] = this.end.reduce(([r, s], o) => {
      const [a, { color: l }] = [t(this.pieces[o]), this.told.objects[o]];
      return [r + a, s + (l && ![Hl, Mo, un].includes(new Pe(l).getHex()) ? a : 0)];
    }, [0, 0]);
    if (this.real = i > n * K4, this.real) for (const r of this.pieces) r.calm = r.color.clone();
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
        if (performance.now() - i > q4) {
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
  make(t) {
    const n = this.pieces[t];
    if (n.drawn || this.gone) return;
    const i = this.told.objects[t].shape, r = this.bends.has(t);
    let s = this.shapes.get(i);
    s || this.shapes.set(i, s = hf(this.told.shapes[i], this.numbers));
    const o = r ? hf(this.told.shapes[i], this.numbers) : s, a = new oe(o.mesh, new pn({ metalness: 0, roughness: 0.85, polygonOffset: !0, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    a.castShadow = a.receiveShadow = !0;
    const l = o.lines.length && !n.soft ? new bt(o.edges, new Gt({ linewidth: pf, toneMapped: !1 })) : null, c = new oe(s.mesh, new De({ transparent: !0, depthWrite: !1, toneMapped: !1, color: un, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    this.real && c.material.color.copy(n.color);
    const u = new oe(o.mesh, new De({ transparent: !0, depthWrite: !1, depthFunc: jf, toneMapped: !1, color: this.real ? n.color : un }));
    if (u.renderOrder = 1, a.add(u), l && a.add(l), a.matrixAutoUpdate = c.matrixAutoUpdate = !1, c.matrix.makeTranslation(n.at), r)
      for (const f of [a, l, u]) f && (f.frustumCulled = !1);
    this.root.add(a, c);
    const d = this.markOf(t);
    d && a.add(d), n.drawn = { mesh: a, line: l, ghost: c, through: u, mark: d, rest: r ? { mesh: o.mesh.attributes.position.array.slice(), lines: o.lines, shape: o, bent: 0 } : null };
  }
  /** Makes a wire, a round line along its points. */
  lead(t) {
    const { color: n, r: i, points: r } = this.told.wires[t], s = new Uf(r.map(pe)), o = new Pe(n), a = new oe(new Hf(s, Math.max(r.length - 1, 2), i, 8), new pn({ metalness: 0, roughness: 0.7, side: Nt }));
    a.castShadow = a.receiveShadow = !0, a.visible = !1, this.root.add(a), this.wires[t] = { mesh: a, color: o, calm: this.real ? o : o.clone().lerp(new Pe(io), 0.5), high: r.reduce((l, [, , c]) => l + c, 0) / r.length };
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
      const d = new qf(), [f, m] = [0.13, 0.62];
      (s === "hex" ? Array.from({ length: 6 }, (g, y) => [0.55 * Math.cos(y * Math.PI / 3), 0.55 * Math.sin(y * Math.PI / 3)]) : s === "slot" ? [[-m, -f], [m, -f], [m, f], [-m, f]] : [[-f, -m], [f, -m], [f, -f], [m, -f], [m, f], [f, f], [f, m], [-f, m], [-f, f], [-m, f], [-m, -f], [-f, -f]]).forEach(([g, y], w) => w ? d.lineTo(g, y) : d.moveTo(g, y)), this.marks.set(s, new Gf(d));
    }
    const { box: o, at: a } = this.pieces[t], l = o.getSize(new L()).toArray().filter((d, f) => Math.abs(i.getComponent(f)) < 0.7), c = Math.min(...l) / 2, u = new oe(this.marks.get(s), new De({ toneMapped: !1, side: Nt, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    return u.matrixAutoUpdate = !1, u.matrix.compose(o.getCenter(new L()).addScaledVector(i, r / 2 + c * 0.03).sub(a), new Tt().setFromUnitVectors(mf, i), new L(c, c, c)), u;
  }
  // ---- where everything is at a moment ----
  /** Puts everything where it is `t` seconds into a step. `was` is what the page showed before, which fades over. `crossed` is how
   * far the step's drawn picture has gone, 0 to 1: its new pieces were on that, so they are here at once. */
  pose(t, n, i, r, s) {
    const { phases: o } = this.timeline(t, i), a = new Set(t.before), l = /* @__PURE__ */ new Map();
    for (const w of o) for (const b of w.items) for (const v of b.part.objects) l.set(v, [b, w]);
    this.pieces.forEach((w, b) => {
      if (!w.drawn) return;
      const v = l.get(b);
      if (v) return this.move(b, v[0], n, i, v[1] === o[0] ? r : 0);
      let k = 0, S = Oi(w.calm);
      const N = w.calm.clone();
      if (a.has(b)) {
        k = !s || s.all.has(b) ? 1 : Wi(ne(n, 0, Fr)), s?.fresh.has(b) && !this.real && (S = new Pe(un).lerp(S, ne(n, 0, Fr)));
        for (const C of o) {
          const E = Math.min(ne(n, C.from + C.travel * 0.5, C.from + C.travel), 1 - ne(n, C.until - 0.1, C.until + 0.25));
          C.look.pale?.includes(b) && (k = Math.min(k, Ee.lerp(1, 0.16, E)));
          const A = C.items.find(({ part: T }) => T.aside?.includes(b));
          A && (k = Math.min(k, 1 - Math.min(ne(n, C.from, C.from + 0.3), 1 - ne(n, A.end, A.end + 0.3))));
        }
      } else s?.all.has(b) && (k = 1 - ne(n, 0, Fr));
      if (s?.own) {
        const C = a.has(b) ? ne(n, 0, Fr) : 0;
        N.lerp(w.color, 1 - C), S = Oi(N);
      }
      this.wear(b, { color: N, edge: S, alpha: k, veil: k < 0.996 });
    }), this.glueOn(o, n);
    const c = o.flatMap((w) => w.items), [u, d] = [Math.min(...c.map(({ start: w }) => w)), Math.max(...c.map(({ end: w }) => w)) + (i ? 0 : no)], f = i ? 0.2 : Os, [m, p] = [ne(n, 0, Math.min(f, u)), ne(n, d, d + f)], { during: g, after: y } = t.wires;
    this.laid((w) => {
      const b = g.includes(w) ? !s || s.wires.includes(w) ? 1 : m : s?.wires.includes(w) ? 1 - m : 0;
      return Ee.lerp(b, y.includes(w) ? 1 : 0, p);
    }, () => s?.own ? 1 - m : 0);
  }
  /** The finished thing, `t` seconds after it was: each piece gets its own color back, from the table up. */
  finish(t, n = null) {
    const i = new Set(this.end), r = Math.max(this.box.max.z - this.box.min.z, 1), s = (a) => It(ne(t, 0.35 + a * 0.8, 0.95 + a * 0.8)), o = this.told.laid ?? [];
    this.laid((a) => o.includes(a) ? !n || n.wires.includes(a) ? 1 : ne(t, 0, Os) : n?.wires.includes(a) ? 1 - ne(t, 0, Os) : 0, (a) => s((a - this.box.min.z) / r)), this.pieces.forEach((a, l) => {
      if (!a.drawn) return;
      const c = (a.box.min.z / 2 + a.box.max.z / 2 - this.box.min.z) / r, u = a.calm.clone().lerp(a.color, s(c));
      this.wear(l, { color: u, edge: Oi(u), alpha: i.has(l) ? 1 : 0, veil: !1 });
    }), this.glue.count = 0;
  }
  move(t, { part: n, way: i, legs: r, shown: s, start: o, end: a }, l, c, u) {
    const d = this.pieces[t], { mesh: f } = d.drawn, m = n.kind === "there", p = Math.max(Wi(u), m ? It(ne(l, s, s + gf)) : Wi(ne(l, s, s + 0.24))), { off: g, turn: y, give: w } = i.pose(N4(r, l - o, i.long)), b = m ? ne(l, s + gf, a + 0.2) : c ? ne(l, a, a + 0.2) : ne(l, a + no, a + no + a0), v = this.real ? d.color : new Pe(un);
    this.wear(t, { color: v.clone().lerp(d.calm, b), edge: this.real ? Oi(v) : Oi(v).lerp(v, b), alpha: p, veil: !1, heavy: b > 0.5 && !this.real, through: 0.35 * (1 - b) * p, ghost: i.long ? p * (1 - ne(ne(l, o, a), 0.55, 0.95)) * (vt() ? 0.26 : 0.2) : 0 }), f.matrix.makeTranslation(d.at), f.matrix.premultiply(new lt().makeTranslation(i.about.clone().negate())), f.matrix.premultiply(new lt().makeRotationFromQuaternion(y)), f.matrix.premultiply(new lt().makeTranslation(i.about.clone().add(g)));
    for (const { objects: k } of n.gives ?? []) for (const S of k) this.bend(S, w);
  }
  wear(t, { color: n, edge: i, alpha: r, veil: s, heavy: o = !1, through: a = 0, ghost: l = 0 }) {
    const { at: c, drawn: u } = this.pieces[t], { mesh: d, line: f, mark: m, ghost: p, through: g } = u;
    if (d.visible = r > 4e-3, p.visible = l > 0.01, !d.visible) return;
    d.matrix.makeTranslation(c);
    const y = r < 0.996 || a > 0.01;
    for (const w of [d.material, f?.material])
      w && (w.opacity = r, w.transparent !== y && (w.transparent = y, w.needsUpdate = !0), w.depthWrite = !s);
    d.material.color.copy(n), d.renderOrder = s ? 0.5 : y ? 2 : 0, d.castShadow = r > 0.6, f && (f.renderOrder = d.renderOrder, f.material.color.copy(i), f.material.linewidth = o ? 2 : pf), g.visible = a > 0.01, g.material.opacity = a, p.material.opacity = l, m && (m.visible = r > 0.5, m.material.color.copy(i).multiplyScalar(0.6));
  }
  /** Draws a piece with its springs pushed back. */
  bend(t, n) {
    const { at: i, drawn: r } = this.pieces[t], [s, o] = [r?.rest, this.bends.get(t)];
    if (!s || !o || s.bent === n) return;
    s.bent = n;
    const a = new L(), l = (u, d) => {
      for (let f = 0; f < u.length; f += 3)
        D4(a.set(u[f], u[f + 1], u[f + 2]).add(i), o, n).sub(i), d[f] = a.x, d[f + 1] = a.y, d[f + 2] = a.z;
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
        const f = u / d.length * 0.7, m = o * Wi(ne(ne(n, ...r), f, f + 0.3)), p = ne(n, l - 0.35, l), g = m * (1 + 0.9 * p);
        m > 0 && p < 1 && i < 1600 && this.glue.setMatrixAt(i++, new lt().compose(pe(c), new Tt().setFromUnitVectors(mf, this.faces(a, pe(c))), new L(g, g, m * 0.1 * (1 - 0.8 * p))));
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
    this.wires.forEach(({ mesh: t }) => {
      t.geometry.dispose(), t.material.dispose();
    }), this.glue.geometry.dispose(), this.glue.material.dispose(), this.glue.dispose(), this.root.clear(), this.root.removeFromParent();
  }
}
function TA(e, t, n) {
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
const l0 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Fi = 0.1, Q4 = 0.5, yf = [0.9, 0.94], J4 = 0.96, Fs = (e, [t, n, i]) => {
  const [r, s] = [e.width * Math.exp(i), e.height * Math.exp(i)];
  return { left: t - r / 2, top: n - s / 2, width: r, height: s };
};
async function e6(e, t, n, i) {
  const r = [t.left + t.width / 2, t.top + t.height / 2], s = Math.ceil(e / Fi) + 1, o = [];
  for (let g = 0; g < s; g++) {
    let y = o[g - 1] ?? [...r, 0];
    for (let w = 0; w < (g ? 2 : 5); w++) {
      const b = n(Math.min(g * Fi, e), Fs(t, y)), v = Math.log(Math.min(t.width * yf[0] / b.width, t.height * yf[1] / b.height));
      if (!Number.isFinite(v)) break;
      const k = Math.exp(v);
      y = [r[0] + (y[0] - b.left - b.width / 2) * k, r[1] + (y[1] - b.top - b.height / 2) * k, y[2] + v];
    }
    o.push(y), g % 8 === 7 && await i();
  }
  const a = Math.round(Q4 / Fi), l = (g) => Array.from({ length: a * 2 + 1 }, (y, w) => Math.max(0, Math.min(s - 1, g + w - a))), c = o.map((g, y) => Math.min(...l(y).map((w) => o[w][2]))), u = l(0).map((g, y) => 1 + Math.cos((y - a) / (a + 1) * Math.PI)), d = u.reduce((g, y) => g + y, 0), f = o.map((g, y) => {
    const w = l(y), b = (N) => w.reduce((C, E, A) => C + N(E) * u[A], 0) / d, v = b((N) => c[N]), [k, S] = [0, 1].map((N) => r[N] + b((C) => (o[C][N] - r[N]) / Math.exp(o[C][2])) * Math.exp(v));
    return [k, S, v];
  }), m = [];
  for (let g = 0; g < s; g++) {
    const y = n(Math.min(g * Fi, e), Fs(t, f[g])), [w, b] = [r[0], r[1]];
    m.push(Math.max(0, Math.log(Math.max(2 * Math.max(w - y.left, y.left + y.width - w) / (t.width * J4), 2 * Math.max(b - y.top, y.top + y.height - b) / t.height)) || 0)), g % 8 === 7 && await i();
  }
  const p = m.map((g, y) => Math.max(...l(y).map((w) => m[w])));
  return p.forEach((g, y) => {
    const w = l(y).reduce((S, N, C) => S + p[N] * u[C], 0) / d, [b, v, k] = f[y];
    f[y] = [r[0] + (b - r[0]) * Math.exp(-w), r[1] + (v - r[1]) * Math.exp(-w), k - w];
  }), (g) => {
    const y = Math.min(Math.max(g / Fi, 0), s - 1), [w, b] = [f[Math.floor(y)], f[Math.ceil(y)]];
    return Fs(t, w.map((v, k) => v + (b[k] - v) * (y % 1)));
  };
}
const hn = 30, ri = (e) => Uint8Array.from(e, (t) => t.charCodeAt(0)), $t = (...e) => e.flatMap((t) => [t >> 8 & 255, t & 255]), Le = (...e) => e.flatMap((t) => [t >>> 24, t >> 16 & 255, t >> 8 & 255, t & 255]), En = (e) => new Array(e).fill(0), xf = Le(65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824);
function ve(e, ...t) {
  const n = t.reduce((s, o) => s + o.length, 8), i = new Uint8Array(n);
  i.set(Le(n)), i.set(ri(e), 4);
  let r = 8;
  for (const s of t)
    i.set(s, r), r += s.length;
  return i;
}
function t6(e, t, n, i, r, s) {
  const o = r.length, a = ve("avcC", [1, n[1], n[2], n[3], 255, 225, ...$t(n.length)], n, [1, ...$t(i.length)], i, n[1] === 100 ? [253, 248, 248, 0] : []), l = ve("avc1", En(6), $t(1), En(16), $t(e, t), Le(4718592, 4718592, 0), $t(1), En(32), $t(24, 65535), a, ve("colr", ri("nclx"), $t(1, 1, 1), [0])), c = (p) => ve("stbl", ve("stsd", Le(0, 1), l), ve("stts", Le(0, 1, o, 1)), ve("stss", Le(0, s.length, ...s)), ve("stsc", Le(0, 1, 1, o, 1)), ve("stsz", Le(0, 0, o, ...r)), ve("stco", Le(0, 1, p))), u = (p) => ve(
    "moov",
    ve("mvhd", Le(0, 0, 0, hn, o, 65536), $t(256), En(10), xf, En(24), Le(2)),
    ve(
      "trak",
      ve("tkhd", Le(3, 0, 0, 1, 0, o), En(16), xf, Le(e * 65536, t * 65536)),
      ve(
        "mdia",
        ve("mdhd", Le(0, 0, 0, hn, o), $t(21956, 0)),
        ve("hdlr", Le(0, 0), ri("vide"), En(13)),
        ve("minf", ve("vmhd", Le(1, 0, 0)), ve("dinf", ve("dref", Le(0, 1), ve("url ", Le(1)))), c(p))
      )
    )
  ), d = ve("ftyp", ri("isom"), Le(512), ri("isomiso2avc1mp41")), f = d.length + u(0).length + 8, m = new Uint8Array(f);
  return m.set(d), m.set(u(f), d.length), m.set(Le(r.reduce((p, g) => p + g, 8)), f - 8), m.set(ri("mdat"), f - 4), m;
}
function n6(e) {
  const t = (r) => e[r] << 8 | e[r + 1], n = e.slice(8, 8 + t(6)), i = 8 + n.length;
  if ((e[5] & 31) !== 1 || e[i] !== 1) throw new Error("the video has more than one set of parameters");
  return [n, e.slice(i + 3, i + 3 + t(i + 1))];
}
function i6(e) {
  const t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [];
  let i = !1;
  for (let s = 0; s < e.length; ) {
    const o = s + 4 + t.getUint32(s), a = e[s + 4] & 31;
    (a === 1 || a === 5) && n.push(e.subarray(s, o)), i ||= a === 5, s = o;
  }
  const r = new Uint8Array(n.reduce((s, o) => s + o.length, 0));
  return n.reduce((s, o) => (r.set(o, s), s + o.length), 0), { data: r, key: i };
}
const [c0, oi, La] = [30, 1.1, 4.2], r6 = 1.15, o6 = 0.9, wf = 28;
function s6(e, t = c0 - oi - La) {
  const n = (l) => l.reduce((c, u) => c + u, 0), i = e.map((l) => l / r6);
  if (n(i) <= t) return i;
  const r = Math.min(o6, t / e.length * 0.8), s = (l) => i.map((c) => Math.min(c, Math.max(r, l * c ** 0.6)));
  let [o, a] = [0, 100];
  for (let l = 0; l < 40; l++) {
    const c = (o + a) / 2;
    n(s(c)) > t ? a = c : o = c;
  }
  return s(o);
}
function a6(e) {
  const t = e.parts.map(({ part: o }) => o).filter(({ kind: o }) => !Co.includes(o)), n = t.filter(({ kind: o }) => o !== "stick"), i = [...new Set((n.length ? n : t).map(({ name: o }) => o.split(/[,(]/)[0].trim()))].filter((o) => o && o.length <= wf && !/^Piece [A-Z]{1,2}$/.test(o)), r = i.join(" and ");
  return (i.length > 2 ? "" : r.length > wf ? i[0] : r).replace(/^./, (o) => o.toUpperCase());
}
const Ra = {
  wide: { w: 960, h: 540, room: { left: 0, top: 78, width: 960, height: 410 }, words: [44, 60], letters: 30, mark: { size: 15, low: 512, right: !0 } },
  // A phone's own buttons lie over the top 120 and the bottom 170.
  upright: { w: 540, h: 960, room: { left: 0, top: 186, width: 540, height: 580 }, words: [36, 160], letters: 40, mark: { size: 20, low: 806, right: !1 } },
  square: { w: 540, h: 540, room: { left: 0, top: 72, width: 540, height: 408 }, words: [32, 52], letters: 27, mark: { size: 15, low: 514, right: !0 } }
}, u0 = { 1080: 4e6, 720: 2e6 }, l6 = 5e5, c6 = "avc1.640028", u6 = 4, Va = 0.15, d6 = 'Satoshi, "Instrument Sans", system-ui, sans-serif', d0 = (e, t, n, i = !1) => ({ codec: c6, width: Ra[e].w * t / 540, height: Ra[e].h * t / 540, bitrate: n, framerate: hn, latencyMode: i ? "realtime" : "quality", avc: { format: "avc" } });
async function CA() {
  return typeof VideoEncoder > "u" ? !1 : (typeof MediaRecorder > "u" ? document.createElement("video").canPlayType("video/mp4") : MediaRecorder.isTypeSupported("video/mp4"), VideoEncoder.isConfigSupported(d0("upright", 1080, u0[1080])).then(({ supported: e }) => !!e, () => !1));
}
const bf = (e) => Math.round(e * 1e6 / hn), Ia = () => new Promise((e) => {
  const { port1: t, port2: n } = new MessageChannel();
  t.onmessage = () => {
    t.close(), e();
  }, n.postMessage(0);
});
async function f6(e, t, n, { shape: i, title: r, made: s, size: o = 1080, most: a, signal: l, progress: c }) {
  const u = o / 540, { w: d, h: f, room: m, words: p, letters: g, mark: y } = Ra[i], w = new Z4(e, t, n);
  w.wearOwn();
  const b = document.createElement("div");
  b.style.cssText = `position:fixed;left:-9999px;top:0;width:${d}px;height:${f}px`;
  let v = null, k = !1;
  const S = () => {
    v?.dispose(), w.dispose(), b.remove();
  };
  try {
    const N = () => w.film.map((X) => w.timeline(X, !0).seconds);
    N().reduce((X, le) => X + le, 0) / (c0 - oi - La) > 1.6 && w.shorten(), await w.prepare([.../* @__PURE__ */ new Set([...w.needs(), ...w.film.flatMap((X) => w.needs(X))])]), l?.throwIfAborted(), document.body.append(b);
    const C = v = new U4(b, () => b, w, { state: () => {
    }, film: () => {
    }, lost: () => k = !0 }, a ? 2 : u);
    await Ia(), l?.throwIfAborted();
    const E = s6(N()), A = E.reduce((X, le) => [...X, X[X.length - 1] + le], [oi]), T = A[E.length], V = T + La, { marks: F, end: $ } = C.film, ue = (X) => X < oi ? -1 : X >= T ? E.length : A.findIndex((le, be) => X >= le && X < A[be + 1]), ae = (X) => {
      const le = ue(X);
      return le < 0 ? X : le >= E.length ? $ + X - T : F[le] + (X - A[le]) / E[le] * ((F[le + 1] ?? $) - F[le]) * 0.99999;
    }, B = w.film.map(a6), U = getComputedStyle(document.documentElement), _ = (X, le, be) => U.getPropertyValue(`--color-${X}`).trim() || (vt() ? be : le), [Q, ie, Be] = [a ? vt() ? "#141a22" : "#e5f0fb" : _("stage", "#e5f0fb", "#0e1218"), _("ink", "#121821", "#edf1f6"), _("on-stage-muted", "#556174", "#8f9bad")], Ae = new Image();
    Ae.src = `data:image/svg+xml,${encodeURIComponent(l0.replace('fill="#121821"', `fill="${ie}"`))}`, await Promise.all([Ae.decode(), document.fonts.load("700 30px Satoshi"), document.fonts.load('500 15px "Instrument Sans"')]);
    const Dt = await e6(V, m, (X, le) => (c?.(X / V * Va), C.still(ae(X), le, !1), C.reach()), async () => {
      await Ia(), l?.throwIfAborted();
    }), Lt = document.createElement("canvas");
    Lt.width = d * u, Lt.height = f * u;
    const he = Lt.getContext("2d", { alpha: !1 }), it = (X, le, be = 0) => {
      !X || le <= 0 || (he.globalAlpha = le, he.fillStyle = ie, he.font = `700 ${g}px ${d6}`, he.fillText(X, p[0], p[1] + be, d - p[0] * 2), he.globalAlpha = 1);
    };
    return { canvas: Lt, seconds: V, draw: (X, le = s) => {
      if (C.still(ae(X), Dt(X)), k) throw new Error("the graphics chip was taken away");
      he.setTransform(u, 0, 0, u, 0, 0), he.fillStyle = Q, he.fillRect(0, 0, d, f), he.drawImage(C.canvas, 0, 0, d, f);
      const be = ue(X);
      if (be < 0) it(r, 1 - ne(X, oi - 0.2, oi));
      else if (be < E.length) {
        const bn = B[be - 1] === B[be] ? 1 : It(ne(X, A[be] + 0.05, A[be] + 0.3));
        it(B[be], Math.min(bn, B[be + 1] === B[be] ? 1 : 1 - ne(X, A[be + 1] - 0.12, A[be + 1])), (1 - bn) * 8);
      } else it(r, It(ne(X, T + 0.5, T + 0.95)));
      if (!le || be < E.length) return;
      const xn = "Made with";
      he.globalAlpha = It(ne(X, T + 1.1, T + 1.6)), he.font = `500 ${y.size}px "Instrument Sans", system-ui, sans-serif`, he.fillStyle = Be;
      const [je, tn] = [y.size * 4.8, y.size * 0.55], Bt = he.measureText(xn).width + tn + je, wn = y.right ? d - p[0] - Bt : p[0];
      he.fillText(xn, wn, y.low), he.drawImage(Ae, wn + Bt - je, y.low - je * 0.2, je, je * 46 / 166), he.globalAlpha = 1;
    }, says: B, reach: () => C.reach(), dispose: S };
  } catch (N) {
    throw S(), N;
  }
}
async function PA(e, t, n, i) {
  const { signal: r, progress: s, shape: o, size: a = 1080, most: l } = i, c = await f6(e, t, n, i), u = Math.round(c.seconds * hn), d = async (f, m) => {
    const p = [], g = [];
    let y = null, w = null, b = !1;
    const v = new VideoEncoder({
      output: (S, N) => {
        try {
          const C = N?.decoderConfig?.description;
          C && (y ??= n6(ArrayBuffer.isView(C) ? new Uint8Array(C.buffer, C.byteOffset, C.byteLength) : new Uint8Array(C))), b ||= Math.round(S.timestamp * hn / 1e6) !== p.length;
          const E = new Uint8Array(S.byteLength);
          S.copyTo(E);
          const { data: A, key: T } = i6(E);
          p.push(A), T && g.push(p.length);
        } catch (C) {
          w ??= C;
        }
      },
      error: (S) => {
        w ??= S;
      }
    });
    try {
      v.configure(d0(o, a, f, m));
      for (let S = 0; S < u; S++) {
        c.draw(S / hn);
        const N = new VideoFrame(c.canvas, { timestamp: bf(S), duration: bf(1) });
        v.encode(N, { keyFrame: S % (hn * (l ? 10 : 2)) === 0 }), N.close();
        do
          if (await Ia(), r?.throwIfAborted(), w) throw w;
        while (v.encodeQueueSize > u6);
        s?.(Va + (1 - Va) * (S + 1) / u);
      }
      if (await v.flush(), w) throw w;
      if (!y || p.length !== u) throw new Error(`the encoder gave ${p.length} of ${u} pictures${y ? "" : " and no parameters"}`);
    } finally {
      v.state !== "closed" && v.close();
    }
    if (b) return null;
    const k = t6(c.canvas.width, c.canvas.height, ...y, p.map((S) => S.length), g);
    return new Blob([k, ...p], { type: "video/mp4" });
  };
  try {
    let f = l ? l6 : u0[a];
    for (let m = 0; m < 4; m++) {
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
const h6 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function p6(e, t) {
  return `${qp(e, t)} ${t ?? "mm"}`;
}
function m6(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function NA({ stats: e, unit: t, building: n, now: i, room: r, line: s, onChooseJoint: o }) {
  if (!e?.size_mm) return s ? /* @__PURE__ */ h("div", { className: "chrome border-b border-line px-3.5 py-2", children: s }) : null;
  const a = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ M("div", { className: "chrome flex flex-col gap-0.5 border-b border-line px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ h(vf, { label: "Finished", size: e.finished_bbox, unit: t }) : null,
    s ?? /* @__PURE__ */ h(vf, { label: e.finished_bbox ? "With fins" : void 0, size: i ?? e.size_mm, unit: t, fading: n }),
    r ? /* @__PURE__ */ h("span", { className: "text-xs leading-4", title: r.title, children: r.text }) : null,
    a ? /* @__PURE__ */ M("span", { className: "text-caption", children: [
      "Prints in ",
      a,
      " pieces",
      e.joint ? `, ${h6[e.joint]}` : null
    ] }) : null,
    a && e.joint && o ? /* @__PURE__ */ h(Re, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: o, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ M("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        m6(e.meshes)
      ] })
    ) : null
  ] });
}
function vf({ label: e, size: t, unit: n, fading: i }) {
  return /* @__PURE__ */ M("span", { className: G("text-caption transition-opacity", i && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ h("span", { className: "mono-value font-normal", children: p6(t, n) })
  ] });
}
const f0 = $a(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const c = I(null);
  return $f(l, () => c.current), zm(c, t, !0, { align: i, above: !0, gap: r }), typeof document > "u" ? null : Ha(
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
}), h0 = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], p0 = "nurb.exportFormat";
function g6() {
  try {
    const e = localStorage.getItem(p0);
    if (h0.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function EA({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = O(g6), [c, u] = O(!1), [d, f] = O(null), [m, p] = O(null), g = I(null), y = I(null), w = I(null), b = I(null), v = I(0);
  $f(e, () => ({
    open: () => {
      u(!0), requestAnimationFrame(() => w.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = I({ partId: t, revision: r, runId: s });
  z(() => {
    const E = k.current;
    E.partId === t && Object.is(E.revision, r) && Object.is(E.runId, s) || (k.current = { partId: t, revision: r, runId: s }, v.current += 1, f(null), p(null));
  }, [t, r, s]), z(() => {
    if (!c) return;
    const E = (T) => {
      const V = T.target;
      g.current?.contains(V) || b.current?.contains(V) || u(!1);
    }, A = (T) => {
      if (T.key === "Escape") {
        u(!1), y.current?.focus();
        return;
      }
      if (T.key !== "ArrowDown" && T.key !== "ArrowUp") return;
      const V = Array.from(w.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (V.length === 0) return;
      T.preventDefault();
      const F = T.key === "ArrowDown" ? 1 : -1, $ = V.indexOf(document.activeElement), ue = $ === -1 ? F === 1 ? 0 : V.length - 1 : ($ + F + V.length) % V.length;
      V[ue].focus();
    };
    return document.addEventListener("pointerdown", E), document.addEventListener("keydown", A), () => {
      document.removeEventListener("pointerdown", E), document.removeEventListener("keydown", A);
    };
  }, [c]);
  const S = async (E, A) => {
    const T = ++v.current;
    f(E), p(null);
    try {
      await A(), T === v.current && u(!1);
    } catch (V) {
      if (T !== v.current) return;
      p(V instanceof Error ? V.message : "The download did not finish."), u(!0);
    } finally {
      T === v.current && f(null);
    }
  }, N = (E) => S(E, () => n(E)), C = (E) => {
    l(E);
    try {
      localStorage.setItem(p0, E);
    } catch {
    }
    N(E);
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
            o ? S("slicer", o.open) : N(a);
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
          onClick: () => u((E) => !E),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ M(
      f0,
      {
        ref: b,
        anchor: y,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ M("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ h("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ h("span", { className: "text-caption text-muted", children: Fl(r) }) : null
          ] }),
          m ? /* @__PURE__ */ M("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ h("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ h("p", { className: "mt-0.5", children: m })
          ] }) : null,
          /* @__PURE__ */ M(
            "div",
            {
              ref: w,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                h0.map((E) => {
                  const A = d === E.format, T = !o && a === E.format;
                  return /* @__PURE__ */ M(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: d !== null,
                      "aria-current": T || void 0,
                      onClick: () => C(E.format),
                      className: G(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        T && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ M("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ h("span", { className: "text-label text-ink", children: E.format.toUpperCase() }),
                          T ? /* @__PURE__ */ h(ee, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          A ? /* @__PURE__ */ M("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ h("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : E.recommended ? /* @__PURE__ */ h("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ h("span", { className: "text-xs leading-4 text-ink-soft", children: E.caption })
                      ]
                    },
                    E.format
                  );
                }),
                /* @__PURE__ */ M(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: d !== null,
                    onClick: () => {
                      N("gif");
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
function DA({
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
  const c = I(null);
  return z(() => {
    const u = (f) => {
      const m = f.target;
      c.current?.contains(m) || a.current?.contains(m) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u), document.removeEventListener("keydown", d);
    };
  }, [l, a]), /* @__PURE__ */ M(
    f0,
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
                /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: d ? /* @__PURE__ */ h(ee, { name: "check" }) : null }),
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
              /* @__PURE__ */ h("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ h(ee, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function m0({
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
const kf = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Zn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", zr = "text-caption text-muted";
function LA({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const a = Jf(), [l, c] = O("catalog"), [u, d] = O(""), [f, m] = O(null), [p, g] = O(""), [y, w] = O("256"), [b, v] = O("256"), [k, S] = O("256"), [N, C] = O(""), [E, A] = O(""), [T, V] = O(null);
  z(() => {
    const B = (U) => {
      U.key === "Escape" && o();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [o]);
  const F = Pt(() => {
    const B = u.trim().toLowerCase(), U = B ? e.filter(
      (ie) => ie.label.toLowerCase().includes(B) || ie.brand.toLowerCase().includes(B) || kf(ie.bed).toLowerCase().includes(B)
    ) : e, _ = [], Q = /* @__PURE__ */ new Map();
    for (const ie of U)
      Q.has(ie.brand) || (Q.set(ie.brand, []), _.push(ie.brand)), Q.get(ie.brand).push(ie);
    return _.map((ie) => ({ brand: ie, rows: Q.get(ie) }));
  }, [e, u]), $ = (B) => {
    B && !p.trim() && g(B.trim()), V(null), c("custom");
  }, ue = () => {
    if (!s) return;
    const B = p.trim();
    if (!B) {
      V("Give this printer a name.");
      return;
    }
    const U = [Number(y), Number(b), Number(k)];
    if (U.some((_) => !Number.isFinite(_) || _ < 10 || _ > 2e3)) {
      V("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    V(null), s({
      label: B,
      bed: [U[0], U[1], U[2]],
      ...N.trim() ? { slicer: N.trim() } : {},
      ...E ? { slicer_app: E } : {}
    });
  }, ae = T || i;
  return Ha(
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
                m0,
                {
                  label: "Add a printer",
                  inset: 14,
                  trailing: /* @__PURE__ */ h(Wo, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
                }
              ),
              /* @__PURE__ */ M("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
                /* @__PURE__ */ M("div", { className: "flex items-center justify-between gap-3", children: [
                  /* @__PURE__ */ h("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: l === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                  s ? /* @__PURE__ */ h(
                    ba,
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
              l === "catalog" ? /* @__PURE__ */ M(q, { children: [
                /* @__PURE__ */ h("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: F.length === 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                  /* @__PURE__ */ h("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                  s ? /* @__PURE__ */ M(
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
                        onClick: () => m(U.name),
                        className: G(
                          "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                          _ ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                        ),
                        children: [
                          /* @__PURE__ */ h("span", { className: "flex size-3 shrink-0 items-center justify-center", children: _ ? /* @__PURE__ */ h(ee, { name: "check" }) : null }),
                          /* @__PURE__ */ h("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: U.label }),
                          /* @__PURE__ */ h("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: kf(U.bed) })
                        ]
                      },
                      U.name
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
              ] }) : /* @__PURE__ */ M(
                "form",
                {
                  className: "flex min-h-0 flex-1 flex-col",
                  onSubmit: (B) => {
                    B.preventDefault(), ue();
                  },
                  children: [
                    /* @__PURE__ */ M("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                      /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: zr, children: "Printer name" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "custom-printer-name",
                            className: Zn,
                            placeholder: "e.g. Custom CoreXY 270",
                            value: p,
                            onChange: (B) => g(B.target.value),
                            autoFocus: !0
                          }
                        )
                      ] }),
                      /* @__PURE__ */ M("div", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: zr, children: "Build volume (mm)" }),
                        /* @__PURE__ */ M("div", { className: "grid grid-cols-3 gap-2.5", children: [
                          /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                            /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: "Width (X)" }),
                            /* @__PURE__ */ h(
                              "input",
                              {
                                name: "bed-x",
                                inputMode: "decimal",
                                className: `${Zn} font-mono tabular-nums`,
                                value: y,
                                onChange: (B) => w(B.target.value)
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
                                className: `${Zn} font-mono tabular-nums`,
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
                                className: `${Zn} font-mono tabular-nums`,
                                value: k,
                                onChange: (B) => S(B.target.value)
                              }
                            )
                          ] })
                        ] })
                      ] }),
                      t && t.length > 0 ? /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: zr, children: "Preferred slicer" }),
                        /* @__PURE__ */ M(
                          "select",
                          {
                            name: "slicer-app",
                            className: Zn,
                            value: E,
                            onChange: (B) => A(B.target.value),
                            children: [
                              /* @__PURE__ */ h("option", { value: "", children: "Automatic" }),
                              t.map((B) => /* @__PURE__ */ h("option", { value: B.name, children: B.label }, B.name))
                            ]
                          }
                        )
                      ] }) : null,
                      /* @__PURE__ */ M("label", { className: "flex flex-col gap-1", children: [
                        /* @__PURE__ */ h("span", { className: zr, children: "Slicer machine profile (optional)" }),
                        /* @__PURE__ */ h(
                          "input",
                          {
                            name: "slicer-profile",
                            className: Zn,
                            placeholder: "e.g. Voron 2.4 300",
                            value: N,
                            onChange: (B) => C(B.target.value)
                          }
                        ),
                        /* @__PURE__ */ h("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                      ] })
                    ] }),
                    ae ? /* @__PURE__ */ h("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ae }) : null,
                    /* @__PURE__ */ M("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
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
function y6(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -x6(e));
  return { lo: Mf(Math.floor(n / r) * r, r), hi: Mf(Math.ceil(i / r) * r, r), step: r };
}
function RA(e, t) {
  const n = y6(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function g0(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
const Oa = 25.4;
function ro(e, t) {
  const [, n, i, r] = /^\s*(-?)\s*(.*?)\s*(mm|inches|inch|in|"|″|”)?\s*$/i.exec(e) ?? [], [, s, o, a] = /^(?:(\d+)[-\s]+)?(\d+)\s*\/\s*(\d+)$/.exec(i ?? "") ?? [], l = a ? Number(s ?? 0) + Number(o) / Number(a) : /^[\d.,]+$/.test(i ?? "") ? g0(i) : NaN;
  return (n ? -1 : 1) * l * ((r ? r.toLowerCase() === "mm" : t === "mm") ? 1 : Oa);
}
function rc(e) {
  const { unit: t, mm: n, kind: i } = e;
  if (!t || !n || typeof e.default != "number" || i === "int" && (t === "mm" || n === 1)) return null;
  const r = Math.abs(e.default * n) < Oa, s = i === "int" ? 1 : (t === "mm" ? 1 : Oa / (r ? 64 : 16)) / n, o = (l) => +l.toFixed(6), a = (l) => t === "in" ? Oo(l * n, !0) : String(+(l * n).toFixed(2));
  return {
    unit: t,
    step: s,
    text: a,
    same: (l, c) => l.replace(/\s*(mm|inches|inch|in|"|″|”)\s*$/i, "").trim() === a(c) && ro(l, t) === ro(a(c), t),
    read: (l) => {
      const c = o(ro(l, t) / n);
      return i === "int" && !Number.isInteger(c) ? NaN : c;
    },
    snap: (l) => o(Math.round(l / s) * s)
  };
}
function VA(e, t) {
  const n = rc(e);
  if (n) return n.read(t);
  const i = g0(t);
  return Number.isFinite(i) || x0(e) || w0(e) !== "mm" || !/(in|inch|inches|"|″|”)\s*$/i.test(t) ? i : +ro(t, "mm").toFixed(6);
}
function IA(e, t) {
  const n = e && rc(e);
  return n && typeof t == "number" ? `${n.text(t)} ${n.unit}` : null;
}
function x6(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Mf(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const w6 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function y0(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : w6.has(e.kind);
}
function OA(e, t) {
  const n = {};
  for (const i of e) {
    if (!y0(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function FA(e, t, n, i) {
  const r = e.filter(y0), s = n.filter((a) => r.every((l) => (t[l.name] ?? l.default) === (a.values[l.name] ?? l.default))), o = r.every((a) => (t[a.name] ?? a.default) === a.default);
  return s.find((a) => a.name === i) ?? (o ? null : s[0]) ?? null;
}
const b6 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle|mm|deg|degrees)$/, x0 = (e) => e.kind === "int" && !b6.test(e.name);
function zA(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
const v6 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, k6 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, M6 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function w0(e) {
  const t = rc(e);
  if (t) return t.unit;
  const n = e.name.slice(e.name.indexOf(".") + 1).toLowerCase();
  return M6.test(n) || n.endsWith("_mm") ? "mm" : v6.test(n) ? "°" : k6.test(n) ? "" : "mm";
}
const BA = (e) => (e.kind === "int" || e.kind === "float") && typeof e.default == "number" && !x0(e) && ["mm", "in"].includes(w0(e)), S6 = (e) => e.kind === "int" || e.kind === "float" ? e.name.replace(/_(mm|deg|degrees)$/, "") : e.name, $A = (e) => dt(S6(e)), A6 = [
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
function b0(e) {
  const [t, n, i] = [1, 3, 5].map((a) => {
    const l = parseInt(e.slice(a, a + 2), 16) / 255;
    return l <= 0.04045 ? l / 12.92 : ((l + 0.055) / 1.055) ** 2.4;
  }), r = Math.cbrt(0.4122214708 * t + 0.5363325363 * n + 0.0514459929 * i), s = Math.cbrt(0.2119034982 * t + 0.6806995451 * n + 0.1073969566 * i), o = Math.cbrt(0.0883024619 * t + 0.2817188376 * n + 0.6299787005 * i);
  return [0.2104542553 * r + 0.793617785 * s - 0.0040720468 * o, 1.9779984951 * r - 2.428592205 * s + 0.4505937099 * o, 0.0259040371 * r + 0.7827717662 * s - 0.808675766 * o];
}
const T6 = A6.map(([e, t]) => ({ name: e, at: b0(t) }));
function jA(e) {
  const t = /^#[0-9a-f]{3}$/i.test(e) ? `#${[...e.slice(1)].map((r) => r + r).join("")}` : e;
  if (!/^#[0-9a-f]{6}$/i.test(t)) return e;
  const n = b0(t), i = (r) => Math.hypot(...r.map((s, o) => s - n[o]));
  return T6.reduce((r, s) => i(s.at) < i(r.at) ? s : r).name;
}
const C6 = "" + new URL("nurb-lockup.svg", import.meta.url).href, P6 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, N6 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, E6 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, D6 = "" + new URL("favicon.svg", import.meta.url).href, L6 = "" + new URL("auth-plane.svg", import.meta.url).href, R6 = "" + new URL("ghost-bracket.svg", import.meta.url).href, V6 = "" + new URL("404-squiggle.svg", import.meta.url).href, oc = { lockup: C6, mark: P6, markOutline: N6, markSmall: E6, favicon: D6, authPlane: L6, ghostBracket: R6, squiggle: V6 }, sc = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), zi = 240, Br = 148;
function cn(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function v0({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((T) => T > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((T) => T / s), c = [
    cn(0, 0, 0),
    cn(o, 0, 0),
    cn(o, a, 0),
    cn(0, a, 0),
    cn(0, 0, l),
    cn(o, 0, l),
    cn(o, a, l),
    cn(0, a, l)
  ], u = c.map((T) => T[0]), d = c.map((T) => T[1]), f = Math.min(...u), m = Math.max(...u), p = Math.min(...d), g = Math.max(...d), y = Math.min((zi - 60) / (m - f), (Br - 40) / (g - p)), w = zi / 2 - (f + m) / 2 * y, b = Br / 2 - (p + g) / 2 * y, v = (T) => `${(c[T][0] * y + w).toFixed(1)},${(c[T][1] * y + b).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, S = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, N = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = zi / 2, E = Math.max(...c.map((T) => T[1])) * y + b + 6, A = (m - f) * y / 2 + 8;
  return t || !i ? /* @__PURE__ */ h("svg", { viewBox: `0 0 ${zi} ${Br}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ M("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ h("polygon", { points: k }),
    /* @__PURE__ */ h("polygon", { points: S }),
    /* @__PURE__ */ h("polygon", { points: N })
  ] }) }) : /* @__PURE__ */ M("svg", { viewBox: `0 0 ${zi} ${Br}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ h("ellipse", { cx: C, cy: E, rx: A, ry: A * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ M("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ h("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ h("polygon", { points: S, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ h("polygon", { points: N, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const k0 = fe.out, M0 = 2.5, $r = 20, I6 = 10;
function O6({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = O(0), [s, o] = O("idle"), a = I("idle"), l = I(!1), c = I(0), u = I(0), d = I(0), f = I(null), m = I(e);
  m.current = e;
  const p = Ce((v) => {
    a.current = v, o(v);
  }, []), g = Ce(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, f.current = null, r(0), p("idle");
  }, [p]), y = Ce(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (f.current = v ?? null, l.current = !0, p("holding"), yi("press"), d.current)) return;
      u.current = performance.now();
      const k = (S) => {
        const N = Math.max(0, Math.min(64, S - u.current));
        if (u.current = S, c.current += l.current ? N : -N * M0, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, f.current = null, r($r), p("committed"), m.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          d.current = 0, c.current = 0, f.current = null, r(0), p("idle");
          return;
        }
        const C = Math.min($r, Math.floor(c.current / t * $r));
        r((E) => E === C ? E : C), d.current = requestAnimationFrame(k);
      };
      d.current = requestAnimationFrame(k);
    },
    [n, t, p]
  ), w = Ce(() => {
    a.current === "holding" && (l.current = !1, f.current = null, p("releasing"));
  }, [p]);
  return z(() => {
    const v = () => w(), k = () => {
      document.hidden && w();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", k), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", k), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [w]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), y({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const k = f.current;
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > I6 && w();
    },
    onPointerUp: w,
    onPointerCancel: w,
    onPointerLeave: w,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), g());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), y());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && w();
    },
    onBlur: w,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: s, progress: i / $r, reset: g };
}
function F6({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = O6({ onConfirm: i, holdMs: n, disabled: s }), u = Se(), d = kt(), f = l === "committed", m = Math.round(n / 100) / 10, p = wo(0), g = Zr(p, (y) => `inset(0 ${(1 - y) * 100}% 0 0)`);
  return z(() => {
    if (!f) return;
    const y = setTimeout(c, 1600);
    return () => clearTimeout(y);
  }, [f, c]), z(() => {
    if (u) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const b = mi(p, 1, { duration: J.tick, ease: "linear" });
      return () => b.stop();
    }
    const y = p.get();
    if (l === "holding") {
      const b = mi(p, 1, { duration: n * (1 - y) / 1e3, ease: "linear" });
      return () => b.stop();
    }
    const w = mi(p, 0, { duration: n * y / M0 / 1e3, ease: k0 });
    return () => w.stop();
  }, [l, n, u, p]), /* @__PURE__ */ M(
    Re,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || f,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ h(Sf, { committed: f, label: e, confirmLabel: t }),
        /* @__PURE__ */ h(
          K.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ h(Sf, { committed: f, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ M("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          m,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f ? t : "" })
      ]
    }
  );
}
function Sf({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: J.settle, ease: k0 };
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
function WA({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = Jf(), a = I(null);
  return z(() => {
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
          /* @__PURE__ */ h(Re, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ h(F6, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ h(Re, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const z6 = l0.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function _A({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-[41px] w-[148px]" }[e], i = /* @__PURE__ */ h(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: z6 }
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
const B6 = fe.out, $6 = { duration: 0 }, j6 = typeof window > "u" ? z : Je;
function W6({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = I(null), [r, s] = O({ status: "loading", instant: !1 }), o = I(t);
  o.current = t;
  const a = I(n);
  return a.current = n, j6(() => {
    const l = i.current, c = (p, g) => s((y) => y.status === p && y.instant === g ? y : { status: p, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let u = !0;
    const d = l.complete && l.naturalWidth > 0, f = () => {
      u && (c("ready", d), o.current?.());
    }, m = () => {
      u && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? f() : m(), () => {
      u = !1;
    }) : (c("loading", !1), l.addEventListener("load", f), l.addEventListener("error", m), () => {
      u = !1, l.removeEventListener("load", f), l.removeEventListener("error", m);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function _6({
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
  const d = Se() === !0, { ref: f, status: m, instant: p } = W6({ src: e, onReady: l, onError: c }), g = m === "ready", y = d || p, w = y ? $6 : { duration: J.arrive, ease: B6 };
  return /* @__PURE__ */ M(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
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
            transition: w
          }
        ),
        m === "error" ? /* @__PURE__ */ h("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ h(ee, { name: "image" }) }) : null
      ]
    }
  );
}
const Af = 3e4;
function U6(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = O(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + Af - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Af : !1;
}
const S0 = (e) => e ? "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" : "py-2";
function A0({ says: e, seen: t }) {
  return /* @__PURE__ */ M("span", { title: e, className: `order-first flex min-w-0 items-center gap-1.5 pl-3 normal-case ${t ? "text-ink" : ""}`, children: [
    t ? /* @__PURE__ */ h(ee, { name: "eye", className: "shrink-0" }) : null,
    /* @__PURE__ */ h("span", { className: "truncate", children: e })
  ] });
}
function UA({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = qp(e.bbox, e.unit), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Gp(e.builtAt), l = e.status === "failed", c = e.status === "building", u = e.status === "draft", d = U6(c, e.buildingSince), f = Bm(), m = Qf(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                _6,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ h(v0, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
          Ql,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ h(H6, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ h("span", { className: "text-warn", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : c ? /* @__PURE__ */ h(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ h("span", { className: "text-fail", role: "img", "aria-label": e.mixed ? "Needs a fix before you make it" : "Needs a fix before printing", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ h("span", { className: "text-pass", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ h("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} ${e.unit ?? "mm"}` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ M("div", { className: `text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted ${S0(!!e.mark && !l)}`, children: [
          u ? /* @__PURE__ */ M("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ h("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          e.mark && !l ? /* @__PURE__ */ h(A0, { ...e.mark }) : /* @__PURE__ */ h("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (u ? "" : Fl(e.revision)) })
        ] })
      ]
    }
  );
}
function H6({ name: e, onDone: t }) {
  const [n, i] = O(e), r = I(!1), s = (o) => {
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
function HA({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Bm(), r = Qf(), s = Gp(e.builtAt), o = e.pictures.slice(0, 4);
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
            ) : /* @__PURE__ */ h(v0, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ h("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ h(
        Ql,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ M("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ M("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ h("span", { className: "text-muted", children: /* @__PURE__ */ h(ee, { name: "folder" }) }),
          /* @__PURE__ */ h("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ M("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ M("div", { className: G("text-caption flex items-center justify-between border-t border-line-soft px-[13px] text-muted", S0(!!e.mark)), children: [
        /* @__PURE__ */ M("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        e.mark ? /* @__PURE__ */ h(A0, { ...e.mark }) : /* @__PURE__ */ h("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function GA({
  title: e = "Empty shelf. What’s rattling around your bench?",
  caption: t = "Describe a part and it builds here, live.",
  firstRun: n = !1,
  primary: i,
  secondary: r,
  children: s
}) {
  return /* @__PURE__ */ M("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    s ? null : /* @__PURE__ */ h("span", { "aria-hidden": "true", style: sc(oc.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: e }),
      /* @__PURE__ */ h("p", { className: "text-caption text-on-stage-muted", children: t }),
      n ? /* @__PURE__ */ h("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    i || r ? /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-3", children: [
      i ? /* @__PURE__ */ h(Re, { variant: "accent", size: "lg", icon: i.icon, onClick: i.onClick, children: i.label }) : null,
      r ? /* @__PURE__ */ h(Re, { variant: "outline", size: "md", icon: r.icon, onClick: r.onClick, disabled: r.disabled, children: r.label }) : null
    ] }) : null,
    s
  ] });
}
function qA({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ M("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: sc(oc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
const G6 = 300, T0 = "nurb.odd-drawer", Tf = 40, C0 = () => (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
function q6() {
  try {
    return localStorage.getItem(T0) !== C0();
  } catch {
    return !1;
  }
}
function KA({ query: e, onAsk: t }) {
  const [n, i] = O(null), [r] = O(q6), s = n !== null;
  z(() => {
    const l = setTimeout(() => i(e.trim()), G6);
    return () => clearTimeout(l);
  }, [e]), z(() => {
    if (!(!s || !r))
      try {
        localStorage.setItem(T0, C0());
      } catch {
      }
  }, [s, r]);
  const o = [...n ?? ""], a = o.length > Tf ? `${o.slice(0, Tf).join("").trimEnd()}…` : n;
  return /* @__PURE__ */ M("div", { className: "flex flex-col items-center gap-5 pt-[146px] pb-4 text-center", children: [
    s ? /* @__PURE__ */ h(K6, {}) : null,
    /* @__PURE__ */ M("div", { className: "flex max-w-full flex-col items-center gap-1", children: [
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink", children: s ? `Nothing here matches “${a}”.` : null }),
      s && r ? /* @__PURE__ */ h("p", { "aria-hidden": !0, className: "text-[14px] leading-5 text-ink-soft", children: "Not in the odd drawer either." }) : null
    ] }),
    s ? /* @__PURE__ */ h(Re, { size: "md", className: "max-w-full px-3.5!", onClick: () => t(n), children: /* @__PURE__ */ M("span", { className: "min-w-0 truncate", children: [
      "Ask for “",
      a,
      "” in the chat"
    ] }) }) : null
  ] });
}
const fn = "#2B3748", P0 = "#CBD3DE", jr = "#8E6D3C", Cf = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1";
function Wr({ shaft: e, head: [t, n], slot: i, color: r = P0 }) {
  return /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h("path", { d: e, stroke: fn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: e, stroke: r, strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: t, cy: n, rx: "4.3", ry: "2", fill: r, stroke: fn }),
    i ? /* @__PURE__ */ h("path", { d: i, stroke: fn, strokeWidth: "0.9" }) : null
  ] });
}
function K6() {
  return /* @__PURE__ */ M("svg", { "aria-hidden": !0, width: "212", height: "114", viewBox: "-26 0 212 114", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "relative -left-4 shrink-0", children: [
    /* @__PURE__ */ h("polygon", { points: "12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8", className: "fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" }),
    /* @__PURE__ */ M("g", { stroke: "#7D623B", strokeWidth: "1.1", children: [
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 111.5,96.1 20.5,52.9", fill: jr }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 177,65 177,50.7 86,7.4", fill: "#B28B4E" }),
      /* @__PURE__ */ h("polygon", { points: "86,21.7 20.5,52.9 20.5,38.6 86,7.4", fill: "#C99C58" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 184.6,50.7 180.8,52.5 82.2,5.6", fill: "#E9CA94" }),
      /* @__PURE__ */ h("polygon", { points: "86,3.8 89.8,5.6 16.6,40.4 12.8,38.6", fill: "#E9CA94" })
    ] }),
    /* @__PURE__ */ h(Wr, { shaft: "M87.9 30.3 101.7 41.3", head: [87.9, 28.7], slot: "M90 28.1 85.8 29.3" }),
    /* @__PURE__ */ h(Wr, { shaft: "M89.2 44.8 68.7 43.4", head: [89.2, 43.2], slot: "M88.8 44.4 89.5 42", color: "#D9B25A" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: fn, strokeWidth: "4.8" }),
    /* @__PURE__ */ h("path", { d: "M117.8 44.5 144.9 57.4 135.3 61.9", stroke: "#5C6B80", strokeWidth: "2.6" }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "8.5", ry: "4.1", fill: P0, stroke: fn }),
    /* @__PURE__ */ h("ellipse", { cx: "101.3", cy: "50.5", rx: "4", ry: "1.9", fill: jr, stroke: fn }),
    /* @__PURE__ */ h("polygon", { points: "66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9", fill: "#8293AA", stroke: fn }),
    /* @__PURE__ */ h("ellipse", { cx: "60.5", cy: "43.9", rx: "3.6", ry: "1.7", fill: jr, stroke: fn }),
    /* @__PURE__ */ h("path", { d: Cf, stroke: "#6E5216", strokeWidth: "4.2" }),
    /* @__PURE__ */ h("path", { d: Cf, stroke: "#E0B04A", strokeWidth: "2" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "8.1", ry: "3.9", fill: "#E0B04A", stroke: "#6E5216" }),
    /* @__PURE__ */ h("ellipse", { cx: "106.7", cy: "58.9", rx: "3.1", ry: "1.5", fill: jr, stroke: "#6E5216" }),
    /* @__PURE__ */ h(Wr, { shaft: "M156 66.3 137 71.9", head: [156, 64.7] }),
    /* @__PURE__ */ h("ellipse", { cx: "68.2", cy: "54.8", rx: "6.8", ry: "3.2", fill: "#FF7050", stroke: "#A32409" }),
    /* @__PURE__ */ h(Wr, { shaft: "M82.2 60.2 101.3 67.4", head: [82.2, 58.6], slot: "M83.7 57.7 80.7 59.6" }),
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
function YA({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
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
function Y6({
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
function XA({ children: e, className: t }) {
  return /* @__PURE__ */ h(Y6, { className: G("items-center justify-center", t), children: e });
}
const Pf = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, N0 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function E0(e, t) {
  return N0.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
const ZA = (e, t) => N0.has(e.kind) && E0(e, t), X6 = (e) => e ? "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" : "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
function QA({ items: e, saved: t, onManage: n, plain: i, using: r, places: s }) {
  return /* @__PURE__ */ M("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ h("ul", { className: "flex flex-col", children: e.map((o) => {
      const a = !!t?.length && !E0(o, t);
      return /* @__PURE__ */ M("li", { "aria-current": r?.includes(o.name) ? "step" : void 0, className: i ? X6(!!r?.includes(o.name)) : "flex items-start gap-2 border-t border-line-soft px-4 py-2 text-ink-soft", children: [
        i ? null : /* @__PURE__ */ h("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ h(
          "span",
          {
            className: "size-2 rounded-full",
            style: o.kind === "oring" ? { border: `2px solid ${Pf.oring}` } : { backgroundColor: Pf[o.kind] ?? "#5A5E66" }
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
function JA(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function e7({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
function t7() {
  return /* @__PURE__ */ h("div", { className: "h-full w-px bg-line" });
}
function Z6({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center px-4", t), children: e });
}
function n7({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ h(Z6, { className: n, children: /* @__PURE__ */ M("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ h("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ h("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function i7({ children: e, className: t }) {
  return /* @__PURE__ */ h("div", { className: G("flex h-full items-center gap-1 px-3", t), children: e });
}
const Q6 = Zt(null);
function r7({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Ne(Q6);
  return /* @__PURE__ */ M("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ h("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ h(
      m0,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ M("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ h(Wo, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ h("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ h("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
const J6 = {
  background: "linear-gradient(transparent, var(--color-ground) 50%) bottom / 100% 40px no-repeat local, linear-gradient(transparent, var(--color-line)) bottom / 100% 20px no-repeat scroll"
};
function o7({ hand: e, problem: t, print: n, actions: i, printRef: r, handRef: s }) {
  return /* @__PURE__ */ M("aside", { "aria-label": "Size and printing", className: "pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[244px] flex-col gap-4 *:pointer-events-auto", children: [
    e ? /* @__PURE__ */ h("section", { ref: s, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: e }) : null,
    /* @__PURE__ */ M("section", { ref: r, "aria-label": "Print", className: `panel mt-auto min-h-0 w-full flex-col overflow-hidden ${i || t ? "flex" : "hidden"}`, children: [
      /* @__PURE__ */ M("div", { className: "min-h-0 overflow-y-auto", style: J6, children: [
        t,
        n
      ] }),
      i ? /* @__PURE__ */ h("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: i }) : null
    ] })
  ] });
}
function s7({ children: e, plain: t }) {
  return /* @__PURE__ */ M("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    t ? null : /* @__PURE__ */ h("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ h("span", { className: "text-label text-ink", children: e })
  ] });
}
const Nf = fe.out;
function a7({ open: e, expected: t, label: n = "Rebuilding", onStop: i }) {
  return /* @__PURE__ */ h(nt, { children: e ? /* @__PURE__ */ h(eS, { expected: t ?? null, label: n, onStop: i }, "building") : null });
}
function eS({ expected: e, label: t, onStop: n }) {
  const i = Se(), [r] = O(() => performance.now()), [s, o] = O(0), [a, l] = O(!1);
  return z(() => {
    const c = setInterval(() => o((performance.now() - r) / 1e3), 100), u = requestAnimationFrame(() => l(!0));
    return () => {
      clearInterval(c), cancelAnimationFrame(u);
    };
  }, [r]), /* @__PURE__ */ M(
    K.div,
    {
      role: "status",
      initial: { opacity: 0, y: i ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: J.settle, ease: Nf, delay: 0.15 } },
      exit: { opacity: 0, y: i ? 0 : -6 },
      transition: { duration: J.settle, ease: Nf },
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
        /* @__PURE__ */ h("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Ai(s) }),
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
const tS = fe.out, nS = fe.inOut, dn = 31, oo = 226, Fa = oo - dn, iS = 700, rS = 7;
function oS(e) {
  const n = [1, 2, 5].flatMap((i) => [i, i * 10, i * 100, i * 1e3]).sort((i, r) => i - r).find((i) => Fa / e * i >= rS) ?? e;
  return Array.from({ length: Math.ceil(e / n) - 1 }, (i, r) => ({ at: dn - 1 + (r + 1) * n * Fa / e, long: (r + 1) % 5 === 0 }));
}
function sS({ done: e, total: t, label: n, over: i = !1, onGone: r }) {
  const s = Se() === !0, o = kt(), a = wo(dn), l = wo(0), c = I(r);
  c.current = r;
  const [u, d] = O(t), f = dn + Fa * Math.min(1, Math.max(0, e / t)), m = I({ to: f, total: t });
  m.current = { to: f, total: t };
  const p = I(dn), g = I(void 0);
  z(() => {
    if (i) return;
    const v = (k) => {
      clearTimeout(g.current), g.current = void 0, p.current = m.current.to, d(m.current.total), s ? a.jump(p.current) : mi(a, p.current, k ? { duration: J.arrive, ease: nS } : { duration: J.settle, ease: tS });
    };
    f >= p.current ? v(!1) : g.current ??= setTimeout(() => v(!0), iS);
  }, [f, t, i, s]), z(() => () => {
    clearTimeout(g.current), g.current = void 0;
  }, []), z(() => {
    if (!i) return;
    if (clearTimeout(g.current), g.current = void 0, p.current = dn, s) return c.current?.();
    let v;
    const k = mi(a, dn, {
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
  const y = Zr(a, (v) => Math.min(v + 4, oo)), w = Zr(a, (v) => Math.max(0, v - 24)), b = Zr(a, (v) => v > dn + 0.5 ? 1 : 0);
  return /* @__PURE__ */ h("span", { role: "progressbar", "aria-label": n, "aria-valuemin": 0, "aria-valuemax": t, "aria-valuenow": e, className: "block shrink-0", children: /* @__PURE__ */ M("svg", { "aria-hidden": !0, width: "236", height: "30", viewBox: "0 0 236 30", fill: "none", strokeLinecap: "round", className: "block overflow-visible", children: [
    /* @__PURE__ */ M("g", { stroke: "var(--color-panel-edge)", strokeWidth: "1.5", children: [
      /* @__PURE__ */ h(K.line, { x1: y, x2: oo, y1: "22.5", y2: "22.5" }),
      /* @__PURE__ */ h("path", { d: `M${oo} 18.5V26.5` })
    ] }),
    /* @__PURE__ */ h("clipPath", { id: o, children: /* @__PURE__ */ h(K.rect, { x: "24", y: "0", width: w, height: "30" }) }),
    /* @__PURE__ */ M(K.g, { style: { opacity: b }, children: [
      /* @__PURE__ */ h(K.rect, { x: "24", y: "17", width: w, height: "9", fill: "#FFD25E", stroke: "#8A6A1A" }),
      /* @__PURE__ */ h("path", { clipPath: `url(#${o})`, d: oS(u).map(({ at: v, long: k }) => `M${v.toFixed(1)} 17.5v${k ? 6 : 3.5}`).join(""), stroke: "#4A3A10", strokeLinecap: "butt" })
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
const aS = 12, lS = 700;
function l7({ open: e = !0, ...t }) {
  return /* @__PURE__ */ h(nt, { children: e ? /* @__PURE__ */ h(cS, { ...t }, "waiting") : null });
}
function cS({ title: e, doing: t, done: n, total: i, longer: r }) {
  const [s, o] = Rl(), [a] = O(() => performance.now()), [l, c] = O(0);
  z(() => {
    const b = setInterval(() => c((performance.now() - a) / 1e3), 100);
    return () => clearInterval(b);
  }, [a]);
  const u = n != null && !!i && i > 1 && n >= 0 && n <= i, [d, f] = O(null), [m, p] = O(!1);
  z(() => {
    if (u)
      return f({ done: n, total: i }), p(!1);
    const b = setTimeout(() => p(!0), lS);
    return () => clearTimeout(b);
  }, [u, n, i]);
  const g = u ? { done: n, total: i } : d, y = I(!1), w = () => {
    if (!s) return o();
    y.current = !0, f(null);
  };
  return z(() => {
    !s && !g && o();
  }, [s, g === null]), /* @__PURE__ */ M("div", { "aria-hidden": s ? void 0 : !0, className: G("flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", s ? "relative" : "pointer-events-none absolute inset-0"), children: [
    /* @__PURE__ */ h("span", { "aria-hidden": "true", style: sc(oc.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ M("div", { className: "flex w-[300px] max-w-full flex-col items-center gap-2", children: [
      /* @__PURE__ */ h("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ h("p", { role: "status", className: "max-w-full truncate text-[15px] leading-[22px] text-ink-soft", children: t }),
      /* @__PURE__ */ M("div", { className: "relative flex h-9 w-full items-end justify-center", children: [
        g ? /* @__PURE__ */ M("div", { className: "absolute bottom-0 left-1/2 flex -translate-x-1/2 items-end gap-3", children: [
          /* @__PURE__ */ h(sS, { ...g, label: e, over: !s || m && !u, onGone: w }),
          /* @__PURE__ */ h("span", { className: "text-label text-left font-normal whitespace-nowrap text-on-stage-muted tabular-nums", style: { minWidth: `${2 * `${g.total}`.length + 2.2}ch` }, children: u ? `${n} of ${i}` : null })
        ] }) : null,
        g ? null : /* @__PURE__ */ M(K.span, { initial: y.current ? { opacity: 0 } : !1, animate: { opacity: 1 }, transition: { duration: J.tick }, className: "flex h-[18px] w-full items-center gap-3", children: [
          /* @__PURE__ */ h("span", { className: "flex flex-1 justify-end", children: /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "size-3 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin" }) }),
          /* @__PURE__ */ h("span", { className: "text-label flex-1 text-left font-normal text-muted tabular-nums", children: Ai(l) })
        ] })
      ] }),
      /* @__PURE__ */ h("p", { className: "min-h-10 max-w-[38ch] text-[13px] leading-[18px] text-balance text-muted", children: l >= aS ? r : null })
    ] })
  ] });
}
const D0 = fe.out, uS = 3e3;
function c7({ on: e }) {
  const t = Se();
  return /* @__PURE__ */ h(nt, { children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : J.settle, ease: D0 },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function u7({ who: e, elsewhere: t, doing: n, finished: i = !1, stopping: r = !1, onStop: s }) {
  const o = Se(), a = I(e), [l, c] = O(!1), [u, d] = O(!1), f = u || r;
  z(() => {
    const g = a.current;
    if (a.current = e, d(!1), e || !g || !i) return c(!1);
    c(!0);
    const y = setTimeout(() => c(!1), uS);
    return () => clearTimeout(y);
  }, [e]);
  const m = e ? "working" : l ? "finished" : null, p = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: o ? 0 : J.settle, ease: D0 }
  };
  return /* @__PURE__ */ h("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ h(nt, { mode: "popLayout", initial: !1, children: m ? /* @__PURE__ */ h(
    K.div,
    {
      ...p,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: m === "working" ? /* @__PURE__ */ M(q, { children: [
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
    m
  ) : null }) });
}
const dS = fe.out;
function d7({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = Se() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ M(
    K.div,
    {
      ...o,
      transition: { duration: s ? 0 : J.settle, ease: dS },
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
          t || !n ? null : /* @__PURE__ */ h(Re, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ h(Re, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const fS = fe.out, hS = { duration: J.settle, ease: fS }, pS = { duration: 0 };
function mS({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = O("idle"), r = I("idle"), s = I(0), o = I(null), a = I(!0), l = I(e);
  l.current = e;
  const c = Ce(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), u = Ce(() => {
    if (r.current === "pending") return;
    c();
    const d = ++s.current;
    r.current = "pending", i("pending");
    const f = (m) => {
      !a.current || d !== s.current || (r.current = m, i(m), o.current = setTimeout(() => {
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
function gS({ still: e }) {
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
      transition: e ? void 0 : { duration: J.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ h("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ h("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Ef({ d: e, extra: t }) {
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
function f7({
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
  const c = Se(), { status: u, run: d, pending: f } = mS({ action: r, resetAfter: s }), m = c ? pS : hS, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ h(gS, { still: c === !0 || u !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ h(Ef, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ h(Ef, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((y) => y.key === u) ?? p[0];
  return /* @__PURE__ */ M(q, { children: [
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
          f || (yi("press"), d());
        },
        children: /* @__PURE__ */ h("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((y) => /* @__PURE__ */ M(
          K.span,
          {
            initial: !1,
            animate: y.key === u ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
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
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: u === "success" ? n : u === "error" ? i : "" })
  ] });
}
const Df = fe.out;
function yS(e, t = 900) {
  const [n, i] = O({ direction: null, from: e, changeId: 0, flashing: !1 }), r = I(e), s = I(null);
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
function h7({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = yS(e, i), l = Se(), c = t ? t(e) : String(e), [u, d] = O(c);
  z(() => {
    const p = setTimeout(() => d(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const f = { duration: l ? 0 : J.settle, ease: Df }, m = { duration: l ? 0 : J.tick * 2, ease: Df };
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
        /* @__PURE__ */ h("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ h(nt, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
          K.span,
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
const xS = fe.out, Lf = [100, 93, 97, 88, 95, 91];
function wS(e, t) {
  return t > 1 && e === t - 1 ? 62 : Lf[(e * 7 + 3) % Lf.length];
}
function bS({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = O(!1), s = I(0);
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
function p7({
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
  const { showSkeleton: c } = bS({ loading: e, delay: s, minVisible: o }), u = Se(), d = I(null), f = I(null), [m, p] = O(!1), g = r ?? n * i, y = { duration: u ? 0 : J.settle, ease: xS };
  return z(() => {
    const w = d.current;
    if (!w || typeof ResizeObserver > "u") return;
    const b = () => p(w.scrollHeight - w.clientHeight > 1);
    b();
    const v = new ResizeObserver(b);
    return v.observe(w), f.current && v.observe(f.current), () => v.disconnect();
  }, []), /* @__PURE__ */ M(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: m ? 0 : void 0,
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
            children: Array.from({ length: n }, (w, b) => /* @__PURE__ */ h("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ h("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${wS(b, n)}%` } }) }, b))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ h("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Rf = fe.out, Vf = 0.35, vS = 2200;
function m7({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = Se(), l = kt(), [c, u] = O(0), d = e === null;
  z(() => {
    if (!d || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function S() {
      const N = Vf * (1 - Math.exp(-(performance.now() - v) / vS));
      u((C) => Math.max(C, N)), Vf - N > 2e-3 && (k = requestAnimationFrame(S));
    });
    return () => cancelAnimationFrame(k);
  }, [d, a]);
  const f = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(d ? c : 0, f), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), y = !d && p >= 1, w = d ? {} : { "aria-valuenow": Math.round(f * t * 100) / 100, "aria-valuetext": `${g}%` }, b = { duration: a ? 0 : J.settle, ease: Rf };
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
            transition: b,
            children: r
          }
        ),
        /* @__PURE__ */ M(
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
        ...w,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ h("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, k) => /* @__PURE__ */ h(
          K.span,
          {
            "data-lit": k < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: k < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : J.tick, ease: Rf }
          },
          k
        )) }) : /* @__PURE__ */ h(
          K.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: b
          }
        )
      }
    ),
    /* @__PURE__ */ h("span", { "aria-live": "polite", className: "sr-only", children: y ? s : d ? r : "" })
  ] });
}
const zs = fe.out, If = { duration: 0 }, Of = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function kS({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = O(t), o = e ?? r, a = I(n);
  a.current = n;
  const l = I(i);
  l.current = i;
  const c = Ce((p) => {
    s(p), a.current?.(p);
  }, []), u = Ce(() => c("folded"), [c]), d = Ce(() => c("open"), [c]), f = Ce(() => c(o === "open" ? "folded" : "open"), [c, o]), m = Ce(() => {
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
    dismiss: m
  };
}
function g7({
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
  const f = Se() === !0, m = kt(), p = `${m}-body`, g = `${m}-title`, { state: y, open: w, dismissed: b, toggle: v, fold: k, dismiss: S } = kS({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), N = !!(t || n || i), C = { duration: f ? 0 : J.settle, ease: zs };
  return /* @__PURE__ */ M(q, { children: [
    /* @__PURE__ */ h(
      K.div,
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
            className: G("rounded-[12px] border", Of[r].surface, d),
            children: [
              /* @__PURE__ */ M("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ h("span", { "aria-hidden": "true", className: G("flex shrink-0", Of[r].mark), children: /* @__PURE__ */ h(ee, { name: r === "neutral" ? "box" : "warning" }) }),
                N ? /* @__PURE__ */ M(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (E) => {
                      E.key !== "Escape" || !w || (E.stopPropagation(), k());
                    },
                    "aria-expanded": w,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ h(
                        K.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: w ? 180 : 0 },
                          transition: f ? If : { duration: J.tick, ease: zs },
                          children: /* @__PURE__ */ h(ee, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ h("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ h(Wo, { icon: "xmark", label: u, onClick: S }) : null
              ] }),
              N ? /* @__PURE__ */ h(
                K.div,
                {
                  id: p,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: f ? If : { height: C, opacity: { duration: J.tick, ease: zs, delay: w ? 0.05 : 0 } },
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
const MS = fe.out, L0 = { duration: 0 }, SS = { duration: J.coast, ease: "linear", repeat: 1 / 0 };
function y7({ linger: e = 2e3 } = {}) {
  const [t, n] = O(null), i = I(0), r = I(null), s = Ce(() => {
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
  return z(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: u, dismiss: l };
}
function x7({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = Se() === !0, s = AS(e, r ? 0 : J.settle * 1e3), o = !e && s !== null, [a, l] = O(""), c = I(/* @__PURE__ */ new Set()), u = s?.tone ?? "working";
  return z(() => {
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
        transition: r ? L0 : { duration: J.settle, ease: MS },
        style: { transformOrigin: "50% 0%" },
        className: G(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          u === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ h(TS, { tone: u, reduced: r }),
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
          t && u !== "working" ? /* @__PURE__ */ h(Wo, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ h("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function AS(e, t) {
  const [n, i] = O(e);
  return e && e !== n && i(e), z(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function TS({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ h(ee, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ h("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ h(ee, { name: "warning" }) }) : /* @__PURE__ */ h(
    K.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? L0 : SS,
      children: /* @__PURE__ */ h(ee, { name: "loader" })
    }
  );
}
const CS = fe.out, Ff = { duration: 0 }, PS = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function w7({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = PS,
  className: r
}) {
  const s = Se() === !0, [o, a] = O(0);
  z(() => {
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
        /* @__PURE__ */ h(nt, { initial: !1, children: e > 0 ? /* @__PURE__ */ M(
          K.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Ff } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Ff : { duration: J.settle, ease: CS },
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
const R0 = fe.out, si = { duration: 0 };
function NS({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function ES({ reduced: e }) {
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
      transition: { duration: e ? 0 : J.settle, ease: R0 }
    }
  ) });
}
function DS() {
  return /* @__PURE__ */ h("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ h("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function LS({ reduced: e }) {
  return /* @__PURE__ */ M(
    K.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? si : { duration: J.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ h("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ h("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const RS = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function b7({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = NS({ steps: e, current: t, failed: n }), l = Se() === !0, [c, u] = O("");
  z(() => {
    if (!a) return;
    const f = setTimeout(() => u(a), 500);
    return () => clearTimeout(f);
  }, [a]);
  const d = { duration: l ? 0 : J.settle, ease: R0 };
  return /* @__PURE__ */ M("div", { className: G("w-full", r), children: [
    /* @__PURE__ */ h("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((f) => /* @__PURE__ */ M(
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
              exit: { opacity: 0, transition: si },
              transition: d,
              children: /* @__PURE__ */ h(ES, { reduced: l })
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
              children: /* @__PURE__ */ h(DS, {})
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
              children: /* @__PURE__ */ h(LS, { reduced: l })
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
          /* @__PURE__ */ h("span", { className: G("text-caption min-w-0 flex-1 truncate transition-colors", RS[f.status]), children: f.label }),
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
const VS = fe.out, V0 = /-?\d*\.?\d+/g, IS = "12", OS = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function FS(e) {
  const t = e.match(V0);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function zS(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(V0, IS);
    return { key: s, d: l, visible: !FS(l) };
  });
}
function v7({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = OS[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Pt(() => zS(o, a), [o, a]), u = Se() ? { duration: 0 } : { duration: J.settle, ease: VS };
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
const I0 = fe.out;
function BS({ value: e }) {
  const t = Se() === !0;
  return /* @__PURE__ */ h("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ h(nt, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ h(
    K.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : J.tick, ease: I0 },
      children: e
    },
    e
  ) }) });
}
function k7({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = O(0), s = I(!1), o = e.length;
  z(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, yi("scan"));
  }, [o]);
  const a = zl(!0), l = e[0];
  if (!l) return null;
  const c = i + o, u = Math.min(i + 1, c), d = (f) => {
    r((m) => m + 1), t(l.id, f);
  };
  return /* @__PURE__ */ M("div", { className: G("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ M("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ M("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ h(BS, { value: u }),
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
    /* @__PURE__ */ h(K.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: a.ref, children: /* @__PURE__ */ h(nt, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ M(
      K.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: J.settle, ease: I0 },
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
const $S = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function jS(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function zf(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match($S);
  if (!n) return t;
  for (const i of jS(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function WS(e, t) {
  const n = zf(e), i = zf(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function _S(e, t) {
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
function US(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Bf = 12;
function M7({ input: e, className: t }) {
  const [n, i] = O(null), [r, s] = O(!1), o = zl(n !== null), a = US(e), l = a?.before !== void 0 ? WS(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], u = _S(a.before ?? "", a.after), d = r ? u : u.slice(0, Bf);
  return /* @__PURE__ */ M("div", { className: G("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ h("div", { className: "flex flex-wrap gap-1", children: c.map((f) => /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        "aria-expanded": n === f,
        onClick: () => i((m) => m === f ? null : f),
        className: G(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === f && "text-ink"
        ),
        children: f
      },
      f
    )) }),
    /* @__PURE__ */ h(K.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ h("div", { ref: o.ref, children: n !== null && u.length > 0 ? /* @__PURE__ */ M("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((f, m) => /* @__PURE__ */ M(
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
        m
      )),
      !r && u.length > Bf ? /* @__PURE__ */ h(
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
const O0 = fe.out;
function S7({ active: e, label: t = "Drop the photo here" }) {
  const n = Se() === !0;
  return /* @__PURE__ */ h(nt, { initial: !1, children: e ? /* @__PURE__ */ h(
    K.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : J.tick, ease: O0 },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ h("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function A7({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = O(0), o = Se() === !0;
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
      transition: { duration: o ? 0 : J.settle, ease: O0 },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function T7(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  hk as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  LA as AddPrinterDialog,
  k7 as ApprovalCard,
  hA as AssistantMarkdown,
  _6 as BlurUpImage,
  fA as BuildCard,
  Re as Button,
  r7 as ChatPanel,
  g7 as CollapsibleBanner,
  WA as ConfirmDialog,
  A7 as CyclingPlaceholder,
  yA as DesignsCard,
  S7 as DropHint,
  M7 as EditChips,
  qA as EmptyProject,
  GA as EmptyShelf,
  EA as ExportMenu,
  f0 as Floating,
  e7 as FloatingHeader,
  Q6 as FoldChatContext,
  QA as HardwareList,
  Z6 as HeaderCell,
  t7 as HeaderDivider,
  i7 as HeaderIcons,
  n7 as HeaderStack,
  F6 as HoldToConfirm,
  ee as Icon,
  Wo as IconButton,
  v7 as IconMorph,
  v0 as IsoBox,
  x7 as LiveActivity,
  f7 as LoadingButton,
  _A as Lockup,
  mA as MeasurementCard,
  Ql as Menu,
  mk as MessageLink,
  pk as MessageLinks,
  w7 as NewItemsPill,
  KA as NothingMatches,
  bA as PRINTER,
  m0 as PanelStrip,
  UA as PartCard,
  o7 as PartRail,
  NA as PartSize,
  DA as PrinterMenu,
  m7 as ProgressBar,
  HA as ProjectCard,
  ba as SegmentedControl,
  wA as SizeCard,
  p7 as SkeletonSwap,
  pA as SpecCard,
  YA as Stage,
  a7 as StageBuilding,
  Y6 as StageColumn,
  XA as StageEmpty,
  s7 as StageNotice,
  l7 as StageWaiting,
  u7 as StageWorking,
  U4 as StepStage,
  b7 as TaskSteps,
  Z4 as Thing,
  Xp as ToolStepCard,
  O2 as ToolStepGroup,
  bk as UnitContext,
  d7 as UpdateCard,
  h7 as ValueFlash,
  AA as ViewerIsland,
  c7 as WorkingFrame,
  xA as askedSizes,
  kf as bedLine,
  oc as brand,
  CA as canMakeVideo,
  _S as changedLines,
  Ak as changedSize,
  Hp as clock,
  jA as colorName,
  zA as countName,
  yi as cue,
  FA as currentVariant,
  x6 as decimals,
  WS as diffDefaults,
  Mk as dimensionSource,
  OA as dirtyValues,
  J as duration,
  fe as ease,
  Ai as elapsedLabel,
  qp as formatBbox,
  TA as handOn,
  ro as heardMm,
  Oo as inches,
  dA as initials,
  x0 as isCount,
  vt as isDark,
  BA as isLength,
  zf as keywordDefaults,
  PA as makeVideo,
  N3 as motionUnit,
  ZA as owned,
  $A as paramWords,
  T7 as photoDescription,
  X6 as plainRow,
  kA as plug,
  RA as rangeFor,
  VA as readSize,
  iA as readSoundPrefs,
  Ug as readThemeChoice,
  Gp as relativeTime,
  Fl as rev,
  rc as saidIn,
  rA as setSoundEnabled,
  oA as setSoundVolume,
  sA as setThemeChoice,
  gA as settledDesigns,
  P2 as sizeIn,
  IA as sizeSaid,
  US as sourceEdit,
  uA as stackLabel,
  aA as startTheme,
  MA as steer,
  SA as step,
  Mf as tidy,
  vA as toolUnits,
  JA as totalHardware,
  g0 as typedNumber,
  w0 as unitOf,
  mS as useAsyncAction,
  zl as useAutoHeight,
  zm as useBeside,
  W6 as useBlurUpImage,
  kS as useCollapsibleBanner,
  Bm as useContextMenu,
  lA as useCopyToClipboard,
  O6 as useHoldToConfirm,
  Qf as useIsDark,
  y7 as useLiveActivity,
  Jf as useModal,
  jo as useSizeSaid,
  bS as useSkeletonSwap,
  NS as useTaskSteps,
  vk as useUnit,
  yS as useValueFlash,
  f6 as videoOf,
  dt as words
};
