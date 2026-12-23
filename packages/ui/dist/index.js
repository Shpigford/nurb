import * as zr from "react";
import { useSyncExternalStore as wp, useState as I, useRef as F, useEffect as j, useCallback as we, createContext as Sn, useLayoutEffect as He, useId as st, useContext as Fe, useInsertionEffect as Bs, useMemo as Ve, Children as vp, isValidElement as kp, Fragment as js, createElement as Mp, forwardRef as _s, Component as Np, useImperativeHandle as Sp } from "react";
import { jsx as u, jsxs as b, Fragment as X } from "react/jsx-runtime";
import O from "clsx";
import Tp from "react-markdown";
import { Vector3 as R, Vector2 as Xt, Matrix4 as yi, Triangle as zu, Euler as Ho, Quaternion as br, Mesh as Ae, RingGeometry as Cp, MeshBasicMaterial as We, DoubleSide as Tn, Group as Te, EdgesGeometry as $r, Box3 as $t, SphereGeometry as Di, CylinderGeometry as Ap, LatheGeometry as Pp, BoxGeometry as $u, MeshStandardMaterial as Bu, GreaterDepth as Ep, IncrementWrapStencilOp as ro, BackSide as Dp, AlwaysStencilFunc as Lp, DecrementWrapStencilOp as oo, FrontSide as Rp, LineBasicMaterial as Kt, PlaneGeometry as Br, BufferGeometry as Cn, BufferAttribute as An, LineSegments as bi, Color as bn, Frustum as Vp, SRGBColorSpace as Fp, WebGLRenderTarget as Ip, Scene as Go, OrthographicCamera as Op, ShaderMaterial as ju, DirectionalLight as zp, ShadowMaterial as $p, NeutralToneMapping as Bp, PCFShadowMap as jp, PMREMGenerator as _p, Plane as _u, ReplaceStencilOp as so, NotEqualStencilFunc as Wp, PerspectiveCamera as Up, WebGLRenderer as Hp, Raycaster as Gp, MathUtils as fi, Sphere as qp } from "three";
import { OrbitControls as Kp } from "three/addons/controls/OrbitControls.js";
import { createPortal as Wu } from "react-dom";
import { GLTFLoader as el } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as Yt } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as vt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as wn } from "three/addons/lines/LineSegmentsGeometry.js";
import { RoomEnvironment as Xp } from "three/addons/environments/RoomEnvironment.js";
const Uu = {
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
function Yp(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Uu, e);
}
const Ws = 0.05, Qp = 0.05, Zp = 1e-3, Jp = 4;
function em(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Ws);
}
function tm(e, t, n, i) {
  const r = n.attack + n.decay + Ws, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let f = 0; f < s; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function nm(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function im(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Ws));
}
function rm(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Zp) / Math.log(e.feedback)));
}
let ao = null;
function om(e) {
  if (ao)
    return ao;
  const t = e.createGain();
  t.gain.value = Jp;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), ao = t, t;
}
function tl(e, t, n) {
  const i = e.currentTime, r = om(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? nm(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? em(e, s, l, c) : tm(e, s, l, c);
  }
  const a = (im(t) + rm(t.shimmer) + Qp) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let qi = null, qo = !0, Ko = 1;
function Hu(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function sm(e) {
  typeof e == "boolean" && (qo = e);
}
function am(e) {
  Ko = Hu(e, Ko);
}
function lm() {
  if (qi)
    return qi;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    qi = new e();
  } catch {
    return null;
  }
  return qi;
}
function cm(e = "chime", t) {
  if (!qo || !Yp(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Ko * Hu(t?.volume, 1);
  if (n === 0)
    return;
  const i = lm();
  if (!i)
    return;
  const r = Uu[e];
  if (i.state === "running")
    tl(i, r, n);
  else
    try {
      i.resume().then(() => {
        qo && i.state === "running" && tl(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Gn = "nurb-sound-enabled", Us = "nurb-sound-volume", nl = "nurb-completion-sound", Hs = 0.6;
function hn(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function wr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Gs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Hs;
}
function m4() {
  const e = hn(nl);
  e !== null && (e === "off" && hn(Gn) === null && wr(Gn, "off"), wr(nl, null));
  const t = hn(Gn) !== "off", n = hn(Us), i = n === null ? Hs : Gs(Number(n));
  return qs(t, i), { enabled: t, volume: i };
}
function g4(e) {
  wr(Gn, e ? null : "off"), qs(e, um());
}
function x4(e) {
  const t = Gs(e);
  wr(Us, String(t)), qs(hn(Gn) !== "off", t);
}
function um() {
  const e = hn(Us);
  return e === null ? Hs : Gs(Number(e));
}
function qs(e, t) {
  try {
    sm(e), am(t);
  } catch {
  }
}
function vn(e, t) {
  if (!(typeof window > "u") && hn(Gn) !== "off")
    try {
      cm(e, t);
    } catch {
    }
}
const Xo = "nurb-theme", Gu = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function dm() {
  let e = null;
  try {
    e = localStorage.getItem(Xo);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Yo() {
  const e = dm(), t = e === "dark" || e === "system" && !!Gu?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function y4(e) {
  try {
    e === "system" ? localStorage.removeItem(Xo) : localStorage.setItem(Xo, e);
  } catch {
  }
  Yo();
}
function b4() {
  Yo(), Gu?.addEventListener("change", Yo);
}
const kn = () => document.documentElement.dataset.theme === "dark", fm = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, qu = () => wp(fm, kn, () => !1), ee = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, pe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function w4({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = I("idle"), s = F(null);
  j(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = we(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = we(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!hm(l)) throw new Error("clipboard unavailable");
        vn("success"), t?.(l), o("copied");
      } catch (c) {
        vn("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function hm(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const pm = {
  section: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ u("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ u("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ u("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ b(X, { children: [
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
  loader: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ b(X, { children: [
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
  user: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function q({ name: e, className: t, ...n }) {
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
      children: pm[e]
    }
  );
}
const Ks = Sn({});
function Li(e) {
  const t = F(null);
  return t.current === null && (t.current = e()), t.current;
}
const mm = typeof window < "u", wi = mm ? He : j, Ri = /* @__PURE__ */ Sn(null);
function Xs(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function Mn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Mt = (e, t, n) => n > t ? t : n < e ? e : n;
function Qo(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Pn = () => {
}, ot = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Pn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Qo(t, n));
}, ot = (e, t, n) => {
  if (!e)
    throw new Error(Qo(t, n));
});
const Bt = {}, Ys = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Qs = (e) => typeof e == "object" && e !== null, Zs = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function Ku(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const kt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Vi = (...e) => e.reduce((t, n) => (i) => n(t(i))), Xn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class vr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Xs(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    Mn(this.subscriptions, t);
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
const Ze = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, it = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Xu = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, il = /* @__PURE__ */ new Set();
function jr(e, t, n) {
  e || il.has(t) || (console.warn(Qo(t, n)), il.add(t));
}
const gm = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, Yu = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, xm = 1e-7, ym = 12;
function bm(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = Yu(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > xm && ++a < ym);
  return o;
}
// @__NO_SIDE_EFFECTS__
function Fi(e, t, n, i) {
  if (e === t && n === i)
    return kt;
  const r = (s) => bm(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : Yu(r(s), t, i);
}
const Qu = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, Js = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Zu = /* @__PURE__ */ Fi(0.33, 1.53, 0.69, 0.99), ea = /* @__PURE__ */ Js(Zu), Ju = /* @__PURE__ */ Qu(ea), ed = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * ea(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), ta = (e) => 1 - Math.sin(Math.acos(e)), td = /* @__PURE__ */ Js(ta), nd = /* @__PURE__ */ Qu(ta), wm = /* @__PURE__ */ Fi(0.42, 0, 1, 1), vm = /* @__PURE__ */ Fi(0, 0, 0.58, 1), id = /* @__PURE__ */ Fi(0.42, 0, 0.58, 1), rd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function od(e, t) {
  return /* @__PURE__ */ rd(e) ? e[gm(0, e.length, t)] : e;
}
const sd = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", rl = {
  linear: kt,
  easeIn: wm,
  easeInOut: id,
  easeOut: vm,
  circIn: ta,
  circInOut: nd,
  circOut: td,
  backIn: ea,
  backInOut: Ju,
  backOut: Zu,
  anticipate: ed
}, km = (e) => typeof e == "string", ol = (e) => {
  if (/* @__PURE__ */ sd(e)) {
    ot(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Fi(t, n, i, r);
  } else if (km(e))
    return ot(rl[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), rl[e];
  return e;
}, Ki = [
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
function Mm(e) {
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
      const p = f && i ? t : n;
      return d && s.add(c), p.add(c), c;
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
const Nm = 40;
function ad(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = Ki.reduce((v, M) => (v[M] = Mm(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = o, g = () => {
    const v = Bt.useManualTiming, M = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(M - r.timestamp, Nm), 1)), r.timestamp = M, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, w = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: Ki.reduce((v, M) => {
    const D = o[M];
    return v[M] = (P, C = !1, S = !1) => (n || w(), D.schedule(P, C, S)), v;
  }, {}), cancel: (v) => {
    for (let M = 0; M < Ki.length; M++)
      o[Ki[M]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: ae, cancel: jt, state: Le, steps: lo } = /* @__PURE__ */ ad(typeof requestAnimationFrame < "u" ? requestAnimationFrame : kt, !0);
let cr;
function Sm() {
  cr = void 0;
}
const _e = {
  now: () => (cr === void 0 && _e.set(Le.isProcessing || Bt.useManualTiming ? Le.timestamp : performance.now()), cr),
  set: (e) => {
    cr = e, queueMicrotask(Sm);
  }
}, qn = (e) => Math.round(e * 1e5) / 1e5, ld = (e) => (t) => typeof t == "string" && t.startsWith(e), cd = /* @__PURE__ */ ld("--"), Tm = /* @__PURE__ */ ld("var(--"), na = (e) => Tm(e) ? Cm.test(e.split("/*")[0].trim()) : !1, Cm = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function sl(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Zn = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, vi = {
  ...Zn,
  transform: (e) => Mt(0, 1, e)
}, Xi = {
  ...Zn,
  default: 1
}, ia = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Am(e) {
  return e == null;
}
const Pm = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, ra = (e, t) => (n) => !!(typeof n == "string" && Pm.test(n) && n.startsWith(e) || t && !Am(n) && Object.prototype.hasOwnProperty.call(n, t)), ud = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(ia);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Em = (e) => Mt(0, 255, e), co = {
  ...Zn,
  transform: (e) => Math.round(Em(e))
}, pn = {
  test: /* @__PURE__ */ ra("rgb", "red"),
  parse: /* @__PURE__ */ ud("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + co.transform(e) + ", " + co.transform(t) + ", " + co.transform(n) + ", " + qn(vi.transform(i)) + ")"
};
function Dm(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Zo = {
  test: /* @__PURE__ */ ra("#"),
  parse: Dm,
  transform: pn.transform
}, Ii = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), It = /* @__PURE__ */ Ii("deg"), Et = /* @__PURE__ */ Ii("%"), W = /* @__PURE__ */ Ii("px"), Lm = /* @__PURE__ */ Ii("vh"), Rm = /* @__PURE__ */ Ii("vw"), al = {
  ...Et,
  parse: (e) => Et.parse(e) / 100,
  transform: (e) => Et.transform(e * 100)
}, jn = {
  test: /* @__PURE__ */ ra("hsl", "hue"),
  parse: /* @__PURE__ */ ud("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Et.transform(qn(t)) + ", " + Et.transform(qn(n)) + ", " + qn(vi.transform(i)) + ")"
}, Re = {
  test: (e) => pn.test(e) || Zo.test(e) || jn.test(e),
  parse: (e) => pn.test(e) ? pn.parse(e) : jn.test(e) ? jn.parse(e) : Zo.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? pn.transform(e) : jn.transform(e),
  getAnimatableNone: (e) => {
    const t = Re.parse(e);
    return t.alpha = 0, Re.transform(t);
  }
}, Vm = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, dd = /* @__PURE__ */ new RegExp(ia.source), fd = /* @__PURE__ */ new RegExp(Vm.source, "i");
function Fm(e) {
  return isNaN(e) && typeof e == "string" && (dd.test(e) || fd.test(e));
}
const hd = "number", pd = "color", Im = "var", Om = "var(", ll = "${}", zm = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function $m(e) {
  const t = e.toString();
  return dd.test(t) || fd.test(t);
}
function ki(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(zm, (l) => (Re.test(l) ? (i.color.push(s), r.push(pd), n.push(Re.parse(l))) : l.startsWith(Om) ? (i.var.push(s), r.push(Im), n.push(l)) : (i.number.push(s), r.push(hd), n.push(parseFloat(l))), ++s, ll)).split(ll);
  return { values: n, split: a, indexes: i, types: r };
}
function Bm(e) {
  return ki(e).values;
}
function md({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === hd ? r += qn(i[s]) : o === pd ? r += Re.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function jm(e) {
  return md(ki(e));
}
const _m = (e) => typeof e == "number" ? 0 : Re.test(e) ? Re.getAnimatableNone(e) : e, Wm = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : _m(e);
function Um(e) {
  const t = ki(e);
  return md(t)(t.values.map((i, r) => Wm(i, t.split[r])));
}
const rt = {
  test: Fm,
  parse: Bm,
  createTransformer: jm,
  getAnimatableNone: Um
};
function uo(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Hm({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = uo(l, a, e + 1 / 3), s = uo(l, a, e), o = uo(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function kr(e, t) {
  return (n) => n > 0 ? t : e;
}
const ue = (e, t, n) => e + (t - e) * n, fo = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Gm = [Zo, pn, jn], qm = (e) => Gm.find((t) => t.test(e));
function cl(e) {
  const t = qm(e);
  if (!t)
    return Pn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === jn && (n = Hm(n)), n;
}
const ul = (e, t) => {
  const n = cl(e), i = cl(t);
  if (!n || !i)
    return kr(e, t);
  const r = { ...n };
  return (s) => (r.red = fo(n.red, i.red, s), r.green = fo(n.green, i.green, s), r.blue = fo(n.blue, i.blue, s), r.alpha = ue(n.alpha, i.alpha, s), pn.transform(r));
}, Jo = /* @__PURE__ */ new Set(["none", "hidden"]);
function Km(e, t) {
  return Jo.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Xm(e, t) {
  return (n) => ue(e, t, n);
}
function oa(e) {
  return typeof e == "number" ? Xm : typeof e == "string" ? na(e) ? kr : Re.test(e) ? ul : Zm : Array.isArray(e) ? gd : typeof e == "object" ? Re.test(e) ? ul : Ym : kr;
}
function gd(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => oa(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function Ym(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = oa(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function Qm(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const Zm = (e, t) => {
  const n = rt.createTransformer(t), i = ki(e), r = ki(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Jo.has(e) && !r.values.length || Jo.has(t) && !i.values.length ? Km(e, t) : Vi(gd(Qm(i, r), r.values), n) : (Pn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), kr(e, t));
}, dl = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Jm(e, t) {
  const n = dl.exec(e);
  if (!n)
    return;
  const i = dl.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => qn(ue(s, o, a)) + r;
}
function sa(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return ue(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Jm(e, t);
    if (r)
      return r;
  }
  return oa(e)(e, t);
}
const eg = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ae.update(t, n),
    stop: () => jt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Le.isProcessing ? Le.timestamp : _e.now()
  };
}, xd = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, aa = 2e4;
function la(e, t = 50, n = aa, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function yd(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(la(i), aa);
  return {
    type: "keyframes",
    ease: (s) => i.next(r * s).value / t,
    duration: /* @__PURE__ */ it(r)
  };
}
const be = {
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
function es(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const tg = 12;
function ng(e, t, n) {
  let i = n;
  for (let r = 1; r < tg; r++)
    i = i - e(i) / t(i);
  return i;
}
const ho = 1e-3;
function ig({ duration: e = be.duration, bounce: t = be.bounce, velocity: n = be.velocity, mass: i = be.mass }) {
  let r, s;
  Pn(e <= /* @__PURE__ */ Ze(be.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = Mt(be.minDamping, be.maxDamping, o), e = Mt(be.minDuration, be.maxDuration, /* @__PURE__ */ it(e)), o < 1 ? (r = (c) => {
    const d = c * o, f = d * e, h = d - n, p = es(c, o), m = Math.exp(-f);
    return ho - h / p * m;
  }, s = (c) => {
    const f = c * o * e, h = f * n + n, p = o * o * c * c * e, m = Math.exp(-f), g = es(c * c, o);
    return (-r(c) + ho > 0 ? -1 : 1) * ((h - p) * m) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -ho + d * f;
  }, s = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = ng(r, s, a);
  if (e = /* @__PURE__ */ Ze(e), isNaN(l))
    return {
      stiffness: be.stiffness,
      damping: be.damping,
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
const bd = ["duration", "bounce"], wd = ["stiffness", "damping", "mass"];
function Mr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function rg(e) {
  let t = {
    velocity: be.velocity,
    stiffness: be.stiffness,
    damping: be.damping,
    mass: be.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!Mr(e, wd) && Mr(e, bd))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * Mt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: be.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = ig({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: be.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Mi(e = be.visualDuration, t = be.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = rg({
    ...n,
    velocity: -/* @__PURE__ */ it(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(o * l)), p = /* @__PURE__ */ it(Math.sqrt(o / l)), m = h * p, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, w = () => {
    const C = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (C ? be.restSpeed.granular : be.restSpeed.default), g.restDelta = n.restDelta || (C ? be.restDelta.granular : be.restDelta.default);
  };
  w();
  let y, k, v;
  if (h < 1) {
    const C = es(p, h), S = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      S.A = (g.velocity + m * g.delta) / C, S.sinC = m * S.A + g.delta * C, S.cosC = m * g.delta - S.A * C;
    };
    const T = (N) => {
      N !== S.t && (S.t = N, S.env = Math.exp(-m * N), S.sin = Math.sin(C * N), S.cos = Math.cos(C * N));
    };
    y = (N) => (T(N), g.target - S.env * (S.A * S.sin + g.delta * S.cos)), k = (N) => (T(N), S.env * (S.sinC * S.sin + S.cosC * S.cos));
  } else if (h === 1) {
    y = (S) => g.target - Math.exp(-p * S) * (g.delta + (g.velocity + p * g.delta) * S);
    const C = { C: 0 };
    v = () => {
      C.C = g.velocity + p * g.delta;
    }, k = (S) => Math.exp(-p * S) * (p * C.C * S - g.velocity);
  } else {
    const C = p * Math.sqrt(h * h - 1);
    y = (T) => {
      const N = Math.exp(-m * T), $ = Math.min(C * T, 300);
      return g.target - N * ((g.velocity + m * g.delta) * Math.sinh($) + C * g.delta * Math.cosh($)) / C;
    };
    const S = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      S.P = (g.velocity + m * g.delta) / C, S.sinh = m * S.P - g.delta * C, S.cosh = m * g.delta - S.P * C;
    }, k = (T) => {
      const N = Math.exp(-m * T), $ = Math.min(C * T, 300);
      return N * (S.sinh * Math.sinh($) + S.cosh * Math.cosh($));
    };
  }
  v();
  const M = !Mr(n, wd) && Mr(n, bd), D = f && c || null, P = {
    calculatedDuration: D,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, S) => {
      g.target = C[C.length - 1], g.delta = g.target - C[0], g.velocity = M ? 0 : -/* @__PURE__ */ it(S), n.restSpeed && n.restDelta || w(), P.calculatedDuration = D, s.done = !1, v();
    },
    velocity: (C) => /* @__PURE__ */ Ze(k(C)),
    next: (C) => {
      const S = y(C);
      if (f)
        s.done = C >= c;
      else {
        const T = /* @__PURE__ */ Ze(k(C));
        s.done = Math.abs(T) <= g.restSpeed && Math.abs(g.target - S) <= g.restDelta;
      }
      return s.value = s.done ? g.target : S, s;
    },
    toString: () => {
      const C = Math.min(la(P), aa), S = xd((T) => P.next(C * T).value, C, 30);
      return C + "ms " + S;
    },
    toTransition: () => {
    }
  };
  return P;
}
Mi.applyToOptions = (e) => {
  const t = yd(e, 100, Mi);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ze(t.duration), e.type = "keyframes", e;
};
function ts({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let g = n * t;
  const w = f + g, y = o === void 0 ? w : o(w);
  y !== w && (g = y - f);
  const k = (C) => -g * Math.exp(-C / i), v = (C) => {
    const S = k(C);
    h.done = Math.abs(S) <= c, h.value = h.done ? y : y + S;
  };
  let M, D;
  const P = (C) => {
    p(h.value) && (M = C, D = Mi({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -k(C) / i * 1e3,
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
      return !D && M === void 0 && (S = !0, v(C), P(C)), M !== void 0 && C >= M ? D.next(C - M) : (!S && v(C), h);
    }
  };
}
function og(e, t, n) {
  const i = [], r = n || Bt.mix || sa, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || kt : t;
      a = Vi(l, a);
    }
    i.push(a);
  }
  return i;
}
function vd(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (ot(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = og(t, i, r), l = a.length, c = (d) => {
    if (o && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Xn(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(Mt(e[0], e[s - 1], d)) : c;
}
function kd(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Xn(0, t, i);
    e.push(ue(n, 1, r));
  }
}
function Md(e) {
  const t = [0];
  return kd(t, e.length - 1), t;
}
function sg(e, t) {
  return e.map((n) => n * t);
}
function ag(e, t) {
  return e.map(() => t || id).splice(0, e.length - 1);
}
function _n({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ rd(i) ? i.map(ol) : ol(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Bt.mix || sa)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (s.value = d ? d(r(e > 0 ? Mt(0, 1, f / e) : 1)) : c, s.done = f >= e, s)
    };
  }
  const o = sg(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Md(t),
    e
  ), a = vd(o, t, {
    ease: Array.isArray(r) ? r : ag(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const lg = 5;
function cg(e, t, n) {
  const i = Math.max(t - lg, 0);
  return /* @__PURE__ */ Xu(n - e(i), t - i);
}
function ug(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : cg((i) => e.next(i).value, t, e.next(t).value);
}
const dg = (e) => e !== null;
function _r(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(dg), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const fg = {
  decay: ts,
  inertia: ts,
  tween: _n,
  keyframes: _n,
  spring: Mi
};
function Nd(e) {
  typeof e.type == "string" && (e.type = fg[e.type]);
}
function Sd(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: _e.now(),
    frameTimestamp: Le.timestamp,
    frameIsProcessing: Le.isProcessing
  };
}
function Td(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Sd("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function hg(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Sd("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class ca {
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
const pg = (e) => e / 100;
class Nr extends ca {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== _e.now() && this.tick(_e.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Td(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Nd(t);
    const { type: n = _n, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || _n;
    process.env.NODE_ENV !== "production" && l !== _n && ot(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== _n && typeof a[0] != "number" && (this.mixKeyframes = Vi(pg, sa(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = la(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: g, finalKeyframe: w } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const y = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), k = this.playbackSpeed >= 0 ? y < 0 : y > r;
    this.currentTime = Math.max(y, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, M = i;
    if (f) {
      const S = Math.min(this.currentTime, r) / a;
      let T = Math.floor(S), N = S % 1;
      !N && S >= 1 && (N = 1), N === 1 && T--, T = Math.min(T, f + 1), T % 2 && (h === "reverse" ? (N = 1 - N, p && (N -= p / a)) : h === "mirror" && (M = o)), v = Mt(0, 1, N) * a;
    }
    let D;
    k ? (this.delayState.value = d[0], D = this.delayState) : D = M.next(v), s && !k && (D.value = s(D.value));
    let { done: P } = D;
    !k && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && m !== ts && (D.value = _r(d, this.options, w, this.speed)), g && g(D.value), C && this.finish(), D;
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
    return /* @__PURE__ */ it(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ it(t);
  }
  get time() {
    return /* @__PURE__ */ it(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ze(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return ug(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(_e.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ it(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = eg, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(_e.now()), this.holdTime = this.currentTime;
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
const mg = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function gg(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(ia) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = mg.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const xg = /\b([a-z-]*)\(.*?\)/gu, ns = {
  ...rt,
  getAnimatableNone: (e) => {
    const t = e.match(xg);
    return t ? t.map(gg).join(" ") : e;
  }
}, is = {
  ...rt,
  getAnimatableNone: (e) => {
    const t = rt.parse(e);
    return rt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, fl = {
  ...Zn,
  transform: Math.round
}, rs = {
  rotate: It,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: It,
  rotateX: It,
  rotateY: It,
  rotateZ: It,
  scale: Xi,
  scaleX: Xi,
  scaleY: Xi,
  scaleZ: Xi,
  skew: It,
  skewX: It,
  skewY: It,
  distance: W,
  translateX: W,
  translateY: W,
  translateZ: W,
  x: W,
  y: W,
  z: W,
  perspective: W,
  transformPerspective: W,
  opacity: vi,
  originX: al,
  originY: al,
  originZ: W
}, Dt = {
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
  ...rs,
  zIndex: fl,
  // SVG
  fillOpacity: vi,
  strokeOpacity: vi,
  numOctaves: fl
}, yg = {
  ...Dt,
  // Color props
  color: Re,
  backgroundColor: Re,
  outlineColor: Re,
  fill: Re,
  stroke: Re,
  // Border props
  borderColor: Re,
  borderTopColor: Re,
  borderRightColor: Re,
  borderBottomColor: Re,
  borderLeftColor: Re,
  filter: ns,
  WebkitFilter: ns,
  mask: is,
  WebkitMask: is
}, Cd = (e) => yg[e], bg = /* @__PURE__ */ new Set([ns, is]);
function ua(e, t) {
  let n = Cd(e);
  return bg.has(n) || (n = rt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function wg(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const mn = (e) => e * 180 / Math.PI, os = (e) => {
  const t = mn(Math.atan2(e[1], e[0]));
  return ss(t);
}, vg = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: os,
  rotateZ: os,
  skewX: (e) => mn(Math.atan(e[1])),
  skewY: (e) => mn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, ss = (e) => (e = e % 360, e < 0 && (e += 360), e), hl = os, pl = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), ml = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), kg = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: pl,
  scaleY: ml,
  scale: (e) => (pl(e) + ml(e)) / 2,
  rotateX: (e) => ss(mn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => ss(mn(Math.atan2(-e[2], e[0]))),
  rotateZ: hl,
  rotate: hl,
  skewX: (e) => mn(Math.atan(e[4])),
  skewY: (e) => mn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function as(e) {
  return e.includes("scale") ? 1 : 0;
}
function ls(e, t) {
  if (!e || e === "none")
    return as(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = kg, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = vg, r = a;
  }
  if (!r)
    return as(t);
  const s = i[t], o = r[1].split(",").map(Mg);
  return typeof s == "function" ? s(o) : o[s];
}
const Ad = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ls(n, t);
};
function Mg(e) {
  return parseFloat(e.trim());
}
const Qt = [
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
], Ut = /* @__PURE__ */ new Set([...Qt, "pathRotation"]), gl = (e) => e === Zn || e === W, Ng = /* @__PURE__ */ new Set(["x", "y", "z"]), Sg = Qt.filter((e) => !Ng.has(e));
function Tg(e) {
  const t = [];
  return Sg.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const Cg = /* @__PURE__ */ new Set(["bottom", "right"]);
function xl(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const gn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => xl(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => xl(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ls(e, "x"),
  y: ({ transform: e }) => ls(e, "y")
};
gn.translateX = gn.x;
gn.translateY = gn.y;
const xn = /* @__PURE__ */ new Set();
let cs = !1, us = !1, ds = !1;
function Pd() {
  if (us) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    xn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Cg.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = Tg(r);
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
  us = !1, cs = !1, xn.forEach((e) => e.complete(ds)), xn.clear();
}
function Ed() {
  xn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (us = !0);
  });
}
function Ag() {
  ds = !0, Ed(), Pd(), ds = !1;
}
function Pg(e, t, n) {
  if (typeof e == "string") {
    if (Ys(e) || Zs(e))
      return parseFloat(e);
    if (!rt.test(e) && rt.test(n))
      return ua(t, n);
  }
  return e ?? void 0;
}
class da {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (xn.add(this), cs || (cs = !0, ae.read(Ed), ae.resolveKeyframes(Pd))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = Pg(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    wg(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), xn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (xn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const fa = (e) => e.startsWith("--");
function Dd(e, t, n) {
  fa(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Eg = {};
function Ld(e, t) {
  const n = /* @__PURE__ */ Ku(e);
  return () => Eg[t] ?? n();
}
const Dg = /* @__PURE__ */ Ld(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Rd = /* @__PURE__ */ Ld(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), di = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, yl = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ di([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ di([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ di([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ di([0.33, 1.53, 0.69, 0.99])
};
function Vd(e, t) {
  if (e)
    return typeof e == "function" ? Rd() ? xd(e, t) : "ease-out" : /* @__PURE__ */ sd(e) ? di(e) : Array.isArray(e) ? e.map((n) => Vd(n, t) || yl.easeOut) : yl[e];
}
function Lg(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Vd(a, r);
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
function ha(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Rg({ type: e, ...t }) {
  return ha(e) && Rd() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Fd extends ca {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, ot(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = Rg(t);
    this.animation = Lg(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const d = _r(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Dd(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Td(this, t, c);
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
    return /* @__PURE__ */ it(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ it(t);
  }
  get time() {
    return /* @__PURE__ */ it(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ze(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Dg() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), kt) : r(this);
  }
}
const Id = {
  anticipate: ed,
  backInOut: Ju,
  circInOut: nd
};
function Vg(e) {
  return e in Id;
}
function Fg(e) {
  typeof e.ease == "string" && Vg(e.ease) && (e.ease = Id[e.ease]);
}
const po = 10;
class Ig extends Fd {
  constructor(t) {
    Fg(t), Nd(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Nr({
      ...o,
      autoplay: !1
    }), l = Math.max(po, _e.now() - this.startTime), c = Mt(0, po, l - po), d = a.sample(l).value, { name: f } = this.options;
    s && f && Dd(s, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const bl = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(rt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Og(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function zg(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = bl(r, t), a = bl(s, t);
  return !o || !a ? (o !== a && Pn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : Og(e) || (n === "spring" || ha(n)) && i;
}
function fs(e) {
  e.duration = 0, e.type = "keyframes";
}
const hs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), $g = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Bg(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && $g.test(e[t]))
      return !0;
  return !1;
}
const wl = /* @__PURE__ */ new Set([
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
]), jg = /* @__PURE__ */ Ku(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function _g(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(hs.has(n) || wl.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return jg() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (hs.has(n) || wl.has(n) && Bg(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const Wg = 40;
class Ug extends ca {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = _e.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || da;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, o, !d), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = _e.now();
    let f = !0;
    zg(t, s, o, a) || (f = !1, (Bt.instantAnimations || !l) && d?.(_r(t, i, n)), t[0] = t[t.length - 1], fs(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Wg ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && _g(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Ig(i);
      } catch {
        g = new Nr(i);
      }
    } else
      g = new Nr(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Ag()), this._animation;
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
class Hg {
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
    return vl(this.animations, "duration");
  }
  get iterationDuration() {
    return vl(this.animations, "iterationDuration");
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
function vl(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Gg extends Hg {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Od(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const kl = 30, qg = (e) => !isNaN(parseFloat(e)), hi = {
  current: void 0
};
class pi {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = _e.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = _e.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = qg(this.current));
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
    return process.env.NODE_ENV !== "production" && jr(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new vr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new vr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return hi.current && hi.current.push(this), this.current;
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
    const t = _e.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > kl)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, kl);
    return /* @__PURE__ */ Xu(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function _t(e, t) {
  return new pi(e, t);
}
function zd(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function pa(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? zd(n, e) : n;
}
const Kg = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Xg = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Yg = {
  type: "keyframes",
  duration: 0.8
}, Qg = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Zg = (e, { keyframes: t }) => t.length > 2 ? Yg : Ut.has(e) ? e.startsWith("scale") ? Xg(t[1]) : Kg : Qg, Jg = /* @__PURE__ */ new Set([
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
function e0(e) {
  for (const t in e)
    if (!Jg.has(t))
      return !0;
  return !1;
}
const Wr = (e, t, n, i = {}, r, s) => (o) => {
  const a = pa(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ze(l);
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
  e0(a) || Object.assign(d, Zg(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ze(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ze(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (fs(d), d.delay === 0 && (f = !0)), (Bt.instantAnimations || Bt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, fs(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !s && t.get() !== void 0) {
    const h = _r(d.keyframes, a);
    if (h !== void 0) {
      ae.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Nr(d) : new Ug(d);
}, t0 = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function n0(e) {
  const t = t0.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const i0 = 4;
function $d(e, t, n = 1) {
  ot(n <= i0, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = n0(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return Ys(o) ? parseFloat(o) : o;
  }
  return na(r) ? $d(r, t, n + 1) : r;
}
function Ml(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function ma(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = Ml(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = Ml(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function yn(e, t, n) {
  const i = e.getProps();
  return ma(i, t, n !== void 0 ? n : i.custom, e);
}
const ga = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Qt
]), ps = (e) => Array.isArray(e);
function r0(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, _t(n));
}
function o0(e) {
  return ps(e) ? e[e.length - 1] || 0 : e;
}
function s0(e, t) {
  const n = yn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = o0(s[o]);
    r0(e, o, a);
  }
}
const Ie = (e) => !!(e && e.getVelocity);
function a0(e) {
  return !!(Ie(e) && e.add);
}
function ms(e, t) {
  const n = e.getValue("willChange");
  if (a0(n))
    return n.add(t);
  if (!n && Bt.WillChange) {
    const i = new Bt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Oi(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const l0 = "framerAppearId", Bd = "data-" + Oi(l0);
function jd(e) {
  return e.props[Bd];
}
const c0 = typeof window < "u";
function u0({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function _d(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? zd(s, l) : l;
  const c = s?.reduceMotion, d = s?.skipAnimations;
  i && (s = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = s?.path;
  p && p.animateVisualElement(e, a, s, n, f);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), w = a[m];
    if (w === void 0 || h && u0(h, m))
      continue;
    const y = {
      delay: n,
      ...pa(s || {}, m)
    };
    d && (y.skipAnimations = !0);
    const k = g.get();
    if (k !== void 0 && !g.isAnimating() && !Array.isArray(w) && w === k && !y.velocity) {
      ae.update(() => g.set(w));
      continue;
    }
    let v = !1;
    if (c0 && window.MotionHandoffAnimation) {
      const P = jd(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, m, ae);
        C !== null && (y.startTime = C, v = !0);
      }
    }
    ms(e, m);
    const M = c ?? e.shouldReduceMotion;
    g.start(Wr(m, g, w, M && ga.has(m) ? { type: !1 } : y, e, v));
    const D = g.animation;
    D && f.push(D);
  }
  if (o) {
    const m = () => ae.update(() => {
      o && s0(e, o);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function gs(e, t, n = {}) {
  const i = yn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(_d(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return d0(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function d0(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(gs(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Od(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function f0(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => gs(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = gs(e, t, n);
  else {
    const r = typeof t == "function" ? yn(e, t, n.custom) : t;
    i = Promise.all(_d(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const h0 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, p0 = (e) => (t) => t.test(e), m0 = [Zn, W, Et, It, Rm, Lm, h0], Nl = (e) => m0.find(p0(e));
function g0(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || Zs(e) : !0;
}
const x0 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function y0(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !x0.has(s) && $m(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = ua(n, r));
}
class Wd extends da {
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
      if (typeof f == "string" && (f = f.trim(), na(f))) {
        const h = $d(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !ga.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = Nl(r), a = Nl(s), l = sl(r), c = sl(s);
    if (l !== c && gn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (gl(o) && gl(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else gn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || g0(t[r])) && i.push(r);
    i.length && y0(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return gn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const xa = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], ya = [];
function b0(e) {
  ot(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Ud(e), ya.unshift(e);
}
function Ud(e) {
  Mn(ya, e);
}
function w0(e) {
  return ya.find((t) => t.test(e));
}
function Hd(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !s) {
      ae.update(() => d.set(c));
      continue;
    }
    d.start(Wr(l, d, c, o && ga.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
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
function Gd(e, t, n, i, r) {
  return Hd((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = v0(l) ?? e.read(t, s, l), ot(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = _t(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function v0(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Kn(e) {
  return Qs(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Jn(e) {
  return Qs(e) && "ownerSVGElement" in e;
}
const Wt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function ba(e, t, n) {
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
class k0 {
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
function wa(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new k0(t);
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
const M0 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Sl = {};
function N0(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Sl[o] || (Sl[o] = (M0[o] || o) + "(")) + Wt(a, rs[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Wt(r, rs.pathRotation) + ")"), t || "none";
}
const S0 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), mo = (e, t) => Wt(e.get(t)?.get(), Dt[t]), va = (e, t, n, i) => {
  let r, s;
  if (Ut.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Qt.indexOf(a) - Qt.indexOf(l)));
    }
    t.get("transform") || (!Kn(e) && !t.get("transformBox") && va(e, t, "transformBox", new pi("fill-box")), t.set("transform", new pi("none"), () => {
      e.style.transform = N0(t);
    })), s = t.get("transform");
  } else S0.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new pi(""), () => {
    const o = mo(t, "originX") ?? "50%", a = mo(t, "originY") ?? "50%", l = mo(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : fa(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Wt(i.get(), Dt[n]);
  };
  return t.set(n, i, r, s);
}, T0 = (e) => Kn(e) || Jn(e), qd = (e, t) => {
  if (Ut.has(t))
    return Ad(e, t);
  const n = getComputedStyle(e), i = fa(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, C0 = /* @__PURE__ */ wa(va, {
  test: T0,
  read: qd
}), A0 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, P0 = Qt.length;
function E0(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < P0; o++) {
    const a = Qt[o], l = e[a];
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
      const d = Wt(l, Dt[a]);
      if (!c) {
        r = !1;
        const f = A0[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Wt(s, Dt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function ka(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Ut.has(l)) {
      o = !0;
      continue;
    } else if (cd(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Wt(c, Dt[l]);
      l.startsWith("origin") ? (a = !0, s[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (o || n ? i.transform = E0(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = s;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const D0 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, L0 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function R0(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? D0 : L0;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const Ma = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function Kd(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (ka(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of Ma)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && R0(f, r, s, o, !1);
}
function V0(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Tl = (e, t, n, i, r = n) => {
  const s = V0(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = Oi(r));
  const o = Dt[n] || Dt[r], a = s ? () => {
    e[r] = Wt(i.get(), Dt[n]);
  } : () => {
    const l = Wt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function F0(e, t, n, i) {
  return ae.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new pi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const I0 = (e, t, n, i) => n.startsWith("path") ? F0(e, t, n, i) : n.startsWith("attr") ? Tl(e, t, n, i, Xd(n)) : (n in e.style ? va : Tl)(e, t, n, i), O0 = (e, t) => Ut.has(t) ? Dt[t]?.default || 0 : Ma.includes(t) ? qd(e, t) : (t = Xd(t), e.getAttribute(Oi(t)) ?? e.getAttribute(t) ?? void 0), z0 = /* @__PURE__ */ wa(I0, {
  test: Jn,
  read: O0
});
function Xd(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function Yd({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function $0({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function B0(e, t) {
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
function go(e) {
  return e === void 0 || e === 1;
}
function xs({ scale: e, scaleX: t, scaleY: n }) {
  return !go(e) || !go(t) || !go(n);
}
function un(e) {
  return xs(e) || Qd(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function Qd(e) {
  return Cl(e.x) || Cl(e.y);
}
function Cl(e) {
  return e && e !== "0%";
}
function Sr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Al(e, t, n, i, r) {
  return r !== void 0 && (e = Sr(e, r, i)), Sr(e, n, i) + t;
}
function ys(e, t = 0, n = 1, i, r) {
  e.min = Al(e.min, t, n, i, r), e.max = Al(e.max, t, n, i, r);
}
function Zd(e, { x: t, y: n }) {
  ys(e.x, t.translate, t.scale, t.originPoint), ys(e.y, n.translate, n.scale, n.originPoint);
}
const Pl = 0.999999999999, El = 1.0000000000001;
function j0(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (Pt(e.x, -s.scroll.offset.x), Pt(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Zd(e, o)), i && un(s.latestValues) && ur(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < El && t.x > Pl && (t.x = 1), t.y < El && t.y > Pl && (t.y = 1);
}
function Pt(e, t) {
  e.min += t, e.max += t;
}
function Dl(e, t, n, i, r = 0.5) {
  const s = ue(e.min, e.max, r);
  ys(e, t, n, s, i);
}
function Ll(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function ur(e, t, n) {
  const i = n ?? e;
  Dl(e.x, Ll(t.x, i.x), t.scaleX, t.scale, t.originX), Dl(e.y, Ll(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Na(e, t) {
  return Yd(B0(e.getBoundingClientRect(), t));
}
function _0(e, t, n) {
  const i = Na(e, n), { scroll: r } = t;
  return r && (Pt(i.x, r.offset.x), Pt(i.y, r.offset.y)), i;
}
const W0 = {}, U0 = (e) => Jn(e) ? z0 : C0;
class H0 {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Wd;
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
    return Na(this.current);
  }
  getProps() {
    return W0;
  }
}
function G0(e, t, n, i) {
  if (i)
    return Hd((s) => i.getValue(s, null), t, n, i);
  const r = U0(e);
  return Gd(r, e, t, n, new H0(r, e));
}
const q0 = /* @__PURE__ */ wa((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Qs(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Sa } = /* @__PURE__ */ ad(queueMicrotask, !1), bt = {
  x: !1,
  y: !1
};
function Jd() {
  return bt.x || bt.y;
}
function K0(e) {
  return e === "x" || e === "y" ? bt[e] ? null : (bt[e] = !0, () => {
    bt[e] = !1;
  }) : bt.x || bt.y ? null : (bt.x = bt.y = !0, () => {
    bt.x = bt.y = !1;
  });
}
function ef(e, t) {
  const n = ba(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function X0(e) {
  return !(e.pointerType === "touch" || Jd());
}
function Y0(e, t, n = {}) {
  const [i, r, s] = ef(e, n);
  return i.forEach((o) => {
    let a = !1, l = !1, c;
    const d = () => {
      o.removeEventListener("pointerleave", m);
    }, f = (w) => {
      c && (c(w), c = void 0), d();
    }, h = (w) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(w));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (w) => {
      if (w.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(w);
      }
    }, g = (w) => {
      if (!X0(w))
        return;
      l = !1;
      const y = t(o, w);
      typeof y == "function" && (c = y, o.addEventListener("pointerleave", m, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", p, r);
  }), s;
}
const tf = (e, t) => t ? e === t ? !0 : tf(e, t.parentElement) : !1, Ta = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Q0 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Z0(e) {
  return Q0.has(e.tagName) || e.isContentEditable === !0;
}
const J0 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function ex(e) {
  return J0.has(e.tagName) || e.isContentEditable === !0;
}
const dr = /* @__PURE__ */ new WeakSet();
function Rl(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function xo(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const tx = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Rl(() => {
    if (dr.has(n))
      return;
    xo(n, "down");
    const r = Rl(() => {
      xo(n, "up");
    }), s = () => xo(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Vl(e) {
  return Ta(e) && !Jd();
}
const Fl = /* @__PURE__ */ new WeakSet();
function nx(e, t, n = {}) {
  const [i, r, s] = ef(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!Vl(a) || Fl.has(a))
      return;
    dr.add(l), n.stopPropagation && Fl.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), dr.has(l) && dr.delete(l), Vl(m) && typeof c == "function" && c(m, { success: g });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || tf(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), Kn(a) && (a.addEventListener("focus", (c) => tx(c, r)), !Z0(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const fr = /* @__PURE__ */ new WeakMap();
let hr;
const nf = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Jn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], ix = /* @__PURE__ */ nf("inline", "width", "offsetWidth"), rx = /* @__PURE__ */ nf("block", "height", "offsetHeight");
function ox({ target: e, borderBoxSize: t }) {
  fr.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return ix(e, t);
      },
      get height() {
        return rx(e, t);
      }
    });
  });
}
function sx(e) {
  e.forEach(ox);
}
function ax() {
  typeof ResizeObserver > "u" || (hr = new ResizeObserver(sx));
}
function lx(e, t) {
  hr || ax();
  const n = ba(e);
  return n.forEach((i) => {
    let r = fr.get(i);
    r || (r = /* @__PURE__ */ new Set(), fr.set(i, r)), r.add(t), hr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = fr.get(i);
      r?.delete(t), r?.size || hr?.unobserve(i);
    });
  };
}
const pr = /* @__PURE__ */ new Set();
let Wn;
function cx() {
  Wn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    pr.forEach((t) => t(e));
  }, window.addEventListener("resize", Wn);
}
function ux(e) {
  return pr.add(e), Wn || cx(), () => {
    pr.delete(e), !pr.size && typeof Wn == "function" && (window.removeEventListener("resize", Wn), Wn = void 0);
  };
}
function Il(e, t) {
  return typeof e == "function" ? ux(e) : lx(e, t);
}
function dx(e) {
  return Jn(e) && e.tagName === "svg";
}
function fx(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = vd(r, s, o);
  return t ? a(i) : a;
}
const Ol = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Un = () => ({
  x: Ol(),
  y: Ol()
}), zl = () => ({ min: 0, max: 0 }), De = () => ({
  x: zl(),
  y: zl()
}), rf = /* @__PURE__ */ new WeakMap();
function Ur(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function Ni(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Ca = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Tr = ["initial", ...Ca];
function Hr(e) {
  if (Ur(e.animate))
    return !0;
  for (let t = 0; t < Tr.length; t++)
    if (Ni(e[Tr[t]]))
      return !0;
  return !1;
}
function of(e) {
  return !!(Hr(e) || e.variants);
}
function hx(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Ie(r))
      e.addValue(i, r);
    else if (Ie(s))
      e.addValue(i, _t(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, _t(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Cr = { current: null }, Aa = { current: !1 }, px = typeof window < "u";
function sf() {
  if (Aa.current = !0, !!px)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Cr.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Cr.current = !1;
}
const $l = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Ar = {};
function af(e) {
  Ar = e;
}
function mx() {
  return Ar;
}
class gx {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = da, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = _e.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ae.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = Hr(n), this.isVariantNode = of(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && Ie(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, rf.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Aa.current || sf(), this.shouldReduceMotion = Cr.current), process.env.NODE_ENV !== "production" && jr(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), jt(this.notifyUpdate), jt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && hs.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Fd({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ze(d)
      }), h = o(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Ut.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (o) => {
      this.latestValues[t] = o, this.props.onUpdate && ae.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in Ar) {
      const n = Ar[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : De();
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
    for (let i = 0; i < $l.length; i++) {
      const r = $l[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = hx(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = _t(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Ys(i) || Zs(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !rt.test(i) && rt.test(n) && (i = ua(t, n))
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
      const s = ma(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ie(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new vr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Sa.render(this.render);
  }
}
class lf extends gx {
  constructor() {
    super(...arguments), this.KeyframeResolver = Wd;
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
class Zt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function cf(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Bl(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const si = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Bl(e, t.target.x), i = Bl(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, xx = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = rt.parse(e);
    if (r.length > 5)
      return i;
    const s = rt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = ue(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, bs = {
  borderRadius: {
    ...si,
    applyTo: [...xa]
  },
  borderTopLeftRadius: si,
  borderTopRightRadius: si,
  borderBottomLeftRadius: si,
  borderBottomRightRadius: si,
  boxShadow: xx
};
function uf(e, { layout: t, layoutId: n }) {
  return Ut.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!bs[e] || e === "opacity");
}
function Pa(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Ie(i[o]) || r && Ie(r[o]) || uf(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function yx(e) {
  return window.getComputedStyle(e);
}
class bx extends lf {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = cf;
  }
  mount(t) {
    ot(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Ut.has(n))
      return this.projection?.isProjecting ? as(n) : Ad(t, n);
    {
      const i = yx(t), r = (cd(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Na(t, n);
  }
  build(t, n, i) {
    ka(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Pa(t, n, i);
  }
}
const df = /* @__PURE__ */ new Set([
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
]), ff = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function wx(e, t, n, i) {
  cf(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(df.has(r) ? r : Oi(r), t.attrs[r]);
}
function hf(e, t, n) {
  const i = Pa(e, t, n);
  for (const r in e)
    if (Ie(e[r]) || Ie(t[r])) {
      const s = Qt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class vx extends lf {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = De;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Ut.has(n)) {
      const i = Cd(n);
      return i && i.default || 0;
    }
    if (Ma.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = df.has(n) ? n : Oi(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return hf(t, n, i);
  }
  build(t, n, i) {
    Kd(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    wx(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = ff(t.tagName), super.mount(t);
  }
}
const kx = Tr.length;
function pf(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? pf(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < kx; n++) {
    const i = Tr[n], r = e.props[i];
    (Ni(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function mf(e, t) {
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
const Mx = [...Ca].reverse(), Nx = Ca.length;
function Sx(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => f0(e, n, i)));
}
function Tx(e) {
  let t = Sx(e), n = jl(), i = !0, r = !1;
  const s = (c) => (d, f) => {
    const h = yn(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...g } = h;
      d = { ...d, ...g, ...m };
    }
    return d;
  };
  function o(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = pf(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let y = 0; y < Nx; y++) {
      const k = Mx[y], v = n[k], M = d[k] !== void 0 ? d[k] : f[k], D = Ni(M), P = k === c ? v.isActive : null;
      P === !1 && (g = y);
      let C = M === f[k] && M !== d[k] && D;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !M && !v.prevProp || // Or if the prop doesn't define an animation
      Ur(M) || typeof M == "boolean")
        continue;
      if (k === "exit" && v.isActive && P !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const S = Cx(v.prevProp, M);
      let T = S || // If we're making this variant active, we want to always make it active
      k === c && v.isActive && !C && D || // If we removed a higher-priority variant (i is in reverse order)
      y > g && D, N = !1;
      const $ = Array.isArray(M) ? M : [M];
      let K = $.reduce(s(k), {});
      P === !1 && (K = {});
      const { prevResolvedValues: B = {} } = v, ie = {
        ...B,
        ...K
      }, _ = (H) => {
        T = !0, p.has(H) && (N = !0, p.delete(H)), v.needsAnimating[H] = !0;
        const z = e.getValue(H);
        z && (z.liveStyle = !1);
      };
      for (const H in ie) {
        const z = K[H], Q = B[H];
        if (m.hasOwnProperty(H))
          continue;
        let fe = !1;
        ps(z) && ps(Q) ? fe = !mf(z, Q) || S : fe = z !== Q, fe ? z != null ? _(H) : p.add(H) : z !== void 0 && p.has(H) ? _(H) : v.protectedKeys[H] = !0;
      }
      v.prevProp = M, v.prevResolvedValues = K, v.isActive && (m = { ...m, ...K }), (i || r) && e.blockInitialAnimation && (T = !1);
      const de = C && S;
      T && (!de || N) && h.push(...$.map((H) => {
        const z = { type: k };
        if (typeof H == "string" && (i || r) && !de && e.manuallyAnimateOnMount && e.parent) {
          const { parent: Q } = e, fe = yn(Q, H);
          if (Q.enteringChildren && fe) {
            const { delayChildren: Oe } = fe.transition || {};
            z.delay = Od(Q.enteringChildren, e, Oe);
          }
        }
        return {
          animation: H,
          options: z
        };
      }));
    }
    if (p.size) {
      const y = {};
      if (typeof d.initial != "boolean") {
        const k = yn(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        k && k.transition && (y.transition = k.transition);
      }
      p.forEach((k) => {
        const v = e.getBaseTarget(k), M = e.getValue(k);
        M && (M.liveStyle = !0), y[k] = v ?? null;
      }), h.push({ animation: y });
    }
    let w = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (w = !1), i = !1, r = !1, w ? t(h) : Promise.resolve();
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
      n = jl(), r = !0;
    }
  };
}
function Cx(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !mf(t, e) : !1;
}
function on(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function jl() {
  return {
    animate: on(!0),
    whileInView: on(),
    whileHover: on(),
    whileTap: on(),
    whileDrag: on(),
    whileFocus: on(),
    exit: on()
  };
}
function ws(e, t) {
  e.min = t.min, e.max = t.max;
}
function yt(e, t) {
  ws(e.x, t.x), ws(e.y, t.y);
}
function _l(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const gf = 1e-4, Ax = 1 - gf, Px = 1 + gf, xf = 0.01, Ex = 0 - xf, Dx = 0 + xf;
function qe(e) {
  return e.max - e.min;
}
function Lx(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Wl(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = ue(t.min, t.max, e.origin), e.scale = qe(n) / qe(t), e.translate = ue(n.min, n.max, e.origin) - e.originPoint, (e.scale >= Ax && e.scale <= Px || isNaN(e.scale)) && (e.scale = 1), (e.translate >= Ex && e.translate <= Dx || isNaN(e.translate)) && (e.translate = 0);
}
function mi(e, t, n, i) {
  Wl(e.x, t.x, n.x, i ? i.originX : void 0), Wl(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Ul(e, t, n, i = 0) {
  const r = i ? ue(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + qe(t);
}
function Rx(e, t, n, i) {
  Ul(e.x, t.x, n.x, i?.x), Ul(e.y, t.y, n.y, i?.y);
}
function Hl(e, t, n, i = 0) {
  const r = i ? ue(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + qe(t);
}
function Pr(e, t, n, i) {
  Hl(e.x, t.x, n.x, i?.x), Hl(e.y, t.y, n.y, i?.y);
}
function Gl(e, t, n, i, r) {
  return e -= t, e = Sr(e, 1 / n, i), r !== void 0 && (e = Sr(e, 1 / r, i)), e;
}
function Vx(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Et.test(t) && (t = parseFloat(t), t = ue(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = ue(s.min, s.max, i);
  e === s && (a -= t), e.min = Gl(e.min, t, n, a, r), e.max = Gl(e.max, t, n, a, r);
}
function ql(e, t, [n, i, r], s, o) {
  Vx(e, t[n], t[i], t[r], t.scale, s, o);
}
const Fx = ["x", "scaleX", "originX"], Ix = ["y", "scaleY", "originY"];
function Kl(e, t, n, i) {
  ql(e.x, t, Fx, n ? n.x : void 0, i ? i.x : void 0), ql(e.y, t, Ix, n ? n.y : void 0, i ? i.y : void 0);
}
function Xl(e) {
  return e.translate === 0 && e.scale === 1;
}
function yf(e) {
  return Xl(e.x) && Xl(e.y);
}
function Yl(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Ox(e, t) {
  return Yl(e.x, t.x) && Yl(e.y, t.y);
}
function Ql(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function bf(e, t) {
  return Ql(e.x, t.x) && Ql(e.y, t.y);
}
function Zl(e) {
  return qe(e.x) / qe(e.y);
}
function Jl(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function At(e) {
  return [e("x"), e("y")];
}
function zx(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const $x = xa.length, ec = (e) => typeof e == "string" ? parseFloat(e) : e, tc = (e) => typeof e == "number" || W.test(e);
function Bx(e, t, n, i, r, s) {
  r ? (e.opacity = ue(0, n.opacity ?? 1, jx(i)), e.opacityExit = ue(t.opacity ?? 1, 0, _x(i))) : s && (e.opacity = ue(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < $x; o++) {
    const a = xa[o];
    let l = nc(t, a), c = nc(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || tc(l) === tc(c) ? (e[a] = Math.max(ue(ec(l), ec(c), i), 0), (Et.test(c) || Et.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = ue(t.rotate || 0, n.rotate || 0, i));
}
function nc(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const jx = /* @__PURE__ */ wf(0, 0.5, td), _x = /* @__PURE__ */ wf(0.5, 0.95, kt);
function wf(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Xn(e, t, i));
}
function vf(e, t, n) {
  const i = Ie(e) ? e : _t(e);
  return i.start(Wr("", i, t, n)), i.animation;
}
function Si(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Wx = (e, t) => e.depth - t.depth;
class Ux {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Xs(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    Mn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Wx), this.isDirty = !1, this.children.forEach(t);
  }
}
function Hx(e, t) {
  const n = _e.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (jt(i), e(s - t));
  };
  return ae.setup(i, !0), () => jt(i);
}
function mr(e) {
  return Ie(e) ? e.get() : e;
}
class Gx {
  constructor() {
    this.members = [];
  }
  add(t) {
    Xs(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (Mn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (Mn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const gr = {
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
}, yo = ["", "X", "Y", "Z"], qx = 1e3;
let Kx = 0;
function bo(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function kf(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = jd(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ae, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && kf(i);
}
function Mf({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = Kx++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Qx), this.nodes.forEach(i1), this.nodes.forEach(r1), this.nodes.forEach(Zx);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Ux());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new vr()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Jn(o) && !dx(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ae.read(() => {
          f = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = Hx(h, 250), gr.hasAnimatedSinceResize && (gr.hasAnimatedSinceResize = !1, this.nodes.forEach(oc)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || c1, { onLayoutAnimationStart: g, onLayoutAnimationComplete: w } = c.getProps(), y = !this.targetLayout || !bf(this.targetLayout, p), k = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || k || f && (y || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...pa(m, "layout"),
            onPlay: g,
            onComplete: w
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(d, k, v.path);
        } else
          f || oc(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), jt(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(o1), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && kf(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(e1), this.nodes.forEach(ic);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(rc);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(t1), this.nodes.forEach(n1), this.nodes.forEach(Xx), this.nodes.forEach(Yx)) : this.nodes.forEach(rc), this.clearAllSnapshots();
      const a = _e.now();
      Le.delta = Mt(0, 1e3 / 60, a - Le.timestamp), Le.timestamp = a, Le.isProcessing = !0, lo.update.process(Le), lo.preRender.process(Le), lo.render.process(Le), Le.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Sa.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Jx), this.sharedNodes.forEach(s1);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !qe(this.snapshot.measuredBox.x) && !qe(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = De()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !yf(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || un(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), u1(l), {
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
        return De();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(d1))) {
        const { scroll: c } = this.root;
        c && (Pt(a.x, c.offset.x), Pt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = De();
      if (yt(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && yt(a, o), Pt(a.x, d.offset.x), Pt(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || De();
      yt(c, o);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (Pt(c.x, -f.scroll.offset.x), Pt(c.y, -f.scroll.offset.y)), un(f.latestValues) && ur(c, f.latestValues, f.layout?.layoutBox);
      }
      return un(this.latestValues) && ur(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = De();
      yt(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!un(c.latestValues))
          continue;
        let d;
        c.instance && (xs(c.latestValues) && c.updateSnapshot(), d = De(), yt(d, c.measurePageBox())), Kl(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return un(this.latestValues) && Kl(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Le.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Le.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = De(), this.targetWithTransforms = De()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), Rx(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : yt(this.target, this.layout.layoutBox), Zd(this.target, this.targetDelta)) : yt(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || xs(this.parent.latestValues) || Qd(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = De(), this.relativeTargetOrigin = De(), Pr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), yt(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Le.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      yt(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      j0(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = De());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (_l(this.prevProjectionDelta.x, this.projectionDelta.x), _l(this.prevProjectionDelta.y, this.projectionDelta.y)), mi(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !Jl(this.projectionDelta.x, this.prevProjectionDelta.x) || !Jl(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Un(), this.projectionDelta = Un(), this.projectionDeltaWithTransform = Un();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Un();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = De(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, w = m !== g, y = this.getStack(), k = !y || y.members.length <= 1, v = !!(w && !k && this.options.crossfade === !0 && !this.path.some(l1));
      this.animationProgress = 0;
      let M;
      const D = l?.interpolateProjection(o);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, S = D?.(C);
        S ? (h.x.translate = S.x, h.x.scale = ue(o.x.scale, 1, C), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = S.y, h.y.scale = ue(o.y.scale, 1, C), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : (sc(h.x, o.x, C), sc(h.y, o.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (Pr(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), a1(this.relativeTarget, this.relativeTargetOrigin, p, C), M && Ox(this.relativeTarget, M) && (this.isProjectionDirty = !1), M || (M = De()), yt(M, this.relativeTarget)), w && (this.animationValues = f, Bx(f, d, this.latestValues, C, v, k)), S && S.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = S.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (jt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ae.update(() => {
        gr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = _t(0)), this.motionValue.jump(0, !1), this.currentAnimation = vf(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), hg(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(qx), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: d } = o;
      if (!(!a || !d || !l)) {
        if (this !== o && this.layout && l && Nf(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || De();
          const f = qe(this.layout.layoutBox.x);
          d.x.min = o.target.x.min, d.x.max = d.x.min + f;
          const h = qe(this.layout.layoutBox.y);
          d.y.min = o.target.y.min, d.y.max = d.y.min + h;
        }
        yt(a, d), ur(a, c), mi(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new Gx()), this.sharedNodes.get(o).add(a);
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
      l.z && bo("z", o, c, this.animationValues);
      for (let d = 0; d < yo.length; d++)
        bo(`rotate${yo[d]}`, o, c, this.animationValues), bo(`skew${yo[d]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = mr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = mr(a?.pointerEvents) || ""), this.hasProjected && !un(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = zx(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), o.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : o.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in bs) {
        if (d[m] === void 0)
          continue;
        const { correct: g, applyTo: w, isCSSVariable: y } = bs[m], k = f === "none" ? d[m] : g(d[m], c);
        if (w) {
          const v = w.length;
          for (let M = 0; M < v; M++)
            o[w[M]] = k;
        } else
          y ? this.options.visualElement.renderState.vars[m] = k : o[m] = k;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? mr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(ic), this.root.sharedNodes.clear();
    }
  };
}
function Xx(e) {
  e.updateLayout();
}
function Yx(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      At((d) => {
        const f = s ? t.measuredBox[d] : t.layoutBox[d], h = qe(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      ws(s ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Nf(r, t.layoutBox, n) && At((d) => {
      const f = s ? t.measuredBox[d] : t.layoutBox[d], h = qe(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const o = Un();
    mi(o, n, t.layoutBox);
    const a = Un();
    s ? mi(a, e.applyTransform(i, !0), t.measuredBox) : mi(a, n, t.layoutBox);
    const l = !yf(o);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = De();
          Pr(m, t.layoutBox, f.layoutBox, p);
          const g = De();
          Pr(g, n, h.layoutBox, p), bf(m, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function Qx(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Zx(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Jx(e) {
  e.clearSnapshot();
}
function ic(e) {
  e.clearMeasurements();
}
function e1(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function rc(e) {
  e.isLayoutDirty = !1;
}
function t1(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function n1(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function oc(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function i1(e) {
  e.resolveTargetDelta();
}
function r1(e) {
  e.calcProjection();
}
function o1(e) {
  e.resetSkewAndRotation();
}
function s1(e) {
  e.removeLeadSnapshot();
}
function sc(e, t, n) {
  e.translate = ue(t.translate, 0, n), e.scale = ue(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function ac(e, t, n, i) {
  e.min = ue(t.min, n.min, i), e.max = ue(t.max, n.max, i);
}
function a1(e, t, n, i) {
  ac(e.x, t.x, n.x, i), ac(e.y, t.y, n.y, i);
}
function l1(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const c1 = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, lc = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), cc = lc("applewebkit/") && !lc("chrome/") ? Math.round : kt;
function uc(e) {
  e.min = cc(e.min), e.max = cc(e.max);
}
function u1(e) {
  uc(e.x), uc(e.y);
}
function Nf(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !Lx(Zl(t), Zl(n), 0.2);
}
function d1(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const f1 = Mf({
  attachResizeListener: (e, t) => Si(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), wo = {
  current: void 0
}, Sf = Mf({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!wo.current) {
      const e = new f1({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), wo.current = e;
    }
    return wo.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Gr = Sn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function dc(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function h1(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = dc(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : dc(e[r], null);
        }
      };
  };
}
function p1(...e) {
  return zr.useCallback(h1(...e), e);
}
class m1 extends zr.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Kn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Kn(i) && i.offsetWidth || 0, s = Kn(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function g1({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = st(), a = F(null), l = F({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Fe(Gr), d = s !== !1 ? e.props?.ref ?? e?.ref : void 0, f = p1(a, d);
  return Bs(() => {
    const { width: h, height: p, top: m, left: g, right: w, bottom: y, direction: k } = l.current;
    if (t || s === !1 || !a.current || !h || !p)
      return;
    const v = k === "rtl", M = n === "left" ? v ? `right: ${w}` : `left: ${g}` : v ? `left: ${g}` : `right: ${w}`, D = i === "bottom" ? `bottom: ${y}` : `top: ${m}`;
    a.current.dataset.motionPopId = o;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${M}px !important;
            ${D}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), u(m1, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : zr.cloneElement(e, { ref: f }) });
}
const x1 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const d = Li(y1), f = st(), h = F(n), p = F(i);
  wi(() => {
    h.current = n, p.current = i;
  });
  let m = !0, g = Ve(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (w) => {
      d.set(w, !0);
      for (const y of d.values())
        if (!y)
          return;
      i && i();
    },
    register: (w) => (d.set(w, !1), () => {
      d.delete(w), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return s && m && (g = { ...g }), Ve(() => {
    d.forEach((w, y) => d.set(y, !1));
  }, [n]), zr.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(g1, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Ri.Provider, { value: g, children: e });
};
function y1() {
  return /* @__PURE__ */ new Map();
}
function Tf(e = !0) {
  const t = Fe(Ri);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = st();
  j(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = we(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function b1() {
  return w1(Fe(Ri));
}
function w1(e) {
  return e === null ? !0 : e.isPresent;
}
const Yi = (e) => e.key || "";
function fc(e) {
  const t = [];
  return vp.forEach(e, (n) => {
    kp(n) && t.push(n);
  }), t;
}
const Be = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = Tf(o), h = Ve(() => fc(e), [e]), p = o && !d ? [] : h.map(Yi), m = F(!0), g = F(h), w = Li(() => /* @__PURE__ */ new Map()), y = F(/* @__PURE__ */ new Set()), [k, v] = I(h), [M, D] = I(h);
  wi(() => {
    o && !d && !M.length && f?.();
  }, [d, o, M.length, f]), wi(() => {
    m.current = !1, g.current = h;
    for (let S = 0; S < M.length; S++) {
      const T = Yi(M[S]);
      p.includes(T) ? (w.delete(T), y.current.delete(T)) : w.get(T) !== !0 && w.set(T, !1);
    }
  }, [M, p.length, p.join("-")]);
  const P = [];
  if (h !== k) {
    let S = [...h], T = 0;
    for (const N of M) {
      const $ = p.indexOf(Yi(N));
      $ === -1 ? (S.splice(T++, 0, N), P.push(N)) : T = $ + P.length + 1;
    }
    return s === "wait" && P.length && (S = P), D(fc(S)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && M.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Fe(Ks);
  return u(X, { children: M.map((S) => {
    const T = Yi(S), N = o && !d ? !1 : h === M || p.includes(T), $ = () => {
      if (y.current.has(T))
        return;
      if (w.has(T))
        y.current.add(T), w.set(T, !0);
      else
        return;
      let K = !0;
      w.forEach((B) => {
        B || (K = !1);
      }), K && (C?.(), D(g.current), o && f?.(), i && i());
    };
    return u(x1, { isPresent: N, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: N ? void 0 : $, anchorX: a, anchorY: l, children: S }, T);
  }) });
}, Cf = Sn({ strict: !1 }), hc = {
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
let pc = !1;
function v1() {
  if (pc)
    return;
  const e = {};
  for (const t in hc)
    e[t] = {
      isEnabled: (n) => hc[t].some((i) => !!n[i])
    };
  af(e), pc = !0;
}
function Af() {
  return v1(), mx();
}
function k1(e) {
  const t = Af();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  af(t);
}
const qr = /* @__PURE__ */ Sn({});
function M1(e, t) {
  if (Hr(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || Ni(n) ? n : void 0,
      animate: Ni(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function N1(e) {
  const { initial: t, animate: n } = M1(e, Fe(qr));
  return Ve(() => ({ initial: t, animate: n }), [mc(t), mc(n)]);
}
function mc(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Ea = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Pf(e, t, n) {
  for (const i in t)
    !Ie(t[i]) && !uf(i, n) && (e[i] = t[i]);
}
function S1({ transformTemplate: e }, t) {
  return Ve(() => {
    const n = Ea();
    return ka(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function T1(e, t) {
  const n = e.style || {}, i = {};
  return Pf(i, n, e), Object.assign(i, S1(e, t)), i;
}
function C1(e, t) {
  const n = {}, i = T1(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Ef = () => ({
  ...Ea(),
  attrs: {}
});
function A1(e, t, n, i) {
  const r = Ve(() => {
    const s = Ef();
    return Kd(s, t, ff(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    Pf(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const P1 = /* @__PURE__ */ new Set([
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
function Er(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || P1.has(e);
}
function E1(e, t) {
  return e.startsWith("on") ? !Er(e) : t?.(e) ?? !Er(e);
}
function D1(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Ie(e[s]) || (E1(s, i) || n === !0 && Er(s) || !t && !Er(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const L1 = [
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
function Da(e) {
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
      !!(L1.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function R1(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? Da(e) ? A1 : C1)(t, i, r, e), d = D1(t, typeof e == "string", s, a), f = e !== js ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = Ve(() => Ie(h) ? h.get() : h, [h]);
  return Mp(e, {
    ...f,
    children: p
  });
}
function V1({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: F1(n, i, r, e),
    renderState: t()
  };
}
function F1(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = mr(s[h]);
  let { initial: o, animate: a } = e;
  const l = Hr(e), c = of(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || o === !1;
  const f = d ? a : o;
  if (f && typeof f != "boolean" && !Ur(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = ma(e, h[p]);
      if (m) {
        const { transitionEnd: g, transition: w, ...y } = m;
        for (const k in y) {
          let v = y[k];
          if (Array.isArray(v)) {
            const M = d ? v.length - 1 : 0;
            v = v[M];
          }
          v !== null && (r[k] = v);
        }
        for (const k in g)
          r[k] = g[k];
      }
    }
  }
  return r;
}
const Df = (e) => (t, n) => {
  const i = Fe(qr), r = Fe(Ri), s = () => V1(e, t, i, r);
  return n ? s() : Li(s);
}, I1 = /* @__PURE__ */ Df({
  scrapeMotionValuesFromProps: Pa,
  createRenderState: Ea
}), O1 = /* @__PURE__ */ Df({
  scrapeMotionValuesFromProps: hf,
  createRenderState: Ef
}), z1 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function $1(e, t, n) {
  const i = F(n);
  Bs(() => {
    i.current = n;
  });
  const r = F(null);
  return we((s) => {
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
const Lf = Sn({});
function On(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function B1(e, t, n, i, r, s) {
  const { visualElement: o } = Fe(qr), a = Fe(Cf), l = Fe(Ri), c = Fe(Gr), d = c.reducedMotion, f = c.skipAnimations, h = F(null), p = F(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: o,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: d,
    skipAnimations: f,
    isSVG: s
  }), p.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const m = h.current, g = Fe(Lf);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && j1(h.current, n, r, g);
  const w = F(!1);
  Bs(() => {
    m && w.current && m.update(n, l);
  });
  const y = n[Bd], k = F(!!y && typeof window < "u" && !window.MotionHandoffIsComplete?.(y) && window.MotionHasOptimisedAnimation?.(y));
  return wi(() => {
    p.current = !0, m && (w.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), k.current && m.animationState && m.animationState.animateChanges());
  }), j(() => {
    m && (!k.current && m.animationState && m.animationState.animateChanges(), k.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(y);
    }), k.current = !1), m.enteringChildren = void 0);
  }), m;
}
function j1(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Rf(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && On(a),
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
function Rf(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Rf(e.parent);
}
function vo(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && k1(i);
  const s = n ? n === "svg" : Da(e), o = s ? O1 : I1;
  function a(c, d) {
    let f;
    const h = {
      ...Fe(Gr),
      ...c,
      layoutId: _1(c)
    }, { isStatic: p, isValidProp: m } = h, g = N1(c), w = o(c, p);
    if (!p && typeof window < "u") {
      W1(h, i);
      const y = U1(h);
      f = y.MeasureLayout, g.visualElement = B1(e, w, h, r, y.ProjectionNode, s);
    }
    return b(qr.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, R1(e, c, $1(w, g.visualElement, d), w, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = _s(a);
  return l[z1] = e, l;
}
function _1({ layoutId: e }) {
  const t = Fe(Ks).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function W1(e, t) {
  const n = Fe(Cf).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Pn(!1, i, "lazy-strict-mode") : ot(!1, i, "lazy-strict-mode");
  }
}
function U1(e) {
  const t = Af(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function H1(e, t) {
  if (typeof Proxy > "u")
    return vo;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => vo(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && jr(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, vo(o, void 0, e, t)), n.get(o))
  });
}
const G1 = (e, t) => t.isSVG ?? Da(e) ? new vx(t) : new bx(t, {
  allowProjection: e !== js
});
class q1 extends Zt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = Tx(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Ur(t) && (this.unmountControls = t.subscribe(this.node));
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
let K1 = 0;
class X1 extends Zt {
  constructor() {
    super(...arguments), this.id = K1++, this.isExitComplete = !1;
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
          const a = yn(this.node, s, o);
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
const Y1 = {
  animation: {
    Feature: q1
  },
  exit: {
    Feature: X1
  }
};
function zi(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const Q1 = (e) => (t) => Ta(t) && e(t, zi(t));
function gi(e, t, n, i) {
  return Si(e, t, Q1(n), i);
}
const Vf = ({ current: e }) => e ? e.ownerDocument.defaultView : null, gc = (e, t) => Math.abs(e - t);
function Z1(e, t) {
  const n = gc(e.x, t.x), i = gc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const xc = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Ff {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Qi(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = ko(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, w = Z1(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !w)
        return;
      const { point: y } = m, { timestamp: k } = Le;
      this.history.push({ ...y, timestamp: k });
      const { onStart: v, onMove: M } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), M && M(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Qi(g, this.transformPagePoint), ae.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: w, onSessionEnd: y, resumeAnimation: k } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && k && k(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = ko(m.type === "pointercancel" ? this.lastMoveEventInfo : Qi(g, this.transformPagePoint), this.history);
      this.startEvent && w && w(m, v), y && y(m, v);
    }, !Ta(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = zi(t), c = Qi(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Le;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, ko(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Vi(gi(this.contextWindow, "pointermove", this.handlePointerMove, p), gi(this.contextWindow, "pointerup", this.handlePointerUp, p), gi(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (xc.has(i.overflowX) || xc.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    s.x === 0 && s.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += s.x, this.lastMoveEventInfo.point.y += s.y) : this.history.length > 0 && (this.history[0].x -= s.x, this.history[0].y -= s.y), this.scrollPositions.set(t, r), ae.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), jt(this.updatePoint);
  }
}
function Qi(e, t) {
  return t ? { point: t(e.point) } : e;
}
function yc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function ko({ point: e }, t) {
  return {
    point: e,
    delta: yc(e, If(t)),
    offset: yc(e, J1(t)),
    velocity: ey(t, 0.1)
  };
}
function J1(e) {
  return e[0];
}
function If(e) {
  return e[e.length - 1];
}
function ey(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = If(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ze(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ze(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ it(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function ty(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? ue(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? ue(n, e, i.max) : Math.min(e, n)), e;
}
function bc(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function ny(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: bc(e.x, n, r),
    y: bc(e.y, t, i)
  };
}
function wc(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function iy(e, t) {
  return {
    x: wc(e.x, t.x),
    y: wc(e.y, t.y)
  };
}
function ry(e, t) {
  let n = 0.5;
  const i = qe(e), r = qe(t);
  return r > i ? n = /* @__PURE__ */ Xn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Xn(e.min, e.max - r, t.min)), Mt(0, 1, n);
}
function oy(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const vs = 0.35;
function sy(e = vs) {
  return e === !1 ? e = 0 : e === !0 && (e = vs), {
    x: vc(e, "left", "right"),
    y: vc(e, "top", "bottom")
  };
}
function vc(e, t, n) {
  return {
    min: kc(e, t),
    max: kc(e, n)
  };
}
function kc(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const ay = /* @__PURE__ */ new WeakMap();
class ly {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = De(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (f) => {
      n && this.snapToCursor(zi(f).point), this.stopAnimation();
    }, o = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = K0(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), At((y) => {
        let k = this.getAxisMotionValue(y).get() || 0;
        if (Et.test(k)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const M = v.layout.layoutBox[y];
            M && (k = qe(M) * (parseFloat(k) / 100));
          }
        }
        this.originPoint[y] = k;
      }), g && ae.update(() => g(f, h), !1, !0), ms(this.visualElement, "transform");
      const { animationState: w } = this.visualElement;
      w && w.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: w } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: y } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = uy(y), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, y), this.updateAxis("y", h.point, y), this.visualElement.render(), w && ae.update(() => w(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Ff(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Vf(this.visualElement),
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
    if (!i || !Zi(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = ty(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && On(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = ny(i.layoutBox, t) : this.constraints = !1, this.elastic = sy(n), r !== this.constraints && !On(t) && i && this.constraints && !this.hasMutatedConstraints && At((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = oy(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !On(t))
      return !1;
    const i = t.current;
    ot(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = _0(i, r.root, this.visualElement.getTransformPagePoint());
    let o = iy(r.layout.layoutBox, s);
    if (n) {
      const a = n($0(o));
      this.hasMutatedConstraints = !!a, a && (o = Yd(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = At((d) => {
      if (!Zi(d, n, this.currentDirection))
        return;
      let f = l && l[d] || {};
      (o === !0 || o === d) && (f = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[d] : 0,
        bounceStiffness: h,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...s,
        ...f
      };
      return this.startAxisValueAnimation(d, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return ms(this.visualElement, t), i.start(Wr(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    At((t) => this.getAxisMotionValue(t).stop());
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
    At((n) => {
      const { drag: i } = this.getProps();
      if (!Zi(n, i, this.currentDirection))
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
    if (!On(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    At((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = ry({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), At((o) => {
      if (!Zi(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(ue(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    ay.set(this.visualElement, this);
    const t = this.visualElement.current, n = gi(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && ex(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      On(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = cy(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), ae.read(r);
    const a = Si(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (At((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = vs, dragMomentum: a = !0 } = t;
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
function Mc(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function cy(e, t, n) {
  const i = Il(e, Mc(n)), r = Il(t, Mc(n));
  return () => {
    i(), r();
  };
}
function Zi(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function uy(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class dy extends Zt {
  constructor(t) {
    super(t), this.removeGroupControls = kt, this.removeListeners = kt, this.controls = new ly(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || kt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Mo = (e) => (t, n) => {
  e && ae.update(() => e(t, n), !1, !0);
};
class fy extends Zt {
  constructor() {
    super(...arguments), this.removePointerDownListener = kt;
  }
  onPointerDown(t) {
    this.session = new Ff(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Vf(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Mo(t),
      onStart: Mo(n),
      onMove: Mo(i),
      onEnd: (s, o) => {
        delete this.session, r && ae.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = gi(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let No = !1;
class hy extends Np {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), No && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), gr.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), No = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || ae.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Sa.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    No = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Of(e) {
  const [t, n] = Tf(), i = Fe(Ks);
  return u(hy, { ...e, layoutGroup: i, switchLayoutGroup: Fe(Lf), isPresent: t, safeToRemove: n });
}
const py = {
  pan: {
    Feature: fy
  },
  drag: {
    Feature: dy,
    ProjectionNode: Sf,
    MeasureLayout: Of
  }
};
function Nc(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && ae.postRender(() => s(t, zi(t)));
}
class my extends Zt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Y0(t, (n, i) => (Nc(this.node, i, "Start"), (r) => Nc(this.node, r, "End"))));
  }
  unmount() {
  }
}
class gy extends Zt {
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
    this.unmount = Vi(Si(this.node.current, "focus", () => this.onFocus()), Si(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Sc(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && ae.postRender(() => s(t, zi(t)));
}
class xy extends Zt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = nx(t, (r, s) => (Sc(this.node, s, "Start"), (o, { success: a }) => Sc(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const ks = /* @__PURE__ */ new WeakMap(), So = /* @__PURE__ */ new WeakMap(), yy = (e) => {
  const t = ks.get(e.target);
  t && t(e);
}, by = (e) => {
  e.forEach(yy);
};
function wy({ root: e, ...t }) {
  const n = e || document;
  So.has(n) || So.set(n, {});
  const i = So.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(by, { root: e, ...t })), i[r];
}
function vy(e, t, n) {
  const i = wy(t);
  return ks.set(e, n), i.observe(e), () => {
    ks.delete(e), i.unobserve(e);
  };
}
const ky = {
  some: 0,
  all: 1
};
class My extends Zt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : ky[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = vy(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(Ny(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function Ny({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const Sy = {
  inView: {
    Feature: My
  },
  tap: {
    Feature: xy
  },
  focus: {
    Feature: gy
  },
  hover: {
    Feature: my
  }
}, Ty = {
  layout: {
    ProjectionNode: Sf,
    MeasureLayout: Of
  }
}, Cy = {
  ...Y1,
  ...Sy,
  ...py,
  ...Ty
}, Ay = /* @__PURE__ */ H1(Cy, G1);
function zf(e) {
  const t = Li(() => _t(e)), { isStatic: n } = Fe(Gr);
  if (n) {
    const [, i] = I(e);
    j(() => t.on("change", i), []);
  }
  return t;
}
function $f(e, t) {
  const n = zf(t()), i = () => n.set(t());
  return i(), wi(() => {
    const r = () => ae.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), jt(i);
    };
  }), n;
}
function Py(e) {
  hi.current = [], e();
  const t = $f(hi.current, e);
  return hi.current = void 0, t;
}
function Ey(e, t, n, i) {
  if (typeof e == "function")
    return Py(e);
  const s = typeof t == "function" ? t : fx(t, n, i), o = Array.isArray(e) ? Tc(e, s) : Tc([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function Tc(e, t) {
  const n = Li(() => []);
  return $f(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ye() {
  !Aa.current && sf();
  const [e] = I(Cr.current);
  return process.env.NODE_ENV !== "production" && jr(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function La(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Bf(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && La(t) ? ba(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function Dy(e, t, n) {
  return e * (t + 1) + n * t;
}
function Cc(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function Ly(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (Mn(e, r), i--);
  }
}
function Ry(e, t, n, i, r, s) {
  Ly(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: ue(r, s, i[o]),
      easing: /* @__PURE__ */ od(n, o)
    });
}
function Vy(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function Fy(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Iy = "easeInOut", To = 20;
function Oy(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Cc(f, m.at, d, c));
      continue;
    }
    let [g, w, y = {}] = m;
    y.at !== void 0 && (f = Cc(f, y.at, d, c));
    let k = 0;
    const v = (M, D, P, C = 0, S = 0) => {
      const T = zy(M), { delay: N = 0, times: $ = Md(T), type: K = t.type || "keyframes", repeat: B, repeatType: ie, repeatDelay: _ = 0, ...de } = D;
      let { ease: Y = t.ease || "easeOut", duration: H } = D;
      const z = typeof N == "function" ? N(C, S) : N, Q = T.length, fe = ha(K) ? K : r?.[K || "keyframes"];
      if (Q <= 2 && fe) {
        let Ce = 100;
        if (Q === 2 && jy(T)) {
          const mt = T[1] - T[0];
          Ce = Math.abs(mt);
        }
        const lt = {
          ...t,
          ...de
        };
        H !== void 0 && (lt.duration = /* @__PURE__ */ Ze(H));
        const Pe = yd(lt, Ce, fe);
        Y = Pe.ease, H = Pe.duration;
      }
      H ?? (H = s);
      const Oe = f + z;
      $.length === 1 && $[0] === 0 && ($[1] = 1);
      const pt = $.length - T.length;
      if (pt > 0 && kd($, pt), T.length === 1 && T.unshift(null), B && Pn(B < To, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${To} or apply repeat at the sequence level instead.`), B && B < To) {
        const Ce = H > 0 ? _ / H : 0;
        H = Dy(H, B, _);
        const lt = [...T], Pe = [...$];
        Y = Array.isArray(Y) ? [...Y] : [Y];
        const mt = [...Y], Jt = ie === "reverse" || ie === "mirror";
        let Rt = lt, Vt = mt;
        Jt && (Rt = [...lt].reverse(), ie === "reverse" && (Vt = [...mt].reverse().map((ct) => typeof ct == "function" ? /* @__PURE__ */ Js(ct) : ct)));
        for (let ct = 0; ct < B; ct++) {
          const V = Jt && ct % 2 === 0, Z = V ? Rt : lt, le = V ? Vt : mt, Ee = (ct + 1) * (1 + Ce);
          Ce > 0 && (T.push(T[T.length - 1]), $.push(Ee), Y.push("linear")), T.push(...Z);
          for (let se = 0; se < Z.length; se++)
            $.push(Pe[se] + Ee), Y.push(se === 0 ? "linear" : /* @__PURE__ */ od(le, se - 1));
        }
        Vy($, B, Ce);
      }
      const at = Oe + H;
      Ry(P, T, Y, $, Oe, at), k = Math.max(z + H, k), h = Math.max(at, h);
    };
    if (Ie(g)) {
      const M = Ac(g, a);
      v(w, y, Pc("default", M));
    } else {
      const M = Bf(g, w, i, l), D = M.length;
      for (let P = 0; P < D; P++) {
        w = w, y = y;
        const C = M[P], S = Ac(C, a);
        for (const T in w)
          v(w[T], $y(y, T), Pc(T, S), P, D);
      }
    }
    d = f, f += k;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const w = p[g];
      w.sort(Fy);
      const y = [], k = [], v = [];
      for (let C = 0; C < w.length; C++) {
        const { at: S, value: T, easing: N } = w[C];
        y.push(T), k.push(/* @__PURE__ */ Xn(0, h, S)), v.push(N || "easeOut");
      }
      k[0] !== 0 && (k.unshift(0), y.unshift(y[0]), v.unshift(Iy)), k[k.length - 1] !== 1 && (k.push(1), y.push(null)), o.has(m) || o.set(m, {
        keyframes: {},
        transition: {}
      });
      const M = o.get(m);
      M.keyframes[g] = y;
      const { type: D, ...P } = t;
      M.transition[g] = {
        ...P,
        duration: h,
        ease: v,
        times: k,
        ...n
      };
    }
  }), o;
}
function Ac(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Pc(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function zy(e) {
  return Array.isArray(e) ? e : [e];
}
function $y(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const By = (e) => typeof e == "number", jy = (e) => e.every(By);
function _y(e, t) {
  return Ie(e) || typeof e == "number" || typeof e == "string" && !La(t);
}
function jf(e, t, n, i) {
  const r = [];
  if (_y(e, t))
    r.push(vf(e, La(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Bf(e, t, i), o = s.length;
    ot(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...G0(l, t, c, rf.get(l))) : r.push(...Gd(w0(l) ?? q0, l, t, c));
    }
  }
  return r;
}
function Wy(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = _t(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return Oy(r, t, n, { spring: Mi }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...jf(l, o, a));
  }), i;
}
function Uy(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Hy(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), Uy(s)) {
      const { onComplete: h, ...p } = o || {};
      typeof h == "function" && (c = h), l = Wy(s, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = jf(s, o, { ...d, ...p }, t);
    }
    const f = new Gg(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      Mn(t.animations, f);
    })), f;
  }
  return r;
}
const Co = Object.assign(Hy(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: b0,
  removeEffect: Ud
}), J = Ay;
function Ti(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function k4(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function _f(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function $i(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : _f(t);
}
function Wf(e, t = Date.now()) {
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
function Gy(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function M4(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function re(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const qy = typeof window > "u" ? j : He, Ky = pe.out;
function Ra(e) {
  const t = F(null), [n, i] = I(0), [r, s] = I(!1), [o, a] = I(e), l = F(e);
  l.current !== e && (l.current = e, o && a(!1)), qy(() => {
    const d = t.current;
    if (!d) return;
    const f = () => {
      const p = d.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (f(), s(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(f);
    return h.observe(d), () => h.disconnect();
  }, []);
  const c = ye();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : ee.settle, ease: Ky },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Xy = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Dr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Yy({ startedAt: e, className: t }) {
  const [n, i] = I(() => Date.now());
  j(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: $i(r) });
}
function Uf({ open: e }) {
  const t = ye() === !0;
  return /* @__PURE__ */ u(
    J.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : ee.tick, ease: pe.out },
      children: /* @__PURE__ */ u(q, { name: "chevron-down" })
    }
  );
}
function Hf({ open: e, id: t, className: n, children: i }) {
  const r = Ra(e);
  return /* @__PURE__ */ u(J.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Qy(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Dr(e, Date.now()))} seconds`;
  const n = Dr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function Gf({ step: e, defaultOpen: t }) {
  const [n, i] = I(t ?? e.status === "failed");
  j(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = st(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: O(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          o ? "bg-fail-wash" : s ? "bg-accent-wash" : "bg-transparent",
          c && !o && !s && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(q, { name: Xy[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ u(Yy, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: $i(Dr(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Uf, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: Qy(e) })
        ]
      }
    ),
    /* @__PURE__ */ b(Hf, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
function Zy(e) {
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
function Jy({ steps: e, defaultCollapsed: t }) {
  const [n, i] = I(!t), r = st();
  j(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Dr(a, Date.now()), 0);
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(q, { name: "dots" }) }),
          /* @__PURE__ */ b("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ b("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            $i(s)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Uf, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Hf, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ u(Gf, { step: o }, o.id)) })
  ] });
}
function eb({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: Zy(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(Jy, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(Gf, { step: n.step }, n.step.id)
  ) });
}
function tb({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ b("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(q, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(q, { name: "xmark" }) }),
      /* @__PURE__ */ b("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ b("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: O("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(q, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function nb({ startedAt: e }) {
  const [t, n] = I(() => Date.now());
  return j(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(X, { children: $i(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function N4({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? Ti(e.revision) : null,
    n ? /* @__PURE__ */ u(nb, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? _f(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(q, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(q, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ b("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ b("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(eb, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(tb, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function Ec(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const Ci = Xr(/[A-Za-z]/), Va = Xr(/[\dA-Za-z]/);
function ib(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Hn(e) {
  return e !== null && e < -2;
}
function Je(e) {
  return e !== null && (e < 0 || e === 32);
}
function Ot(e) {
  return e === -2 || e === -1 || e === 32;
}
const Kr = Xr(new RegExp("\\p{P}|\\p{S}", "u")), Nn = Xr(/\s/);
function Xr(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function rb(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Yr = (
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
      return lb;
    if (typeof e == "function")
      return Qr(e);
    if (typeof e == "object")
      return Array.isArray(e) ? ob(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        sb(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return ab(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function ob(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Yr(e[n]);
  return Qr(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function sb(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Qr(n);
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
function ab(e) {
  return Qr(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Qr(e) {
  return t;
  function t(n, i, r) {
    return !!(cb(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function lb() {
  return !0;
}
function cb(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const qf = [], ub = !0, xi = !1, Ms = "skip";
function Kf(e, t, n, i) {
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
  const c = Yr(s), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const g = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof g.type == "string") {
      const y = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(w, "name", {
        value: "node (" + (h.type + (y ? "<" + y + ">" : "")) + ")"
      });
    }
    return w;
    function w() {
      const y = !s || c(h, p, m[m.length - 1] || void 0);
      let k = qf;
      if (a && y && (k = Dc(a(h, m, p)), k[0] === xi))
        return k;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && k[0] !== Ms) {
          let M = (r ? -1 : v.children.length) + d;
          const D = [...m, v];
          for (; M > -1 && M < v.children.length; ) {
            const P = v.children[M], C = f(P, M, D)();
            if (C[0] === xi)
              return C;
            M = typeof C[1] == "number" ? C[1] : M + d;
          }
        }
      }
      if (l && y) {
        const v = Dc(l(h, m, p));
        if (v[0] === Ms)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === xi || typeof v[1] == "number")
          return v;
      }
      return k;
    }
  }
}
function Dc(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [ub, e] : e == null ? qf : [e];
}
function db(e, t, n) {
  const r = Yr((n || {}).ignore || []), s = fb(t);
  let o = -1;
  for (; ++o < s.length; )
    Kf(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Ms;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = s[o][0], m = s[o][1];
    let g = 0, w = !1, y = [];
    p.lastIndex = 0;
    let k = p.exec(c.value);
    for (; k; ) {
      const M = k.index, D = {
        index: k.index,
        input: k.input,
        stack: [...d, c]
      };
      let P = m(...k, D);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = M + 1;
      else {
        if (g !== M && v({ type: "text", value: c.value.slice(g, M) }), Array.isArray(P))
          for (const C of P) v(C);
        else P && v(P);
        g = M + k[0].length, w = !0;
      }
      if (!p.global)
        break;
      k = p.exec(c.value);
    }
    return w ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...y)) : y = [c], f + y.length;
    function v(M) {
      const D = y[y.length - 1];
      D && D.type === "text" && M.type === "text" ? D.value += M.value : y.push(M);
    }
  }
}
function fb(e) {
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
    t.push([hb(r[0]), pb(r[1])]);
  }
  return t;
}
function hb(e) {
  return typeof e == "string" ? new RegExp(rb(e), "g") : e;
}
function pb(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Ao = "phrasing", Po = ["autolink", "link", "image", "label"];
function mb() {
  return {
    transforms: [kb],
    enter: {
      literalAutolink: xb,
      literalAutolinkEmail: Eo,
      literalAutolinkHttp: Eo,
      literalAutolinkWww: Eo
    },
    exit: {
      literalAutolink: vb,
      literalAutolinkEmail: wb,
      literalAutolinkHttp: yb,
      literalAutolinkWww: bb
    }
  };
}
function gb() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Ao,
        notInConstruct: Po
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Ao,
        notInConstruct: Po
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Ao,
        notInConstruct: Po
      }
    ]
  };
}
function xb(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function Eo(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function yb(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function bb(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function wb(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function vb(e) {
  this.exit(e);
}
function kb(e) {
  db(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Mb],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Nb]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function Mb(e, t, n, i, r) {
  let s = "";
  if (!Xf(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !Sb(n)))
    return !1;
  const o = Tb(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function Nb(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Xf(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function Sb(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Tb(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Ec(e, "(");
  let s = Ec(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Xf(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || Nn(n) || Kr(n)) && (!t || n !== 47);
}
function Bi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
Yf.peek = Fb;
function Cb() {
  this.buffer();
}
function Ab(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Pb() {
  this.buffer();
}
function Eb(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Db(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Bi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Lb(e) {
  this.exit(e);
}
function Rb(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Bi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Vb(e) {
  this.exit(e);
}
function Fb() {
  return "[";
}
function Yf(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function Ib() {
  return {
    enter: {
      gfmFootnoteCallString: Cb,
      gfmFootnoteCall: Ab,
      gfmFootnoteDefinitionLabelString: Pb,
      gfmFootnoteDefinition: Eb
    },
    exit: {
      gfmFootnoteCallString: Db,
      gfmFootnoteCall: Lb,
      gfmFootnoteDefinitionLabelString: Rb,
      gfmFootnoteDefinition: Vb
    }
  };
}
function Ob(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: Yf },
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
        t ? Qf : zb
      )
    )), c(), l;
  }
}
function zb(e, t, n) {
  return t === 0 ? e : Qf(e, t, n);
}
function Qf(e, t, n) {
  return (n ? "" : "    ") + e;
}
const $b = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Fa.attention = Ub;
Fa.peek = Hb;
function Bb() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: _b },
    exit: { strikethrough: Wb }
  };
}
function jb() {
  return {
    handlers: { delete: Fa },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: $b
      }
    ]
  };
}
function _b(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Wb(e) {
  this.exit(e);
}
function Fa(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function Ub() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Hb() {
  return "~";
}
function Gb(e) {
  return e.length;
}
function qb(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Gb, s = [], o = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], w = [];
    let y = -1;
    for (e[d].length > c && (c = e[d].length); ++y < e[d].length; ) {
      const k = Kb(e[d][y]);
      if (n.alignDelimiters !== !1) {
        const v = r(k);
        w[y] = v, (l[y] === void 0 || v > l[y]) && (l[y] = v);
      }
      g.push(k);
    }
    o[d] = g, a[d] = w;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      s[f] = Lc(i[f]);
  else {
    const g = Lc(i);
    for (; ++f < c; )
      s[f] = g;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const g = s[f];
    let w = "", y = "";
    g === 99 ? (w = ":", y = ":") : g === 108 ? w = ":" : g === 114 && (y = ":");
    let k = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - w.length - y.length
    );
    const v = w + "-".repeat(k) + y;
    n.alignDelimiters !== !1 && (k = w.length + k + y.length, k > l[f] && (l[f] = k), p[f] = k), h[f] = v;
  }
  o.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < o.length; ) {
    const g = o[d], w = a[d], y = n.fillRows === !1 ? Math.max(1, o[d === 1 ? 0 : d].length) : c;
    f = -1;
    const k = [];
    for (; ++f < y; ) {
      const v = g[f] || "";
      let M = "", D = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (w[f] || 0), C = s[f];
        if (C === 114)
          M = " ".repeat(P);
        else if (C === 99) {
          const S = P / 2;
          P % 2 ? (M = " ".repeat(S + 0.5), D = " ".repeat(S - 0.5)) : (M = " ".repeat(S), D = M);
        } else
          D = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && k.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || f) && k.push(" "), n.alignDelimiters !== !1 && k.push(M), k.push(v), n.alignDelimiters !== !1 && k.push(D), n.padding !== !1 && k.push(" "), (n.delimiterEnd !== !1 || f !== y - 1) && k.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? k.join("").replace(/ +$/, "") : k.join("")
    );
  }
  return m.join(`
`);
}
function Kb(e) {
  return e == null ? "" : String(e);
}
function Lc(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Xb(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    Yb
  );
  return r(), o;
}
function Yb(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Qb(e, t) {
  return Rc(e, t.inConstruct, !0) && !Rc(e, t.notInConstruct, !1);
}
function Rc(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Vc(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Qb(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function Zb(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function Jb(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function ew(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function tw(e, t, n, i) {
  const r = ew(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (Jb(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(s, nw);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(Zb(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function nw(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ia(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function iw(e, t, n, i) {
  const r = Ia(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function rw(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function Ai(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Lr(e) {
  if (e === null || Je(e) || Nn(e))
    return 1;
  if (Kr(e))
    return 2;
}
function Rr(e, t, n) {
  const i = Lr(e), r = Lr(t);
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
Zf.peek = ow;
function Zf(e, t, n, i) {
  const r = rw(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Rr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Ai(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Rr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Ai(f));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function ow(e, t, n) {
  return n.options.emphasis || "*";
}
function Jf(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), Kf(e, s, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return o(l, f, d);
  }
}
const sw = {};
function Oa(e, t) {
  const n = sw, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return eh(e, i, r);
}
function eh(e, t, n) {
  if (aw(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Fc(e.children, t, n);
  }
  return Array.isArray(e) ? Fc(e, t, n) : "";
}
function Fc(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = eh(e[r], t, n);
  return i.join("");
}
function aw(e) {
  return !!(e && typeof e == "object");
}
function lw(e, t) {
  let n = !1;
  return Jf(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, xi;
  }), !!((!e.depth || e.depth < 3) && Oa(e) && (t.options.setext || n));
}
function cw(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (lw(e, n)) {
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
  return /^[\t ]/.test(c) && (c = Ai(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
th.peek = uw;
function th(e) {
  return e.value || "";
}
function uw() {
  return "<";
}
nh.peek = dw;
function nh(e, t, n, i) {
  const r = Ia(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function dw() {
  return "!";
}
ih.peek = fw;
function ih(e, t, n, i) {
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
function fw() {
  return "!";
}
rh.peek = hw;
function rh(e, t, n) {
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
function hw() {
  return "`";
}
function oh(e, t) {
  const n = Oa(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
sh.peek = pw;
function sh(e, t, n, i) {
  const r = Ia(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (oh(e, n)) {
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
function pw(e, t, n) {
  return oh(e, n) ? "<" : "[";
}
ah.peek = mw;
function ah(e, t, n, i) {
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
function mw() {
  return "[";
}
function za(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function gw(e) {
  const t = za(e), n = e.options.bulletOther;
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
function xw(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function lh(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function yw(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? xw(n) : za(n);
  const a = e.ordered ? o === "." ? ")" : "." : gw(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), lh(n) === o && d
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
function bw(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function ww(e, t, n, i) {
  const r = bw(n);
  let s = n.bulletCurrent || za(n);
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
  function d(f, h, p) {
    return h ? (p ? "" : " ".repeat(o)) + f : (p ? s : s + " ".repeat(o - s.length)) + f;
  }
}
function vw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const kw = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Yr([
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
function Mw(e, t, n, i) {
  return (e.children.some(function(o) {
    return kw(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Nw(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
ch.peek = Sw;
function ch(e, t, n, i) {
  const r = Nw(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Rr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = Ai(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Rr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + Ai(f));
  const p = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Sw(e, t, n) {
  return n.options.strong || "*";
}
function Tw(e, t, n, i) {
  return n.safe(e.value, i);
}
function Cw(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Aw(e, t, n) {
  const i = (lh(n) + (n.options.ruleSpaces ? " " : "")).repeat(Cw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ns = {
  blockquote: Xb,
  break: Vc,
  code: tw,
  definition: iw,
  emphasis: Zf,
  hardBreak: Vc,
  heading: cw,
  html: th,
  image: nh,
  imageReference: ih,
  inlineCode: rh,
  link: sh,
  linkReference: ah,
  list: yw,
  listItem: ww,
  paragraph: vw,
  root: Mw,
  strong: ch,
  text: Tw,
  thematicBreak: Aw
};
function Pw() {
  return {
    enter: {
      table: Ew,
      tableData: Ic,
      tableHeader: Ic,
      tableRow: Lw
    },
    exit: {
      codeText: Rw,
      table: Dw,
      tableData: Do,
      tableHeader: Do,
      tableRow: Do
    }
  };
}
function Ew(e) {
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
function Dw(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Lw(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Do(e) {
  this.exit(e);
}
function Ic(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Rw(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Vw));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Vw(e, t) {
  return t === "|" ? t : e;
}
function Fw(e) {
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
    join: [Iw],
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
  function o(p, m, g, w) {
    const y = d(p, g, w), k = y[0];
    if (k) {
      let v = p.align ? p.align.length : 0, M = -1;
      if (!v)
        for (; ++M < y.length; )
          y[M].length > v && (v = y[M].length);
      for (; k.length < v; ) k.push("");
    }
    return c(y, p.align);
  }
  function a(p, m, g, w) {
    const y = f(p, g, w), k = c([y]);
    return k.slice(0, k.indexOf(`
`));
  }
  function l(p, m, g, w) {
    const y = g.enter("tableCell"), k = g.enter("phrasing"), v = g.containerPhrasing(p, {
      ...w,
      before: s,
      after: s
    });
    return k(), y(), v;
  }
  function c(p, m) {
    return qb(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, g) {
    const { children: w } = p;
    let y = -1;
    const k = [], v = m.enter("table");
    for (; ++y < w.length; )
      k[y] = f(w[y], m, g);
    return v(), k;
  }
  function f(p, m, g) {
    const { children: w } = p;
    let y = -1;
    const k = [], v = m.enter("tableRow");
    for (; ++y < w.length; )
      k[y] = l(w[y], p, m, g);
    return v(), k;
  }
  function h(p, m, g) {
    const w = Ns.inlineCode(p, m, g);
    if (!g.stack.includes("tableCell")) return w;
    const y = [];
    let k = 0, v = w.indexOf("|");
    for (; v !== -1; ) {
      let M = v;
      for (; M > k && w.charCodeAt(M - 1) === 92; )
        M--;
      y.push(w.slice(k, v)), (v - M) % 2 === 0 && y.push("\\"), k = v, v = w.indexOf("|", v + 1);
    }
    return y.push(w.slice(k)), y.join("");
  }
}
function Iw(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ow(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Ow(e, t) {
  let n = !1;
  return Jf(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, xi;
  }), !!((!e.depth || e.depth < 3) && Oa(e) && (t.options.setext || n));
}
function zw() {
  return {
    exit: {
      taskListCheckValueChecked: Oc,
      taskListCheckValueUnchecked: Oc,
      paragraph: Bw
    }
  };
}
function $w() {
  return {
    handlers: { paragraph: jw },
    join: [_w]
  };
}
function Oc(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Bw(e) {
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
function jw(e, t, n, i) {
  if (!t || t.type !== "listItem" || uh(t) !== e)
    return Ns.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = Ns.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function _w(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = uh(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function uh(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Ww() {
  return [
    mb(),
    Ib(),
    Bb(),
    Pw(),
    zw()
  ];
}
function Uw(e) {
  return {
    extensions: [
      gb(),
      Ob(e),
      jb(),
      Fw(e),
      $w()
    ]
  };
}
function xr(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const zc = {}.hasOwnProperty;
function Hw(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Gw(t, e[n]);
  return t;
}
function Gw(e, t) {
  let n;
  for (n in t) {
    const r = (zc.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        zc.call(r, o) || (r[o] = []);
        const a = s[o];
        qw(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function qw(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  xr(e, 0, 0, i);
}
const Kw = {
  tokenize: ev,
  partial: !0
}, dh = {
  tokenize: tv,
  partial: !0
}, fh = {
  tokenize: nv,
  partial: !0
}, hh = {
  tokenize: iv,
  partial: !0
}, Xw = {
  tokenize: rv,
  partial: !0
}, ph = {
  name: "wwwAutolink",
  tokenize: Zw,
  previous: gh
}, mh = {
  name: "protocolAutolink",
  tokenize: Jw,
  previous: xh
}, Ht = {
  name: "emailAutolink",
  tokenize: Qw,
  previous: yh
}, Lt = {};
function Yw() {
  return {
    text: Lt
  };
}
let sn = 48;
for (; sn < 123; )
  Lt[sn] = Ht, sn++, sn === 58 ? sn = 65 : sn === 91 && (sn = 97);
Lt[43] = Ht;
Lt[45] = Ht;
Lt[46] = Ht;
Lt[95] = Ht;
Lt[72] = [Ht, mh];
Lt[104] = [Ht, mh];
Lt[87] = [Ht, ph];
Lt[119] = [Ht, ph];
function Qw(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(f) {
    return !Ss(f) || !yh.call(i, i.previous) || $a(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Ss(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Xw, d, c)(f) : f === 45 || f === 95 || Va(f) ? (s = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return s && r && Ci(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function Zw(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !gh.call(i, i.previous) || $a(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Kw, e.attempt(dh, e.attempt(fh, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function Jw(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(f) {
    return (f === 72 || f === 104) && xh.call(i, i.previous) && !$a(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (Ci(f) && r.length < 5)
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
    return f === null || ib(f) || Je(f) || Nn(f) || Kr(f) ? n(f) : e.attempt(dh, e.attempt(fh, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function ev(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function tv(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(hh, l, a)(c) : c === null || Je(c) || Nn(c) || c !== 45 && Kr(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function nv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(hh, t, s)(o) : o === null || Je(o) || Nn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function iv(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Je(a) || Nn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Je(a) || Nn(a) ? t(a) : i(a);
  }
  function s(a) {
    return Ci(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : Ci(a) ? (e.consume(a), o) : n(a);
  }
}
function rv(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Va(s) ? n(s) : t(s);
  }
}
function gh(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Je(e);
}
function xh(e) {
  return !Ci(e);
}
function yh(e) {
  return !(e === 47 || Ss(e));
}
function Ss(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Va(e);
}
function $a(e) {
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
function ov(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function zt(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let s = 0;
  return o;
  function o(l) {
    return Ot(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Ot(l) && s++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const sv = {
  partial: !0,
  tokenize: av
};
function av(e, t, n) {
  return i;
  function i(s) {
    return Ot(s) ? zt(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || Hn(s) ? t(s) : n(s);
  }
}
const lv = {
  tokenize: gv,
  partial: !0
};
function cv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: hv,
        continuation: {
          tokenize: pv
        },
        exit: mv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: fv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: uv,
        resolveTo: dv
      }
    }
  };
}
function uv(e, t, n) {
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
    const c = Bi(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function dv(e, t) {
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
function fv(e, t, n) {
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
      f === null || f === 91 || Je(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Bi(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Je(f) || (o = !0), s++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), s++, c) : c(f);
  }
}
function hv(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let s, o = 0, a;
  return l;
  function l(m) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(m) {
    return m === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", d) : n(m);
  }
  function d(m) {
    if (
      // Too long.
      o > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || Je(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = Bi(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Je(m) || (a = !0), o++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), zt(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function pv(e, t, n) {
  return e.check(sv, t, e.attempt(lv, t, n));
}
function mv(e) {
  e.exit("gfmFootnoteDefinition");
}
function gv(e, t, n) {
  const i = this;
  return zt(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function xv(e) {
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
            }, h = [["enter", d, a], ["enter", o[c][1], a], ["exit", o[c][1], a], ["enter", f, a]], p = a.parser.constructs.insideSpan.null;
            p && xr(h, h.length, 0, ov(p, o.slice(c + 1, l), a)), xr(h, h.length, 0, [["exit", f, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", d, a]]), xr(o, c - 1, l - c + 3, h), l = c + h.length - 2;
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
    function h(m) {
      return c === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(m) : (o.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const g = Lr(c);
      if (m === 126)
        return f > 1 ? l(m) : (o.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const w = o.exit("strikethroughSequenceTemporary"), y = Lr(m);
      return w._open = !y || y === 2 && !!g, w._close = !g || g === 2 && !!y, a(m);
    }
  }
}
class yv {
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
    bv(this, t, n, i);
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
function bv(e, t, n, i) {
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
function wv(e, t) {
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
function vv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: kv,
        resolveAll: Mv
      }
    }
  };
}
function kv(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(N) {
    let $ = i.events.length - 1;
    for (; $ > -1; ) {
      const {
        type: ie
      } = i.events[$][1];
      if (ie === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ie === "linePrefix")
        $--;
      else
        break;
    }
    const K = $ > -1 ? i.events[$][1].type : null, B = K === "tableHead" || K === "tableRow" ? P : l;
    return B === P && i.parser.lazy[i.now().line] ? n(N) : B(N);
  }
  function l(N) {
    return e.enter("tableHead"), e.enter("tableRow"), c(N);
  }
  function c(N) {
    return N === 124 || (o = !0, s += 1), d(N);
  }
  function d(N) {
    return N === null ? n(N) : Hn(N) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(N), e.exit("lineEnding"), p) : n(N) : Ot(N) ? zt(e, d, "whitespace")(N) : (s += 1, o && (o = !1, r += 1), N === 124 ? (e.enter("tableCellDivider"), e.consume(N), e.exit("tableCellDivider"), o = !0, d) : (e.enter("data"), f(N)));
  }
  function f(N) {
    return N === null || N === 124 || Je(N) ? (e.exit("data"), d(N)) : (e.consume(N), N === 92 ? h : f);
  }
  function h(N) {
    return N === 92 || N === 124 ? (e.consume(N), f) : f(N);
  }
  function p(N) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(N) : (e.enter("tableDelimiterRow"), o = !1, Ot(N) ? zt(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(N) : m(N));
  }
  function m(N) {
    return N === 45 || N === 58 ? w(N) : N === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(N), e.exit("tableCellDivider"), g) : D(N);
  }
  function g(N) {
    return Ot(N) ? zt(e, w, "whitespace")(N) : w(N);
  }
  function w(N) {
    return N === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(N), e.exit("tableDelimiterMarker"), y) : N === 45 ? (s += 1, y(N)) : N === null || Hn(N) ? M(N) : D(N);
  }
  function y(N) {
    return N === 45 ? (e.enter("tableDelimiterFiller"), k(N)) : D(N);
  }
  function k(N) {
    return N === 45 ? (e.consume(N), k) : N === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(N), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(N));
  }
  function v(N) {
    return Ot(N) ? zt(e, M, "whitespace")(N) : M(N);
  }
  function M(N) {
    return N === 124 ? m(N) : N === null || Hn(N) ? !o || r !== s ? D(N) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(N)) : D(N);
  }
  function D(N) {
    return n(N);
  }
  function P(N) {
    return e.enter("tableRow"), C(N);
  }
  function C(N) {
    return N === 124 ? (e.enter("tableCellDivider"), e.consume(N), e.exit("tableCellDivider"), C) : N === null || Hn(N) ? (e.exit("tableRow"), t(N)) : Ot(N) ? zt(e, C, "whitespace")(N) : (e.enter("data"), S(N));
  }
  function S(N) {
    return N === null || N === 124 || Je(N) ? (e.exit("data"), C(N)) : (e.consume(N), N === 92 ? T : S);
  }
  function T(N) {
    return N === 92 || N === 124 ? (e.consume(N), S) : S(N);
  }
}
function Mv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new yv();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && ($c(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], f = Ji(h, t, s, r, void 0, f), s = [0, 0, 0, 0]), o[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], f = Ji(h, t, s, r, void 0, f)), s = o, o = [s[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], f = Ji(h, t, s, r, n, f)) : o[1] !== 0 && (f = Ji(h, t, o, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && $c(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = wv(t.events, n));
  }
  return e;
}
function Ji(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, zn(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = zn(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = zn(t.events, n[2]), d = zn(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", f, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(m, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", f, t]]);
  }
  return r !== void 0 && (s.end = Object.assign({}, zn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function $c(e, t, n, i, r) {
  const s = [], o = zn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function zn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Nv = {
  name: "tasklistCheck",
  tokenize: Tv
};
function Sv() {
  return {
    text: {
      91: Nv
    }
  };
}
function Tv(e, t, n) {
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
    return Je(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Hn(l) ? t(l) : Ot(l) ? e.check({
      tokenize: Cv
    }, t, n)(l) : n(l);
  }
}
function Cv(e, t, n) {
  return zt(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Av(e) {
  return Hw([
    Yw(),
    cv(),
    xv(e),
    vv(),
    Sv()
  ]);
}
const Pv = {};
function Ev(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Pv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Av(n)), s.push(Ww()), o.push(Uw(n));
}
const Dv = ["img"], Lv = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: O("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Rv = [Ev];
function S4({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: O(t && "md-streaming"), children: /* @__PURE__ */ u(
    Tp,
    {
      skipHtml: !0,
      remarkPlugins: Rv,
      disallowedElements: Dv,
      components: Lv,
      children: e
    }
  ) });
}
const Vv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function Fv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Bc({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function T4({ spec: e }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(q, { name: "lock" }),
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
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(q, { name: "chevron-down" }) })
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
        const i = Fv(t);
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
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Vv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Bc, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Bc, { children: `${e.params.length} setting${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: re(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Iv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function C4({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = Iv(e), c = e.provisional && n;
  return /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ b("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(q, { name: "ruler" }),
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
function A4(e) {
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
function P4({ designs: e, onChoose: t }) {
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
const Ov = {
  accent: "bg-accent text-on-accent hover:bg-accent-hover disabled:bg-raised disabled:text-muted",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, zv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ge = _s(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ b(
    "button",
    {
      ref: c,
      type: a,
      className: O(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
        Ov[t],
        t !== "accent" && "disabled:opacity-50",
        zv[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(q, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ u(q, { name: r }) : null
      ]
    }
  );
});
function ji({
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
      className: O(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u(q, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const $v = pe.out;
function Ts({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const s = st(), o = ye(), a = F([]), [l, c] = I(null), d = e.findIndex((g) => g.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (g) => {
    const w = (g + e.length) % e.length;
    a.current[w]?.focus();
  }, m = (g) => {
    g !== n && (vn("toggle"), i(g));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (g) => {
        g.currentTarget.contains(g.relatedTarget) || c(null);
      },
      className: O(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((g, w) => /* @__PURE__ */ b(
        "button",
        {
          ref: (y) => {
            a.current[w] = y;
          },
          type: "button",
          role: "radio",
          "aria-checked": w === f,
          tabIndex: w === h ? 0 : -1,
          onFocus: () => c(w),
          onClick: () => m(g.value),
          onKeyDown: (y) => {
            if (y.key === "ArrowRight" || y.key === "ArrowDown") p(w + 1);
            else if (y.key === "ArrowLeft" || y.key === "ArrowUp") p(w - 1);
            else if (y.key === "Home") p(0);
            else if (y.key === "End") p(e.length - 1);
            else if (y.key === "Enter" || y.key === " ") m(g.value);
            else return;
            y.preventDefault();
          },
          className: O(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            w === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            w === f ? /* @__PURE__ */ u(
              J.span,
              {
                layoutId: s,
                "aria-hidden": !0,
                transition: { duration: o ? 0 : ee.settle, ease: $v },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: g.label })
          ]
        },
        g.value
      ))
    }
  );
}
const Bv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], jv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function E4(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function D4({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = I(""), [o, a] = I(null), [l, c] = I(""), [d, f] = I(null), [h, p] = I(null), m = e.filter((P) => P.state !== "open"), g = e.find((P) => P.state === "open"), [w, y] = I(g?.id);
  if (g && w !== g.id && (y(g.id), s(""), f(null)), !g) return null;
  const k = o ?? g.unit, v = h === g.id || !!i, M = async (P) => {
    if (!(!t || v)) {
      p(g.id), f(null);
      try {
        await t(g, P);
      } catch (C) {
        f(C instanceof Error ? C.message : String(C));
      } finally {
        p(null);
      }
    }
  }, D = (P) => {
    P.preventDefault(), r.trim() && M({ size: r.trim(), unit: k, how: l || void 0 });
  };
  return /* @__PURE__ */ b("section", { "aria-label": `Size needed: ${re(g.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((P) => /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: re(P.name) }),
      /* @__PURE__ */ b("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ b("form", { onSubmit: D, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "text-label truncate text-ink", children: re(g.name) }),
        /* @__PURE__ */ b("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ b("span", { className: "text-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${re(g.name)}`,
              disabled: v,
              onClick: () => {
                M({ skip: !0 });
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
        t ? /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ b("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${re(g.name)} in ${k === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: k === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (P) => {
                    s(P.target.value), f(null);
                  },
                  className: O(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Ts, { label: "Unit", options: Bv, value: k, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Ts, { label: "Measured with", options: jv, value: l, onValueChange: c }),
          /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ge, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ b(ge, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                M({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ge, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
function Cs(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function bh(e, t, n, i = new yi()) {
  if ("axis" in e) {
    const r = new R(...e.origin);
    return i.makeRotationAxis(new R(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function _v(e, t) {
  const n = new yi();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? Cs(t.track, i) : -1;
    t && r >= 0 ? bh(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Zr(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function Wv(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Zr) ? "mm" : "°";
}
function Uv(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Zr(a)) {
    const l = a[0], c = a[a.length - 1], d = new R(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new Xt((f.x - h.x) * s / 2, (h.y - f.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new Xt(Math.min(260, s * 0.45), 0);
}
function Hv(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const l = t.children.filter((p) => "axis" in e ? Cs(e, p) >= 0 : Cs(e, p) === o).flatMap((p) => {
      const m = p.geometry.getAttribute("position"), g = Math.ceil(m.count / 4e3);
      return Array.from({ length: Math.ceil(m.count / g) }, (w, y) => new R().fromBufferAttribute(m, y * g));
    });
    if (!l.length) continue;
    const c = l.reduce((p, m) => p.add(m), new R()).divideScalar(l.length), d = new R();
    if ("axis" in e) {
      const p = new R(...e.axis).normalize(), m = new R(...e.origin), g = (v) => v.clone().sub(m).addScaledVector(p, -v.clone().sub(m).dot(p)), w = Math.max(...l.map((v) => g(v).length()));
      let y = g(c);
      y.length() < w * 0.05 && (y = g(l.reduce((v, M) => g(M).length() > g(v).length() ? M : v)));
      const k = l.map((v) => v.clone().sub(m).dot(p));
      d.copy(m).addScaledVector(p, (Math.min(...k) + Math.max(...k)) / 2).addScaledVector(y.normalize(), w * 1.12);
    } else {
      const p = e.matrices[o], m = p[i === n ? 0 : n], g = new R(m[3] - p[i][3], m[7] - p[i][7], m[11] - p[i][11]);
      Zr(p) && g.length() ? (g.normalize(), d.copy(c).addScaledVector(g, Math.max(...l.map((w) => w.clone().sub(c).dot(g))) * 1.1)) : d.copy(l.reduce((w, y) => y.distanceTo(c) > w.distanceTo(c) ? y : w)).sub(c).multiplyScalar(1.05).add(c);
    }
    const f = e.positions.map((p, m) => d.clone().applyMatrix4(bh(e, m, o))), h = f.reduce((p, m, g) => g ? p + m.distanceTo(f[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: f, far: h });
  }
  return r && r.far > 1e-3 ? r.path : [];
}
function Gv(e, t, n, i) {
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
const qv = (e) => "matrices" in e && e.matrices.every(Zr);
function Kv({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = F({ handle: null, tag: null }), o = F(null), [a, l] = I(!1), c = () => {
    o.current = null, l(!1);
  }, d = (g) => (w) => {
    s.current[g] = w, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = qv(t), h = Wv(t), p = t.positions[n] !== t.at, m = Number(t.positions[n].toFixed(h === "mm" ? 1 : 0));
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: d("handle"),
        type: "button",
        tabIndex: -1,
        "aria-hidden": "true",
        "data-motion": t.name,
        title: f ? "Drag to slide it" : "Drag to swing it",
        className: "absolute top-0 left-0 z-20 grid size-9 cursor-grab touch-none place-items-center rounded-full border-[1.5px] border-ink bg-ground text-ink shadow-[var(--shadow-panel)] hover:bg-raised active:cursor-grabbing pointer-coarse:size-11",
        style: { visibility: "hidden" },
        onPointerDown: (g) => {
          if (g.stopPropagation(), g.button !== 0) return;
          const w = i()[n], y = g.currentTarget.offsetParent?.getBoundingClientRect();
          !w || !y || (g.currentTarget.setPointerCapture(g.pointerId), o.current = { id: g.pointerId, dx: w.x - (g.clientX - y.left), dy: w.y - (g.clientY - y.top), frame: n }, l(!0));
        },
        onPointerMove: (g) => {
          g.stopPropagation();
          const w = o.current, y = g.currentTarget.offsetParent?.getBoundingClientRect();
          if (!w || w.id !== g.pointerId || !y) return;
          const k = Gv(i(), w.frame, g.clientX - y.left + w.dx, g.clientY - y.top + w.dy);
          k !== w.frame && (w.frame = k, r(k));
        },
        onPointerUp: (g) => {
          g.stopPropagation(), c();
        },
        onLostPointerCapture: c,
        onPointerCancel: c,
        children: /* @__PURE__ */ u("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ u("path", { d: f ? "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" : "M2.6 12.6C5.6 7.2 14.4 7.2 17.4 12.6M2.2 8.6L2.6 12.6L6.5 12M17.8 8.6L17.4 12.6L13.5 12" }) })
      }
    ),
    /* @__PURE__ */ b(
      "div",
      {
        ref: d("tag"),
        "aria-hidden": "true",
        "data-motion-at": t.name,
        hidden: !a && !p,
        className: "mono-value pointer-events-none absolute top-0 left-0 z-20 rounded-[4px] border border-ink bg-ground px-2 py-1 text-ink",
        style: { visibility: "hidden" },
        children: [
          m,
          h === "mm" ? " mm" : "°"
        ]
      }
    )
  ] });
}
const Ba = 5e3, Lo = 1e4, Ro = /* @__PURE__ */ new WeakMap();
function ei(e) {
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
    const s = /* @__PURE__ */ new Map(), o = new Int32Array(t.count / 3), a = [];
    for (let l = 0; l < o.length; l++) {
      const c = r(t.getX(l * 3));
      let d = s.get(c);
      d === void 0 && (s.set(c, d = a.length), a.push([])), o[l] = d, a[d].push(l);
    }
    n = { of: o, faces: a, round: /* @__PURE__ */ new Map(), border: /* @__PURE__ */ new Map() };
  }
  return Ro.set(e, n), n;
}
function Yn(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const Ge = (e, t) => new R(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function wh(e) {
  const t = e.length, n = e.reduce((m, g) => m + g[0], 0) / t, i = e.reduce((m, g) => m + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [m, g] of e) {
    const [w, y] = [m - n, g - i], k = w * w + y * y;
    r += w * w, s += w * y, o += y * y, a += w * k, l += y * k;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [d, f] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], h = Math.sqrt(d * d + f * f + (r + o) / t), p = Math.max(...e.map(([m, g]) => Math.abs(Math.hypot(m - n - d, g - i - f) - h)));
  return { x: d + n, y: f + i, r: h, off: p };
}
function Xv(e) {
  const t = e.length / 9;
  if (t > Ba) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let M = 0; M < t; M++) {
    const [D, P, C] = [Ge(e, M * 3), Ge(e, M * 3 + 1), Ge(e, M * 3 + 2)], S = P.sub(D).cross(C.sub(D));
    r.push(S.length()), i = Math.max(i, r[M]), n.push(S.normalize());
  }
  const s = n.filter((M, D) => r[D] > i * 1e-3);
  let o = new R();
  for (const M of s) {
    const D = new R().crossVectors(s[0], M);
    D.lengthSq() > o.lengthSq() && (o = D);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((M) => Math.abs(M) > 1e-3) < 0 && o.negate(), s.some((M) => Math.abs(M.dot(o)) > 4e-3))) return null;
  const l = new R().crossVectors(o, Math.abs(o.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), c = new R().crossVectors(o, l), d = [];
  let [f, h] = [1 / 0, -1 / 0];
  for (let M = 0; M < t * 3; M++) {
    const D = Ge(e, M);
    d.push([D.dot(l), D.dot(c)]), f = Math.min(f, D.dot(o)), h = Math.max(h, D.dot(o));
  }
  const p = wh(d);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(d.map(([M, D]) => Math.round(Math.atan2(D - p.y, M - p.x) * 18e3 / Math.PI) / 100))].sort((M, D) => M - D);
  if (m.length < 4) return null;
  const g = m.map((M, D) => (m[(D + 1) % m.length] - M + 360) % 360 || 360).sort((M, D) => D - M), w = g[0] < 60 && g[0] < g[1] * 1.8, y = Ge(e, 0).add(Ge(e, 1)).add(Ge(e, 2)).divideScalar(3), k = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = y.sub(k);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: k, radius: p.r, hollow: n[0].dot(v) < 0, lo: f, hi: h, turn: w ? 360 : 360 - g[0], step: w ? g[0] : g[1] };
}
function Qn(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Ba ? null : Xv(Yn(e, t.faces[n]))), t.round.get(n);
}
const vh = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Qe = (e) => [e.x, e.y, e.z], wt = (e) => `${Math.round(e.x * Lo)},${Math.round(e.y * Lo)},${Math.round(e.z * Lo)}`;
function kh(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [Ge(e, n * 3), Ge(e, n * 3 + 1), Ge(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(wt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function As([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function Yv(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const p of h) n.set(wt(p), [...n.get(wt(p)) ?? [], h]);
  const i = (h, p) => {
    const m = (n.get(wt(h)) ?? []).filter((y) => y !== p);
    if (m.length !== 1) return null;
    const [g, w] = m[0];
    return wt(g) === wt(h) ? [g, w] : [w, g];
  }, r = ([h, p]) => p.clone().sub(h).normalize(), s = (h, p) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(p))))) * 180 / Math.PI, o = ([h, p]) => h.distanceTo(p), a = ([h, p]) => [p, h], l = [t, a(t)].some((h) => {
    const p = i(h[1], t);
    return !!p && s(h, p) > 0.3 && s(h, p) < 25 && o(p) < o(h) * 3 && o(h) < o(p) * 3;
  }), c = (h) => {
    const p = [];
    let m = t, g = h;
    for (let w = 0; w < e.length; w++) {
      const y = (n.get(wt(g[1])) ?? []).filter((M) => M !== m), k = i(g[1], m);
      if (!k || y[0] === t) break;
      const v = s(g, k);
      if (l ? v > 25 || o(k) > o(g) * 3 : v > 0.5) break;
      p.push(k[1]), m = y[0], g = k;
    }
    return p;
  }, d = c(t);
  return { points: l && d.length > 0 && wt(d[d.length - 1]) === wt(t[0]) ? [t[0], t[1], ...d] : [...c(a(t)).reverse(), t[0], t[1], ...d], curved: l };
}
const $n = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Qe(e[n]), ...Qe(t), ...Qe(t)]) : [0, 1, 2].flatMap(() => Qe(e[0]))), jc = (e) => e[0].distanceTo(e[e.length - 1]);
function Pi(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Qe(n.clone().applyMatrix4(e.matrix)), normal: Qe(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, d = (y) => Qe(y.clone().applyMatrix4(e.matrix)), f = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: $n([n]) }), h = ei(o);
  if (!h) return f();
  const p = h.of[t];
  if (p === void 0 || h.faces[p].length > Ba) return f();
  const m = Yn(o, h.faces[p]);
  if (r > 0) {
    let y = null;
    h.border.has(p) || h.border.set(p, kh(m));
    const k = h.border.get(p);
    for (const v of k) {
      const M = As(v, n).distanceTo(n);
      M <= r && (!y || M < y.far) && (y = { line: v, far: M });
    }
    if (y) {
      const { points: v, curved: M } = Yv(k, y.line), D = [v[0], v[v.length - 1]].find((Y) => Y.distanceTo(n) <= r), P = wt(v[0]) === wt(v[v.length - 1]);
      if (D && !P && jc(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: d(D) }, mesh: e, shape: $n([D]) };
      if (!M) return { feature: { ...c, kind: "edge", length: jc(v) }, mesh: e, shape: $n(v) };
      const [C, S, T] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], N = S.clone().sub(C).cross(T.clone().sub(C)).normalize(), $ = S.clone().sub(C).normalize(), K = new R().crossVectors(N, $), B = N.lengthSq() ? wh(v.map((Y) => [Y.dot($), Y.dot(K)])) : null, ie = v.every((Y) => Math.abs(Y.clone().sub(C).dot(N)) < 0.01), _ = Math.max(...v.slice(1).map((Y, H) => Y.distanceTo(v[H]))), de = v.slice(1).reduce((Y, H, z) => Y + H.distanceTo(v[z]), 0);
      if (B && ie && B.off < 5e-3 + B.r * 5e-4) {
        const Y = $.clone().multiplyScalar(B.x).addScaledVector(K, B.y).addScaledVector(N, C.dot(N)), H = B.r - Math.sqrt(Math.max(0, B.r ** 2 - (_ / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: B.r * 2, axis: Qe(N.transformDirection(e.matrix)), center: d(Y), slack: H },
          mesh: e,
          shape: $n(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: de, slack: _ / 8 }, mesh: e, shape: $n(v) };
    }
  }
  const g = Qn(o, h, p);
  if (g) {
    const y = h.faces.flatMap((P, C) => {
      const S = Qn(o, h, C);
      return S && vh(g, S) && S.lo < g.hi - 0.01 && S.hi > g.lo + 0.01 ? [{ i: C, other: S }] : [];
    }), v = Math.min(360, y.reduce((P, C) => P + C.other.turn, 0)) > 350, [M, D] = [Math.min(...y.map((P) => P.other.lo)), Math.max(...y.map((P) => P.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: D - M,
        axis: Qe(g.axis.clone().transformDirection(e.matrix)),
        center: d(g.foot.clone().addScaledVector(g.axis, (M + D) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: y.length > 1 ? Yn(o, y.flatMap((P) => h.faces[P.i])) : m
    };
  }
  let w = !0;
  for (let y = 0; w && y < m.length / 3; y++) w = Math.abs(Ge(m, y).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: w ? "face" : "curved", slack: w ? 0 : 0.1 }, mesh: e, shape: m };
}
function Qv({ feature: e, mesh: t }) {
  const n = new R(...e.at).applyMatrix4(t.matrix.clone().invert());
  return { feature: { ...e, kind: "spot" }, mesh: t, shape: $n([n]) };
}
function Zv(e, t) {
  let n = null;
  for (const o of t) {
    const a = ei(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    o.updateMatrix();
    const l = e.clone().applyMatrix4(o.matrix.clone().invert());
    a.faces.forEach((c, d) => {
      const f = Qn(o.geometry, a, d);
      if (!f?.hollow) return;
      const h = l.direction.dot(f.axis);
      if (Math.abs(h) < 0.05) return;
      const p = h < 0 ? f.hi : f.lo, m = (p - l.origin.dot(f.axis)) / h;
      if (m <= 0 || n && m >= n.far) return;
      l.at(m, new R()).sub(f.foot).addScaledVector(f.axis, -p).length() < f.radius && (n = { mesh: o, triangle: c[0], far: m });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new R()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Pi(i.mesh, i.triangle, r, new R(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Qe(e.direction.clone().negate()) } }, far: i.far } : null;
}
function Jv(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = ei(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, d) => {
      const f = l.has(d) ? null : Qn(o.geometry, a, d);
      if (!f || Math.abs(f.radius * 2 - i) > 0.01) return;
      const h = Yn(o.geometry, c.slice(0, 1)), p = Ge(h, 0).add(Ge(h, 1)).add(Ge(h, 2)).divideScalar(3), m = Pi(o, c[0], p, new R(0, 0, 1), 0);
      a.faces.forEach((w, y) => {
        const k = Qn(o.geometry, a, y);
        k && vh(f, k) && k.lo < f.hi - 0.01 && k.hi > f.lo + 0.01 && l.add(y);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && s.push(m);
    });
  }
  return s.length ? s : [e];
}
const e2 = new R(), t2 = new R();
function n2(e, t, n, i) {
  const r = t.clone().sub(e), s = i.clone().sub(n), o = e.clone().sub(n), [a, l, c] = [r.lengthSq(), s.lengthSq(), s.dot(o)], d = (p) => Math.max(0, Math.min(1, p));
  let [f, h] = [0, 0];
  if (a < 1e-12) h = l < 1e-12 ? 0 : d(c / l);
  else {
    const p = r.dot(o);
    if (l < 1e-12) f = d(-p / a);
    else {
      const m = r.dot(s), g = a * l - m * m;
      f = g > 1e-12 ? d((m * c - p * l) / g) : 0, h = (m * f + c) / l, h < 0 ? (h = 0, f = d(-p / a)) : h > 1 && (h = 1, f = d((m - p) / a));
    }
  }
  return [r.multiplyScalar(f).add(e), s.multiplyScalar(h).add(n)];
}
function _c(e, t, n) {
  const i = n.getNormal(new R());
  if (!i.lengthSq()) return null;
  const [r, s] = [e2.copy(e).sub(n.a).dot(i), t2.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function i2(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const d = l.distanceTo(c);
    d < (s?.far ?? n) && (s = { far: d, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let f = 0; f < 3; f++) o(...n2(i[l], i[(l + 1) % 3], r[f], r[(f + 1) % 3]));
    const [c, d] = [_c(i[l], i[(l + 1) % 3], t), _c(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), d && o(d, d);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new R()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new R()), l);
  return s;
}
function Wc(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => Ge(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new zu(r, s, o), lo: Qe(a), hi: Qe(l) };
  });
}
const Uc = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function r2(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Wc(e.shape, e.mesh.matrix), Wc(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Uc(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Uc(a, c) >= o.far ** 2 || (o = i2(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Qe(o.from), to: Qe(o.to) };
}
function o2(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new R(...i.at).distanceTo(new R(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, d) => c === t.shape[d]), a = o ? { mm: s, from: i.at, to: r.at } : r2(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new R(...i.axis);
    if (Math.abs(c.dot(new R(...r.axis))) > 0.9999) {
      const d = new R(...r.center).sub(new R(...i.center));
      l.centers = d.addScaledVector(c, -d.dot(c)).length();
    }
  }
  return l;
}
const s2 = 20, a2 = 40, Hc = 1.8, l2 = 60, Vo = (e) => [e.x, e.y, e.z];
function Gc(e, t, n, i) {
  const r = ei(e.geometry);
  if (!r) return { normal: n, sure: !1 };
  const s = r.of[t], o = Qn(e.geometry, r, s);
  if (o) {
    const l = i.clone().sub(o.foot);
    return l.addScaledVector(o.axis, -l.dot(o.axis)).normalize(), { normal: o.hollow ? l.negate() : l, sure: !0 };
  }
  const a = Yn(e.geometry, r.faces[s].slice(0, 200));
  for (let l = 0; l < a.length; l += 3) if (Math.abs(new R().fromArray(a, l).sub(i).dot(n)) > 5e-3) return { normal: n, sure: !1 };
  return { normal: n, sure: !0 };
}
function c2(e, t, n, i, r, s) {
  const o = (l, c) => l.distanceToSquared(c) < 1e-6, a = [new R(), new R(), new R()];
  for (const l of e) {
    if (l.userData.piece?.index !== t.userData.piece?.index) continue;
    const { index: c } = l.geometry, d = l.geometry.getAttribute("position");
    if (!c) continue;
    const f = l === t ? ei(t.geometry)?.of : void 0;
    for (let h = 0; h < c.count / 3; h++) {
      if (f && f[h] === f[n]) continue;
      a.forEach((k, v) => k.fromBufferAttribute(d, c.getX(h * 3 + v)));
      const p = a.filter((k) => !o(k, r) && !o(k, s));
      if (p.length !== 1) continue;
      const m = r.clone().add(s).multiplyScalar(0.5), g = Gc(t, n, i, m), w = Gc(l, h, a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize(), m);
      return Math.acos(Math.max(-1, Math.min(1, g.normal.dot(w.normal)))) * 180 / Math.PI >= (g.sure && w.sure ? s2 : a2) && p[0].clone().sub(r).normalize().dot(i) < -1e-3;
    }
  }
  return !1;
}
function u2(e, t, n, i, r, s) {
  const o = ei(t.geometry);
  if (!o) return null;
  const a = (m, g, w, y = !1) => ({
    found: w,
    spot: { id: `${t.uuid}:${w.shape.slice(0, 9).join()}`, kind: m, at: Vo(g), normal: Vo(r), shown: Vo(g.clone().applyMatrix4(t.matrix)), tight: y }
  }), l = Pi(t, n, i, r, s);
  if (["edge", "arc", "rim"].includes(l.feature.kind)) {
    let m = null;
    for (let g = 0; g < l.shape.length; g += 9) {
      const [w, y] = [0, 3].map((M) => new R().fromArray(l.shape, g + M)), k = As([w, y], i), v = k.distanceTo(i);
      (!m || v < m.far) && (m = { at: k, a: w, b: y, far: v });
    }
    if (m && c2(e, t, n, r, m.a, m.b)) return a("round", m.at, l);
  }
  const c = Pi(t, n, i, r, 0);
  if (c.feature.kind !== "face") return null;
  const d = o.faces[o.of[n]], f = kh(Yn(t.geometry, d)), h = (m) => f.reduce((g, w) => Math.min(g, As(w, m).distanceTo(m)), 1 / 0);
  if (h(i) >= Hc) return a("hole", i.clone(), c);
  const p = Math.ceil(d.length / l2);
  for (let m = 0; m < d.length; m += p) {
    const [g, w, y] = [0, 3, 6].map((k) => new R().fromArray(c.shape, m * 9 + k));
    if (h(g.add(w).add(y).divideScalar(3)) >= Hc) return a("hole", i.clone(), c, !0);
  }
  return null;
}
function L4(e, t, n) {
  const i = new Ho().setFromQuaternion(new br().setFromUnitVectors(new R(0, 0, 1), new R(...t).normalize()), "XYZ"), r = [i.x, i.y, i.z].map((s) => s * 180 / Math.PI);
  return { kind: "cylinder", label: "", size: [n, n, 1.2], at: e, axis: "z", rotate: r, inner: null, repeat: [] };
}
const d2 = 2;
function f2(e, t) {
  const { mesh: n, point: i } = t;
  n.updateMatrix();
  const r = t.normal.clone().transformDirection(n.matrix), s = i.clone().applyMatrix4(n.matrix), o = s.dot(r), a = [], l = [new R(), new R(), new R()];
  for (const h of e) {
    h.updateMatrix();
    const p = h.geometry.getAttribute("position"), m = h.geometry.index, g = m ? m.count : p.count;
    for (let w = 0; w < g; w += 3) {
      let y = 0;
      for (let k = 0; k < 3; k++) {
        const v = l[k].fromBufferAttribute(p, m ? m.getX(w + k) : w + k).applyMatrix4(h.matrix).dot(r) - o;
        if (v > 0.02) return null;
        v > -0.02 && y++;
      }
      if (y === 3) for (const k of l) a.push(k.x, k.y, k.z);
    }
  }
  if (h2(a, r)) return null;
  const c = n.matrix.clone().invert(), d = new Float32Array(a.length);
  for (let h = 0; h < a.length; h += 3) new R(a[h], a[h + 1], a[h + 2]).applyMatrix4(c).toArray(d, h);
  const { piece: f } = n.userData;
  return {
    feature: { kind: "face", at: [s.x, s.y, s.z], normal: [r.x, r.y, r.z], piece: f?.index ?? 0, slack: 0, on: "part" },
    mesh: n,
    shape: d
  };
}
function h2(e, t) {
  if (!e.length) return !0;
  const n = new R().crossVectors(t, Math.abs(t.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), i = new R().crossVectors(t, n);
  for (let r = 0; r < 12; r++) {
    const [s, o] = [Math.cos(r * Math.PI / 12), Math.sin(r * Math.PI / 12)];
    let [a, l] = [1 / 0, -1 / 0];
    for (let c = 0; c < e.length; c += 3) {
      const d = new R(e[c], e[c + 1], e[c + 2]), f = d.dot(n) * s + d.dot(i) * o;
      a = Math.min(a, f), l = Math.max(l, f);
    }
    if (l - a < d2) return !0;
  }
  return !1;
}
function qc(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function p2(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let s = null, o = null, a = null;
  function l(h, p) {
    (h.x !== p.x || h.y !== p.y) && t.pan(p.x - h.x, p.y - h.y);
    const m = p.span / h.span;
    m > 0 && Number.isFinite(m) && m !== 1 && t.pinchAt(p.x, p.y, m);
  }
  function c(h) {
    const { start: p, points: m } = h.detail;
    if (!m) {
      a && (t.enabled = !0), a = null;
      return;
    }
    if (!p && !a) return;
    const [g, w] = m.map(([k, v]) => ({ clientX: k * innerWidth, clientY: v * innerHeight }));
    if (p) {
      if (![g, w].every((k) => document.elementFromPoint(k.clientX, k.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const y = qc(g, w);
    a && !p && l(a, y), a = y;
  }
  window.addEventListener("nurb-touch", c, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      s = null;
      return;
    }
    h.preventDefault(), n();
    const m = qc(p[0], p[1]);
    s && h.type === "touchmove" && l(s, m), s = m;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      o = null;
      return;
    }
    const { clientX: p, clientY: m, scale: g } = h, w = { x: p, y: m, span: g };
    h.type === "gesturechange" && o && !s && l(o, w), o = h.type === "gestureend" ? null : w;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
class m2 extends Kp {
  constructor() {
    super(...arguments), this.zoomToCursor = !0, this.enableDamping = !0, this.dampingFactor = 0.22;
  }
  // WebKit gestures bypass Three's wheel and pointer handlers, which normally set the zoom ray.
  pinchAt(t, n, i) {
    this._updateZoomParameters(t, n), this.dollyOut(i);
  }
  hasTouchPair() {
    return this._pointers.length >= 2;
  }
  stopMotion() {
    this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0), this._scale = 1;
  }
}
const g2 = pe.out;
function Jr({
  label: e,
  items: t,
  align: n = "right",
  above: i,
  className: r,
  menuClassName: s,
  trigger: o,
  footer: a,
  portal: l,
  disabled: c,
  triggerClassName: d,
  onOpenChange: f,
  filter: h
}) {
  const [p, m] = I(!1), [g, w] = I(""), [y, k] = I(), v = F(null), M = F(null), D = F(null), P = st(), C = F(f);
  C.current = f, j(() => {
    C.current?.(p), p || w("");
  }, [p]);
  const S = g.trim().toLowerCase(), T = S ? t.filter((N) => typeof N.label == "string" && N.label.toLowerCase().includes(S)) : t;
  return He(() => {
    if (!p || !l) return;
    const N = D.current?.getBoundingClientRect();
    N && k({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - N.top + 4 } : { top: N.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - N.right } : { left: N.left }
    });
  }, [p, l, n, i]), j(() => {
    if (!p) return;
    const N = (K) => {
      const B = K.target;
      !v.current?.contains(B) && !M.current?.contains(B) && m(!1);
    }, $ = (K) => {
      K.key === "Escape" && (m(!1), D.current?.focus());
    };
    return document.addEventListener("pointerdown", N), document.addEventListener("keydown", $), () => {
      document.removeEventListener("pointerdown", N), document.removeEventListener("keydown", $);
    };
  }, [p]), /* @__PURE__ */ b("div", { ref: v, className: O("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: D,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": P,
        disabled: c,
        onClick: (N) => {
          N.preventDefault(), N.stopPropagation(), m(($) => !$);
        },
        onKeyDown: (N) => {
          (N.key !== "Escape" || p) && N.stopPropagation(), N.key === "Escape" && m(!1);
        },
        className: O(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (o ? "rounded-full" : "size-5"),
          !o && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: o ? o(p) : /* @__PURE__ */ u(q, { name: "dots" })
      }
    ),
    Th(
      l,
      /* @__PURE__ */ u(Be, { children: p ? /* @__PURE__ */ b(
        Sh,
        {
          id: P,
          ref: M,
          style: l ? y ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: O(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            s
          ),
          children: [
            h ? /* @__PURE__ */ b("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(q, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: x2,
                  value: g,
                  onChange: (N) => w(N.target.value),
                  onKeyDown: (N) => {
                    N.key === "Enter" && T[0] && (T[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && T.length === 0 ? /* @__PURE__ */ u("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Nh,
              {
                items: T,
                onPick: (N) => {
                  N.onSelect(), N.keepOpen || m(!1);
                }
              }
            ),
            a ? /* @__PURE__ */ u("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 text-caption text-muted", children: a }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function Mh() {
  const [e, t] = I(null), [n, i] = I(), r = F(null), s = st();
  He(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), j(() => {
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
  }, a = Th(
    !0,
    /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(
      Sh,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Nh,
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
function Nh({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(X, { children: e.map((i, r) => /* @__PURE__ */ b(js, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ b(X, { children: [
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
        className: O(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(q, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(q, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Sh({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const s = b1();
  return /* @__PURE__ */ u(
    J.div,
    {
      id: e,
      ref: t,
      role: s ? "menu" : "presentation",
      "aria-hidden": s ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: ee.tick, ease: g2 },
      style: n,
      className: i,
      children: r
    }
  );
}
function x2(e) {
  e?.focus({ preventScroll: !0 });
}
function Th(e, t) {
  return e && typeof document < "u" ? Wu(t, document.body) : t;
}
const je = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Ch = Object.keys(je);
function Fn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = je[e].map((f, h) => f + a * n[h] + l * i[h]), d = Ch.filter((f) => je[f].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: d, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const y2 = [
  Fn("Front", "rotateY(0deg)", je.Right, je.Top),
  Fn("Right", "rotateY(90deg)", je.Back, je.Top),
  Fn("Back", "rotateY(180deg)", je.Left, je.Top),
  Fn("Left", "rotateY(-90deg)", je.Front, je.Top),
  Fn("Top", "rotateX(90deg)", je.Right, je.Back),
  Fn("Bottom", "rotateX(-90deg)", je.Right, je.Front)
];
function b2(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function w2({ onSave: e, onClose: t }) {
  const [n, i] = I(""), [r, s] = I(!1), [o, a] = I(null);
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
            ref: v2,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ u("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ b("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ u(ge, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ u(ge, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const v2 = (e) => e?.focus({ preventScroll: !0 });
function k2({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = I(""), [c, d] = I(!1), f = n.find((h) => h.name === i);
  return /* @__PURE__ */ b(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: y2.map(({ name: h, rotation: p, cells: m }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${p} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: m.map(({ label: g, direction: w, center: y }) => /* @__PURE__ */ u(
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
                  l(""), t(w);
                },
                children: y && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              g
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ b("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            Jr,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(q, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64 overflow-y-auto!",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === f, onSelect: () => r?.(h) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => d(!0) }] : [],
                ...f && o ? [{ label: `Remove ${f.name}`, onSelect: () => {
                  o(f.name);
                } }] : [],
                ...Ch.map((h, p) => ({ label: h, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(je[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ u(w2, { onSave: s, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const Ah = (e, t) => Math.min(e / 5, t / 110);
function M2(e, t, n) {
  const i = e.diameter / 2, r = Ah(i, n);
  return [-1, 1].map((s) => {
    const o = new R().setComponent(e.axis, s), a = new Ae(
      new Cp(i - r / 2, i + r / 2, 96),
      new We({
        toneMapped: !1,
        color: 1517367,
        side: Tn,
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
function N2(e, t, n, i) {
  const r = e.filter(({ axis: s, center: o, depth: a, diameter: l }) => {
    const c = t.clone().sub(new R(...o)), d = Math.abs(c.getComponent(s)), f = c.setComponent(s, 0), h = l / 2, p = Ah(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(s)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const S2 = 5088255, Ps = () => kn() ? 7189503 : 2847945, Es = 9226495, Kc = 1.5, an = Math.PI / 180, T2 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function C2({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new Di(t / 2, 24, 16);
  if (e === "cylinder") return new Ap(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, d]) => new Xt(c, d));
    return new Pp(l, 40).rotateX(Math.PI / 2);
  }
  return new $u(t, n, i);
}
function Ph(e) {
  let t = [new R()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new R(...i), o)));
  return t;
}
function Ds(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new Te(), r = new Te(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new We({ color: S2, opacity: n, ...s }), a = new Yt({ color: t ? Es : Ps(), linewidth: Kc, ...s }), l = new Yt({ color: t ? Es : Ps(), linewidth: Kc, ...s, opacity: 0.4 }), { motion: c } = e, d = new Te();
  if (c?.kind === "hinge") {
    const f = new br().setFromAxisAngle(new R(...T2[c.axis]), c.angle * an), h = new R(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], p = new yi().makeRotationFromEuler(new Ho(f.rotate[0] * an, f.rotate[1] * an, f.rotate[2] * an, "XYZ")).multiply(new yi().makeRotationFromEuler(new Ho(h[0] * an, h[1] * an, h[2] * an))).setPosition(...f.at), m = C2(f).applyMatrix4(p), g = new wn().fromEdgesGeometry(new $r(m, 25));
    for (const w of Ph(f)) {
      const y = new Ae(m, o), k = new vt(g, a);
      if (y.position.copy(w), k.position.copy(w), y.renderOrder = 3, k.renderOrder = 4, r.add(y, k), c?.moves.includes(f.label)) {
        const v = new vt(g, l);
        v.position.copy(w), v.renderOrder = 4, d.add(v);
      }
    }
  }
  return i.add(r, d), i;
}
function Ls(e) {
  return e.updateWorldMatrix(!0, !0), new $t().setFromObject(e.children[0]);
}
function A2(e) {
  e.traverse((t) => {
    t instanceof vt && t.material.color.getHex() !== Es && t.material.color.setHex(Ps());
  });
}
function P2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) n.label && t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => Ph(o).map((a) => a.add(new R(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new R()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const ze = {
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
}, Rs = [ze.part, 15131096, 5212803, 9202334, 5991296, 12159594], Vr = () => kn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: ze.stage, gridMinor: ze.gridMinor, gridMajor: ze.gridMajor, gridBorder: ze.gridBorder }, E2 = { fail: 0.4, warn: 0.38 }, D2 = 0.62, L2 = 25, Eh = (e, t) => e === "fail" ? t.fail : t.warn, er = (e, t) => {
  const n = new Cn();
  return n.setAttribute("position", new An(new Float32Array(e), 3)), new bi(n, t);
};
function R2([e, t], n = 10) {
  const i = e / 2, r = t / 2, s = n > 0 ? n : 10, o = s * 5, a = [], l = [];
  for (let p = s; p < i; p += s)
    (p % o === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = s; p < r; p += s)
    (p % o === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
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
  ], f = Vr(), h = new Te();
  return h.add(
    er(a, new Kt({ color: f.gridMinor, toneMapped: !1 })),
    er(l, new Kt({ color: f.gridMajor, toneMapped: !1 })),
    er(d, new Kt({ color: f.gridBorder, toneMapped: !1 })),
    er(c, new Kt({ color: ze.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function V2(e) {
  const t = new Te(), n = new We({ color: Vr().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new Ae(new Br(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const tr = 1.2;
function F2(e) {
  const t = new Ae(
    new $u(1, tr, tr),
    new We({ color: ze.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + tr * 2, tr / 2), t;
}
const Dh = (e) => {
  const t = e.getSize(new R());
  return Math.max(t.x, t.y, t.z) || 10;
}, Xc = [0.8, 0.64];
function eo(e, t, n) {
  const i = n.getCenter(new R()), r = Dh(n);
  e.up.set(0, 0, 1), e.position.copy(i).add(new R(0.7, -0.75, 0.6)), e.lookAt(i), e.updateMatrixWorld();
  const s = Math.tan(e.fov * Math.PI / 180 / 2), o = new R().setFromMatrixColumn(e.matrixWorld, 0), a = new R().setFromMatrixColumn(e.matrixWorld, 1), l = new R().setFromMatrixColumn(e.matrixWorld, 2);
  let c = r / 2;
  const d = new R();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(i);
    const h = d.dot(l);
    c = Math.max(
      c,
      h + Math.abs(d.dot(o)) / (s * e.aspect * Xc[0]),
      h + Math.abs(d.dot(a)) / (s * Xc[1])
    );
  }
  e.position.copy(i).addScaledVector(l, c), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function I2(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Lh(e, t, n) {
  const i = Dh(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Rh(e, t) {
  return e.updateMatrixWorld(), new Vp().setFromProjectionMatrix(
    new yi().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const O2 = /^color-([0-9a-f]{6})-/, z2 = /^piece-\d+-1$/, $2 = /^hardware-(brass|steel|rubber|bulb)$/, ja = (e) => $2.test(e), nt = (e) => e === "context" || ja(e);
function Vh(e) {
  const t = O2.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const B2 = /^body-\d+-(\d+)$/, Vs = (e) => e.userData.color;
function j2(e) {
  const t = e.filter(({ paint: o }) => !nt(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => Vh(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || nt(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % Rs.length : a.index % 2;
    const l = B2.exec(o);
    return l ? Number(l[1]) % Rs.length : null;
  });
}
const _2 = 1.15, W2 = (e) => new wn().fromEdgesGeometry(new $r(e, L2)), Fh = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, Fp).l < 0.2, U2 = 0.42;
function Fs(e, t = U2) {
  const n = new bn(e);
  return Fh(n) ? n.lerp(new bn(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function H2(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), s = j2(r), o = new Te(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const p = new Bu({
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
    h.attributes.color && (p.vertexColors = !0);
    const m = new Ae(h, p);
    for (const w of [].concat(c.material)) w.dispose();
    m.name = d, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), f && (m.userData.piece = f), typeof c.userData.body == "number" && (m.userData.body = c.userData.body), o.add(m);
    const g = (w) => {
      a.has(h) || a.set(h, W2(h)), m.add(new vt(a.get(h), new Yt({ color: w, linewidth: _2, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (ja(d)) {
      const w = d === "hardware-bulb", y = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : w ? n.bulb : n.steel;
      p.color.setHex(y), p.roughness = d === "hardware-rubber" ? 0.8 : 0.45, w ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(Fs(y));
      const k = new Ae(
        h,
        new We({ color: y, transparent: !0, opacity: 0.35, depthFunc: Ep, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      k.renderOrder = 2, m.add(k);
    } else if (d === "context")
      p.color.setHex(n.context), p.transparent = !0, p.opacity = G2, p.side = Tn;
    else {
      const w = s[l], y = Vh(d) ?? (d === "text" ? n.text : z2.test(d) ? n.pieceAlt : w !== null ? Rs[w] : n.part);
      m.userData.color = y, p.color.setHex(y), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(Fs(y));
    }
  }
  return o;
}
const G2 = 0.9, q2 = 0.16;
function Yc(e, t) {
  for (const n of Wi(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? q2 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const _i = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function K2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of _i(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function X2(e, t) {
  for (const n of _i(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Ih = (e, t) => _i(e).filter((n) => n.visible && n.userData.piece.index === t), Y2 = 0.06, Q2 = 0.25, nr = 1e-3;
function Z2(e, t) {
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
const J2 = (e, t) => e.lo[0] < t.hi[0] - nr && t.lo[0] < e.hi[0] - nr && e.lo[1] < t.hi[1] - nr && t.lo[1] < e.hi[1] - nr, Qc = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Oh(e, t, n = [0, 0, 1]) {
  const i = _i(e), r = new R(...n).normalize(), s = new R().crossVectors(r, Math.abs(r.z) < 0.9 ? new R(0, 0, 1) : new R(1, 0, 0)).normalize(), o = [s, new R().crossVectors(r, s), r], a = Z2(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((w) => w.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((w) => w.hi[g]))), f = Y2 * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, w], [y, k]) => w.lo[2] - k.lo[2] || Qc(k) - Qc(w) || g - y
  ), p = /* @__PURE__ */ new Map();
  for (const [g, w] of h) {
    let y = 0;
    for (const [k, v] of p) {
      const M = a.get(k);
      J2(w, M) && (y = Math.max(y, M.hi[2] + v + f - w.lo[2]));
    }
    p.set(g, y);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const w = g.userData.piece.index, y = a.get(w), k = [0, 1].map((v) => ((y.lo[v] + y.hi[v]) / 2 - m[v]) * Q2);
    g.position.copy(o[0]).multiplyScalar(k[0]).addScaledVector(o[1], k[1]).addScaledVector(r, p.get(w)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function Zc(e, t, n, i) {
  const s = t.intersectObjects(Wi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const ek = 5592405, tk = 0.75;
function nk(e, t) {
  for (const n of _i(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? ek : 0);
    for (const r of n.children) r instanceof vt && r.material.color.copy(Fs(Vs(n), i ? tk : void 0));
  }
}
const Wi = (e) => e.children.filter((t) => t.isMesh && !nt(t.name) && t.name !== "target");
function ik(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new $t();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new $t();
  for (const a of Wi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new R()), s = new R(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new br()) : new br();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Fr(e, t = !1) {
  const n = new $t(), i = new R();
  for (const r of Wi(e)) {
    if (!t) {
      n.expandByObject(r);
      continue;
    }
    r.updateWorldMatrix(!0, !1);
    const s = r.geometry.getAttribute("position");
    for (let o = 0; o < s.count; o++) n.expandByPoint(i.fromBufferAttribute(s, o).applyMatrix4(r.matrixWorld));
  }
  return n;
}
const Jc = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Lp
};
function rk(e, t) {
  const n = new We({
    ...Jc,
    clippingPlanes: [t],
    side: Dp,
    stencilFail: ro,
    stencilZFail: ro,
    stencilZPass: ro
  }), i = new We({
    ...Jc,
    clippingPlanes: [t],
    side: Rp,
    stencilFail: oo,
    stencilZFail: oo,
    stencilZPass: oo
  });
  return [n, i].map((r) => new Ae(e.geometry, r));
}
function ok(e, t, n, i) {
  const r = new Cn();
  r.setAttribute("position", new An(new Float32Array(e), 3));
  const s = new We({
    color: Eh(t, i),
    transparent: !0,
    opacity: E2[t],
    side: Tn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new Ae(r, s);
}
function sk(e, t, n) {
  const i = new Cn();
  i.setAttribute("position", new An(new Float32Array(e), 3));
  const r = new bi(
    new $r(i, 1),
    new Kt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function ak(e, t, n, i, r) {
  const s = [];
  for (let f = 0; f + 5 < e.length; f += 3) s.push(...e.slice(f, f + 6));
  const o = new Cn();
  o.setAttribute("position", new An(new Float32Array(s), 3));
  const a = new Te(), l = new bi(o, new Kt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new bi(
    o,
    new Kt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const d = new Ae(new Di(1, 12, 8), new We({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
const Fo = { color: ze.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function lk(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new Ae(new Di(1, 12, 8), new We({ ...Fo, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let d = 0; d < e.length; d += 9) l.push(...e.subarray(d, d + 6));
    const c = new vt(new wn().setPositions(l), new Yt({ ...Fo, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Cn();
  o.setAttribute("position", new An(e.slice(), 3));
  const a = new Ae(o, new We({ ...Fo, opacity: s, side: Tn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function ck(e, t, n) {
  const i = new Te(), r = (a, l, c, d) => {
    if (!a.length) return;
    const f = new vt(new wn().setPositions(a), new Yt({ color: l, linewidth: c, opacity: d, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    f.renderOrder = 996, i.add(f);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, kn() ? 10135221 : 4871523, 1.75, 1), r(o, ze.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(_a(e[a].toArray(), "fail", n, ze));
  return i;
}
function uk(e, t, n, i) {
  const r = new Te();
  if (e.length === 0) return r;
  const s = new Di(1, 12, 8), o = new We({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Ae(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Cn();
    c.setAttribute("position", new An(new Float32Array([...a, ...l]), 3));
    const d = new bi(
      c,
      new Kt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function _a(e, t, n, i) {
  const r = new We({ color: Eh(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new Ae(new Di(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const dk = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function ke(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), dk(n.material));
  });
}
const fk = ["x", "y", "z"], hk = 0.25;
function zh(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new R());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function pk(e, t) {
  const n = [], i = new zu(), r = new R();
  for (const s of e.children) {
    if (!s.isMesh || nt(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(o.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new Cn().setAttribute("position", new An(new Float32Array(n), 3)) : null;
}
function mk(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = zh(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new R()).toArray(),
      at: l.getCenter(new R()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: fk[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new Te().add(
    Ds({ shapes: i, motion: null }, !1, hk),
    Ds({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = pk(t, l);
    if (!d) continue;
    const f = new Ae(d, new We({ color: 5088255, opacity: 0.45, side: Tn, ...a })), h = new vt(
      new wn().fromEdgesGeometry(new $r(d)),
      new Yt({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const p of [f, h]) p.position.setComponent(l.axis, c * l.travel);
    o.add(f, h);
  }
  return o;
}
const eu = 2.25;
class gk {
  constructor() {
    this.mask = new Ip(1, 1, { samples: 4 }), this.flat = new We({ color: 16777215 }), this.pieces = new Go(), this.screen = new Go(), this.eye = new Op(-1, 1, 1, -1, 0, 1), this.ink = new ju({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new Xt() }, color: { value: new bn() } },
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
    }), this.screen.add(new Ae(new Br(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new Xt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(eu * t.getPixelRatio() / s.x, eu * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const o of i) {
      const a = new Ae(o.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(o.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const xk = 0.42, yk = 1.75, bk = new R(0.4, -0.9, 2.9).normalize();
class wk {
  constructor(t) {
    this.scene = t, this.lamp = new zp(16777215, yk), this.ground = new Ae(
      new Br(1, 1),
      new $p({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = xk, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Bp, t.shadowMap.enabled = !0, t.shadowMap.type = jp, t.shadowMap.autoUpdate = !1;
    const n = new _p(t), i = new Xp();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new R()), r = n.getSize(new R()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(bk, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(kn() ? 0 : 2046556), this.ground.material.opacity = kn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
const tu = { x: new R(1, 0, 0), y: new R(0, 1, 0), z: new R(0, 0, 1) }, vk = 0.07, kk = 0.32, nu = 2e-3;
function Mk(e, t, n) {
  const i = new bn(e), r = Fh(i), s = new Ae(
    new Br(1, 1),
    new ju({
      side: Tn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new bn(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Wp,
      stencilFail: so,
      stencilZFail: so,
      stencilZPass: so
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class Nk {
  constructor(t) {
    this.plane = t, this.group = new Te(), this.on = !1, this.away = new _u(), this.caps = [], this.drawn = [], this.frame = new vt(new wn(), new Yt({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Vs(o), [...n.get(Vs(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const f of rk(c, this.plane)) this.follow(f, c, r);
        this.follow(new Ae(c.geometry, new We({ color: o, opacity: vk, ...i })), c, 3);
        const d = c.children.find((f) => f instanceof vt);
        d && this.follow(new vt(d.geometry, new Yt({ color: d.material.color, linewidth: 1, opacity: kk, ...i })), c, 3);
      }
      const l = Mk(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - nu, Math.max(nu, t.t));
    const a = t.away ?? (t.flip ? -this.side : this.side);
    this.plane.normal.copy(tu[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new R()).length(), c = n.getCenter(new R());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
    const d = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new wn().setPositions(d.flatMap((f, h) => [...f.toArray(), ...d[(h + 1) % 4].toArray()]));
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
      const p = h.clone().project(t);
      return { x: (p.x + 1) / 2 * n, y: (1 - p.y) / 2 * i, z: p.z };
    }, o = this.corners(), a = o.map((h, p) => h.clone().lerp(o[(p + 1) % 4], 0.5)).map((h) => ({ p: h, at: s(h) })).filter(({ at: h }) => h.z <= 1).sort((h, p) => p.at.x - p.at.y / 2 - (h.at.x - h.at.y / 2))[0];
    if (!a) return null;
    const l = s(a.p.clone().addScaledVector(tu[this.axis], r / 100)), [c, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(c, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function Sk({ ref: e, section: t, onSection: n, spot: i }) {
  const r = F(null), s = () => {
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
const $h = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function Tk(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * $h(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function Bh(e, t, n) {
  const i = new R(...e.at), r = new R(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / $h(n))), target: t.localToWorld(i) };
}
const jh = 1e6, iu = 10, Ck = 42, Ak = 4e3, Pk = Math.PI / 12, ru = 1.8, Ek = 2, ou = 0.9, Dk = 320, Ui = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function to(e, t) {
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
const su = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, au = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Lk(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? su(t) : [], a = e ? su(e) : [];
  for (const p of o)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of o) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      d = r(h);
      return;
    }
    f = !1, au(o), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && s(d), au(o));
  };
}
const Rk = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Vk = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Wa(e, t, n) {
  if (!e.controls) return !1;
  const i = new R().fromArray(t.position), r = new R().fromArray(t.target);
  if (!Lh(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new R()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Rh(e.camera, n);
}
function _h(e, t) {
  return !e.controls || !Lh(e.camera.position, e.controls.target, t) ? !1 : Rh(e.camera, t);
}
function ln(e, t) {
  e.plate && (e.scene.remove(e.plate), ke(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? Fk(e) : null;
  e.plateSize = n, n && (e.plate = R2(n, e.pitch), e.keptClear && e.plate.add(V2(e.keptClear)), e.scene.add(e.plate));
}
function Fk(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new $t().setFromObject(e.part) : Ls(e.sketch)).getSize(new R()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Io(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Oh(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, ti(e), qh(e);
}
function Oo(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Fr(e.part, e.previewing) : null;
  _v(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  ti(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section && n.section.mm === void 0)) {
    const { axis: s } = n.section, o = Fr(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    fn(e, l), n.onSection?.(l);
  }
  e.render();
}
function yr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (ke(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const o = Wh(e, i);
  o.length && e.trail.add(ck(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], d = (i.marks ?? []).filter((f) => f.kind === l).sort((f, h) => Math.abs(f.at - c) - Math.abs(h.at - c))[0];
    d && e.trail.add(_a(d.where, a === "catch" ? "warn" : "fail", s * 1.2, ze));
  }
  e.render(!0);
}
function Wh(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, Hv(t, e.part)), e.paths.get(t)) : [];
}
function Uh(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), Wh(e, t).map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Is = (e) => ({ position: e.camera.position.clone(), target: e.controls.target.clone() });
function lu(e, t) {
  !e.controls || !e.part || (e.leaving = Is(e), !(!t || e.before || e.hand) && (e.camTimer && (clearTimeout(e.camTimer), e.report()), e.before = { ...Is(e), eased: { shift: e.eased.shift.clone(), added: e.eased.added }, touched: e.touched }));
}
function cu(e, t, n) {
  if (!e.controls || !e.part) return;
  if (t && !e.before) return n?.();
  const { before: i } = e;
  if (!i) return;
  const r = e.leaving ?? Is(e);
  e.controls.stopMotion(), e.quiet = !0;
  const s = t ? Bh(t, e.part, e.camera) : i;
  e.camera.position.copy(s.position), e.controls.target.copy(s.target), e.controls.update(), e.quiet = !1, t ? e.eased = { shift: new R(), added: 0 } : (e.eased = i.eased, e.touched = i.touched), Ha(e, r, t ? void 0 : () => {
    e.before = null;
  }), e.render(!0);
}
const Ua = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new Te();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(lk(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Hh(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (ke(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(Ua(e, i));
      const n = t?.gap;
      n && e.ruler.add(uk([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, ze));
    }
    e.render(!0);
  }
}
function Gh(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (ke(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(Ua(e, n));
    }
    e.render(!0);
  }
}
function dn(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, ke(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(Ua(e, t, !0))), e.render(!0));
}
function uu(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Hh(e, null), Gh(e, null), dn(e, null), yr(e, void 0, !1);
}
const Ik = 1.1;
function Ir(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new R(), added: 0 };
}
function qh(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Ir(e), e.explode) {
    const t = Fr(e.part), n = t.getCenter(new R()).sub(e.box.getCenter(new R())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new qp()).radius / Math.sin(r) * Ik, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Kh(e) {
  e.controls && (e.keptClear && e.plateSize ? I2(e.camera, e.controls, e.plateSize) : eo(e.camera, e.controls, e.box));
}
function du(e, t) {
  if (!e.part) return;
  Ir(e), e.explode && Oh(e.part, 0), e.box = ik(e.part, !!e.keptClear), e.size = e.box.getSize(new R()).length(), e.quiet = !0, (e.framed ? _h(e, e.box) : t && Wa(e, t, e.box)) || Kh(e), e.quiet = !1, e.framed = !0;
}
function fu(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, eo(e.camera, e.controls, new $t(new R(-50, -50, 0), new R(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function Ok(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), ti(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = Ls(e.sketch), i = n.getCenter(new R());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = Ls(e.sketch), e.size = e.box.getSize(new R()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? _h(e, e.box) : t ? Wa(e, t, e.box) : !1;
  o || eo(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Ha(e, r);
}
function zo(e, t, n) {
  e.sketch = t ? Ds(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), Ok(e, n);
}
function ai(e, t) {
  e.change && (e.root.remove(e.change), ke(e.change)), e.change = t && e.part ? mk(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? zh(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), ti(e));
}
function zk(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function $k(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, zk(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, Kh(e), e.quiet = !1), e.render();
  };
  if (i || Ui()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (ee.settle * 1e3));
    s(to(l, pe.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const hu = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Ha(e, t, n) {
  const i = e.controls;
  if (!i || Ui()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = hu(t.position, t.target), o = hu(r.position, r.target), a = fi.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const d = Math.min(1, (performance.now() - l) / (ee.arrive * 1e3)), f = to(d, pe.out);
    if (i.target.lerpVectors(t.target, r.target, f), d >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * f, p = fi.lerp(s.tilt, o.tilt, f), m = new R(Math.cos(h) * Math.cos(p), Math.sin(h) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, fi.lerp(s.away, o.away, f));
    }
    i.update(), d >= 1 && (e.quiet = !1), e.render(!0), d < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function $o(e, t, n, i) {
  if (i || Ui()) {
    if (!t) return;
    e.root.remove(t), ke(t);
    return;
  }
  const r = t ?? new Te();
  e.fading = {
    group: r,
    cancel: Lk(t, n, {
      seconds: ee.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), ke(r), e.render();
      }
    })
  };
}
function ir(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), ke(t.group));
}
function Bk(e) {
  const t = e.controls;
  if (!t || Ui()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new R(0, 0, 1), s = performance.now(), o = ee.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Pk * to(l, pe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Os(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), ke(e.purge), e.purge = null);
}
function jk(e) {
  if (!e.plate || !e.plateSize || Ui()) return !1;
  const [t, n] = e.plateSize, i = F2(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * to(a / ru, pe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - ru - Ek;
    if (r.opacity = c <= 0 ? ou : ou * (1 - Math.min(1, c / ee.settle)), e.render(), c < ee.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Os(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function pu(e, t, n) {
  !t || n.current || (n.current = jk(e));
}
function _k(e, t, n, i) {
  return (e.localToWorld(new R().setComponent("xyz".indexOf(n), i))[n] - t.min[n]) / (t.max[n] - t.min[n] || 1);
}
function fn(e, t) {
  if (t && e.part) {
    e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Wi(e.part)));
    const n = Fr(e.part, e.previewing);
    e.cut.apply(t.mm === void 0 ? t : { ...t, t: _k(e.part, n, t.axis, t.mm) }, n, e.camera);
  } else e.cut.park(jh);
  e.render();
}
function Bo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (ke(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...M2(r, e.plane, e.size));
    }
    e.render();
  }
}
function li(e, t, n, i) {
  for (const o of e.marks.children) ke(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = ok(o.face, o.severity, e.plane, ze);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = D2, c.add(sk(o.face, e.plane, ze))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = _a(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      ze
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = ak(o.line, o.at, s, e.plane, ze);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function mu(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function gu(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function ti(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) ja(n.name) && (n.visible = t);
}
function xu(e, t, n) {
  X2(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, ti(e);
}
function Wk(e) {
  const t = new $t();
  for (const n of e.children) {
    if (!n.isMesh || nt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Uk = 10;
function no(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, d = a + 8 - n;
    if (l <= 0 || c <= 0 || d <= 0) continue;
    const f = Math.min(l, c, d);
    f === l ? t -= l : n += f === c ? -c : d;
  }
  return [t, n];
}
function Hk(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((M) => M !== o), l = t.min.toArray(), c = t.max.toArray(), d = (M) => {
    const D = e.localToWorld(new R(M[0], M[1], M[2])).project(i);
    return { x: (D.x + 1) / 2 * r, y: (1 - D.y) / 2 * s, z: D.z, world: e.localToWorld(new R(M[0], M[1], M[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const M of [l, c])
    for (const D of [l, c]) {
      const P = ($) => {
        const K = [0, 0, 0];
        return K[o] = $[o], K[a[0]] = M[a[0]], K[a[1]] = D[a[1]], K;
      }, C = d(P(l)), S = d(P(c)), T = d(P(l.map(($, K) => ($ + c[K]) / 2)));
      if (T.z > 1) continue;
      const N = n === "z" ? T.x : D === l ? -T.world.distanceTo(i.position) : -1 / 0;
      (!h || N > h.score) && (h = { a: C, b: S, mid: T, score: N });
    }
  if (!h) return null;
  const p = c[o] - l[o];
  let m = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const w = Math.hypot(m, g);
  if (!p || w < 1) return null;
  m /= w, g /= w, (m < -0.2 || Math.abs(m) <= 0.2 && g > 0) && (m = -m, g = -g);
  let y = h.mid.x - f.x, k = h.mid.y - f.y;
  const v = Math.hypot(y, k) || 1;
  return y /= v, k /= v, {
    edge: [h.mid.x, h.mid.y],
    out: [y, k],
    dir: [m, g],
    pxPerMm: w / p
  };
}
const rr = 14, Gk = 800;
function yu(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new R();
  for (const m of Ih(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let w = 0; w < g.count; w += Math.ceil(g.count / Gk))
      m.localToWorld(a.fromBufferAttribute(g, w)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, w) => Math.max(g, Math.min(m, w)), d = l.left + l.width - n.offsetWidth, f = r + rr <= d ? r + rr : i - rr - n.offsetWidth >= l.left ? i - rr - n.offsetWidth : d, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = no(e.covers, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function qk(e) {
  const t = new $t();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function Kk(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = no(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
function Xk(e, t, n, i, r) {
  const s = [], o = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  o && s.push([Number(o[1]), Number(o[2])]);
  for (const [a, l] of n.entries()) {
    if (!l?.handle) continue;
    const c = t?.tracks[a], d = c && !e.explode && !e.hiding && e.loaded === e.generation ? Uh(e, c) : [], f = c ? c === t.track ? t.frame : c.positions.indexOf(c.at) : -1, h = d[f];
    for (const S of [l.handle, l.tag]) S && (S.style.visibility = h ? "visible" : "hidden");
    if (!h) continue;
    const { left: p, top: m, width: g, height: w } = e.free, y = (S, T, N, $) => no(e.covers, Math.max(p, Math.min(S, p + g - N)), Math.max(m, Math.min(T, m + w - $)), N, $), k = l.handle.offsetWidth;
    let [v, M] = y(h.x - k / 2, h.y - k / 2, k, k);
    r && Math.hypot(v + k / 2 - r[0], M + k / 2 - r[1]) < k / 2 + 12 && (v = r[0] - k - 14);
    for (let S = 0; S < 6 && s.some(([T, N]) => Math.hypot(T - v, N - M) < k + 4); S++) v += 12;
    s.push([v, M]);
    const D = d[Math.max(0, f - 1)], P = d[Math.min(d.length - 1, f + 1)], C = Math.atan2(P.y - D.y, P.x - D.x);
    if (l.handle.style.transform = `translate(${v}px, ${M}px) rotate(${Math.abs(C) > Math.PI / 2 ? C + Math.PI : C}rad)`, l.tag) {
      const S = M - l.tag.offsetHeight - 8, T = y(v + k / 2 - l.tag.offsetWidth / 2, S < m ? M + k + 8 : S, l.tag.offsetWidth, l.tag.offsetHeight);
      l.tag.style.transform = `translate(${Math.round(T[0])}px, ${Math.round(T[1])}px)`;
    }
  }
}
function R4(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: d, settleKey: f, purge: h, explode: p, className: m } = e, [g, w] = I(!1), y = g || !!e.gridfinity, k = F(null), v = F(null), M = F(null), D = F(!1), P = F(null), C = F(null), S = F(null), T = F(e);
  T.current = e;
  const N = F(!1), $ = F([]), K = F([]), B = F(null), ie = F(null), _ = F(null), de = F([]), [Y, H] = I(null), z = F([]), Q = Ve(() => P2(e.sketch), [e.sketch?.id]), fe = F(Q);
  fe.current = Q;
  const Oe = e.anchors ?? [], pt = e.sizes ?? [], at = [...Oe.map((x) => `${x.key}@${x.point.join(",")}`), ...pt.map((x) => `${x.key}@${x.axis}`)].join("|");
  He(() => {
    e.anchors?.length && M.current?.place();
  }, [e.anchors]), j(() => {
    M.current?.render();
  }, [at]), j(() => {
    const x = v.current;
    if (!x) return;
    const E = new Go();
    E.background = new bn(Vr().stage);
    const L = new Up(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const U = new Te(), ne = new Te(), [G, te, oe, he] = [new Te(), new Te(), new Te(), new Te()];
    U.add(ne, G, te, oe, he), E.add(U);
    const xe = new _u(new R(0, 0, -1), jh), Ue = new Nk(xe);
    E.add(Ue.group);
    const Ke = new wk(E), A = {
      renderer: null,
      scene: E,
      camera: L,
      controls: null,
      plane: xe,
      studio: Ke,
      cut: Ue,
      shade: !0,
      root: U,
      rims: new Te(),
      marks: ne,
      ruler: G,
      picks: te,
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
      keptClear: e.keptClear,
      plateSize: null,
      pitch: iu,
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
      box: new $t(),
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
    M.current = A, x.__nurbViewer = A;
    const En = document.createElement("canvas");
    En.addEventListener("webglcontextrestored", (me) => {
      A.renderer?.getContext().isContextLost() ? me.stopImmediatePropagation() : A.render();
    });
    try {
      A.renderer = new Hp({ canvas: En, antialias: !0, stencil: !0 });
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const Me = A.renderer?.domElement ?? null;
    let ii;
    if (A.renderer && Me) {
      A.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), A.renderer.localClippingEnabled = !0, Me.className = "block h-full w-full";
      const { renderer: me } = A;
      Ke.furnish(me), Me.addEventListener("webglcontextrestored", () => {
        Ke.furnish(me), A.render();
      }), x.appendChild(Me), A.controls = new m2(L, Me), ii = p2(Me, A.controls, () => {
        P.current = C.current = null;
      });
    }
    const en = () => {
      if (A.raf = 0, !A.renderer || !A.controls) return;
      const me = A.controls.update();
      me || A.controls.stopMotion(), A.shade && (A.shade = !1, Ke.cast(A.renderer, qk(A))), A.renderer.render(E, L);
      const Ne = T.current.piece;
      Ne && A.part && A.loaded === A.generation && (A.outline ??= new gk(), A.outline.draw(A.renderer, L, Ih(A.part, Ne.index), kn() ? 15593974 : 1185825)), k.current && b2(k.current, L), A.place(), me && A.render(!0);
    };
    A.place = () => {
      const me = x.getBoundingClientRect();
      A.covers = (T.current.covers ?? []).flatMap(({ current: Tt }) => {
        const Xe = Tt?.getBoundingClientRect();
        return Xe?.width ? [[Xe.left - me.left, Xe.top - me.top, Xe.bottom - me.top]] : [];
      });
      const Ne = A.part?.children.find((Tt) => Tt.isMesh && !nt(Tt.name));
      let St = null;
      for (const [Tt, Xe] of (T.current.anchors ?? []).entries()) {
        const ce = $.current[Tt];
        if (!ce) continue;
        const Se = Xe.asShown ? A.part : Ne, ft = Se ? Se.localToWorld(new R(...Xe.point)).project(L) : null;
        if (!ft || ft.z > 1 || !Xe.asShown && (A.explode || A.previewing) || A.loaded !== A.generation) {
          ce.style.visibility = "hidden";
          continue;
        }
        const ht = (ft.x + 1) / 2 * A.lastW, tt = A.free.left + A.free.width, Ye = ht > tt - Dk;
        ce.toggleAttribute("data-flip", Ye), ce.style.visibility = "visible";
        const xt = (1 - ft.y) / 2 * A.lastH;
        if (Xe.asShown && (St = [ht, xt]), Xe.keepVisible) {
          const tn = ht - (Ye ? ce.offsetWidth : 0), nn = Math.max(A.free.left + 10, Math.min(tn, tt - ce.offsetWidth - 10)), rn = A.free.top + A.free.height, Vn = xt + ce.offsetHeight + 24 < rn, io = tn === nn ? 0 : Vn ? 20 : -ce.offsetHeight - 10, Gi = Math.max(A.free.top + 12, Math.min(xt + io, rn - ce.offsetHeight - 10));
          ce.style.setProperty("--pin-x", `${tn - nn}px`), ce.style.setProperty("--pin-y", `${xt - Gi}px`), ce.style.transform = `translate(${nn}px, ${Gi}px)`;
        } else
          ce.style.transform = `translate(${ht}px, ${xt}px)${Ye ? " translateX(-100%)" : ""}`;
      }
      for (const [Tt, Xe] of (T.current.sizes ?? []).entries()) {
        const ce = K.current[Tt];
        if (!ce) continue;
        const Se = !Ne || !A.localBox || A.explode ? null : Hk(Ne, A.changeBox ?? A.localBox, Xe.axis, L, A.lastW, A.lastH);
        if (!Se || Se.edge[0] < 0 || Se.edge[0] > A.lastW || Se.edge[1] < 0 || Se.edge[1] > A.lastH) {
          ce.style.visibility = "hidden";
          continue;
        }
        ce.style.visibility = "visible", ce.dataset.dx = String(Se.dir[0]), ce.dataset.dy = String(Se.dir[1]), ce.dataset.pxMm = String(Se.pxPerMm);
        const [ft, ht] = Se.out, tt = ce.offsetWidth / 2, Ye = ce.offsetHeight / 2, xt = Uk + Math.min(ft ? tt / Math.abs(ft) : 1 / 0, ht ? Ye / Math.abs(ht) : 1 / 0), tn = Se.edge[0] + ft * xt - tt, nn = Se.edge[1] + ht * xt - Ye, { left: rn, top: Vn, width: io, height: Gi } = A.free, Ja = no(A.covers, Math.max(rn + 4, Math.min(tn, rn + io - 2 * tt - 4)), Math.max(Vn + 4, Math.min(nn, Vn + Gi - 2 * Ye - 4)), 2 * tt, 2 * Ye);
        ce.style.transform = `translate(${Ja[0]}px, ${Ja[1]}px)`;
      }
      yu(A, T.current.piece?.index, ie.current), Kk(A, _.current), Xk(A, T.current.playback, de.current, _.current, St);
      const dt = [];
      for (const [Tt, Xe] of fe.current.entries()) {
        const ce = z.current[Tt];
        if (!ce) continue;
        const Se = A.sketch?.visible ? A.sketch.localToWorld(Xe.point.clone()).project(L) : null, [ft, ht] = [ce.offsetWidth, ce.offsetHeight], tt = Se ? (Se.x + 1) / 2 * A.lastW - ft / 2 : 0, Ye = Se ? (1 - Se.y) / 2 * A.lastH - ht / 2 : 0, xt = !!Se && Se.z <= 1 && dt.every(([tn, nn, rn, Vn]) => tt > rn || tt + ft < tn || Ye > Vn || Ye + ht < nn);
        ce.style.visibility = xt ? "visible" : "hidden", xt && (ce.style.transform = `translate(${tt}px, ${Ye}px)`, dt.push([tt - 4, Ye - 4, tt + ft + 4, Ye + ht + 4]));
      }
    }, A.render = (me) => {
      me || (A.shade = !0), !(!A.renderer || A.raf) && (A.raf = requestAnimationFrame(en));
    };
    const Dn = (me, Ne) => {
      const St = Math.floor(me), dt = Math.floor(Ne);
      !St || !dt || St === A.lastW && dt === A.lastH || (A.lastW = St, A.lastH = dt, A.renderer?.setSize(St, dt, !1), Ln(!0));
    }, Ln = (me) => {
      const Ne = T.current.free?.current?.getBoundingClientRect(), St = x.getBoundingClientRect(), dt = Ne?.width && Ne.height ? { left: Ne.left - St.left, top: Ne.top - St.top, width: Ne.width, height: Ne.height } : { left: 0, top: 0, width: A.lastW, height: A.lastH };
      Ne && (x.style.setProperty("--free-left", `${dt.left}px`), x.style.setProperty("--free-bottom", `${A.lastH - dt.top - dt.height}px`)), $k(A, dt, !!T.current.camera || A.touched || !!A.nudgeRaf || !!A.before, me || !A.free.width);
    }, ri = new ResizeObserver((me) => {
      const Ne = me[me.length - 1].contentRect;
      Dn(Ne.width, Ne.height);
    });
    ri.observe(x), Dn(x.clientWidth, x.clientHeight);
    const ve = T.current.free?.current, gt = ve ? new ResizeObserver(() => {
      x.clientWidth === A.lastW && x.clientHeight === A.lastH && Ln(!1);
    }) : null;
    ve && gt?.observe(ve);
    const et = A.report = () => {
      A.camTimer = null, A.controls && T.current.onCamera?.({
        position: A.camera.position.toArray(),
        target: A.controls.target.toArray()
      });
    }, Nt = () => {
      A.before && (A.before = null, T.current.onTurned?.());
    }, $e = () => {
      A.render(!0), !(A.quiet || !A.part && !A.sketch) && (A.touched = !0, H(null), Nt(), A.camTimer && clearTimeout(A.camTimer), A.camTimer = setTimeout(et, 250));
    };
    A.controls?.addEventListener("change", $e);
    const Ft = () => {
      A.hand = !0, A.nudgeRaf && (cancelAnimationFrame(A.nudgeRaf), A.nudgeRaf = 0, A.quiet = !1, Nt());
    }, oi = () => {
      A.hand = !1;
    };
    A.controls?.addEventListener("start", Ft), A.controls?.addEventListener("end", oi);
    const Rn = new MutationObserver(() => {
      E.background = new bn(Vr().stage), A.plateSize && ln(A, A.plateSize), A.sketch && A2(A.sketch), yr(A, A.previewing || T.current.trail ? T.current.playback : void 0, T.current.trail), Ke.tint(), A.render();
    });
    return Rn.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Rn.disconnect(), ri.disconnect(), gt?.disconnect(), A.freeRaf && cancelAnimationFrame(A.freeRaf), A.outline?.dispose(), A.raf && cancelAnimationFrame(A.raf), A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.camTimer && (clearTimeout(A.camTimer), et()), A.generation++, A.targetGeneration++;
      for (const me of [A.rims, A.ruler, A.picks, A.hover, A.trail]) ke(me);
      A.controls?.removeEventListener("change", $e), A.controls?.removeEventListener("start", Ft), A.controls?.removeEventListener("end", oi), ii?.(), A.controls?.dispose(), Ue.dispose(), Ke.dispose(), Os(A);
      for (const me of ne.children) ke(me);
      ir(A), A.part && ke(A.part), A.sketch && ke(A.sketch), A.change && ke(A.change), A.ghost && (A.ghost.geometry.dispose(), A.ghost.material.dispose()), A.plate && ke(A.plate), A.renderer?.setAnimationLoop(null), A.renderer?.forceContextLoss(), A.renderer?.dispose(), Me?.remove(), delete x.__nurbViewer, M.current = null;
    };
  }, []), j(() => {
    const x = M.current;
    if (!x || !x.controls) return;
    const E = ++x.generation;
    ir(x);
    const L = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), ke(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      uu(x), L(), ai(x, null), Gt(x, null), x.pieces = 0, T.current.onPieces?.([]), ln(x, T.current.bed), fu(x), x.cut.detach(), li(x, [], null, null), fn(x, T.current.section);
      return;
    }
    const U = new el();
    (e.comparison ? U.parseAsync(Uint8Array.from(atob(e.comparison.glb), (G) => G.charCodeAt(0)).buffer, "") : U.loadAsync(t)).then((G) => {
      if (E !== x.generation) {
        ke(G.scene);
        return;
      }
      const te = H2(G.scene, x.plane, ze);
      if (x.loaded = E, x.loadedUrl = t ?? void 0, !te.children.length) {
        L(), ke(te), x.cut.detach(), li(x, [], null, null), fn(x, T.current.section);
        return;
      }
      uu(x);
      const oe = x.part;
      oe && x.ghost && oe.remove(x.ghost), x.ghost && te.add(x.ghost), gu(te, T.current.scenery ?? !0), T.current.comparison && mu(te, T.current.comparison.layer), x.hardware = T.current.hardware ?? !0, T.current.seeThrough && Yc(te, !0), x.root.add(te, x.rims), x.part = te, x.localBox = Wk(te), ai(x, null), Gt(x, null);
      const he = K2(te);
      x.pieces = he.length, xu(x, te, T.current.hiddenPieces ?? []), du(x, T.current.camera), Io(x, T.current.explode ?? 0, T.current.up), x.posed = "", Oo(x, T.current.playback, { ...T.current, section: null }), yr(x, T.current.playback, T.current.trail), T.current.onPieces?.(he), ln(x, T.current.bed), pu(x, T.current.purge, N), S.current = T.current.camera ?? null, ai(x, T.current.change), x.cut.detach(), fn(x, T.current.section), Bo(x, T.current), li(x, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges);
      const xe = x.sketch;
      zo(x, T.current.sketch, null);
      const Ue = oe && xe ? new Te().add(oe, xe) : oe ?? xe;
      Ue && (x.root.add(Ue), $o(x, Ue, te, !!T.current.instantSwap)), T.current.follow && (lu(x, !0), cu(x, T.current.follow, T.current.onTurned)), x.render();
    }).catch((G) => {
      if (E !== x.generation) return;
      ai(x, T.current.change), T.current.comparison?.failed();
      const te = x.sketch;
      zo(x, T.current.sketch, null), $o(x, te, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, G);
    });
  }, [t, e.comparison?.glb]), j(() => {
    const x = M.current;
    !x || !e.comparison || (mu(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), j(() => {
    const x = M.current;
    if (!x) return;
    const { sketch: E } = T.current;
    if (t && x.loaded !== x.generation || !E && !x.sketch) return;
    ir(x);
    const L = x.sketch;
    zo(x, E, T.current.camera), x.part || ln(x, T.current.bed), $o(x, L, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const Ce = JSON.stringify(e.change ?? null);
  j(() => {
    const x = M.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (ai(x, e.change), x.render());
  }, [Ce]);
  const lt = (i ?? [0, 0, 0]).join(",");
  j(() => {
    const x = M.current;
    if (!x || !x.controls) return;
    const E = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new el().loadAsync(n).then((L) => {
      if (E !== x.targetGeneration) {
        ke(L.scene);
        return;
      }
      const U = Vk(L.scene);
      if (!U) return;
      U.attributes.normal || U.computeVertexNormals();
      const ne = new Ae(
        U,
        new Bu({
          color: ze.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Tn,
          clippingPlanes: [x.plane]
        })
      );
      ne.name = "target";
      const G = lt.split(",").map(Number);
      ne.position.set(G[0], G[1], G[2]), x.ghost = ne, x.part?.add(ne), x.render();
    }).catch(() => {
    });
  }, [n, lt]), He(() => {
    const x = M.current;
    x && Bo(x, T.current);
  }, [t, e.holes, e.activeSize]), He(() => {
    P.current = C.current = null, v.current && (v.current.style.cursor = "");
  }, [t, !!e.playback]);
  const Pe = e.follow?.id;
  He(() => {
    const x = M.current;
    x && lu(x, !!Pe);
  }, [Pe]);
  const mt = F(e.posedBy);
  He(() => {
    const x = M.current;
    if (!x) return;
    const E = x.loadedUrl === t ? e.playback : void 0, L = mt.current !== e.posedBy;
    L && !mt.current && (x.recut = x.cut.keep()), L && !e.posedBy && (x.recut?.(), x.recut = null), mt.current = e.posedBy, Oo(x, E, L ? { ...T.current, section: null } : T.current), yr(x, E, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, e.posedBy, t]), He(() => {
    const x = M.current;
    x && Hh(x, e.measurement);
  }, [e.measurement]), He(() => {
    const x = M.current;
    x && Gh(x, e.selected);
  }, [e.selected]), j(() => {
    const x = M.current;
    x && !e.measuring && dn(x, null);
  }, [e.measuring]), j(() => {
    const x = M.current;
    !x || x.loaded !== x.generation || li(x, r ?? [], s, o);
  }, [r, s, o]), j(() => {
    const x = M.current;
    x && (gu(x.part, e.scenery ?? !0), x.render());
  }, [e.scenery]), j(() => {
    const x = M.current;
    x && (x.hardware = e.hardware ?? !0, ti(x), x.render());
  }, [e.hardware]), j(() => {
    const x = M.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.keptClear = e.keptClear, x.floorGrid || Os(x), ln(x, a), fu(x), x.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, JSON.stringify(e.keptClear)]);
  const Jt = !!e.seeThrough;
  j(() => {
    const x = M.current;
    x?.part && (ir(x), Yc(x.part, Jt), x.render());
  }, [Jt]);
  const Rt = F(f);
  j(() => {
    const x = M.current, E = Rt.current;
    Rt.current = f, !(!x || f === void 0 || f === E || x.before) && Bk(x);
  }, [f]), j(() => {
    const x = M.current;
    x && pu(x, h, N);
  }, [h, a?.[0], a?.[1]]), j(() => {
    let x = null;
    const E = () => {
      w(!0), x && clearTimeout(x), x = setTimeout(() => w(!1), Ak);
    };
    return window.addEventListener("nurb:gridfinity", E), () => {
      window.removeEventListener("nurb:gridfinity", E), x && clearTimeout(x);
    };
  }, []), j(() => {
    const x = M.current;
    x && (x.pitch = y ? Ck : iu, ln(x, T.current.bed), x.render());
  }, [y]);
  const Vt = (l ?? [0, 0, 1]).join(",");
  j(() => {
    const x = M.current;
    if (!x) return;
    const E = new R(...Vt.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(E, new R(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (du(x, T.current.camera), Io(x, x.explode, T.current.up), ln(x, T.current.bed), fn(x, T.current.section), Bo(x, T.current), li(x, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges)), x.render();
  }, [Vt]), j(() => {
    const x = M.current;
    if (x) {
      x.measured.length && x.explode !== (p ?? 0) && T.current.onMeasure?.(null), Io(x, p ?? 0, T.current.up), !p && x.loadedUrl === t && Oo(x, T.current.playback, { ...T.current, section: null });
      for (const E of x.picks.children) E.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), j(() => {
    const x = M.current;
    x && fn(x, c);
  }, [c]);
  const ct = (e.hiddenPieces ?? []).join(",");
  j(() => {
    const x = M.current;
    x?.part && (xu(x, x.part, T.current.hiddenPieces ?? []), fn(x, T.current.section));
  }, [ct]), j(() => {
    const x = M.current;
    x && cu(x, T.current.follow, T.current.onTurned);
  }, [Pe]), He(() => {
    const x = M.current;
    x && (yu(x, e.piece?.index, ie.current), x.render());
  }, [e.piece]);
  const V = !!e.onPick || !!e.measuring;
  j(() => {
    const x = M.current;
    x && V && Gt(x, null);
  }, [V]), j(() => {
    const x = M.current;
    if (!x || !(x.part || x.sketch) || !d || Rk(d, S.current) || (S.current = d, x.before)) return;
    x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const E = Wa(x, d, x.box);
    x.quiet = !1, E && x.render();
  }, [d]);
  function Z(x) {
    const E = M.current;
    if (!(!E?.controls || !(E.part || E.sketch))) {
      if (E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.nudgeRaf = 0, E.quiet = !1, E.controls.stopMotion(), Ir(E), x === "home")
        eo(E.camera, E.controls, E.box);
      else {
        const L = E.camera.position.distanceTo(E.controls.target);
        E.box.getCenter(E.controls.target), E.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (E.camera.position.y = -1e-6), E.camera.position.setLength(L).add(E.controls.target), E.controls.update();
      }
      qh(E);
    }
  }
  function le(x) {
    const E = M.current;
    if (!E?.controls || !E.part) return;
    const L = { position: E.camera.position.clone(), target: E.controls.target.clone() };
    E.controls.stopMotion(), Ir(E);
    const { position: U, target: ne } = Bh(x, E.part, E.camera);
    E.quiet = !0, E.camera.position.copy(U), E.controls.target.copy(ne), E.controls.update(), E.quiet = !1, E.touched = !0, E.before && (E.before = null, T.current.onTurned?.()), Ha(E, L, () => {
      H(x.name), E.report();
    }), E.render(!0);
  }
  function Ee() {
    const x = M.current;
    x?.before && (x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !1, x.before = null, T.current.onTurned?.());
  }
  const se = (x, E) => {
    const L = v.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const U = new Gp();
    return U.setFromCamera(
      new Xt((x.clientX - L.left) / L.width * 2 - 1, -((x.clientY - L.top) / L.height) * 2 + 1),
      E.camera
    ), U;
  };
  function ut(x, E, L, U = !1, ne = L) {
    const G = (x.part?.children ?? []).filter((A) => A.isMesh && A.visible), te = (A) => !x.cut.on || x.plane.distanceToPoint(A.point) >= 0, oe = E.intersectObjects(G.filter((A) => !nt(A.name)), !1).find(te), he = ne ? E.intersectObjects(G.filter((A) => A.name === "context"), !1).find(te) : void 0, xe = he && (!oe || he.distance < oe.distance) ? he : oe, Ue = (A) => 2 * Math.tan(fi.degToRad(x.camera.fov / 2)) * A / (x.free.height || x.lastH || 1);
    if (x.part && !x.cut.on) {
      const A = Zv(E.ray.clone().applyMatrix4(x.part.matrixWorld.clone().invert()), G.filter((Me) => !nt(Me.name)));
      if (A && (!xe || xe.distance > A.far && A.found.feature.across < Ue(A.far) * 40)) return A.found;
    }
    if (!xe?.face || xe.faceIndex == null) return null;
    const Ke = Ue(x.camera.position.distanceTo(xe.point));
    return Pi(xe.object, xe.faceIndex, xe.object.worldToLocal(xe.point.clone()), xe.face.normal, L ? Ke * (U ? 14 : 7) : 0, xe === oe ? "part" : "object");
  }
  function Ya(x, E, L) {
    const U = L ?? ut(x, E, !1, !1, !0);
    if (!U) return null;
    const ne = U.feature.on === "object" || ["spot", "curved"].includes(U.feature.kind), G = ne ? Qv(U) : U, te = ne ? [G] : Jv(G, x.part.children.filter((he) => he.isMesh && !nt(he.name))), oe = `${G.mesh.uuid}:${G.shape.slice(0, 9).join()}`;
    return x.chosen = { id: oe, found: te }, { ...G.feature, id: oe, count: te.length };
  }
  function bp(x, E, L) {
    if (ut(x, E, !1)?.feature.kind === "hole") return null;
    const U = (x.part?.children ?? []).filter((oe) => oe.isMesh && oe.visible && !nt(oe.name)), ne = (x.part?.children ?? []).filter((oe) => oe.isMesh && oe.visible && oe.name === "context"), G = E.intersectObjects([...U, ...ne], !1).find((oe) => !x.cut.on || x.plane.distanceToPoint(oe.point) >= 0);
    if (!G?.face || G.faceIndex == null || G.object.name === "context") return null;
    const te = 2 * Math.tan(fi.degToRad(x.camera.fov / 2)) * x.camera.position.distanceTo(G.point) / (x.free.height || x.lastH || 1);
    return u2(U, G.object, G.faceIndex, G.object.worldToLocal(G.point.clone()), G.face.normal, te * (L ? 14 : 7));
  }
  function Qa(x, E) {
    const L = (x.part?.children ?? []).filter((G) => G.isMesh && G.visible && !nt(G.name)), U = E.intersectObjects(L, !1)[0];
    if (!U?.face) return;
    const ne = U.object.userData.piece?.index;
    return f2(L.filter((G) => G.userData.piece?.index === ne), {
      mesh: U.object,
      point: U.object.worldToLocal(U.point.clone()),
      normal: U.face.normal
    });
  }
  function Za(x, E) {
    const L = T.current.playback;
    if (!L || !E || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const U = E.intersectObjects(x.part.children.filter((te) => te.visible && te.isMesh), !1).find((te) => !x.cut.on || x.plane.distanceToPoint(te.point) >= 0), ne = U?.object.userData.piece;
    if (!U || !ne) return;
    const G = L.tracks.findIndex((te) => te.pieces.includes(ne.index));
    if (G >= 0) return { index: G, piece: ne, point: U.point };
  }
  const Gt = (x, E, L) => {
    const U = B.current, ne = v.current?.getBoundingClientRect();
    U && ne && E && L ? (U.textContent = re(E), U.style.transform = `translate(${L.clientX - ne.left + 14}px, ${L.clientY - ne.top + 14}px)`, U.style.visibility = "visible") : U && (U.style.visibility = "hidden"), v.current && (v.current.style.cursor = E ? "pointer" : ""), !(E === x.lit || !x.part) && (x.lit = E, nk(x.part, E), x.render());
  };
  return /* @__PURE__ */ b(
    "div",
    {
      ref: v,
      className: O("relative block h-full w-full", (e.onPick || e.measuring || e.onSide) && "cursor-crosshair", m),
      onMouseDown: (x) => {
        D.current && x.preventDefault();
      },
      onPointerDown: (x) => {
        D.current = !1;
        const E = M.current, L = T.current.playback;
        if (P.current = null, C.current = x.isPrimary === !1 || E?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !C.current || !L || !E?.part || x.target !== E.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const U = Za(E, se(x, E));
        if (!U) return;
        E.controls?.stopMotion();
        const ne = L.tracks[U.index], { width: G, height: te } = x.currentTarget.getBoundingClientRect();
        P.current = {
          id: x.pointerId,
          origin: new Xt(x.clientX, x.clientY),
          index: U.index,
          active: !1,
          start: ne === L.track ? L.frame : ne.positions.indexOf(ne.at),
          path: Uv(ne, U.piece.index, U.point, E.part, E.camera, G, te)
        };
      },
      onLostPointerCapture: () => {
        P.current = null;
      },
      onPointerCancel: () => {
        P.current = C.current = null;
      },
      onPointerMove: (x) => {
        const E = M.current, L = P.current, { onPiece: U, onPick: ne, playback: G } = T.current;
        if (L && G && L.id === x.pointerId) {
          const he = new Xt(x.clientX, x.clientY).sub(L.origin);
          if (!L.active) {
            if (he.length() <= 5) return x.stopPropagation();
            if (C.current = null, E && Gt(E, null), Math.abs(he.cross(L.path)) > Math.abs(he.dot(L.path))) {
              P.current = null;
              return;
            }
            L.active = !0, x.currentTarget.style.cursor = "grabbing";
          }
          x.stopPropagation();
          const xe = G.tracks[L.index], Ue = xe.positions.length - 1, Ke = Math.round(he.dot(L.path) / L.path.lengthSq() * Ue);
          Ee(), G.seek(xe, Math.max(0, Math.min(Ue, L.start + Ke)), !0);
          return;
        }
        if (T.current.onSide) {
          if (!E?.part || x.buttons || x.target !== E.renderer?.domElement) return;
          const he = se(x, E);
          return dn(E, he && Qa(E, he) || null);
        }
        if (T.current.measuring) {
          if (!E?.part || x.buttons || x.target !== E.renderer?.domElement) return;
          const he = se(x, E);
          return dn(E, he && ut(E, he, !0));
        }
        if (!E?.part || !E.pieces || !U && !G || ne || x.buttons) return;
        const te = se(x, E), oe = Za(E, te);
        oe ? (Gt(E, oe.piece.part || null, x), x.currentTarget.style.cursor = "grab", B.current && oe.piece.part && (B.current.textContent = `${re(oe.piece.part)} · Drag to move`)) : Gt(E, te && U && Zc(E.part, te, E.plane, E.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = M.current;
        x && (Gt(x, null), dn(x, null));
      },
      onPointerUp: (x) => {
        P.current && (x.currentTarget.style.cursor = ""), P.current = null;
        const E = C.current;
        C.current = null;
        const L = M.current, { onHighlight: U, onPick: ne, onPiece: G, holes: te, faces: oe, onFeature: he, measuring: xe, onMeasure: Ue, onSelect: Ke, onSide: A, onHand: En } = T.current;
        if (!E || !L || !U && !ne && !G && !he && !xe && !Ke && !A || Math.hypot(x.clientX - E[0], x.clientY - E[1]) > 5) return;
        const Me = se(x, L);
        if (!Me) return;
        if (A) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const ve = Qa(L, Me);
          return ve === void 0 ? void 0 : (dn(L, null), A(ve && { normal: ve.feature.normal, piece: ve.feature.piece }));
        }
        if (xe) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const ve = ut(L, Me, !0, x.pointerType === "touch");
          if (!ve) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], ve] : [ve], dn(L, null), Ue?.(o2(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (ne) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const ve = (L.part?.children ?? []).filter(($e) => $e.isMesh && $e.visible), gt = ($e) => !L.cut.on || L.plane.distanceToPoint($e.point) >= 0, et = Me.intersectObjects(ve.filter(($e) => !nt($e.name)), !1).find(gt), Nt = et ?? Me.intersectObjects(ve.filter(($e) => $e.name === "context"), !1).find(gt);
          if (Nt?.face) {
            const $e = Nt.object.worldToLocal(Nt.point.clone()), Ft = Nt.face.normal;
            ne({ point: [$e.x, $e.y, $e.z], normal: [Ft.x, Ft.y, Ft.z], on: et ? "part" : "object" });
          }
          return;
        }
        const ii = L.marks.visible ? Me.intersectObjects(L.glows, !1).find((ve) => !L.cut.on || L.plane.distanceToPoint(ve.point) >= 0) : void 0, en = x.shiftKey;
        if (ii && !en) {
          U?.(ii.object.userData.finding);
          return;
        }
        const Dn = G && L.part ? Zc(L.part, Me, L.plane, L.cut.on) : null, Ln = En && x.button === 0 && L.loaded === L.generation ? bp(L, Me, x.pointerType === "touch") : null;
        En?.(!en && Ln?.spot || null, Dn);
        const ri = Ln?.spot.kind === "round" ? Ln.found : void 0;
        if (Dn && G && !en) {
          Gt(L, null), G(Dn, L.loaded === L.generation ? Ya(L, Me, ri) : null);
          return;
        }
        if (G?.(null), Ke && x.button === 0 && L.loaded === L.generation) {
          const ve = Ya(L, Me, ri);
          (ve || !en) && Ke(ve, en);
        }
        if (he && (te?.length || oe?.length) && L.part && L.loadedUrl === t && L.loaded === L.generation && !L.explode && x.button === 0) {
          const ve = L.part.children.filter((et) => et.isMesh && et.visible), gt = Me.intersectObjects(ve, !1).find((et) => !L.cut.on || L.plane.distanceToPoint(et.point) >= 0);
          if (gt?.face && !nt(gt.object.name)) {
            const et = gt.object.worldToLocal(gt.point.clone()), Nt = gt.face.normal, $e = N2(te ?? [], et, Nt, L.size), Ft = oe?.filter(({ axis: Rn, center: me, sign: Ne }) => Ne * Nt.getComponent(Rn) > 0.999 && Math.abs(et.getComponent(Rn) - me[Rn]) < 1e-3), oi = $e ?? (Ft?.length === 1 ? Ft[0] : null);
            if (oi) {
              D.current = x.pointerType === "touch", he(oi);
              return;
            }
          }
        }
        he?.(null), U?.(null);
      },
      children: [
        Oe.map((x, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              $.current[E] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: x.node
          },
          x.key
        )),
        pt.map((x, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              K.current[E] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => {
              D.current = !1, L.stopPropagation();
            },
            onPointerUp: (L) => L.stopPropagation(),
            onWheel: (L) => v.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", L.nativeEvent)),
            children: x.node
          },
          x.key
        )),
        e.piece ? /* @__PURE__ */ u(
          "div",
          {
            ref: ie,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (x) => x.stopPropagation(),
            onPointerUp: (x) => x.stopPropagation(),
            onPointerMove: (x) => x.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        Q.map(({ text: x }, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              z.current[E] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        e.playback?.tracks.map((x, E) => /* @__PURE__ */ u(
          Kv,
          {
            ref: (L) => {
              de.current[E] = L;
            },
            track: x,
            frame: x === e.playback.track ? e.playback.frame : x.positions.indexOf(x.at),
            path: () => M.current ? Uh(M.current, x) : [],
            onSeek: (L) => {
              Ee(), T.current.playback?.seek(x, L, !0);
            }
          },
          E
        )),
        c && e.onSection ? /* @__PURE__ */ u(
          Sk,
          {
            ref: _,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const x = M.current;
              return x ? x.cut.handle(x.camera, x.lastW, x.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ u(
          "div",
          {
            ref: B,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ b(
          "div",
          {
            className: O("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              y && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ b("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ u("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ u(
                k2,
                {
                  cube: k,
                  snap: Z,
                  views: e.views,
                  at: Y,
                  onView: le,
                  onSave: e.onSaveView && t ? async (x) => {
                    const E = M.current;
                    !E?.controls || !E.part || (await e.onSaveView?.(Tk(x, E.part, E.camera, E.controls.target)), H(x));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (x) => {
                    await e.onRemoveView?.(x), H(null);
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
const Yk = pe.out, Qk = { duration: ee.settle, ease: Yk }, Zk = { duration: 0 };
function Jk({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = I("idle"), r = F("idle"), s = F(0), o = F(null), a = F(!0), l = F(e);
  l.current = e;
  const c = we(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), d = we(() => {
    if (r.current === "pending") return;
    c();
    const f = ++s.current;
    r.current = "pending", i("pending");
    const h = (p) => {
      !a.current || f !== s.current || (r.current = p, i(p), o.current = setTimeout(() => {
        !a.current || f !== s.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return j(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function e5({ still: e }) {
  return /* @__PURE__ */ b(
    J.svg,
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
function bu({ d: e, extra: t }) {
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
function t5({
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
  const c = ye(), { status: d, run: f, pending: h } = Jk({ action: r, resetAfter: s }), p = c ? Zk : Qk, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(e5, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(bu, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(bu, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((w) => w.key === d) ?? m[0];
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      ge,
      {
        variant: o,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (vn("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((w) => /* @__PURE__ */ b(
          J.span,
          {
            initial: !1,
            animate: w.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
            style: { color: w.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              w.icon,
              w.text
            ]
          },
          w.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
const n5 = 9, jo = /* @__PURE__ */ new Set();
function Xh(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Yh(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: Xh(e) };
}
function i5({ name: e, font: t, className: n, children: i }) {
  const r = F(null), [s, o] = I(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return j(() => {
    if (s || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && o(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [s]), /* @__PURE__ */ u("span", { ref: r, className: n, style: s ? Yh(e, t) : void 0, children: i });
}
function r5(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || jo.has(t.name) || (jo.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(Xh(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => jo.delete(t.name)));
}
function o5({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: s
}) {
  const [o, a] = I(!1), [l, c] = I(null), [d, f] = I(""), h = F(null), p = F(null), m = Ve(() => n.filter((S) => t.includes(S.name) || S.kind === "installed"), [n, t]), g = Ve(() => [...new Set(m.map((S) => S.kind))], [m]), w = m.length >= n5 && g.length > 1, y = d.trim().toLowerCase(), k = m.filter((S) => (!w || !l || S.kind === l) && (!y || S.name.toLowerCase().includes(y))), v = n.find((S) => S.name === i), M = n.length > 0 && !v;
  j(() => r5(m), [m]), j(() => {
    if (!o) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const S = (T) => {
      h.current?.contains(T.target) || a(!1);
    };
    return document.addEventListener("pointerdown", S), () => document.removeEventListener("pointerdown", S);
  }, [o]);
  const D = (S) => r.trim() || S, P = (S) => {
    S.error || (s(S.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (S) => {
    const T = [...p.current?.querySelectorAll('[role="option"]') ?? []], N = T.indexOf(document.activeElement);
    if (S.key === "ArrowDown" || S.key === "ArrowUp") {
      S.preventDefault();
      const $ = S.key === "ArrowDown" ? Math.min(N + 1, T.length - 1) : Math.max(N - 1, 0);
      T[$]?.focus();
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
        className: O(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          o ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Yh(M ? "Standard" : i, v), children: D(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: M ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(q, { name: o ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    o ? /* @__PURE__ */ b("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      w ? /* @__PURE__ */ u(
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
      w ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...g].map((S) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === S,
          onClick: () => c(S),
          className: O(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === S ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: S ? S[0].toUpperCase() + S.slice(1) : "All"
        },
        S ?? "all"
      )) }) : null,
      /* @__PURE__ */ b("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        k.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        k.map((S, T) => {
          const N = S.name === i, $ = S.kind === "installed" && k[T - 1]?.kind !== "installed" && T > 0;
          return /* @__PURE__ */ b("div", { role: "presentation", className: "flex flex-col", children: [
            $ ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ b(
              "div",
              {
                role: "option",
                "aria-selected": N,
                "aria-disabled": S.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(S),
                onKeyDown: (K) => {
                  (K.key === "Enter" || K.key === " ") && (K.preventDefault(), P(S));
                },
                className: O(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  S.error ? "cursor-default" : "cursor-pointer",
                  N ? "bg-raised" : !S.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(i5, { name: S.name, font: S, className: O("truncate text-xl leading-8", S.error ? "text-muted" : "text-ink"), children: D(S.name) }),
                    /* @__PURE__ */ u("span", { className: O("text-xs leading-4", N ? "font-medium text-ink-soft" : "text-muted"), children: S.error ? `${S.name} · can't be used: ${S.error}` : S.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: N ? /* @__PURE__ */ u(q, { name: "check" }) : null })
                ]
              }
            )
          ] }, S.name);
        })
      ] })
    ] }) : null
  ] });
}
const Qh = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", Ga = 12;
function s5(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !Qh.includes(i)) ? null : Hi(n).every((i) => l5(i).every(([r, s]) => n[s][r] === i.name)) ? n : null;
}
const a5 = (e) => e.map((t) => t.join("")).join("/");
function Hi(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, s) => {
      const o = t.get(r);
      t.set(r, o ? { c0: Math.min(o.c0, s), r0: Math.min(o.r0, i), c1: Math.max(o.c1, s), r1: Math.max(o.r1, i) } : { c0: s, r0: i, c1: s, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function l5(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function Zh(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Hi(e);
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
function c5(e, t) {
  return Hi(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function u5(e, t) {
  const n = Zh(e, t), i = e[n.r0][n.c0];
  return e.map((r, s) => r.map((o, a) => s >= n.r0 && s <= n.r1 && a >= n.c0 && a <= n.c1 ? i : o));
}
function qa(e, t) {
  const n = new Set(e.flat()), i = [...Qh].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function d5(e, t) {
  const n = Hi(e).find((s) => s.name === t);
  if (!n) return e;
  const i = qa(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (s, o) => s.map((a, l) => a === t && !(o === n.row && l === n.col) ? i[r++] : a)
  );
}
function f5(e, t) {
  const n = e[0].length;
  if (t < 1 || t > Ga) return null;
  if (t <= n) return e.map((s) => s.slice(0, t));
  const i = qa(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((s) => [...s, ...Array.from({ length: t - n }, () => i[r++])]);
}
function h5(e, t) {
  const n = e.length;
  if (t < 1 || t > Ga) return null;
  if (t <= n) return e.slice(0, t);
  const i = qa(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const p5 = 256, m5 = 220, Ct = 4;
function g5({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: s,
  onValue: o
}) {
  const a = Ve(() => s5(t), [t]), [l, c] = I(null), d = F(null), f = F(null);
  if (j(() => c(null), [t]), !a)
    return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: re(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, g] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], w = Math.min(p5 / m, m5 / g), y = Math.round(m * w), k = Math.round(g * w), v = (y - Ct) / h, M = (k - Ct) / p, D = Hi(a), P = l ? Zh(a, l) : null, C = P ? c5(a, P) : [], S = C.length > 1, T = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, N = (z) => C.some((Q) => Q.name === z), $ = (z) => {
    const Q = s?.[z];
    return Q ? `${Math.round(Q[0])} × ${Math.round(Q[1])}` : null;
  }, K = C.length === 1 ? $(C[0].name) : null, B = (z) => {
    if (!z) return;
    c(null);
    const Q = a5(z);
    Q !== t && o(Q);
  }, ie = (z) => {
    const Q = f.current.getBoundingClientRect(), fe = Math.min(h - 1, Math.max(0, Math.floor((z.clientX - Q.left - Ct / 2) / v))), Oe = Math.min(p - 1, Math.max(0, Math.floor((z.clientY - Q.top - Ct / 2) / M)));
    return { col: fe, row: Oe };
  }, _ = (z) => {
    if (z.button !== 0) return;
    const Q = ie(z), fe = z.shiftKey && l ? { col: l.c0, row: l.r0 } : Q;
    d.current = fe, c({ c0: fe.col, r0: fe.row, c1: Q.col, r1: Q.row }), z.currentTarget.setPointerCapture?.(z.pointerId);
  }, de = (z) => {
    if (!d.current || !z.buttons) return;
    const Q = ie(z);
    c({ c0: d.current.col, r0: d.current.row, c1: Q.col, r1: Q.row });
  }, Y = () => {
    d.current = null;
  }, H = (z, Q, fe) => /* @__PURE__ */ b("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${z}`,
        disabled: Q <= 1,
        onClick: () => B(fe(Q - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ b("span", { className: "tabular-nums", children: [
      Q,
      " ",
      z
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${z}`,
        disabled: Q >= Ga,
        onClick: () => B(fe(Q + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${re(e.name)}: ${D.length} compartments`, children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: O("text-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: re(e.name) }),
        i
      ] }),
      /* @__PURE__ */ b("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        D.length,
        " ",
        D.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: _,
          onPointerMove: de,
          onPointerUp: Y,
          onPointerCancel: Y,
          onKeyDown: (z) => {
            z.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: y + 3, height: k + 3 },
          children: D.map((z) => {
            const Q = z.cols * v - Ct, fe = z.rows * M - Ct, Oe = $(z.name), pt = Oe && Q >= Oe.length * 6 + 8 && fe >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": N(z.name),
                "aria-label": Oe ? `Compartment ${Oe} mm` : `Compartment ${z.cols} by ${z.rows} ${z.cols * z.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (at) => {
                  if (at.key !== "Enter" && at.key !== " ") return;
                  at.preventDefault();
                  const Ce = { c0: z.col, r0: z.row, c1: z.col + z.cols - 1, r1: z.row + z.rows - 1 };
                  c(at.shiftKey && l ? { c0: Math.min(l.c0, Ce.c0), r0: Math.min(l.r0, Ce.r0), c1: Math.max(l.c1, Ce.c1), r1: Math.max(l.r1, Ce.r1) } : Ce);
                },
                className: O(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  N(z.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: Ct / 2 + z.col * v + Ct / 2,
                  top: Ct / 2 + z.row * M + Ct / 2,
                  width: Q,
                  height: fe
                },
                children: pt ? Oe : null
              },
              z.name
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
          onClick: () => P && B(u5(a, P)),
          className: O(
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
          disabled: !T,
          onClick: () => T && B(d5(a, T.name)),
          className: O(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            T ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ b("div", { className: "flex gap-1.5", children: [
      H("across", h, (z) => f5(a, z)),
      H("deep", p, (z) => h5(a, z))
    ] }),
    K ? /* @__PURE__ */ b("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      K,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Jh = pe.out, ep = 2.5, or = 20, x5 = 10;
function y5({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = I(0), [s, o] = I("idle"), a = F("idle"), l = F(!1), c = F(0), d = F(0), f = F(0), h = F(null), p = F(e);
  p.current = e;
  const m = we((v) => {
    a.current = v, o(v);
  }, []), g = we(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), w = we(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, m("holding"), vn("press"), f.current)) return;
      d.current = performance.now();
      const M = (D) => {
        const P = Math.max(0, Math.min(64, D - d.current));
        if (d.current = D, c.current += l.current ? P : -P * ep, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(or), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(or, Math.floor(c.current / t * or));
        r((S) => S === C ? S : C), f.current = requestAnimationFrame(M);
      };
      f.current = requestAnimationFrame(M);
    },
    [n, t, m]
  ), y = we(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return j(() => {
    const v = () => y(), M = () => {
      document.hidden && y();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", M), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", M), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [y]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), w({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const M = h.current;
      a.current !== "holding" || !M || Math.hypot(v.clientX - M.x, v.clientY - M.y) > x5 && y();
    },
    onPointerUp: y,
    onPointerCancel: y,
    onPointerLeave: y,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), g());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), w());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && y();
    },
    onBlur: y,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: s, progress: i / or, reset: g };
}
function b5({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = y5({ onConfirm: i, holdMs: n, disabled: s }), d = ye(), f = st(), h = l === "committed", p = Math.round(n / 100) / 10, m = zf(0), g = Ey(m, (w) => `inset(0 ${(1 - w) * 100}% 0 0)`);
  return j(() => {
    if (!h) return;
    const w = setTimeout(c, 1600);
    return () => clearTimeout(w);
  }, [h, c]), j(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const k = Co(m, 1, { duration: ee.tick, ease: "linear" });
      return () => k.stop();
    }
    const w = m.get();
    if (l === "holding") {
      const k = Co(m, 1, { duration: n * (1 - w) / 1e3, ease: "linear" });
      return () => k.stop();
    }
    const y = Co(m, 0, { duration: n * w / ep / 1e3, ease: Jh });
    return () => y.stop();
  }, [l, n, d, m]), /* @__PURE__ */ b(
    ge,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(wu, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          J.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(wu, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ b("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function wu({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: ee.settle, ease: Jh };
  return /* @__PURE__ */ b("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      J.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ b(
      J.span,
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
const w5 = pe.out;
function v5({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = F(null), a = F(null);
  return j(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ b(
    J.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: ee.settle, ease: w5 },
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
          /* @__PURE__ */ u(ge, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(b5, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(ge, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function V4({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [s, o] = I(null);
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
  return /* @__PURE__ */ b(X, { children: [
    s ? /* @__PURE__ */ u(
      v5,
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
      Jr,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ u("span", { className: O("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(q, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function k5({ variants: e, onSave: t, onDone: n }) {
  const i = F(null), [r, s] = I(""), [o, a] = I(!1), [l, c] = I(null), d = r.trim(), f = e.some((p) => p.name === d);
  j(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!d || o)) {
      a(!0), c(null);
      try {
        await t(d), n();
      } catch (m) {
        c(m instanceof Error ? m.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ b("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (p) => {
    h(p);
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
          onChange: (p) => s(p.target.value),
          onKeyDown: (p) => {
            p.key === "Escape" && n();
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
      /* @__PURE__ */ u("p", { role: "status", className: O("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "text-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function M5(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -tp(e));
  return { lo: Or(Math.floor(n / r) * r, r), hi: Or(Math.ceil(i / r) * r, r), step: r };
}
function N5(e, t) {
  const n = M5(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function S5(e) {
  const t = e.replace(/mm\s*$/i, "").trim();
  return t ? Number(t.replace(",", ".")) : NaN;
}
function tp(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Or(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const T5 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function Ei(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : T5.has(e.kind);
}
const _o = 200;
function C5(e, t) {
  const n = {};
  for (const i of e) {
    if (!Ei(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function F4(e, t, n, i) {
  const r = e.filter(Ei), s = n.filter((o) => r.every((a) => (t[a.name] ?? a.default) === (o.values[a.name] ?? a.default)));
  return s.find((o) => o.name === i) ?? s[0] ?? null;
}
const vu = "More";
function A5(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(vu, [...t.get(vu) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const P5 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle)$/, Ka = (e) => e.kind === "int" && !P5.test(e.name);
function E5(e) {
  const t = (i) => i.main || !i.group && (i.kind === "int" ? Ka(i) : i.kind !== "float"), n = e.filter(Ei);
  return { choices: n.filter(t), rest: n.filter((i) => !t(i)) };
}
function D5(e) {
  const t = e.every((n) => n.kind === "float" || n.kind === "int" && !Ka(n));
  return `${e.length} ${t ? "size" : "setting"}${e.length === 1 ? "" : "s"}`;
}
function np(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
function L5(e) {
  const t = [];
  for (const n of e) {
    const i = t[t.length - 1];
    i && !Array.isArray(i) && i.kind === "int" && n.kind === "int" && i.name.endsWith("_x") && n.name === `${i.name.slice(0, -1)}y` ? t[t.length - 1] = [i, n] : t.push(n);
  }
  return t;
}
const R5 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, V5 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, F5 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function I5(e) {
  return F5.test(e.name) ? "mm" : R5.test(e.name) ? "°" : V5.test(e.name) ? "" : "mm";
}
const O5 = pe.out, ku = 4, z5 = 60;
function $5(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function sr(e, t, n) {
  return String(t ? Math.round(e) : Or(e, n));
}
function B5(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function j5({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function _5({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const s = ye(), o = st();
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
          /* @__PURE__ */ u("span", { className: O("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(q, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Be, { initial: !1, children: t ? /* @__PURE__ */ u(
      J.div,
      {
        id: o,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches("input[aria-describedby]") && document.getElementById(o)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: s ? 0 : ee.settle, ease: O5 },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function ni({ param: e, onReset: t }) {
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
function ip({ value: e, int: t, step: n, param: i, floor: r = -1 / 0, onValue: s }) {
  const [o, a] = I(() => sr(e, t, n)), l = F(!1);
  if (!l.current) {
    const y = sr(e, t, n);
    y !== o && a(y);
  }
  const c = (y) => Math.min(i?.max ?? 1 / 0, Math.max(i?.min ?? -1 / 0, y)), d = () => {
    l.current = !1;
    const y = S5(o), k = c(t ? Math.round(y) : y);
    if (!Number.isFinite(y) || k === e) {
      a(sr(e, t, n));
      return;
    }
    s(k);
  }, f = (y, k, v) => {
    const M = c(Math.max(Math.min(r, e), t ? Math.round(y + k * v) : Or(y + k * v, v)));
    return M !== e && s(M), M;
  }, h = F(null), p = F(0), m = (y) => {
    y.button === 0 && (h.current = { x: y.clientX, from: e, step: n, scrubbing: !1 });
  }, g = (y) => {
    const k = h.current;
    if (!k) return;
    const v = y.clientX - k.x;
    if (!k.scrubbing) {
      if (Math.abs(v) < ku) return;
      k.scrubbing = !0, y.currentTarget.setPointerCapture?.(y.pointerId);
    }
    const M = e;
    if (f(k.from, Math.round(v / ku), k.step) === M) return;
    const P = Date.now();
    P - p.current >= z5 && (p.current = P, vn("tick"));
  }, w = (y) => {
    const k = h.current;
    h.current = null, k?.scrubbing && y.currentTarget.hasPointerCapture?.(y.pointerId) && y.currentTarget.releasePointerCapture(y.pointerId);
  };
  return {
    value: o,
    onChange: (y) => {
      l.current = !0, a(y.target.value);
    },
    onBlur: d,
    onPointerDown: m,
    onPointerMove: g,
    onPointerUp: w,
    onPointerCancel: w,
    onKeyDown: (y) => {
      if (y.key === "Enter" && d(), y.key === "Escape") {
        const k = h.current;
        h.current = null, l.current = !1, k?.scrubbing ? s(k.from) : a(sr(e, t, n));
      }
      (y.key === "ArrowUp" || y.key === "ArrowDown") && (y.preventDefault(), f(e, (y.key === "ArrowUp" ? 1 : -1) * (y.shiftKey ? 10 : 1), n));
    }
  };
}
function rp({ param: e, onValue: t }) {
  return /* @__PURE__ */ b(
    "button",
    {
      type: "button",
      title: `Back to ${e.default}`,
      "aria-label": `Reset ${e.name} to default`,
      onClick: () => t(e.default),
      className: "text-caption shrink-0 rounded-[2px] text-muted decoration-line underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
      children: [
        "was ",
        e.default
      ]
    }
  );
}
const op = (e) => O("text-label min-w-0 flex-1 truncate", e ? "font-semibold text-ink" : "font-normal text-ink-soft");
function W5({ id: e, param: t, value: n, dirty: i, unit: r = I5(t), invalid: s, holeCount: o, onSizeHighlight: a, onValue: l }) {
  const c = t.kind === "int", d = c ? 1 : Math.min(N5(t, c).step, 10 ** -tp(n)), f = ip({ value: n, int: c, step: d, param: t, floor: t.default > 0 ? 0 : void 0, onValue: l }), h = o ? `${e}-holes` : void 0;
  return /* @__PURE__ */ b(
    "div",
    {
      className: "flex h-[30px] items-center gap-2 px-3.5",
      onFocus: () => a?.("focus", t.name),
      onBlur: (p) => {
        p.currentTarget.contains(p.relatedTarget) || a?.("focus");
      },
      onPointerEnter: (p) => {
        p.pointerType !== "touch" && a?.("hover", t.name);
      },
      onPointerLeave: (p) => {
        p.pointerType !== "touch" && a?.("hover");
      },
      children: [
        h ? /* @__PURE__ */ b("span", { className: "sr-only", id: h, children: [
          "Sizes ",
          o === 1 ? "one through hole" : `${o} through holes`,
          "."
        ] }) : null,
        /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: O(op(i), s && "text-fail!"), children: re(t.name) }),
        i ? /* @__PURE__ */ u(rp, { param: t, onValue: l }) : null,
        /* @__PURE__ */ b("span", { className: O("flex h-6 w-[76px] shrink-0 items-center gap-1 rounded-[4px] border px-[7px] focus-within:border-accent", s ? "border-fail" : "border-line"), children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: e,
              ...f,
              inputMode: c ? "numeric" : "decimal",
              "aria-label": `${t.name} value`,
              "aria-invalid": s,
              "aria-describedby": O(h, r && `${e}-unit`) || void 0,
              className: O("mono-value min-w-0 flex-1 cursor-ew-resize border-0 bg-transparent p-0 text-right text-ink outline-none", i && "font-bold")
            }
          ),
          r ? /* @__PURE__ */ u("span", { id: `${e}-unit`, "aria-hidden": "true", className: "mono-value font-normal text-muted", children: r }) : null
        ] })
      ]
    }
  );
}
function zs({ id: e, param: t, value: n, narrow: i, onValue: r }) {
  const s = t.min ?? (t.default >= 1 ? 1 : t.default >= 0 ? 0 : -1 / 0), o = t.max ?? 1 / 0, a = ip({ value: n, int: !0, step: 1, param: t, floor: s, onValue: r }), l = (c) => /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-label": `${c < 0 ? "Fewer" : "More"} ${re(np(t.name)).toLowerCase()}`,
      title: c < 0 ? "One less" : "One more",
      disabled: c < 0 ? n <= s : n >= o,
      onClick: () => r(n + c),
      className: "flex h-full w-[22px] shrink-0 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:text-faint disabled:opacity-40 disabled:hover:bg-transparent",
      children: /* @__PURE__ */ u(q, { name: c < 0 ? "minus" : "plus" })
    }
  );
  return /* @__PURE__ */ b("span", { className: O("flex h-7 shrink-0 items-center rounded-[4px] border border-line focus-within:border-accent", i ? "w-[66px]" : "w-[74px]"), children: [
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
function U5({ id: e, param: t, value: n, dirty: i, onValue: r }) {
  return /* @__PURE__ */ b("div", { className: "flex h-8 items-center gap-2 px-3.5", children: [
    /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: op(i), children: re(np(t.name)) }),
    i ? /* @__PURE__ */ u(rp, { param: t, onValue: r }) : null,
    /* @__PURE__ */ u(zs, { id: e, param: t, value: n, onValue: r })
  ] });
}
function H5({ label: e, open: t, onOpen: n }) {
  return /* @__PURE__ */ b(
    "button",
    {
      type: "button",
      "aria-expanded": t,
      onClick: () => n(!t),
      className: O(
        "text-label chrome flex h-9 w-full shrink-0 items-center gap-2 px-3.5 text-left transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        t ? "font-semibold text-ink" : "font-normal text-ink-soft"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: e }),
        /* @__PURE__ */ u(q, { name: t ? "chevron-up" : "chevron-down", className: "text-ink-soft" })
      ]
    }
  );
}
function G5({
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
        className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
        children: re(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(ni, { param: t, onReset: () => r(t.default) }) : null,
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
        className: O(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-ink" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: O(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function q5({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const s = F(n);
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: re(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(ni, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > _o * 0.8 ? /* @__PURE__ */ b("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        _o
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: _o,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          s.current = n;
        },
        onChange: (o) => r(o.target.value),
        onKeyDown: (o) => {
          o.key === "Escape" && r(s.current);
        },
        className: O(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function K5({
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
          className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
          children: re(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(ni, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(o5, { id: e, options: a, fonts: s ?? [], value: n, sample: o, onValue: r }) : c ? /* @__PURE__ */ u(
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
            className: O(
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
const Mu = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function X5({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const s = n.toLowerCase(), o = Mu.some((a) => a.hex === s);
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: re(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(ni, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: s })
    ] }),
    /* @__PURE__ */ b("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Mu.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === s,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: O(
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
          className: O(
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
function Y5({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: s
}) {
  const [o, a] = I(!1), [l, c] = I(null), d = r?.kept ?? [], f = F(s);
  f.current = s;
  const h = F(!0);
  j(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (g) => {
    const w = g.target.files?.[0];
    if (g.target.value = "", !(!w || !r)) {
      a(!0), c(null);
      try {
        const y = await r.onAdd(w);
        h.current && f.current(y);
      } catch (y) {
        h.current && c(`${w.name} was not added: ${y instanceof Error ? y.message : String(y)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ b("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: re(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(ni, { param: t, onReset: () => s(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "text-ink"), children: re(n) })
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
          className: O(
            m,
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
          className: O(
            m,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            o && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(q, { name: "plus" }),
            /* @__PURE__ */ u(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: o,
                onChange: (g) => {
                  p(g);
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
const Q5 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function I4({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  open: r = !0,
  onOpen: s,
  top: o,
  details: a,
  values: l,
  onChange: c,
  onHold: d,
  onApply: f,
  stats: h,
  error: p,
  note: m,
  artwork: g,
  onSuggestColors: w,
  variants: y = [],
  onSaveVariant: k,
  fonts: v
}) {
  const M = F(d);
  M.current = d;
  const D = Ve(() => i.filter(Ei), [i]), P = Ve(() => i.filter((V) => !Ei(V)), [i]), { choices: C, rest: S } = Ve(() => E5(D), [D]), T = Ve(() => {
    const V = (Z) => Z.kind === "layout" || Z.kind === "artwork" || Z.kind === "str";
    return L5([...C.filter(V), ...C.filter((Z) => !V(Z))]);
  }, [C]), { lead: N, folds: $ } = Ve(() => A5(S), [S]), [K, B] = I({}), ie = (V) => K[V] ?? C.length === 0, _ = D.find((V) => V.kind === "str" && V.name === "text") ?? D.find((V) => V.kind === "str"), de = _ ? String(l[_.name] ?? _.default) : "", Y = Ve(() => C5(i, l), [i, l]), H = Object.keys(Y).length, z = !C.some((V) => V.name in Y) && S.every((V) => !(V.name in Y) || V.kind === "int" || V.kind === "float"), [Q, fe] = I(!1), Oe = Q ? null : m, pt = F(null), at = we((V) => {
    if (V)
      return () => {
        V.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && pt.current?.textContent && pt.current.focus();
        });
      };
  }, []);
  Q && H === 0 && fe(!1);
  const Ce = st(), lt = F(void 0);
  He(() => {
    if (!t || lt.current === t) return;
    const V = $.find((le) => le.params.some((Ee) => Ee.name === t.param));
    if (V && !ie(V.name)) {
      B((le) => ({ ...le, [V.name]: !0 }));
      return;
    }
    lt.current = t;
    const Z = document.getElementById(Ce + t.param);
    Z?.focus({ preventScroll: !0 }), Z?.scrollIntoView?.({ block: "nearest" });
  }, [t, $, K, Ce]);
  const Pe = (V, Z) => {
    c({ ...l, [V]: Z });
  }, mt = h?.size_mm ? [h.size_mm[0], h.size_mm[1]] : null, Jt = (V, Z) => {
    const le = String(l[V.name] ?? V.default);
    return /* @__PURE__ */ u(
      g5,
      {
        param: V,
        value: le,
        dirty: Z,
        footprint: mt,
        sizes: h?.compartments?.find((Ee) => Ee.layout === le)?.cells ?? null,
        reset: Z ? /* @__PURE__ */ u(ni, { param: V, onReset: () => Pe(V.name, V.default) }) : null,
        onValue: (Ee) => Pe(V.name, Ee)
      },
      V.name
    );
  }, Rt = (V) => l[V.name] ?? V.default, Vt = (V) => {
    const Z = { id: `${Ce}${V.name}`, param: V, dirty: V.name in Y }, le = l[V.name] ?? V.default;
    if (V.kind === "bool") return /* @__PURE__ */ u(G5, { ...Z, value: le, onValue: (se) => Pe(V.name, se) }, V.name);
    if (Ka(V)) return /* @__PURE__ */ u(U5, { ...Z, value: Rt(V), onValue: (se) => Pe(V.name, se) }, V.name);
    if (V.kind === "int" || V.kind === "float") {
      const se = e?.filter((ut) => ut.param === V.name).length;
      return /* @__PURE__ */ u(
        W5,
        {
          ...Z,
          holeCount: se,
          onSizeHighlight: se ? n : void 0,
          value: le,
          onValue: (ut) => Pe(V.name, ut)
        },
        V.name
      );
    }
    if (V.kind === "choice")
      return /* @__PURE__ */ u(K5, { ...Z, value: String(le), onValue: (se) => Pe(V.name, se), fonts: v, sample: de }, V.name);
    if (V.kind === "artwork")
      return /* @__PURE__ */ u(Y5, { ...Z, value: String(le), source: g, onValue: (se) => Pe(V.name, se) }, V.name);
    if (V.kind === "layout") return Jt(V, Z.dirty);
    const Ee = V.kind === "str" ? q5 : X5;
    return /* @__PURE__ */ u(Ee, { ...Z, value: String(le), onValue: (se) => Pe(V.name, se) }, V.name);
  }, ct = (V) => {
    if (Array.isArray(V)) {
      const [Z, le] = V, Ee = Z.name in Y || le.name in Y, se = re(Z.name.slice(0, -2));
      return /* @__PURE__ */ b("div", { role: "group", "aria-label": se, className: "flex h-8 items-center gap-1.5 px-3.5", children: [
        /* @__PURE__ */ u("span", { title: [Z.description, le.description].filter(Boolean).join(`
`), className: O("text-label min-w-0 truncate", Ee ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: se }),
        Ee ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: `Back to ${Z.default} × ${le.default}`,
            "aria-label": `Reset ${se.toLowerCase()} to default`,
            onClick: () => c({ ...l, [Z.name]: Z.default, [le.name]: le.default }),
            className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ) : null,
        /* @__PURE__ */ u("span", { className: "flex-1" }),
        /* @__PURE__ */ u(zs, { narrow: !0, id: Ce + Z.name, param: Z, value: Rt(Z), onValue: (ut) => Pe(Z.name, ut) }),
        /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "text-label font-normal text-muted", children: "×" }),
        /* @__PURE__ */ u(zs, { narrow: !0, id: Ce + le.name, param: le, value: Rt(le), onValue: (ut) => Pe(le.name, ut) })
      ] }, Z.name);
    }
    return Vt(V);
  };
  return D.length === 0 && !w && !s ? null : /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    /* @__PURE__ */ b(
      "div",
      {
        className: "flex flex-col",
        onPointerDown: (V) => {
          const Z = V.target;
          if (!d || V.button || !(Z instanceof HTMLInputElement) || Z.type !== "range" && !["numeric", "decimal"].includes(Z.inputMode)) return;
          d(!0);
          const le = ["pointerup", "pointercancel", "blur"], Ee = () => {
            for (const se of le) window.removeEventListener(se, Ee);
            M.current?.(!1);
          };
          for (const se of le) window.addEventListener(se, Ee);
        },
        children: [
          o,
          T.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-2 py-2", children: T.map(ct) }) : null,
          /* @__PURE__ */ b("div", { className: O("flex flex-col not-first:border-t not-first:border-line-soft", !r && "has-[>[data-rest]:empty]:hidden"), children: [
            s ? /* @__PURE__ */ u(H5, { label: S.length > 0 ? D5(S) : "More", open: r, onOpen: s }) : null,
            /* @__PURE__ */ b("div", { "data-rest": !0, hidden: !r, className: r ? "peer flex flex-col empty:hidden" : void 0, children: [
              p ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
                /* @__PURE__ */ b("p", { className: "text-label flex items-center gap-2 text-fail", children: [
                  /* @__PURE__ */ u(q, { name: "warning" }),
                  "Build failed at these values"
                ] }),
                /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: p }),
                /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
              ] }) : null,
              P.length > 0 ? /* @__PURE__ */ b(X, { children: [
                /* @__PURE__ */ u(j5, { children: "Set by the plan" }),
                /* @__PURE__ */ u("dl", { className: "flex flex-col", children: P.map((V) => /* @__PURE__ */ b("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: V.description, children: [
                  /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(q, { name: "lock" }) }),
                  /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: re(V.name) }),
                  /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(l[V.name] ?? V.default) })
                ] }, V.name)) })
              ] }) : null,
              N.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col pb-2", children: N.map(Vt) }) : null,
              $.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col", children: $.map((V) => /* @__PURE__ */ u(
                _5,
                {
                  fold: V,
                  open: ie(V.name),
                  changed: V.params.some((Z) => Z.name in Y),
                  onToggle: () => B((Z) => ({ ...Z, [V.name]: !ie(V.name) })),
                  children: V.params.map(Vt)
                },
                V.name
              )) }) : null,
              a,
              w ? /* @__PURE__ */ b(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => w(i.some((V) => V.kind === "color")),
                  className: "text-label chrome flex h-9 items-center gap-2 border-t border-line-soft px-3.5 text-left font-normal text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(q, { name: "chat" }),
                    i.some((V) => V.kind === "color") ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) : null
            ] }),
            r && s ? /* @__PURE__ */ u("p", { className: "text-label hidden px-3.5 pb-3 font-normal text-muted peer-empty:block", children: "Nothing else to change on this part." }) : null
          ] })
        ]
      }
    ),
    /* @__PURE__ */ u(
      "p",
      {
        ref: pt,
        tabIndex: -1,
        role: "status",
        className: Oe ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: Oe
      }
    ),
    H > 0 && Q && k ? /* @__PURE__ */ u("div", { ref: at, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      k5,
      {
        variants: y,
        onSave: k,
        onDone: () => fe(!1)
      }
    ) }) : H > 0 ? /* @__PURE__ */ b("div", { ref: at, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
      /* @__PURE__ */ b("div", { className: "flex h-[22px] items-center gap-2", children: [
        /* @__PURE__ */ b("span", { className: "text-label flex-1 whitespace-nowrap text-ink-soft", children: [
          H,
          " unsaved ",
          z ? H === 1 ? "size" : "sizes" : H === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => c({}),
            className: "text-label shrink-0 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ b("div", { className: "flex gap-1.5 [&_button]:h-[30px] [&_button]:px-1 [&_button]:text-xs", children: [
        /* @__PURE__ */ u("span", { className: "flex min-w-0 flex-1 [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
          t5,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => f(Y)
          }
        ) }),
        k ? /* @__PURE__ */ u(
          ge,
          {
            title: "Keep these values under a name, and switch between them at the top of this card.",
            onClick: () => fe(!0),
            className: "min-w-0 flex-1 text-ink",
            children: "Save as variant"
          }
        ) : null
      ] })
    ] }) : null
  ] });
}
function O4({ stats: e, building: t, now: n, room: i, onChooseJoint: r }) {
  if (!e?.size_mm) return null;
  const s = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ b("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(Nu, { label: "Finished", size: e.finished_bbox }) : null,
    /* @__PURE__ */ u(Nu, { label: e.finished_bbox ? "With fins" : void 0, size: n ?? e.size_mm, fading: t }),
    i ? /* @__PURE__ */ u("span", { className: "text-xs leading-4", title: i.title, children: i.text }) : null,
    s ? /* @__PURE__ */ b("span", { className: "text-caption", children: [
      "Prints in ",
      s,
      " pieces",
      e.joint ? `, ${Q5[e.joint]}` : null
    ] }) : null,
    s && e.joint && r ? /* @__PURE__ */ u(ge, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: r, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ b("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        B5(e.meshes)
      ] })
    ) : null
  ] });
}
function Nu({ label: e, size: t, fading: n }) {
  return /* @__PURE__ */ b("span", { className: O("text-caption transition-opacity", n && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: $5(t) })
  ] });
}
const sp = _s(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const [c, d] = I(null), f = we(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return He(f, [f]), j(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Wu(
    /* @__PURE__ */ u(
      "div",
      {
        ref: l,
        style: { position: "fixed", left: c?.left ?? 0, bottom: c?.bottom ?? 0, width: n },
        className: s,
        ...a,
        children: o
      }
    ),
    document.body
  );
}), ap = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
], lp = "nurb.exportFormat";
function Z5() {
  try {
    const e = localStorage.getItem(lp);
    if (ap.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function z4({ ref: e, partId: t, export: n, disabled: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = I(Z5), [c, d] = I(!1), [f, h] = I(null), [p, m] = I(null), g = F(null), w = F(null), y = F(null), k = F(null), v = F(0);
  Sp(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => y.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const M = F({ partId: t, revision: r, runId: s });
  j(() => {
    const S = M.current;
    S.partId === t && Object.is(S.revision, r) && Object.is(S.runId, s) || (M.current = { partId: t, revision: r, runId: s }, v.current += 1, h(null), m(null));
  }, [t, r, s]), j(() => {
    if (!c) return;
    const S = (N) => {
      const $ = N.target;
      g.current?.contains($) || k.current?.contains($) || d(!1);
    }, T = (N) => {
      if (N.key === "Escape") {
        d(!1), w.current?.focus();
        return;
      }
      if (N.key !== "ArrowDown" && N.key !== "ArrowUp") return;
      const $ = Array.from(y.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if ($.length === 0) return;
      N.preventDefault();
      const K = N.key === "ArrowDown" ? 1 : -1, B = $.indexOf(document.activeElement), ie = B === -1 ? K === 1 ? 0 : $.length - 1 : (B + K + $.length) % $.length;
      $[ie].focus();
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", T), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", T);
    };
  }, [c]);
  const D = async (S, T) => {
    const N = ++v.current;
    h(S), m(null);
    try {
      await T(), N === v.current && d(!1);
    } catch ($) {
      if (N !== v.current) return;
      m($ instanceof Error ? $.message : "The download did not finish."), d(!0);
    } finally {
      N === v.current && h(null);
    }
  }, P = (S) => D(S, () => n(S)), C = (S) => {
    l(S);
    try {
      localStorage.setItem(lp, S);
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
            o ? D("slicer", o.open) : P(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: [
            o ? null : /* @__PURE__ */ u(q, { name: "download" }),
            f ? "Preparing…" : o ? `Open in ${o.name}` : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: w,
          type: "button",
          disabled: i,
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => d((S) => !S),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-on-accent/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-accent disabled:hover:bg-transparent",
          children: /* @__PURE__ */ u(q, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ b(
      sp,
      {
        ref: k,
        anchor: w,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ b("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: o ? "Download instead" : "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: Ti(r) }) : null
          ] }),
          p ? /* @__PURE__ */ b("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ b(
            "div",
            {
              ref: y,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                ap.map((S) => {
                  const T = f === S.format, N = !o && a === S.format;
                  return /* @__PURE__ */ b(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": N || void 0,
                      onClick: () => C(S.format),
                      className: O(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        N && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ b("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "text-label text-ink", children: S.format.toUpperCase() }),
                          N ? /* @__PURE__ */ u(q, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          T ? /* @__PURE__ */ b("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
function $4({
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
  return j(() => {
    const d = (h) => {
      const p = h.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ b(
    sp,
    {
      ref: c,
      anchor: a,
      width: 254,
      align: "right",
      gap: 6,
      role: "menu",
      "aria-label": "Print on",
      className: "z-30 overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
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
              className: O(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                f ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(q, { name: "check" }) : null }),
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
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(q, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Xa({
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
const $s = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", In = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ar = "text-caption text-muted";
function B4({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = I("catalog"), [c, d] = I(""), [f, h] = I(null), [p, m] = I(""), [g, w] = I("256"), [y, k] = I("256"), [v, M] = I("256"), [D, P] = I(""), [C, S] = I(""), [T, N] = I(null);
  j(() => {
    const _ = (de) => {
      de.key === "Escape" && o();
    };
    return window.addEventListener("keydown", _), () => window.removeEventListener("keydown", _);
  }, [o]);
  const $ = Ve(() => {
    const _ = c.trim().toLowerCase(), de = _ ? e.filter(
      (z) => z.label.toLowerCase().includes(_) || z.brand.toLowerCase().includes(_) || $s(z.bed).toLowerCase().includes(_)
    ) : e, Y = [], H = /* @__PURE__ */ new Map();
    for (const z of de)
      H.has(z.brand) || (H.set(z.brand, []), Y.push(z.brand)), H.get(z.brand).push(z);
    return Y.map((z) => ({ brand: z, rows: H.get(z) }));
  }, [e, c]), K = (_) => {
    _ && !p.trim() && m(_.trim()), N(null), l("custom");
  }, B = () => {
    if (!s) return;
    const _ = p.trim();
    if (!_) {
      N("Give this printer a name.");
      return;
    }
    const de = [Number(g), Number(y), Number(v)];
    if (de.some((Y) => !Number.isFinite(Y) || Y < 10 || Y > 2e3)) {
      N("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    N(null), s({
      label: _,
      bed: [de[0], de[1], de[2]],
      ...D.trim() ? { slicer: D.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, ie = T || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (_) => _.target === _.currentTarget && o(),
      children: /* @__PURE__ */ b(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Xa,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(ji, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ b("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ b("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimeters. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ u(
                  Ts,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (_) => {
                      N(null), l(_);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ b("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(q, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: (_) => d(_.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ b(X, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: $.length === 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                s ? /* @__PURE__ */ b(
                  "button",
                  {
                    type: "button",
                    onClick: () => K(c),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : $.map((_) => /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: _.brand }),
                _.rows.map((de) => {
                  const Y = f === de.name;
                  return /* @__PURE__ */ b(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Y,
                      onClick: () => h(de.name),
                      className: O(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Y ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Y ? /* @__PURE__ */ u(q, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: de.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: $s(de.bed) })
                      ]
                    },
                    de.name
                  );
                })
              ] }, _.brand)) }),
              ie ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ie }) : null,
              /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ b("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => K(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(ge, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                /* @__PURE__ */ u(
                  ge,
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
                onSubmit: (_) => {
                  _.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ b("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ar, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: In,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (_) => m(_.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ar, children: "Build volume (mm)" }),
                      /* @__PURE__ */ b("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${In} font-mono tabular-nums`,
                              value: g,
                              onChange: (_) => w(_.target.value)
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
                              className: `${In} font-mono tabular-nums`,
                              value: y,
                              onChange: (_) => k(_.target.value)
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
                              className: `${In} font-mono tabular-nums`,
                              value: v,
                              onChange: (_) => M(_.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ar, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "slicer-app",
                          className: In,
                          value: C,
                          onChange: (_) => S(_.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((_) => /* @__PURE__ */ u("option", { value: _.name, children: _.label }, _.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ar, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: In,
                          placeholder: "e.g. Voron 2.4 300",
                          value: D,
                          onChange: (_) => P(_.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ie ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ie }) : null,
                  /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(ge, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
                    /* @__PURE__ */ u(ge, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const cn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ci = "text-caption text-muted";
function j4({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: s,
  onReset: o,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = I(l), [f, h] = I(e.nozzle), [p, m] = I(String(e.bed[0] ?? 256)), [g, w] = I(String(e.bed[1] ?? 256)), [y, k] = I(String(e.bed[2] ?? 256)), [v, M] = I(e.slicer ?? ""), [D, P] = I(e.slicer_app ?? ""), [C, S] = I(null), [T, N] = I(l);
  j(() => {
    const B = (ie) => {
      ie.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const $ = () => {
    const B = c.trim();
    if (!B) {
      S("Give this printer a name.");
      return;
    }
    const ie = [Number(p), Number(g), Number(y)];
    if (ie.some((_) => !Number.isFinite(_) || _ < 10 || _ > 2e3)) {
      S("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    S(null), N(c), s({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [ie[0], ie[1], ie[2]],
      slicer: v.trim(),
      slicer_app: D
    });
  }, K = C || (T === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (B) => B.target === B.currentTarget && a(),
      children: /* @__PURE__ */ b(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              Xa,
              {
                label: "Edit printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(ji, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ b(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (B) => {
                  B.preventDefault(), $();
                },
                children: [
                  /* @__PURE__ */ b("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ b("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ b("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: ci, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: cn,
                            value: c,
                            maxLength: 80,
                            onChange: (B) => {
                              d(B.target.value), S(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ b("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: ci, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: cn, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ b("option", { value: B, children: [
                          B,
                          " mm"
                        ] }, B)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ b("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ b("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ b("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: ci, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ b("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          $s(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ b("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-x",
                              inputMode: "decimal",
                              className: `${cn} font-mono tabular-nums`,
                              value: p,
                              onChange: (B) => m(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-y",
                              inputMode: "decimal",
                              className: `${cn} font-mono tabular-nums`,
                              value: g,
                              onChange: (B) => w(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-z",
                              inputMode: "decimal",
                              className: `${cn} font-mono tabular-nums`,
                              value: y,
                              onChange: (B) => k(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ci, children: "Preferred slicer" }),
                      /* @__PURE__ */ b(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: cn,
                          value: D,
                          onChange: (B) => P(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ b("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ci, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: cn,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: v,
                          onChange: (B) => M(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  K ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: K }) : null,
                  /* @__PURE__ */ b("div", { className: "flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4", children: [
                    !e.custom && e.customized && o ? /* @__PURE__ */ u(
                      "button",
                      {
                        type: "button",
                        disabled: i,
                        onClick: o,
                        className: "chrome text-label text-muted transition-colors hover:text-ink disabled:opacity-50",
                        children: "Reset model settings"
                      }
                    ) : null,
                    /* @__PURE__ */ u("div", { className: "flex-1" }),
                    /* @__PURE__ */ u(ge, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(ge, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const J5 = "" + new URL("nurb-lockup.svg", import.meta.url).href, e3 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, t3 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, n3 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, i3 = "" + new URL("favicon.svg", import.meta.url).href, r3 = "" + new URL("auth-plane.svg", import.meta.url).href, o3 = "" + new URL("ghost-bracket.svg", import.meta.url).href, s3 = "" + new URL("404-squiggle.svg", import.meta.url).href, cp = { lockup: J5, mark: e3, markOutline: t3, markSmall: n3, favicon: i3, authPlane: r3, ghostBracket: o3, squiggle: s3 }, up = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), ui = 240, lr = 148;
function qt(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function dp({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((N) => N > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((N) => N / s), c = [
    qt(0, 0, 0),
    qt(o, 0, 0),
    qt(o, a, 0),
    qt(0, a, 0),
    qt(0, 0, l),
    qt(o, 0, l),
    qt(o, a, l),
    qt(0, a, l)
  ], d = c.map((N) => N[0]), f = c.map((N) => N[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), g = Math.max(...f), w = Math.min((ui - 60) / (p - h), (lr - 40) / (g - m)), y = ui / 2 - (h + p) / 2 * w, k = lr / 2 - (m + g) / 2 * w, v = (N) => `${(c[N][0] * w + y).toFixed(1)},${(c[N][1] * w + k).toFixed(1)}`, M = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, D = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, P = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, C = ui / 2, S = Math.max(...c.map((N) => N[1])) * w + k + 6, T = (p - h) * w / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${ui} ${lr}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ b("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: M }),
    /* @__PURE__ */ u("polygon", { points: D }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ b("svg", { viewBox: `0 0 ${ui} ${lr}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: S, rx: T, ry: T * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ b("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: M, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: D, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const a3 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', l3 = a3.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function _4({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: l3 }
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
const c3 = pe.out, u3 = { duration: 0 }, d3 = typeof window > "u" ? j : He;
function f3({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = F(null), [r, s] = I({ status: "loading", instant: !1 }), o = F(t);
  o.current = t;
  const a = F(n);
  return a.current = n, d3(() => {
    const l = i.current, c = (m, g) => s((w) => w.status === m && w.instant === g ? w : { status: m, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (c("ready", f), o.current?.());
    }, p = () => {
      d && (c("error", f), a.current?.());
    };
    return l.complete ? (f ? h() : p(), () => {
      d = !1;
    }) : (c("loading", !1), l.addEventListener("load", h), l.addEventListener("error", p), () => {
      d = !1, l.removeEventListener("load", h), l.removeEventListener("error", p);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function h3({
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
  const f = ye() === !0, { ref: h, status: p, instant: m } = f3({ src: e, onReady: l, onError: c }), g = p === "ready", w = f || m, y = w ? u3 : { duration: ee.arrive, ease: c3 };
  return /* @__PURE__ */ b(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: O("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          J.img,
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
              w ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${s}px)`, scale: 1.06 }
            ),
            transition: y
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(q, { name: "image" }) }) : null
      ]
    }
  );
}
const Su = 3e4;
function p3(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = I(() => Date.now());
  return j(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + Su - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Su : !1;
}
function W4({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Gy(e.bbox), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Wf(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = p3(c, e.buildingSince), h = Mh(), p = qu(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
                h3,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(dp, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Jr,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(m3, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(q, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ b("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (d ? "" : Ti(e.revision)) })
        ] })
      ]
    }
  );
}
function m3({ name: e, onDone: t }) {
  const [n, i] = I(e), r = F(!1), s = (o) => {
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
function U4({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Mh(), r = qu(), s = Wf(e.builtAt), o = e.pictures.slice(0, 4);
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
          className: O(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            o.length > 1 ? "grid-cols-2" : "grid-cols-1",
            o.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: o.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(q, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ u(dp, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Jr,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ b("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ b("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(q, { name: "folder" }) }),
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
function H4({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ b("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: up(cp.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "text-caption text-on-stage-muted", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ge, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ge, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function G4({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ b("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: up(cp.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ b("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function q4({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ b(
    "div",
    {
      className: O("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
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
function g3({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: O("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function K4({ children: e, className: t }) {
  return /* @__PURE__ */ u(g3, { className: O("items-center justify-center", t), children: e });
}
const Tu = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, x3 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function y3(e, t) {
  return x3.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function X4({ items: e, saved: t, onManage: n, plain: i }) {
  return /* @__PURE__ */ b("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((r) => {
      const s = !!t?.length && !y3(r, t);
      return /* @__PURE__ */ b("li", { className: i ? "flex items-start gap-2 px-4 py-[3px]" : "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        i ? null : /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: r.kind === "oring" ? { border: `2px solid ${Tu.oring}` } : { backgroundColor: Tu[r.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: r.name }),
          r.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: r.note }) : null,
          s ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ b("span", { className: i ? "text-label shrink-0 text-ink" : "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          r.count
        ] })
      ] }, r.name);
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
function Y4(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function Q4({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ b(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ b(X, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function Z4() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function b3({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center px-4", t), children: e });
}
function J4({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(b3, { className: n, children: /* @__PURE__ */ b("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function eM({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center gap-1 px-3", t), children: e });
}
const w3 = Sn(null);
function tM({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Fe(w3);
  return /* @__PURE__ */ b("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Xa,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ b("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ u(ji, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function v3({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function k3({ rows: e }) {
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(v3, { children: "Set by the plan" }),
    /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-3", children: e.map((t) => /* @__PURE__ */ b("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(q, { name: "lock" }) }),
      /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: re(t.name) }),
      /* @__PURE__ */ u("span", { className: "flex-1" }),
      /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: t.value })
    ] }, t.name)) })
  ] });
}
function nM({
  label: e,
  choices: t = !1,
  unsaved: n = 0,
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
  cardRef: p,
  handRef: m,
  folded: g = !1,
  onFold: w
}) {
  const y = g && !t, k = i ? /* @__PURE__ */ b("div", { className: "flex h-10 items-center gap-2 border-b border-line-soft px-3.5", children: [
    /* @__PURE__ */ u("span", { className: "text-label flex-1 font-normal text-ink-soft", children: "Variant" }),
    i
  ] }) : null, v = /* @__PURE__ */ b(X, { children: [
    r?.length ? /* @__PURE__ */ u(k3, { rows: r }) : null,
    s
  ] });
  return /* @__PURE__ */ b(
    "aside",
    {
      "aria-label": "Settings and printing",
      className: `pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end gap-4 *:pointer-events-auto ${y ? "absolute inset-y-0 right-0" : ""}`,
      children: [
        a ? /* @__PURE__ */ u("section", { ref: m, "aria-label": "Change by hand", className: "panel flex w-full shrink-0 flex-col overflow-hidden", children: a }) : null,
        y && e && (!a || l) ? /* @__PURE__ */ b(
          "button",
          {
            type: "button",
            "aria-expanded": !1,
            title: "Show the sizes",
            onClick: () => w?.(!1),
            className: "panel chrome flex h-10 shrink-0 items-center gap-2.5 px-3.5 text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { className: "text-label font-medium text-ink-soft", children: e }),
              n ? /* @__PURE__ */ b("span", { className: "text-label text-accent-ink", children: [
                n,
                " unsaved"
              ] }) : null,
              /* @__PURE__ */ u(q, { name: "chevron-down", className: "text-ink-soft" })
            ]
          }
        ) : null,
        /* @__PURE__ */ u("section", { ref: p, "aria-label": "Settings", hidden: y || !!a && !l, className: y || a && !l ? void 0 : "panel flex min-h-0 w-full flex-col overflow-hidden", children: /* @__PURE__ */ u("div", { className: "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto", children: o({ top: k, details: v }) }) }),
        /* @__PURE__ */ b("section", { ref: h, "aria-label": "Print", className: "panel mt-auto flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden", children: [
          /* @__PURE__ */ b("div", { className: "min-h-0 overflow-y-auto", children: [
            g && c ? /* @__PURE__ */ b("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
              /* @__PURE__ */ u(q, { name: "warning", className: "text-fail" }),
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
          /* @__PURE__ */ u("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: f })
        ] })
      ]
    }
  );
}
const M3 = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, N3 = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function iM({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: s }) {
  const o = M3[n];
  return /* @__PURE__ */ b("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ b(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          o ? /* @__PURE__ */ u("span", { className: O("shrink-0", N3[n]), children: /* @__PURE__ */ u(q, { name: o }) }) : null,
          /* @__PURE__ */ u("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: O("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(q, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: s })
  ] });
}
function rM({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const s = e - t;
  return s <= 0 ? null : /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: O(
        "flex w-full items-start gap-2 border-t border-line-soft px-3.5 py-[9px] text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: /* @__PURE__ */ b("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
        /* @__PURE__ */ b("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ b("span", { className: "text-label font-normal text-ink-soft", children: [
            s,
            " sharp ",
            s === 1 ? "edge" : "edges"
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
          s === 1 ? "This one had" : `These ${s} had`,
          " no room for it, so",
          " ",
          s === 1 ? "it prints" : "they print",
          " sharp.",
          n < s ? ` ${s - n} of them moved with the part afterwards, so the view can't mark ${s - n === 1 ? "it" : "them"}.` : null
        ] }) : null
      ] })
    }
  );
}
const fp = pe.out, Wo = 3;
function Cu(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function S3({ from: e, to: t }) {
  const [n, i] = [Cu(e), Cu(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function oM({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: s,
  onAsk: o
}) {
  const a = ye();
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ b(
    J.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : ee.settle, ease: fp },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${Ti(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ b("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            Ti(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ b("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, Wo).map((l) => /* @__PURE__ */ b("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: re(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: S3(l) })
            ] }, l.name)),
            r.length > Wo ? /* @__PURE__ */ b("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - Wo,
              " more"
            ] }) : null
          ] }) : null,
          r.length && s || o ? /* @__PURE__ */ b("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && s ? /* @__PURE__ */ u(ge, { variant: "ink", onClick: s, children: "Undo" }) : null,
            o ? /* @__PURE__ */ u(ge, { title: "Writes the request in the chat for you to send", onClick: o, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function sM({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = ye(), s = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ u(Be, { children: e.length > 0 ? /* @__PURE__ */ b(
    J.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : ee.settle, ease: fp },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }),
        /* @__PURE__ */ b("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: "Fix before printing" }),
          /* @__PURE__ */ u("ul", { className: "-mx-1.5 flex flex-col", children: e.map((o, a) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((l) => l.message === o.message) !== a ? null : /* @__PURE__ */ u("li", { children: /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": o.message === s,
                disabled: !n,
                onClick: () => n?.(o.message === s ? null : a),
                className: O(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  o.message === s && "bg-fail/8"
                ),
                children: o.message.charAt(0).toUpperCase() + o.message.slice(1)
              }
            ) }, `${o.rule}:${o.message}`)
          )) }),
          i ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(ge, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function aM({ children: e }) {
  return /* @__PURE__ */ b("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const Au = pe.out;
function lM({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(T3, { expected: t ?? null, label: n }, "building") : null });
}
function cM({ children: e, hint: t }) {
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
function T3({ expected: e, label: t }) {
  const n = ye(), [i] = I(() => performance.now()), [r, s] = I(0), [o, a] = I(!1);
  return j(() => {
    const l = setInterval(() => s((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ b(
    J.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: ee.settle, ease: Au, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: ee.settle, ease: Au },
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
        /* @__PURE__ */ u("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: $i(r) }),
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
const hp = pe.out, C3 = 3e3;
function uM({ on: e }) {
  const t = ye();
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(
    J.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : ee.settle, ease: hp },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function dM({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = ye(), s = F(e), [o, a] = I(!1), [l, c] = I(!1);
  j(() => {
    const h = s.current;
    if (s.current = e, c(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), C3);
    return () => clearTimeout(p);
  }, [e]);
  const d = e ? "working" : o ? "finished" : null, f = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : ee.settle, ease: hp }
  };
  return /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ u(Be, { mode: "popLayout", initial: !1, children: d ? /* @__PURE__ */ u(
    J.div,
    {
      ...f,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: d === "working" ? /* @__PURE__ */ b(X, { children: [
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
        t ? /* @__PURE__ */ u("span", { className: "truncate text-muted max-sm:hidden", children: t }) : null,
        i ? /* @__PURE__ */ b(
          "button",
          {
            type: "button",
            disabled: l,
            onClick: () => {
              c(!0), i();
            },
            className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
              l ? "Stopping" : "Stop"
            ]
          }
        ) : /* @__PURE__ */ u("span", { className: "w-1.5" })
      ] }) : /* @__PURE__ */ b(X, { children: [
        /* @__PURE__ */ u("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ u("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ u("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    d
  ) : null }) });
}
const A3 = pe.out;
function fM({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = ye() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ b(
    J.div,
    {
      ...o,
      transition: { duration: s ? 0 : ee.settle, ease: A3 },
      className: O("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ u(ge, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ge, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Pu = pe.out;
function P3(e, t = 900) {
  const [n, i] = I({ direction: null, from: e, changeId: 0, flashing: !1 }), r = F(e), s = F(null);
  return j(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), j(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function hM({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = P3(e, i), l = ye(), c = t ? t(e) : String(e), [d, f] = I(c);
  j(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : ee.settle, ease: Pu }, p = { duration: l ? 0 : ee.tick * 2, ease: Pu };
  return /* @__PURE__ */ b(
    "span",
    {
      "data-direction": o ? s : void 0,
      className: O(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        o ? s === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        s ? /* @__PURE__ */ u(
          J.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: o ? 1 : 0 },
            transition: h,
            className: O(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              s === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          J.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Be, { initial: !1, children: o && s ? /* @__PURE__ */ u(
          J.svg,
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
const E3 = pe.out, Eu = [100, 93, 97, 88, 95, 91];
function D3(e, t) {
  return t > 1 && e === t - 1 ? 62 : Eu[(e * 7 + 3) % Eu.length];
}
function L3({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = I(!1), s = F(0);
  return j(() => {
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
function pM({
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
  const { showSkeleton: c } = L3({ loading: e, delay: s, minVisible: o }), d = ye(), f = F(null), h = F(null), [p, m] = I(!1), g = r ?? n * i, w = { duration: d ? 0 : ee.settle, ease: E3 };
  return j(() => {
    const y = f.current;
    if (!y || typeof ResizeObserver > "u") return;
    const k = () => m(y.scrollHeight - y.clientHeight > 1);
    k();
    const v = new ResizeObserver(k);
    return v.observe(y), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ b(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: g },
      className: O("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          J.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: w,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(Be, { initial: !1, children: c ? /* @__PURE__ */ u(
          J.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: w,
            children: Array.from({ length: n }, (y, k) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${D3(k, n)}%` } }) }, k))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Du = pe.out, Lu = 0.35, R3 = 2200;
function mM({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = ye(), l = st(), [c, d] = I(0), f = e === null;
  j(() => {
    if (!f || a) return;
    const v = performance.now();
    let M = requestAnimationFrame(function D() {
      const P = Lu * (1 - Math.exp(-(performance.now() - v) / R3));
      d((C) => Math.max(C, P)), Lu - P > 2e-3 && (M = requestAnimationFrame(D));
    });
    return () => cancelAnimationFrame(M);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), w = !f && m >= 1, y = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, k = { duration: a ? 0 : ee.settle, ease: Du };
  return /* @__PURE__ */ b("div", { className: O("w-full", o), children: [
    /* @__PURE__ */ b("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ b("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          J.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: k,
            children: r
          }
        ),
        /* @__PURE__ */ b(
          J.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: k,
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
        ...y,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, M) => /* @__PURE__ */ u(
          J.span,
          {
            "data-lit": M < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: M < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : ee.tick, ease: Du }
          },
          M
        )) }) : /* @__PURE__ */ u(
          J.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: k
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: w ? s : f ? r : "" })
  ] });
}
const Uo = pe.out, Ru = { duration: 0 }, Vu = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function V3({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = I(t), o = e ?? r, a = F(n);
  a.current = n;
  const l = F(i);
  l.current = i;
  const c = we((m) => {
    s(m), a.current?.(m);
  }, []), d = we(() => c("folded"), [c]), f = we(() => c("open"), [c]), h = we(() => c(o === "open" ? "folded" : "open"), [c, o]), p = we(() => {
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
    dismiss: p
  };
}
function gM({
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
  const h = ye() === !0, p = st(), m = `${p}-body`, g = `${p}-title`, { state: w, open: y, dismissed: k, toggle: v, fold: M, dismiss: D } = V3({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: h ? 0 : ee.settle, ease: Uo };
  return /* @__PURE__ */ b(X, { children: [
    /* @__PURE__ */ u(
      J.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: k ? 0 : "auto", opacity: k ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ b(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: O("rounded-[12px] border", Vu[r].surface, f),
            children: [
              /* @__PURE__ */ b("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0", Vu[r].mark), children: /* @__PURE__ */ u(q, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ b(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (S) => {
                      S.key !== "Escape" || !y || (S.stopPropagation(), M());
                    },
                    "aria-expanded": y,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        J.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: y ? 180 : 0 },
                          transition: h ? Ru : { duration: ee.tick, ease: Uo },
                          children: /* @__PURE__ */ u(q, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ u(ji, { icon: "xmark", label: d, onClick: D }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                J.div,
                {
                  id: m,
                  inert: !y,
                  initial: !1,
                  animate: { height: y ? "auto" : 0, opacity: y ? 1 : 0 },
                  transition: h ? Ru : { height: C, opacity: { duration: ee.tick, ease: Uo, delay: y ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: w === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const F3 = pe.out, pp = { duration: 0 }, I3 = { duration: ee.coast, ease: "linear", repeat: 1 / 0 };
function xM({ linger: e = 2e3 } = {}) {
  const [t, n] = I(null), i = F(0), r = F(null), s = we(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = we(
    (f) => {
      s(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [s]
  ), a = we((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = we(() => {
    s(), n(null);
  }, [s]), c = we(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), d = we(
    (f) => {
      s(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [s]
  );
  return j(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: d, dismiss: l };
}
function yM({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ye() === !0, s = O3(e, r ? 0 : ee.settle * 1e3), o = !e && s !== null, [a, l] = I(""), c = F(/* @__PURE__ */ new Set()), d = s?.tone ?? "working";
  return j(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    c.current.has(f) || (c.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ b("div", { role: "region", "aria-label": n, className: O("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ b(
      J.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? pp : { duration: ee.settle, ease: F3 },
        style: { transformOrigin: "50% 0%" },
        className: O(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(z3, { tone: d, reduced: r }),
          /* @__PURE__ */ b("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: s.title }),
            s.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: O(
                  "block",
                  d === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: s.detail
              }
            ) : null
          ] }),
          t && d !== "working" ? /* @__PURE__ */ u(ji, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function O3(e, t) {
  const [n, i] = I(e);
  return e && e !== n && i(e), j(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function z3({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(q, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(q, { name: "warning" }) }) : /* @__PURE__ */ u(
    J.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? pp : I3,
      children: /* @__PURE__ */ u(q, { name: "loader" })
    }
  );
}
const $3 = pe.out, Fu = { duration: 0 }, B3 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function bM({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = B3,
  className: r
}) {
  const s = ye() === !0, [o, a] = I(0);
  j(() => {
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
      className: O(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(Be, { initial: !1, children: e > 0 ? /* @__PURE__ */ b(
          J.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Fu } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Fu : { duration: ee.settle, ease: $3 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(q, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const mp = pe.out, Bn = { duration: 0 };
function j3({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function _3({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    J.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : ee.settle, ease: mp }
    }
  ) });
}
function W3() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function U3({ reduced: e }) {
  return /* @__PURE__ */ b(
    J.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Bn : { duration: ee.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const H3 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function wM({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = j3({ steps: e, current: t, failed: n }), l = ye() === !0, [c, d] = I("");
  j(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : ee.settle, ease: mp };
  return /* @__PURE__ */ b("div", { className: O("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((h) => /* @__PURE__ */ b(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Be, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Bn },
              transition: f,
              children: /* @__PURE__ */ u(_3, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Bn },
              transition: f,
              children: /* @__PURE__ */ u(W3, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Bn },
              transition: f,
              children: /* @__PURE__ */ u(U3, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            J.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Bn },
              transition: Bn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: O("text-caption min-w-0 flex-1 truncate transition-colors", H3[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: O(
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
const G3 = pe.out, gp = /-?\d*\.?\d+/g, q3 = "12", K3 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function X3(e) {
  const t = e.match(gp);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function Y3(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(gp, q3);
    return { key: s, d: l, visible: !X3(l) };
  });
}
function vM({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = K3[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ve(() => Y3(o, a), [o, a]), d = ye() ? { duration: 0 } : { duration: ee.settle, ease: G3 };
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
        J.path,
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
const xp = pe.out;
function Q3({ value: e }) {
  const t = ye() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    J.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : ee.tick, ease: xp },
      children: e
    },
    e
  ) }) });
}
function kM({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = I(0), s = F(!1), o = e.length;
  j(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, vn("scan"));
  }, [o]);
  const a = Ra(!0), l = e[0];
  if (!l) return null;
  const c = i + o, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ b("div", { className: O("flex flex-col gap-2.5 rounded-[6px] border border-panel-edge p-3", n), children: [
    c > 1 ? /* @__PURE__ */ b("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ b("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(Q3, { value: d }),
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
    /* @__PURE__ */ u(J.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ b(
      J.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: ee.settle, ease: xp },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(ge, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const Z3 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function J3(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Iu(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(Z3);
  if (!n) return t;
  for (const i of J3(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function e4(e, t) {
  const n = Iu(e), i = Iu(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function t4(e, t) {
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
function n4(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Ou = 12;
function MM({ input: e, className: t }) {
  const [n, i] = I(null), [r, s] = I(!1), o = Ra(n !== null), a = n4(e), l = a?.before !== void 0 ? e4(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = t4(a.before ?? "", a.after), f = r ? d : d.slice(0, Ou);
  return /* @__PURE__ */ b("div", { className: O("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: O(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(J.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: o.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ b("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ b(
        "span",
        {
          className: O(
            "px-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap",
            h.sign === "+" ? "bg-pass-wash text-ink-soft" : "bg-fail-wash text-ink-soft"
          ),
          children: [
            h.sign,
            " ",
            h.text
          ]
        },
        p
      )),
      !r && d.length > Ou ? /* @__PURE__ */ u(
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
const yp = pe.out;
function NM({ active: e, label: t = "Drop the photo here" }) {
  const n = ye() === !0;
  return /* @__PURE__ */ u(Be, { initial: !1, children: e ? /* @__PURE__ */ u(
    J.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : ee.tick, ease: yp },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function SM({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = I(0), o = ye() === !0;
  return j(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Be, { initial: !1, children: /* @__PURE__ */ u(
    J.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : ee.settle, ease: yp },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function TM(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Dv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  B4 as AddPrinterDialog,
  kM as ApprovalCard,
  S4 as AssistantMarkdown,
  h3 as BlurUpImage,
  N4 as BuildCard,
  oM as BuildFailedBanner,
  ge as Button,
  tM as ChatPanel,
  gM as CollapsibleBanner,
  v5 as ConfirmDialog,
  SM as CyclingPlaceholder,
  P4 as DesignsCard,
  NM as DropHint,
  MM as EditChips,
  j4 as EditPrinterDialog,
  G4 as EmptyProject,
  H4 as EmptyShelf,
  z4 as ExportMenu,
  sp as Floating,
  Q4 as FloatingHeader,
  w3 as FoldChatContext,
  X4 as HardwareList,
  b3 as HeaderCell,
  Z4 as HeaderDivider,
  eM as HeaderIcons,
  J4 as HeaderStack,
  b5 as HoldToConfirm,
  q as Icon,
  ji as IconButton,
  vM as IconMorph,
  dp as IsoBox,
  yM as LiveActivity,
  t5 as LoadingButton,
  _4 as Lockup,
  C4 as MeasurementCard,
  Jr as Menu,
  bM as NewItemsPill,
  Xa as PanelStrip,
  nM as ParamRail,
  I4 as ParamsPanel,
  W4 as PartCard,
  O4 as PartSize,
  $4 as PrinterMenu,
  sM as ProblemsBanner,
  mM as ProgressBar,
  U4 as ProjectCard,
  iM as RailDisclosure,
  Ts as SegmentedControl,
  rM as SharpEdges,
  D4 as SizeCard,
  W5 as SizeRow,
  H5 as SizesToggle,
  pM as SkeletonSwap,
  T4 as SpecCard,
  q4 as Stage,
  lM as StageBuilding,
  g3 as StageColumn,
  K4 as StageEmpty,
  aM as StageNotice,
  cM as StageSize,
  dM as StageWorking,
  wM as TaskSteps,
  Gf as ToolStepCard,
  eb as ToolStepGroup,
  fM as UpdateCard,
  hM as ValueFlash,
  V4 as VariantPicker,
  R4 as ViewerIsland,
  uM as WorkingFrame,
  Ei as adjustable,
  E4 as askedSizes,
  $s as bedLine,
  cp as brand,
  t4 as changedLines,
  Iv as changedSize,
  _f as clock,
  np as countName,
  vn as cue,
  F4 as currentVariant,
  tp as decimals,
  e4 as diffDefaults,
  Fv as dimensionSource,
  C5 as dirtyValues,
  ee as duration,
  pe as ease,
  $i as elapsedLabel,
  Gy as formatBbox,
  M4 as initials,
  kn as isDark,
  Iu as keywordDefaults,
  Wv as motionUnit,
  TM as photoDescription,
  L4 as plug,
  N5 as rangeFor,
  m4 as readSoundPrefs,
  dm as readThemeChoice,
  Wf as relativeTime,
  D5 as restLabel,
  Ti as rev,
  g4 as setSoundEnabled,
  x4 as setSoundVolume,
  y4 as setThemeChoice,
  A4 as settledDesigns,
  M5 as sliderRange,
  n4 as sourceEdit,
  E5 as splitParams,
  k4 as stackLabel,
  b4 as startTheme,
  Or as tidy,
  Y4 as totalHardware,
  S5 as typedNumber,
  Jk as useAsyncAction,
  Ra as useAutoHeight,
  f3 as useBlurUpImage,
  V3 as useCollapsibleBanner,
  Mh as useContextMenu,
  w4 as useCopyToClipboard,
  y5 as useHoldToConfirm,
  qu as useIsDark,
  xM as useLiveActivity,
  L3 as useSkeletonSwap,
  j3 as useTaskSteps,
  P3 as useValueFlash,
  re as words
};
