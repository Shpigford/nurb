import * as Er from "react";
import { useSyncExternalStore as ap, useState as V, useRef as R, useEffect as _, useCallback as me, createContext as vn, useLayoutEffect as Qe, useId as st, useContext as Fe, useInsertionEffect as Ps, useMemo as ve, Children as lp, isValidElement as cp, Fragment as Es, createElement as up, forwardRef as Ds, Component as dp, useImperativeHandle as fp } from "react";
import { jsx as u, jsxs as y, Fragment as X } from "react/jsx-runtime";
import O from "clsx";
import hp from "react-markdown";
import { Vector3 as I, Vector2 as Gt, Matrix4 as ci, Triangle as Pu, Mesh as Ae, RingGeometry as pp, MeshBasicMaterial as Ue, DoubleSide as kn, Group as Me, Quaternion as Fo, Euler as Ha, EdgesGeometry as Dr, Box3 as It, SphereGeometry as ki, CylinderGeometry as mp, LatheGeometry as gp, BoxGeometry as Eu, MeshStandardMaterial as Du, GreaterDepth as xp, IncrementWrapStencilOp as Yr, BackSide as yp, AlwaysStencilFunc as bp, DecrementWrapStencilOp as Qr, FrontSide as wp, LineBasicMaterial as Ht, PlaneGeometry as Lr, BufferGeometry as Nn, BufferAttribute as Mn, LineSegments as ui, Color as gn, Frustum as vp, SRGBColorSpace as kp, WebGLRenderTarget as Np, Scene as Io, OrthographicCamera as Mp, ShaderMaterial as Lu, DirectionalLight as Tp, ShadowMaterial as Sp, NeutralToneMapping as Cp, PCFShadowMap as Ap, PMREMGenerator as Pp, Plane as Ru, ReplaceStencilOp as Zr, NotEqualStencilFunc as Ep, PerspectiveCamera as Dp, WebGLRenderer as Lp, Raycaster as Rp, MathUtils as tr, Sphere as Vp } from "three";
import { OrbitControls as Fp } from "three/addons/controls/OrbitControls.js";
import { createPortal as Vu } from "react-dom";
import { GLTFLoader as Ga } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as qt } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as xt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as xn } from "three/addons/lines/LineSegmentsGeometry.js";
import { RoomEnvironment as Ip } from "three/addons/environments/RoomEnvironment.js";
const Fu = {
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
function $p(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(Fu, e);
}
const Ls = 0.05, Op = 0.05, zp = 1e-3, Bp = 4;
function jp(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const o = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + o);
  }
  const s = e.createGain();
  s.gain.setValueAtTime(1e-4, i), s.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), s.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(s).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Ls);
}
function _p(e, t, n, i) {
  const r = n.attack + n.decay + Ls, s = Math.max(1, Math.floor(r * e.sampleRate)), o = e.createBuffer(1, s, e.sampleRate), a = o.getChannelData(0);
  for (let f = 0; f < s; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = o;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function Wp(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const s = e.createBiquadFilter();
  s.type = "lowpass", s.frequency.value = i.lowpass;
  const o = e.createGain();
  o.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(s), s.connect(o), o.connect(r), s.connect(a), a.connect(n), [r, s, o, a];
}
function Up(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Ls));
}
function Hp(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(zp) / Math.log(e.feedback)));
}
let Jr = null;
function Gp(e) {
  if (Jr)
    return Jr;
  const t = e.createGain();
  t.gain.value = Bp;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Jr = t, t;
}
function qa(e, t, n) {
  const i = e.currentTime, r = Gp(e), s = e.createGain();
  s.gain.value = t.masterGain * n, s.connect(r);
  const o = t.shimmer ? Wp(e, s, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? jp(e, s, l, c) : _p(e, s, l, c);
  }
  const a = (Up(t) + Hp(t.shimmer) + Op) * 1e3;
  setTimeout(() => {
    s.disconnect();
    for (const l of o)
      l.disconnect();
  }, a);
}
let Bi = null, $o = !0, Oo = 1;
function Iu(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function qp(e) {
  typeof e == "boolean" && ($o = e);
}
function Kp(e) {
  Oo = Iu(e, Oo);
}
function Xp() {
  if (Bi)
    return Bi;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Bi = new e();
  } catch {
    return null;
  }
  return Bi;
}
function Yp(e = "chime", t) {
  if (!$o || !$p(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Oo * Iu(t?.volume, 1);
  if (n === 0)
    return;
  const i = Xp();
  if (!i)
    return;
  const r = Fu[e];
  if (i.state === "running")
    qa(i, r, n);
  else
    try {
      i.resume().then(() => {
        $o && i.state === "running" && qa(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const zn = "nurb-sound-enabled", Rs = "nurb-sound-volume", Ka = "nurb-completion-sound", Vs = 0.6;
function un(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function fr(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Fs(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Vs;
}
function Q3() {
  const e = un(Ka);
  e !== null && (e === "off" && un(zn) === null && fr(zn, "off"), fr(Ka, null));
  const t = un(zn) !== "off", n = un(Rs), i = n === null ? Vs : Fs(Number(n));
  return Is(t, i), { enabled: t, volume: i };
}
function Z3(e) {
  fr(zn, e ? null : "off"), Is(e, Qp());
}
function J3(e) {
  const t = Fs(e);
  fr(Rs, String(t)), Is(un(zn) !== "off", t);
}
function Qp() {
  const e = un(Rs);
  return e === null ? Vs : Fs(Number(e));
}
function Is(e, t) {
  try {
    qp(e), Kp(t);
  } catch {
  }
}
function Kt(e, t) {
  if (!(typeof window > "u") && un(zn) !== "off")
    try {
      Yp(e, t);
    } catch {
    }
}
const zo = "nurb-theme", $u = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function Zp() {
  let e = null;
  try {
    e = localStorage.getItem(zo);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Bo() {
  const e = Zp(), t = e === "dark" || e === "system" && !!$u?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function e4(e) {
  try {
    e === "system" ? localStorage.removeItem(zo) : localStorage.setItem(zo, e);
  } catch {
  }
  Bo();
}
function t4() {
  Bo(), $u?.addEventListener("change", Bo);
}
const yn = () => document.documentElement.dataset.theme === "dark", Jp = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, Ou = () => ap(Jp, yn, () => !1), Z = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, pe = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function n4({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = V("idle"), s = R(null);
  _(() => () => {
    s.current && clearTimeout(s.current);
  }, []);
  const o = me(
    (l) => {
      r(l), s.current && clearTimeout(s.current), s.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = me(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!em(l)) throw new Error("clipboard unavailable");
        Kt("success"), t?.(l), o("copied");
      } catch (c) {
        Kt("error"), n?.(c), o("error");
      }
    },
    [t, n, o]
  );
  return { status: i, copy: a };
}
function em(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const tm = {
  section: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ u("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ u("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ u("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ y(X, { children: [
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
  loader: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ y(X, { children: [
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
  user: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ u("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function H({ name: e, className: t, ...n }) {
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
      children: tm[e]
    }
  );
}
const $s = vn({});
function Ni(e) {
  const t = R(null);
  return t.current === null && (t.current = e()), t.current;
}
const nm = typeof window < "u", di = nm ? Qe : _, Mi = /* @__PURE__ */ vn(null);
function Os(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function bn(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const bt = (e, t, n) => n > t ? t : n < e ? e : n;
function jo(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let Tn = () => {
}, ot = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (Tn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(jo(t, n));
}, ot = (e, t, n) => {
  if (!e)
    throw new Error(jo(t, n));
});
const $t = {}, zs = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Bs = (e) => typeof e == "object" && e !== null, js = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function zu(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const yt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, Ti = (...e) => e.reduce((t, n) => (i) => n(t(i))), _n = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class hr {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Os(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    bn(this.subscriptions, t);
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
const Je = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, it = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, Bu = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Xa = /* @__PURE__ */ new Set();
function Rr(e, t, n) {
  e || Xa.has(t) || (console.warn(jo(t, n)), Xa.add(t));
}
const im = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, ju = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, rm = 1e-7, om = 12;
function sm(e, t, n, i, r) {
  let s, o, a = 0;
  do
    o = t + (n - t) / 2, s = ju(o, i, r) - e, s > 0 ? n = o : t = o;
  while (Math.abs(s) > rm && ++a < om);
  return o;
}
// @__NO_SIDE_EFFECTS__
function Si(e, t, n, i) {
  if (e === t && n === i)
    return yt;
  const r = (s) => sm(s, 0, 1, e, n);
  return (s) => s === 0 || s === 1 ? s : ju(r(s), t, i);
}
const _u = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, _s = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), Wu = /* @__PURE__ */ Si(0.33, 1.53, 0.69, 0.99), Ws = /* @__PURE__ */ _s(Wu), Uu = /* @__PURE__ */ _u(Ws), Hu = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * Ws(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), Us = (e) => 1 - Math.sin(Math.acos(e)), Gu = /* @__PURE__ */ _s(Us), qu = /* @__PURE__ */ _u(Us), am = /* @__PURE__ */ Si(0.42, 0, 1, 1), lm = /* @__PURE__ */ Si(0, 0, 0.58, 1), Ku = /* @__PURE__ */ Si(0.42, 0, 0.58, 1), Xu = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function Yu(e, t) {
  return /* @__PURE__ */ Xu(e) ? e[im(0, e.length, t)] : e;
}
const Qu = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Ya = {
  linear: yt,
  easeIn: am,
  easeInOut: Ku,
  easeOut: lm,
  circIn: Us,
  circInOut: qu,
  circOut: Gu,
  backIn: Ws,
  backInOut: Uu,
  backOut: Wu,
  anticipate: Hu
}, cm = (e) => typeof e == "string", Qa = (e) => {
  if (/* @__PURE__ */ Qu(e)) {
    ot(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ Si(t, n, i, r);
  } else if (cm(e))
    return ot(Ya[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Ya[e];
  return e;
}, ji = [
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
function um(e) {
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
const dm = 40;
function Zu(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, s = () => n = !0, o = ji.reduce((v, k) => (v[k] = um(s), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = o, g = () => {
    const v = $t.useManualTiming, k = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(k - r.timestamp, dm), 1)), r.timestamp = k, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, w = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: ji.reduce((v, k) => {
    const E = o[k];
    return v[k] = (P, S = !1, T = !1) => (n || w(), E.schedule(P, S, T)), v;
  }, {}), cancel: (v) => {
    for (let k = 0; k < ji.length; k++)
      o[ji[k]].cancel(v);
  }, state: r, steps: o };
}
const { schedule: se, cancel: Ot, state: Re, steps: eo } = /* @__PURE__ */ Zu(typeof requestAnimationFrame < "u" ? requestAnimationFrame : yt, !0);
let nr;
function fm() {
  nr = void 0;
}
const We = {
  now: () => (nr === void 0 && We.set(Re.isProcessing || $t.useManualTiming ? Re.timestamp : performance.now()), nr),
  set: (e) => {
    nr = e, queueMicrotask(fm);
  }
}, Bn = (e) => Math.round(e * 1e5) / 1e5, Ju = (e) => (t) => typeof t == "string" && t.startsWith(e), ed = /* @__PURE__ */ Ju("--"), hm = /* @__PURE__ */ Ju("var(--"), Hs = (e) => hm(e) ? pm.test(e.split("/*")[0].trim()) : !1, pm = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Za(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Un = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, fi = {
  ...Un,
  transform: (e) => bt(0, 1, e)
}, _i = {
  ...Un,
  default: 1
}, Gs = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function mm(e) {
  return e == null;
}
const gm = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, qs = (e, t) => (n) => !!(typeof n == "string" && gm.test(n) && n.startsWith(e) || t && !mm(n) && Object.prototype.hasOwnProperty.call(n, t)), td = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, s, o, a] = i.match(Gs);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(s),
    [n]: parseFloat(o),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, xm = (e) => bt(0, 255, e), to = {
  ...Un,
  transform: (e) => Math.round(xm(e))
}, dn = {
  test: /* @__PURE__ */ qs("rgb", "red"),
  parse: /* @__PURE__ */ td("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + to.transform(e) + ", " + to.transform(t) + ", " + to.transform(n) + ", " + Bn(fi.transform(i)) + ")"
};
function ym(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const _o = {
  test: /* @__PURE__ */ qs("#"),
  parse: ym,
  transform: dn.transform
}, Ci = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Rt = /* @__PURE__ */ Ci("deg"), Pt = /* @__PURE__ */ Ci("%"), U = /* @__PURE__ */ Ci("px"), bm = /* @__PURE__ */ Ci("vh"), wm = /* @__PURE__ */ Ci("vw"), Ja = {
  ...Pt,
  parse: (e) => Pt.parse(e) / 100,
  transform: (e) => Pt.transform(e * 100)
}, Rn = {
  test: /* @__PURE__ */ qs("hsl", "hue"),
  parse: /* @__PURE__ */ td("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Pt.transform(Bn(t)) + ", " + Pt.transform(Bn(n)) + ", " + Bn(fi.transform(i)) + ")"
}, Ve = {
  test: (e) => dn.test(e) || _o.test(e) || Rn.test(e),
  parse: (e) => dn.test(e) ? dn.parse(e) : Rn.test(e) ? Rn.parse(e) : _o.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? dn.transform(e) : Rn.transform(e),
  getAnimatableNone: (e) => {
    const t = Ve.parse(e);
    return t.alpha = 0, Ve.transform(t);
  }
}, vm = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, nd = /* @__PURE__ */ new RegExp(Gs.source), id = /* @__PURE__ */ new RegExp(vm.source, "i");
function km(e) {
  return isNaN(e) && typeof e == "string" && (nd.test(e) || id.test(e));
}
const rd = "number", od = "color", Nm = "var", Mm = "var(", el = "${}", Tm = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Sm(e) {
  const t = e.toString();
  return nd.test(t) || id.test(t);
}
function hi(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let s = 0;
  const a = t.replace(Tm, (l) => (Ve.test(l) ? (i.color.push(s), r.push(od), n.push(Ve.parse(l))) : l.startsWith(Mm) ? (i.var.push(s), r.push(Nm), n.push(l)) : (i.number.push(s), r.push(rd), n.push(parseFloat(l))), ++s, el)).split(el);
  return { values: n, split: a, indexes: i, types: r };
}
function Cm(e) {
  return hi(e).values;
}
function sd({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let s = 0; s < n; s++)
      if (r += e[s], i[s] !== void 0) {
        const o = t[s];
        o === rd ? r += Bn(i[s]) : o === od ? r += Ve.transform(i[s]) : r += i[s];
      }
    return r;
  };
}
function Am(e) {
  return sd(hi(e));
}
const Pm = (e) => typeof e == "number" ? 0 : Ve.test(e) ? Ve.getAnimatableNone(e) : e, Em = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Pm(e);
function Dm(e) {
  const t = hi(e);
  return sd(t)(t.values.map((i, r) => Em(i, t.split[r])));
}
const rt = {
  test: km,
  parse: Cm,
  createTransformer: Am,
  getAnimatableNone: Dm
};
function no(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Lm({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, s = 0, o = 0;
  if (!t)
    r = s = o = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = no(l, a, e + 1 / 3), s = no(l, a, e), o = no(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(s * 255),
    blue: Math.round(o * 255),
    alpha: i
  };
}
function pr(e, t) {
  return (n) => n > 0 ? t : e;
}
const fe = (e, t, n) => e + (t - e) * n, io = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Rm = [_o, dn, Rn], Vm = (e) => Rm.find((t) => t.test(e));
function tl(e) {
  const t = Vm(e);
  if (!t)
    return Tn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === Rn && (n = Lm(n)), n;
}
const nl = (e, t) => {
  const n = tl(e), i = tl(t);
  if (!n || !i)
    return pr(e, t);
  const r = { ...n };
  return (s) => (r.red = io(n.red, i.red, s), r.green = io(n.green, i.green, s), r.blue = io(n.blue, i.blue, s), r.alpha = fe(n.alpha, i.alpha, s), dn.transform(r));
}, Wo = /* @__PURE__ */ new Set(["none", "hidden"]);
function Fm(e, t) {
  return Wo.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Im(e, t) {
  return (n) => fe(e, t, n);
}
function Ks(e) {
  return typeof e == "number" ? Im : typeof e == "string" ? Hs(e) ? pr : Ve.test(e) ? nl : zm : Array.isArray(e) ? ad : typeof e == "object" ? Ve.test(e) ? nl : $m : pr;
}
function ad(e, t) {
  const n = [...e], i = n.length, r = e.map((s, o) => Ks(s)(s, t[o]));
  return (s) => {
    for (let o = 0; o < i; o++)
      n[o] = r[o](s);
    return n;
  };
}
function $m(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ks(e[r])(e[r], t[r]));
  return (r) => {
    for (const s in i)
      n[s] = i[s](r);
    return n;
  };
}
function Om(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const s = t.types[r], o = e.indexes[s][i[s]], a = e.values[o] ?? 0;
    n[r] = a, i[s]++;
  }
  return n;
}
const zm = (e, t) => {
  const n = rt.createTransformer(t), i = hi(e), r = hi(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Wo.has(e) && !r.values.length || Wo.has(t) && !i.values.length ? Fm(e, t) : Ti(ad(Om(i, r), r.values), n) : (Tn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), pr(e, t));
}, il = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Bm(e, t) {
  const n = il.exec(e);
  if (!n)
    return;
  const i = il.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], s = parseFloat(n[1]), o = parseFloat(i[1]);
  return (a) => Bn(fe(s, o, a)) + r;
}
function Xs(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return fe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Bm(e, t);
    if (r)
      return r;
  }
  return Ks(e)(e, t);
}
const jm = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => se.update(t, n),
    stop: () => Ot(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Re.isProcessing ? Re.timestamp : We.now()
  };
}, ld = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let s = 0; s < r; s++)
    i += Math.round(e(s / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Ys = 2e4;
function Qs(e, t = 50, n = Ys, i) {
  let r = 0, s = e.next(r);
  for (; !s.done && r < n; )
    r += t, s = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function cd(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Qs(i), Ys);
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
function Uo(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const _m = 12;
function Wm(e, t, n) {
  let i = n;
  for (let r = 1; r < _m; r++)
    i = i - e(i) / t(i);
  return i;
}
const ro = 1e-3;
function Um({ duration: e = be.duration, bounce: t = be.bounce, velocity: n = be.velocity, mass: i = be.mass }) {
  let r, s;
  Tn(e <= /* @__PURE__ */ Je(be.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let o = 1 - t;
  o = bt(be.minDamping, be.maxDamping, o), e = bt(be.minDuration, be.maxDuration, /* @__PURE__ */ it(e)), o < 1 ? (r = (c) => {
    const d = c * o, f = d * e, h = d - n, p = Uo(c, o), m = Math.exp(-f);
    return ro - h / p * m;
  }, s = (c) => {
    const f = c * o * e, h = f * n + n, p = o * o * c * c * e, m = Math.exp(-f), g = Uo(c * c, o);
    return (-r(c) + ro > 0 ? -1 : 1) * ((h - p) * m) / g;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -ro + d * f;
  }, s = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = Wm(r, s, a);
  if (e = /* @__PURE__ */ Je(e), isNaN(l))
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
const ud = ["duration", "bounce"], dd = ["stiffness", "damping", "mass"];
function mr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Hm(e) {
  let t = {
    velocity: be.velocity,
    stiffness: be.stiffness,
    damping: be.damping,
    mass: be.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!mr(e, dd) && mr(e, ud))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, s = 2 * bt(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: be.mass,
        stiffness: r,
        damping: s
      };
    } else {
      const n = Um({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: be.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function pi(e = be.visualDuration, t = be.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], s = { done: !1, value: i }, { stiffness: o, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = Hm({
    ...n,
    velocity: -/* @__PURE__ */ it(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(o * l)), p = /* @__PURE__ */ it(Math.sqrt(o / l)), m = h * p, g = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, w = () => {
    const S = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (S ? be.restSpeed.granular : be.restSpeed.default), g.restDelta = n.restDelta || (S ? be.restDelta.granular : be.restDelta.default);
  };
  w();
  let b, N, v;
  if (h < 1) {
    const S = Uo(p, h), T = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      T.A = (g.velocity + m * g.delta) / S, T.sinC = m * T.A + g.delta * S, T.cosC = m * g.delta - T.A * S;
    };
    const C = (M) => {
      M !== T.t && (T.t = M, T.env = Math.exp(-m * M), T.sin = Math.sin(S * M), T.cos = Math.cos(S * M));
    };
    b = (M) => (C(M), g.target - T.env * (T.A * T.sin + g.delta * T.cos)), N = (M) => (C(M), T.env * (T.sinC * T.sin + T.cosC * T.cos));
  } else if (h === 1) {
    b = (T) => g.target - Math.exp(-p * T) * (g.delta + (g.velocity + p * g.delta) * T);
    const S = { C: 0 };
    v = () => {
      S.C = g.velocity + p * g.delta;
    }, N = (T) => Math.exp(-p * T) * (p * S.C * T - g.velocity);
  } else {
    const S = p * Math.sqrt(h * h - 1);
    b = (C) => {
      const M = Math.exp(-m * C), z = Math.min(S * C, 300);
      return g.target - M * ((g.velocity + m * g.delta) * Math.sinh(z) + S * g.delta * Math.cosh(z)) / S;
    };
    const T = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      T.P = (g.velocity + m * g.delta) / S, T.sinh = m * T.P - g.delta * S, T.cosh = m * g.delta - T.P * S;
    }, N = (C) => {
      const M = Math.exp(-m * C), z = Math.min(S * C, 300);
      return M * (T.sinh * Math.sinh(z) + T.cosh * Math.cosh(z));
    };
  }
  v();
  const k = !mr(n, dd) && mr(n, ud), E = f && c || null, P = {
    calculatedDuration: E,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (S, T) => {
      g.target = S[S.length - 1], g.delta = g.target - S[0], g.velocity = k ? 0 : -/* @__PURE__ */ it(T), n.restSpeed && n.restDelta || w(), P.calculatedDuration = E, s.done = !1, v();
    },
    velocity: (S) => /* @__PURE__ */ Je(N(S)),
    next: (S) => {
      const T = b(S);
      if (f)
        s.done = S >= c;
      else {
        const C = /* @__PURE__ */ Je(N(S));
        s.done = Math.abs(C) <= g.restSpeed && Math.abs(g.target - T) <= g.restDelta;
      }
      return s.value = s.done ? g.target : T, s;
    },
    toString: () => {
      const S = Math.min(Qs(P), Ys), T = ld((C) => P.next(S * C).value, S, 30);
      return S + "ms " + T;
    },
    toTransition: () => {
    }
  };
  return P;
}
pi.applyToOptions = (e) => {
  const t = cd(e, 100, pi);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Je(t.duration), e.type = "keyframes", e;
};
function Ho({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: s = 500, modifyTarget: o, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (S) => S < a || S > l, m = (S) => a === void 0 ? l : l === void 0 || Math.abs(a - S) < Math.abs(l - S) ? a : l;
  let g = n * t;
  const w = f + g, b = o === void 0 ? w : o(w);
  b !== w && (g = b - f);
  const N = (S) => -g * Math.exp(-S / i), v = (S) => {
    const T = N(S);
    h.done = Math.abs(T) <= c, h.value = h.done ? b : b + T;
  };
  let k, E;
  const P = (S) => {
    p(h.value) && (k = S, E = pi({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(S) / i * 1e3,
      damping: r,
      stiffness: s,
      restDelta: c,
      restSpeed: d
    }));
  };
  return P(0), {
    calculatedDuration: null,
    next: (S) => {
      let T = !1;
      return !E && k === void 0 && (T = !0, v(S), P(S)), k !== void 0 && S >= k ? E.next(S - k) : (!T && v(S), h);
    }
  };
}
function Gm(e, t, n) {
  const i = [], r = n || $t.mix || Xs, s = e.length - 1;
  for (let o = 0; o < s; o++) {
    let a = r(e[o], e[o + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[o] || yt : t;
      a = Ti(l, a);
    }
    i.push(a);
  }
  return i;
}
function fd(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const s = e.length;
  if (ot(s === t.length, "Both input and output ranges must be the same length", "range-length"), s === 1)
    return () => t[0];
  if (s === 2 && t[0] === t[1])
    return () => t[1];
  const o = e[0] === e[1];
  e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Gm(t, i, r), l = a.length, c = (d) => {
    if (o && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ _n(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(bt(e[0], e[s - 1], d)) : c;
}
function hd(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ _n(0, t, i);
    e.push(fe(n, 1, r));
  }
}
function pd(e) {
  const t = [0];
  return hd(t, e.length - 1), t;
}
function qm(e, t) {
  return e.map((n) => n * t);
}
function Km(e, t) {
  return e.map(() => t || Ku).splice(0, e.length - 1);
}
function Vn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ Xu(i) ? i.map(Qa) : Qa(i), s = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : ($t.mix || Xs)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (s.value = d ? d(r(e > 0 ? bt(0, 1, f / e) : 1)) : c, s.done = f >= e, s)
    };
  }
  const o = qm(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : pd(t),
    e
  ), a = fd(o, t, {
    ease: Array.isArray(r) ? r : Km(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (s.value = a(l), s.done = l >= e, s)
  };
}
const Xm = 5;
function Ym(e, t, n) {
  const i = Math.max(t - Xm, 0);
  return /* @__PURE__ */ Bu(n - e(i), t - i);
}
function Qm(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : Ym((i) => e.next(i).value, t, e.next(t).value);
}
const Zm = (e) => e !== null;
function Vr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const s = e.filter(Zm), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : s.length - 1;
  return !a || i === void 0 ? s[a] : i;
}
const Jm = {
  decay: Ho,
  inertia: Ho,
  tween: Vn,
  keyframes: Vn,
  spring: pi
};
function md(e) {
  typeof e.type == "string" && (e.type = Jm[e.type]);
}
function gd(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: We.now(),
    frameTimestamp: Re.timestamp,
    frameIsProcessing: Re.isProcessing
  };
}
function xd(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...gd("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function eg(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...gd("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Zs {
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
const tg = (e) => e / 100;
class gr extends Zs {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== We.now() && this.tick(We.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), xd(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    md(t);
    const { type: n = Vn, repeat: i = 0, repeatDelay: r = 0, repeatType: s, velocity: o = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Vn;
    process.env.NODE_ENV !== "production" && l !== Vn && ot(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Vn && typeof a[0] != "number" && (this.mixKeyframes = Ti(tg, Xs(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    s === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -o
    })), c.calculatedDuration === null && (c.calculatedDuration = Qs(c));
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
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, k = i;
    if (f) {
      const T = Math.min(this.currentTime, r) / a;
      let C = Math.floor(T), M = T % 1;
      !M && T >= 1 && (M = 1), M === 1 && C--, C = Math.min(C, f + 1), C % 2 && (h === "reverse" ? (M = 1 - M, p && (M -= p / a)) : h === "mirror" && (k = o)), v = bt(0, 1, M) * a;
    }
    let E;
    N ? (this.delayState.value = d[0], E = this.delayState) : E = k.next(v), s && !N && (E.value = s(E.value));
    let { done: P } = E;
    !N && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const S = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return S && m !== Ho && (E.value = Vr(d, this.options, w, this.speed)), g && g(E.value), S && this.finish(), E;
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
    t = /* @__PURE__ */ Je(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return Qm(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(We.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ it(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = jm, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(We.now()), this.holdTime = this.currentTime;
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
const ng = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function ig(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Gs) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let s = ng.has(t) ? 1 : 0;
  return i !== n && (s *= 100), t + "(" + s + r + ")";
}
const rg = /\b([a-z-]*)\(.*?\)/gu, Go = {
  ...rt,
  getAnimatableNone: (e) => {
    const t = e.match(rg);
    return t ? t.map(ig).join(" ") : e;
  }
}, qo = {
  ...rt,
  getAnimatableNone: (e) => {
    const t = rt.parse(e);
    return rt.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, rl = {
  ...Un,
  transform: Math.round
}, Ko = {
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
  scale: _i,
  scaleX: _i,
  scaleY: _i,
  scaleZ: _i,
  skew: Rt,
  skewX: Rt,
  skewY: Rt,
  distance: U,
  translateX: U,
  translateY: U,
  translateZ: U,
  x: U,
  y: U,
  z: U,
  perspective: U,
  transformPerspective: U,
  opacity: fi,
  originX: Ja,
  originY: Ja,
  originZ: U
}, Et = {
  // Border props
  borderWidth: U,
  borderTopWidth: U,
  borderRightWidth: U,
  borderBottomWidth: U,
  borderLeftWidth: U,
  borderRadius: U,
  borderTopLeftRadius: U,
  borderTopRightRadius: U,
  borderBottomRightRadius: U,
  borderBottomLeftRadius: U,
  // Positioning props
  width: U,
  maxWidth: U,
  height: U,
  maxHeight: U,
  top: U,
  right: U,
  bottom: U,
  left: U,
  inset: U,
  insetBlock: U,
  insetBlockStart: U,
  insetBlockEnd: U,
  insetInline: U,
  insetInlineStart: U,
  insetInlineEnd: U,
  // Spacing props
  padding: U,
  paddingTop: U,
  paddingRight: U,
  paddingBottom: U,
  paddingLeft: U,
  paddingBlock: U,
  paddingBlockStart: U,
  paddingBlockEnd: U,
  paddingInline: U,
  paddingInlineStart: U,
  paddingInlineEnd: U,
  margin: U,
  marginTop: U,
  marginRight: U,
  marginBottom: U,
  marginLeft: U,
  marginBlock: U,
  marginBlockStart: U,
  marginBlockEnd: U,
  marginInline: U,
  marginInlineStart: U,
  marginInlineEnd: U,
  // Typography
  fontSize: U,
  // Misc
  backgroundPositionX: U,
  backgroundPositionY: U,
  ...Ko,
  zIndex: rl,
  // SVG
  fillOpacity: fi,
  strokeOpacity: fi,
  numOctaves: rl
}, og = {
  ...Et,
  // Color props
  color: Ve,
  backgroundColor: Ve,
  outlineColor: Ve,
  fill: Ve,
  stroke: Ve,
  // Border props
  borderColor: Ve,
  borderTopColor: Ve,
  borderRightColor: Ve,
  borderBottomColor: Ve,
  borderLeftColor: Ve,
  filter: Go,
  WebkitFilter: Go,
  mask: qo,
  WebkitMask: qo
}, yd = (e) => og[e], sg = /* @__PURE__ */ new Set([Go, qo]);
function Js(e, t) {
  let n = yd(e);
  return sg.has(n) || (n = rt), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function ag(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const fn = (e) => e * 180 / Math.PI, Xo = (e) => {
  const t = fn(Math.atan2(e[1], e[0]));
  return Yo(t);
}, lg = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Xo,
  rotateZ: Xo,
  skewX: (e) => fn(Math.atan(e[1])),
  skewY: (e) => fn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Yo = (e) => (e = e % 360, e < 0 && (e += 360), e), ol = Xo, sl = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), al = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), cg = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: sl,
  scaleY: al,
  scale: (e) => (sl(e) + al(e)) / 2,
  rotateX: (e) => Yo(fn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Yo(fn(Math.atan2(-e[2], e[0]))),
  rotateZ: ol,
  rotate: ol,
  skewX: (e) => fn(Math.atan(e[4])),
  skewY: (e) => fn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Qo(e) {
  return e.includes("scale") ? 1 : 0;
}
function Zo(e, t) {
  if (!e || e === "none")
    return Qo(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = cg, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = lg, r = a;
  }
  if (!r)
    return Qo(t);
  const s = i[t], o = r[1].split(",").map(ug);
  return typeof s == "function" ? s(o) : o[s];
}
const bd = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Zo(n, t);
};
function ug(e) {
  return parseFloat(e.trim());
}
const Xt = [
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
], jt = /* @__PURE__ */ new Set([...Xt, "pathRotation"]), ll = (e) => e === Un || e === U, dg = /* @__PURE__ */ new Set(["x", "y", "z"]), fg = Xt.filter((e) => !dg.has(e));
function hg(e) {
  const t = [];
  return fg.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), s = n.startsWith("scale") ? 1 : 0;
      if (r === s)
        return;
      t.push([n, r]), i.set(s);
    }
  }), t;
}
const pg = /* @__PURE__ */ new Set(["bottom", "right"]);
function cl(e, t, n, i, r, s) {
  const o = parseFloat(e);
  if (!isNaN(o))
    return o;
  const { min: a, max: l } = t()[n], c = l - a;
  return s === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const hn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => cl(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => cl(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Zo(e, "x"),
  y: ({ transform: e }) => Zo(e, "y")
};
hn.translateX = hn.x;
hn.translateY = hn.y;
const pn = /* @__PURE__ */ new Set();
let Jo = !1, es = !1, ts = !1;
function wd() {
  if (es) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    pn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), pg.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const s = hg(r);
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
  es = !1, Jo = !1, pn.forEach((e) => e.complete(ts)), pn.clear();
}
function vd() {
  pn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (es = !0);
  });
}
function mg() {
  ts = !0, vd(), wd(), ts = !1;
}
function gg(e, t, n) {
  if (typeof e == "string") {
    if (zs(e) || js(e))
      return parseFloat(e);
    if (!rt.test(e) && rt.test(n))
      return Js(t, n);
  }
  return e ?? void 0;
}
class ea {
  constructor(t, n, i, r, s, o = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = s, this.isAsync = o;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (pn.add(this), Jo || (Jo = !0, se.read(vd), se.resolveKeyframes(wd))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const s = r?.get(), o = t[t.length - 1];
      if (s !== void 0)
        t[0] = s;
      else if (i && n) {
        const a = gg(i.readValue(n, o), n, o);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = o), r && s === void 0 && r.set(t[0]);
    }
    ag(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), pn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (pn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const ta = (e) => e.startsWith("--");
function kd(e, t, n) {
  ta(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const xg = {};
function Nd(e, t) {
  const n = /* @__PURE__ */ zu(e);
  return () => xg[t] ?? n();
}
const yg = /* @__PURE__ */ Nd(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Md = /* @__PURE__ */ Nd(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), ni = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, ul = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ ni([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ ni([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ ni([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ ni([0.33, 1.53, 0.69, 0.99])
};
function Td(e, t) {
  if (e)
    return typeof e == "function" ? Md() ? ld(e, t) : "ease-out" : /* @__PURE__ */ Qu(e) ? ni(e) : Array.isArray(e) ? e.map((n) => Td(n, t) || ul.easeOut) : ul[e];
}
function bg(e, t, n, { delay: i = 0, duration: r = 300, repeat: s = 0, repeatType: o = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Td(a, r);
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
function na(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function wg({ type: e, ...t }) {
  return na(e) && Md() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Sd extends Zs {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: s, allowFlatten: o = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!s, this.allowFlatten = o, this.options = t, ot(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = wg(t);
    this.animation = bg(n, i, r, c, s), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !s) {
        const d = Vr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), kd(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, xd(this, t, c);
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
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Je(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && yg() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), yt) : r(this);
  }
}
const Cd = {
  anticipate: Hu,
  backInOut: Uu,
  circInOut: qu
};
function vg(e) {
  return e in Cd;
}
function kg(e) {
  typeof e.ease == "string" && vg(e.ease) && (e.ease = Cd[e.ease]);
}
const oo = 10;
class Ng extends Sd {
  constructor(t) {
    kg(t), md(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new gr({
      ...o,
      autoplay: !1
    }), l = Math.max(oo, We.now() - this.startTime), c = bt(0, oo, l - oo), d = a.sample(l).value, { name: f } = this.options;
    s && f && kd(s, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const dl = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(rt.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Mg(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Tg(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const s = e[e.length - 1], o = dl(r, t), a = dl(s, t);
  return !o || !a ? (o !== a && Tn(!1, `You are trying to animate ${t} from "${r}" to "${s}". "${o ? s : r}" is not an animatable value.`, "value-not-animatable"), !1) : Mg(e) || (n === "spring" || na(n)) && i;
}
function ns(e) {
  e.duration = 0, e.type = "keyframes";
}
const is = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Sg = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function Cg(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Sg.test(e[t]))
      return !0;
  return !1;
}
const fl = /* @__PURE__ */ new Set([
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
]), Ag = /* @__PURE__ */ zu(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Pg(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: s, type: o, keyframes: a } = e;
  if (!n || !(is.has(n) || fl.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Ag() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (is.has(n) || fl.has(n) && Cg(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && s !== 0 && o !== "inertia";
}
const Eg = 40;
class Dg extends Zs {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = We.now();
    const { keyframes: n, name: i, motionValue: r, element: s } = t, o = t;
    o.autoplay ?? (o.autoplay = !0), o.delay ?? (o.delay = 0), o.type ?? (o.type = "keyframes"), o.repeat ?? (o.repeat = 0), o.repeatDelay ?? (o.repeatDelay = 0), o.repeatType ?? (o.repeatType = "loop");
    const a = s?.KeyframeResolver || ea;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, o, !d), i, r, s), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: s, type: o, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = We.now();
    let f = !0;
    Tg(t, s, o, a) || (f = !1, ($t.instantAnimations || !l) && d?.(Vr(t, i, n)), t[0] = t[t.length - 1], ns(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Eg ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && Pg(i);
    let g;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new Ng(i);
      } catch {
        g = new gr(i);
      }
    } else
      g = new gr(i);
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
    return this._animation || (this.keyframeResolver?.resume(), mg()), this._animation;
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
class Lg {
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
    return hl(this.animations, "duration");
  }
  get iterationDuration() {
    return hl(this.animations, "iterationDuration");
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
function hl(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Rg extends Lg {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Ad(e, t, n, i = 0, r = 1) {
  const s = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), o = e.size, a = (o - 1) * i;
  return typeof n == "function" ? n(s, o) : r === 1 ? s * i : a - s * i;
}
const pl = 30, Vg = (e) => !isNaN(parseFloat(e)), ri = {
  current: void 0
};
class oi {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = We.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const s of this.dependents)
          s.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = We.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Vg(this.current));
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
    return process.env.NODE_ENV !== "production" && Rr(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new hr())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new hr(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return ri.current && ri.current.push(this), this.current;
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
    const t = We.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > pl)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, pl);
    return /* @__PURE__ */ Bu(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function zt(e, t) {
  return new oi(e, t);
}
function Pd(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function ia(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Pd(n, e) : n;
}
const Fg = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Ig = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), $g = {
  type: "keyframes",
  duration: 0.8
}, Og = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, zg = (e, { keyframes: t }) => t.length > 2 ? $g : jt.has(e) ? e.startsWith("scale") ? Ig(t[1]) : Fg : Og, Bg = /* @__PURE__ */ new Set([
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
function jg(e) {
  for (const t in e)
    if (!Bg.has(t))
      return !0;
  return !1;
}
const Fr = (e, t, n, i = {}, r, s) => (o) => {
  const a = ia(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Je(l);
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
  jg(a) || Object.assign(d, zg(e, d)), d.duration && (d.duration = /* @__PURE__ */ Je(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Je(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (ns(d), d.delay === 0 && (f = !0)), ($t.instantAnimations || $t.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, ns(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !s && t.get() !== void 0) {
    const h = Vr(d.keyframes, a);
    if (h !== void 0) {
      se.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new gr(d) : new Dg(d);
}, _g = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Wg(e) {
  const t = _g.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Ug = 4;
function Ed(e, t, n = 1) {
  ot(n <= Ug, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Wg(e);
  if (!i)
    return;
  const s = window.getComputedStyle(t).getPropertyValue(i);
  if (s) {
    const o = s.trim();
    return zs(o) ? parseFloat(o) : o;
  }
  return Hs(r) ? Ed(r, t, n + 1) : r;
}
function ml(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function ra(e, t, n, i) {
  if (typeof t == "function") {
    const [r, s] = ml(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, s] = ml(i);
    t = t(n !== void 0 ? n : e.custom, r, s);
  }
  return t;
}
function mn(e, t, n) {
  const i = e.getProps();
  return ra(i, t, n !== void 0 ? n : i.custom, e);
}
const oa = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Xt
]), rs = (e) => Array.isArray(e);
function Hg(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, zt(n));
}
function Gg(e) {
  return rs(e) ? e[e.length - 1] || 0 : e;
}
function qg(e, t) {
  const n = mn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...s } = n || {};
  s = { ...s, ...i };
  for (const o in s) {
    const a = Gg(s[o]);
    Hg(e, o, a);
  }
}
const Ie = (e) => !!(e && e.getVelocity);
function Kg(e) {
  return !!(Ie(e) && e.add);
}
function os(e, t) {
  const n = e.getValue("willChange");
  if (Kg(n))
    return n.add(t);
  if (!n && $t.WillChange) {
    const i = new $t.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function Ai(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const Xg = "framerAppearId", Dd = "data-" + Ai(Xg);
function Ld(e) {
  return e.props[Dd];
}
const Yg = typeof window < "u";
function Qg({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Rd(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: s, transitionEnd: o, ...a } = t;
  const l = e.getDefaultTransition();
  s = s ? Pd(s, l) : l;
  const c = s?.reduceMotion, d = s?.skipAnimations;
  i && (s = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = s?.path;
  p && p.animateVisualElement(e, a, s, n, f);
  for (const m in a) {
    const g = e.getValue(m, e.latestValues[m] ?? null), w = a[m];
    if (w === void 0 || h && Qg(h, m))
      continue;
    const b = {
      delay: n,
      ...ia(s || {}, m)
    };
    d && (b.skipAnimations = !0);
    const N = g.get();
    if (N !== void 0 && !g.isAnimating() && !Array.isArray(w) && w === N && !b.velocity) {
      se.update(() => g.set(w));
      continue;
    }
    let v = !1;
    if (Yg && window.MotionHandoffAnimation) {
      const P = Ld(e);
      if (P) {
        const S = window.MotionHandoffAnimation(P, m, se);
        S !== null && (b.startTime = S, v = !0);
      }
    }
    os(e, m);
    const k = c ?? e.shouldReduceMotion;
    g.start(Fr(m, g, w, k && oa.has(m) ? { type: !1 } : b, e, v));
    const E = g.animation;
    E && f.push(E);
  }
  if (o) {
    const m = () => se.update(() => {
      o && qg(e, o);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function ss(e, t, n = {}) {
  const i = mn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const s = i ? () => Promise.all(Rd(e, i, n)) : () => Promise.resolve(), o = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return Zg(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [s, o] : [o, s];
    return l().then(() => c());
  } else
    return Promise.all([s(), o(n.delay)]);
}
function Zg(e, t, n = 0, i = 0, r = 0, s = 1, o) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(ss(l, t, {
      ...o,
      delay: n + (typeof i == "function" ? 0 : i) + Ad(e.variantChildren, l, i, r, s)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Jg(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((s) => ss(e, s, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = ss(e, t, n);
  else {
    const r = typeof t == "function" ? mn(e, t, n.custom) : t;
    i = Promise.all(Rd(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const e0 = {
  test: (e) => e === "auto",
  parse: (e) => e
}, t0 = (e) => (t) => t.test(e), n0 = [Un, U, Pt, Rt, wm, bm, e0], gl = (e) => n0.find(t0(e));
function i0(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || js(e) : !0;
}
const r0 = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function o0(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const s = e[i];
    typeof s == "string" && !r0.has(s) && Sm(s) && (r = e[i]), i++;
  }
  if (r && n)
    for (const s of t)
      e[s] !== r && (e[s] = Js(n, r));
}
class Vd extends ea {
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
      if (typeof f == "string" && (f = f.trim(), Hs(f))) {
        const h = Ed(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !oa.has(i) || t.length !== 2)
      return;
    const [r, s] = t;
    if (typeof r == "number" && typeof s == "number")
      return;
    const o = gl(r), a = gl(s), l = Za(r), c = Za(s);
    if (l !== c && hn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (o !== a)
      if (ll(o) && ll(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else hn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || i0(t[r])) && i.push(r);
    i.length && o0(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return hn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const sa = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], aa = [];
function s0(e) {
  ot(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), Fd(e), aa.unshift(e);
}
function Fd(e) {
  bn(aa, e);
}
function a0(e) {
  return aa.find((t) => t.test(e));
}
function Id(e, t, n = {}, i) {
  const r = [], { velocity: s } = n, o = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !s) {
      se.update(() => d.set(c));
      continue;
    }
    d.start(Fr(l, d, c, o && oa.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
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
function $d(e, t, n, i, r) {
  return Id((s) => {
    let o = e.get(t, s);
    if (!o) {
      let a;
      if (!r) {
        const l = n[s];
        a = l0(l) ?? e.read(t, s, l), ot(a !== void 0, `"${s}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      o = zt(a, { owner: r }), e(t, { [s]: o });
    }
    return o;
  }, n, i, r);
}
function l0(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function jn(e) {
  return Bs(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Hn(e) {
  return Bs(e) && "ownerSVGElement" in e;
}
const Bt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function la(e, t, n) {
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
class c0 {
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
function ca(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((s, o) => {
    const a = i.get(s) ?? new c0(t);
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
const u0 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, xl = {};
function d0(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let s = 0; s < n.length; s++) {
    const o = n[s], a = i[o].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (o.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (xl[o] || (xl[o] = (u0[o] || o) + "(")) + Bt(a, Ko[o]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Bt(r, Ko.pathRotation) + ")"), t || "none";
}
const f0 = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), so = (e, t) => Bt(e.get(t)?.get(), Et[t]), ua = (e, t, n, i) => {
  let r, s;
  if (jt.has(n)) {
    if (n !== "pathRotation") {
      const o = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, o.includes(n) || (o.push(n), o.sort((a, l) => Xt.indexOf(a) - Xt.indexOf(l)));
    }
    t.get("transform") || (!jn(e) && !t.get("transformBox") && ua(e, t, "transformBox", new oi("fill-box")), t.set("transform", new oi("none"), () => {
      e.style.transform = d0(t);
    })), s = t.get("transform");
  } else f0.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new oi(""), () => {
    const o = so(t, "originX") ?? "50%", a = so(t, "originY") ?? "50%", l = so(t, "originZ") ?? 0;
    e.style.transformOrigin = `${o} ${a} ${l}`;
  }), s = t.get("transformOrigin")) : ta(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Bt(i.get(), Et[n]);
  };
  return t.set(n, i, r, s);
}, h0 = (e) => jn(e) || Hn(e), Od = (e, t) => {
  if (jt.has(t))
    return bd(e, t);
  const n = getComputedStyle(e), i = ta(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, p0 = /* @__PURE__ */ ca(ua, {
  test: h0,
  read: Od
}), m0 = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, g0 = Xt.length;
function x0(e, t, n) {
  let i = "", r = !0;
  for (let o = 0; o < g0; o++) {
    const a = Xt[o], l = e[a];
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
      const d = Bt(l, Et[a]);
      if (!c) {
        r = !1;
        const f = m0[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const s = e.pathRotation;
  return s && (r = !1, i += `rotate(${Bt(s, Et.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function da(e, t, n) {
  const { style: i, vars: r, transformOrigin: s } = e;
  let o = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (jt.has(l)) {
      o = !0;
      continue;
    } else if (ed(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Bt(c, Et[l]);
      l.startsWith("origin") ? (a = !0, s[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (o || n ? i.transform = x0(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = s;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const y0 = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, b0 = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function w0(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const s = r ? y0 : b0;
  e[s.offset] = `${-i}`, e[s.array] = `${t} ${n}`;
}
const fa = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function zd(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: s = 1,
  pathOffset: o = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (da(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of fa)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && w0(f, r, s, o, !1);
}
function v0(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const yl = (e, t, n, i, r = n) => {
  const s = v0(e, r);
  !s && (r.startsWith("data") || r.startsWith("aria")) && (r = Ai(r));
  const o = Et[n] || Et[r], a = s ? () => {
    e[r] = Bt(i.get(), Et[n]);
  } : () => {
    const l = Bt(i.get(), o);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function k0(e, t, n, i) {
  return se.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new oi("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, s = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${s ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const N0 = (e, t, n, i) => n.startsWith("path") ? k0(e, t, n, i) : n.startsWith("attr") ? yl(e, t, n, i, Bd(n)) : (n in e.style ? ua : yl)(e, t, n, i), M0 = (e, t) => jt.has(t) ? Et[t]?.default || 0 : fa.includes(t) ? Od(e, t) : (t = Bd(t), e.getAttribute(Ai(t)) ?? e.getAttribute(t) ?? void 0), T0 = /* @__PURE__ */ ca(N0, {
  test: Hn,
  read: M0
});
function Bd(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function jd({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function S0({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function C0(e, t) {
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
function ao(e) {
  return e === void 0 || e === 1;
}
function as({ scale: e, scaleX: t, scaleY: n }) {
  return !ao(e) || !ao(t) || !ao(n);
}
function ln(e) {
  return as(e) || _d(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function _d(e) {
  return bl(e.x) || bl(e.y);
}
function bl(e) {
  return e && e !== "0%";
}
function xr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function wl(e, t, n, i, r) {
  return r !== void 0 && (e = xr(e, r, i)), xr(e, n, i) + t;
}
function ls(e, t = 0, n = 1, i, r) {
  e.min = wl(e.min, t, n, i, r), e.max = wl(e.max, t, n, i, r);
}
function Wd(e, { x: t, y: n }) {
  ls(e.x, t.translate, t.scale, t.originPoint), ls(e.y, n.translate, n.scale, n.originPoint);
}
const vl = 0.999999999999, kl = 1.0000000000001;
function A0(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let s, o;
  for (let a = 0; a < r; a++) {
    s = n[a], o = s.projectionDelta;
    const { visualElement: l } = s.options;
    l && l.props.style && l.props.style.display === "contents" || (i && s.options.layoutScroll && s.scroll && s !== s.root && (At(e.x, -s.scroll.offset.x), At(e.y, -s.scroll.offset.y)), o && (t.x *= o.x.scale, t.y *= o.y.scale, Wd(e, o)), i && ln(s.latestValues) && ir(e, s.latestValues, s.layout?.layoutBox));
  }
  t.x < kl && t.x > vl && (t.x = 1), t.y < kl && t.y > vl && (t.y = 1);
}
function At(e, t) {
  e.min += t, e.max += t;
}
function Nl(e, t, n, i, r = 0.5) {
  const s = fe(e.min, e.max, r);
  ls(e, t, n, s, i);
}
function Ml(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function ir(e, t, n) {
  const i = n ?? e;
  Nl(e.x, Ml(t.x, i.x), t.scaleX, t.scale, t.originX), Nl(e.y, Ml(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function ha(e, t) {
  return jd(C0(e.getBoundingClientRect(), t));
}
function P0(e, t, n) {
  const i = ha(e, n), { scroll: r } = t;
  return r && (At(i.x, r.offset.x), At(i.y, r.offset.y)), i;
}
const E0 = {}, D0 = (e) => Hn(e) ? T0 : p0;
class L0 {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = Vd;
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
    return ha(this.current);
  }
  getProps() {
    return E0;
  }
}
function R0(e, t, n, i) {
  if (i)
    return Id((s) => i.getValue(s, null), t, n, i);
  const r = D0(e);
  return $d(r, e, t, n, new L0(r, e));
}
const V0 = /* @__PURE__ */ ca((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Bs(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: pa } = /* @__PURE__ */ Zu(queueMicrotask, !1), pt = {
  x: !1,
  y: !1
};
function Ud() {
  return pt.x || pt.y;
}
function F0(e) {
  return e === "x" || e === "y" ? pt[e] ? null : (pt[e] = !0, () => {
    pt[e] = !1;
  }) : pt.x || pt.y ? null : (pt.x = pt.y = !0, () => {
    pt.x = pt.y = !1;
  });
}
function Hd(e, t) {
  const n = la(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function I0(e) {
  return !(e.pointerType === "touch" || Ud());
}
function $0(e, t, n = {}) {
  const [i, r, s] = Hd(e, n);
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
      if (!I0(w))
        return;
      l = !1;
      const b = t(o, w);
      typeof b == "function" && (c = b, o.addEventListener("pointerleave", m, r));
    };
    o.addEventListener("pointerenter", g, r), o.addEventListener("pointerdown", p, r);
  }), s;
}
const Gd = (e, t) => t ? e === t ? !0 : Gd(e, t.parentElement) : !1, ma = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, O0 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function z0(e) {
  return O0.has(e.tagName) || e.isContentEditable === !0;
}
const B0 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function j0(e) {
  return B0.has(e.tagName) || e.isContentEditable === !0;
}
const rr = /* @__PURE__ */ new WeakSet();
function Tl(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function lo(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const _0 = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Tl(() => {
    if (rr.has(n))
      return;
    lo(n, "down");
    const r = Tl(() => {
      lo(n, "up");
    }), s = () => lo(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", s, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Sl(e) {
  return ma(e) && !Ud();
}
const Cl = /* @__PURE__ */ new WeakSet();
function W0(e, t, n = {}) {
  const [i, r, s] = Hd(e, n), o = (a) => {
    const l = a.currentTarget;
    if (!Sl(a) || Cl.has(a))
      return;
    rr.add(l), n.stopPropagation && Cl.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, g) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), rr.has(l) && rr.delete(l), Sl(m) && typeof c == "function" && c(m, { success: g });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || Gd(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", o, r), jn(a) && (a.addEventListener("focus", (c) => _0(c, r)), !z0(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), s;
}
const or = /* @__PURE__ */ new WeakMap();
let sr;
const qd = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Hn(i) && "getBBox" in i ? i.getBBox()[t] : i[n], U0 = /* @__PURE__ */ qd("inline", "width", "offsetWidth"), H0 = /* @__PURE__ */ qd("block", "height", "offsetHeight");
function G0({ target: e, borderBoxSize: t }) {
  or.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return U0(e, t);
      },
      get height() {
        return H0(e, t);
      }
    });
  });
}
function q0(e) {
  e.forEach(G0);
}
function K0() {
  typeof ResizeObserver > "u" || (sr = new ResizeObserver(q0));
}
function X0(e, t) {
  sr || K0();
  const n = la(e);
  return n.forEach((i) => {
    let r = or.get(i);
    r || (r = /* @__PURE__ */ new Set(), or.set(i, r)), r.add(t), sr?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = or.get(i);
      r?.delete(t), r?.size || sr?.unobserve(i);
    });
  };
}
const ar = /* @__PURE__ */ new Set();
let Fn;
function Y0() {
  Fn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    ar.forEach((t) => t(e));
  }, window.addEventListener("resize", Fn);
}
function Q0(e) {
  return ar.add(e), Fn || Y0(), () => {
    ar.delete(e), !ar.size && typeof Fn == "function" && (window.removeEventListener("resize", Fn), Fn = void 0);
  };
}
function Al(e, t) {
  return typeof e == "function" ? Q0(e) : X0(e, t);
}
function Z0(e) {
  return Hn(e) && e.tagName === "svg";
}
function J0(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], s = e[2 + n], o = e[3 + n], a = fd(r, s, o);
  return t ? a(i) : a;
}
const Pl = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), In = () => ({
  x: Pl(),
  y: Pl()
}), El = () => ({ min: 0, max: 0 }), Le = () => ({
  x: El(),
  y: El()
}), Kd = /* @__PURE__ */ new WeakMap();
function Ir(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function mi(e) {
  return typeof e == "string" || Array.isArray(e);
}
const ga = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], yr = ["initial", ...ga];
function $r(e) {
  if (Ir(e.animate))
    return !0;
  for (let t = 0; t < yr.length; t++)
    if (mi(e[yr[t]]))
      return !0;
  return !1;
}
function Xd(e) {
  return !!($r(e) || e.variants);
}
function ex(e, t, n) {
  for (const i in t) {
    const r = t[i], s = n[i];
    if (Ie(r))
      e.addValue(i, r);
    else if (Ie(s))
      e.addValue(i, zt(r, { owner: e }));
    else if (s !== r)
      if (e.hasValue(i)) {
        const o = e.getValue(i);
        o.liveStyle === !0 ? o.jump(r) : o.hasAnimated || o.set(r);
      } else {
        const o = e.getStaticValue(i);
        e.addValue(i, zt(o !== void 0 ? o : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const br = { current: null }, xa = { current: !1 }, tx = typeof window < "u";
function Yd() {
  if (xa.current = !0, !!tx)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => br.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      br.current = !1;
}
const Dl = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let wr = {};
function Qd(e) {
  wr = e;
}
function nx() {
  return wr;
}
class ix {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = ea, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = We.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, se.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = s, this.options = l, this.blockInitialAnimation = !!o, this.isControllingVariants = $r(n), this.isVariantNode = Xd(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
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
    this.current = t, Kd.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (xa.current || Yd(), this.shouldReduceMotion = br.current), process.env.NODE_ENV !== "production" && Rr(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Ot(this.notifyUpdate), Ot(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && is.has(t) && this.current instanceof HTMLElement) {
      const { factory: o, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Sd({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Je(d)
      }), h = o(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = jt.has(t);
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
    for (t in wr) {
      const n = wr[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Le();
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
    for (let i = 0; i < Dl.length; i++) {
      const r = Dl[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const s = "on" + r, o = t[s];
      o && (this.propEventSubscriptions[r] = this.on(r, o));
    }
    this.prevMotionValues = ex(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = zt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (zs(i) || js(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !rt.test(i) && rt.test(n) && (i = Js(t, n))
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
      const s = ra(this.props, n, this.presenceContext?.custom);
      s && (i = s[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ie(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new hr()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    pa.render(this.render);
  }
}
class Zd extends ix {
  constructor() {
    super(...arguments), this.KeyframeResolver = Vd;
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
class Yt {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Jd(e, { style: t, vars: n }, i, r) {
  const s = e.style;
  let o;
  for (o in t)
    s[o] = t[o];
  r?.applyProjectionStyles(s, i);
  for (o in n)
    s.setProperty(o, n[o]);
}
function Ll(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const Xn = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (U.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = Ll(e, t.target.x), i = Ll(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, rx = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = rt.parse(e);
    if (r.length > 5)
      return i;
    const s = rt.createTransformer(e), o = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + o] /= a, r[1 + o] /= l;
    const c = fe(a, l, 0.5);
    return typeof r[2 + o] == "number" && (r[2 + o] /= c), typeof r[3 + o] == "number" && (r[3 + o] /= c), s(r);
  }
}, cs = {
  borderRadius: {
    ...Xn,
    applyTo: [...sa]
  },
  borderTopLeftRadius: Xn,
  borderTopRightRadius: Xn,
  borderBottomLeftRadius: Xn,
  borderBottomRightRadius: Xn,
  boxShadow: rx
};
function ef(e, { layout: t, layoutId: n }) {
  return jt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!cs[e] || e === "opacity");
}
function ya(e, t, n) {
  const i = e.style, r = t?.style, s = {};
  if (!i)
    return s;
  for (const o in i)
    (Ie(i[o]) || r && Ie(r[o]) || ef(o, e) || n?.getValue(o)?.liveStyle !== void 0) && (s[o] = i[o]);
  return s;
}
function ox(e) {
  return window.getComputedStyle(e);
}
class sx extends Zd {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Jd;
  }
  mount(t) {
    ot(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (jt.has(n))
      return this.projection?.isProjecting ? Qo(n) : bd(t, n);
    {
      const i = ox(t), r = (ed(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return ha(t, n);
  }
  build(t, n, i) {
    da(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return ya(t, n, i);
  }
}
const tf = /* @__PURE__ */ new Set([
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
]), nf = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function ax(e, t, n, i) {
  Jd(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(tf.has(r) ? r : Ai(r), t.attrs[r]);
}
function rf(e, t, n) {
  const i = ya(e, t, n);
  for (const r in e)
    if (Ie(e[r]) || Ie(t[r])) {
      const s = Xt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[s] = e[r];
    }
  return i;
}
class lx extends Zd {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Le;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (jt.has(n)) {
      const i = yd(n);
      return i && i.default || 0;
    }
    if (fa.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = tf.has(n) ? n : Ai(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return rf(t, n, i);
  }
  build(t, n, i) {
    zd(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    ax(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = nf(t.tagName), super.mount(t);
  }
}
const cx = yr.length;
function of(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? of(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < cx; n++) {
    const i = yr[n], r = e.props[i];
    (mi(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function sf(e, t) {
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
const ux = [...ga].reverse(), dx = ga.length;
function fx(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Jg(e, n, i)));
}
function hx(e) {
  let t = fx(e), n = Rl(), i = !0, r = !1;
  const s = (c) => (d, f) => {
    const h = mn(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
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
    const { props: d } = e, f = of(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, g = 1 / 0;
    for (let b = 0; b < dx; b++) {
      const N = ux[b], v = n[N], k = d[N] !== void 0 ? d[N] : f[N], E = mi(k), P = N === c ? v.isActive : null;
      P === !1 && (g = b);
      let S = k === f[N] && k !== d[N] && E;
      if (S && (i || r) && e.manuallyAnimateOnMount && (S = !1), v.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !k && !v.prevProp || // Or if the prop doesn't define an animation
      Ir(k) || typeof k == "boolean")
        continue;
      if (N === "exit" && v.isActive && P !== !0) {
        v.prevResolvedValues && (m = {
          ...m,
          ...v.prevResolvedValues
        });
        continue;
      }
      const T = px(v.prevProp, k);
      let C = T || // If we're making this variant active, we want to always make it active
      N === c && v.isActive && !S && E || // If we removed a higher-priority variant (i is in reverse order)
      b > g && E, M = !1;
      const z = Array.isArray(k) ? k : [k];
      let G = z.reduce(s(N), {});
      P === !1 && (G = {});
      const { prevResolvedValues: j = {} } = v, ee = {
        ...j,
        ...G
      }, W = (B) => {
        C = !0, p.has(B) && (M = !0, p.delete(B)), v.needsAnimating[B] = !0;
        const $ = e.getValue(B);
        $ && ($.liveStyle = !1);
      };
      for (const B in ee) {
        const $ = G[B], K = j[B];
        if (m.hasOwnProperty(B))
          continue;
        let he = !1;
        rs($) && rs(K) ? he = !sf($, K) || T : he = $ !== K, he ? $ != null ? W(B) : p.add(B) : $ !== void 0 && p.has(B) ? W(B) : v.protectedKeys[B] = !0;
      }
      v.prevProp = k, v.prevResolvedValues = G, v.isActive && (m = { ...m, ...G }), (i || r) && e.blockInitialAnimation && (C = !1);
      const le = S && T;
      C && (!le || M) && h.push(...z.map((B) => {
        const $ = { type: N };
        if (typeof B == "string" && (i || r) && !le && e.manuallyAnimateOnMount && e.parent) {
          const { parent: K } = e, he = mn(K, B);
          if (K.enteringChildren && he) {
            const { delayChildren: $e } = he.transition || {};
            $.delay = Ad(K.enteringChildren, e, $e);
          }
        }
        return {
          animation: B,
          options: $
        };
      }));
    }
    if (p.size) {
      const b = {};
      if (typeof d.initial != "boolean") {
        const N = mn(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (b.transition = N.transition);
      }
      p.forEach((N) => {
        const v = e.getBaseTarget(N), k = e.getValue(N);
        k && (k.liveStyle = !0), b[N] = v ?? null;
      }), h.push({ animation: b });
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
      n = Rl(), r = !0;
    }
  };
}
function px(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !sf(t, e) : !1;
}
function nn(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function Rl() {
  return {
    animate: nn(!0),
    whileInView: nn(),
    whileHover: nn(),
    whileTap: nn(),
    whileDrag: nn(),
    whileFocus: nn(),
    exit: nn()
  };
}
function us(e, t) {
  e.min = t.min, e.max = t.max;
}
function ht(e, t) {
  us(e.x, t.x), us(e.y, t.y);
}
function Vl(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const af = 1e-4, mx = 1 - af, gx = 1 + af, lf = 0.01, xx = 0 - lf, yx = 0 + lf;
function qe(e) {
  return e.max - e.min;
}
function bx(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Fl(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = fe(t.min, t.max, e.origin), e.scale = qe(n) / qe(t), e.translate = fe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= mx && e.scale <= gx || isNaN(e.scale)) && (e.scale = 1), (e.translate >= xx && e.translate <= yx || isNaN(e.translate)) && (e.translate = 0);
}
function si(e, t, n, i) {
  Fl(e.x, t.x, n.x, i ? i.originX : void 0), Fl(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Il(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + qe(t);
}
function wx(e, t, n, i) {
  Il(e.x, t.x, n.x, i?.x), Il(e.y, t.y, n.y, i?.y);
}
function $l(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + qe(t);
}
function vr(e, t, n, i) {
  $l(e.x, t.x, n.x, i?.x), $l(e.y, t.y, n.y, i?.y);
}
function Ol(e, t, n, i, r) {
  return e -= t, e = xr(e, 1 / n, i), r !== void 0 && (e = xr(e, 1 / r, i)), e;
}
function vx(e, t = 0, n = 1, i = 0.5, r, s = e, o = e) {
  if (Pt.test(t) && (t = parseFloat(t), t = fe(o.min, o.max, t / 100) - o.min), typeof t != "number")
    return;
  let a = fe(s.min, s.max, i);
  e === s && (a -= t), e.min = Ol(e.min, t, n, a, r), e.max = Ol(e.max, t, n, a, r);
}
function zl(e, t, [n, i, r], s, o) {
  vx(e, t[n], t[i], t[r], t.scale, s, o);
}
const kx = ["x", "scaleX", "originX"], Nx = ["y", "scaleY", "originY"];
function Bl(e, t, n, i) {
  zl(e.x, t, kx, n ? n.x : void 0, i ? i.x : void 0), zl(e.y, t, Nx, n ? n.y : void 0, i ? i.y : void 0);
}
function jl(e) {
  return e.translate === 0 && e.scale === 1;
}
function cf(e) {
  return jl(e.x) && jl(e.y);
}
function _l(e, t) {
  return e.min === t.min && e.max === t.max;
}
function Mx(e, t) {
  return _l(e.x, t.x) && _l(e.y, t.y);
}
function Wl(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function uf(e, t) {
  return Wl(e.x, t.x) && Wl(e.y, t.y);
}
function Ul(e) {
  return qe(e.x) / qe(e.y);
}
function Hl(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Ct(e) {
  return [e("x"), e("y")];
}
function Tx(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, s = e.y.translate / t.y, o = n?.z || 0;
  if ((r || s || o) && (i = `translate3d(${r}px, ${s}px, ${o}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const Sx = sa.length, Gl = (e) => typeof e == "string" ? parseFloat(e) : e, ql = (e) => typeof e == "number" || U.test(e);
function Cx(e, t, n, i, r, s) {
  r ? (e.opacity = fe(0, n.opacity ?? 1, Ax(i)), e.opacityExit = fe(t.opacity ?? 1, 0, Px(i))) : s && (e.opacity = fe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let o = 0; o < Sx; o++) {
    const a = sa[o];
    let l = Kl(t, a), c = Kl(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || ql(l) === ql(c) ? (e[a] = Math.max(fe(Gl(l), Gl(c), i), 0), (Pt.test(c) || Pt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = fe(t.rotate || 0, n.rotate || 0, i));
}
function Kl(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const Ax = /* @__PURE__ */ df(0, 0.5, Gu), Px = /* @__PURE__ */ df(0.5, 0.95, yt);
function df(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ _n(e, t, i));
}
function ff(e, t, n) {
  const i = Ie(e) ? e : zt(e);
  return i.start(Fr("", i, t, n)), i.animation;
}
function gi(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const Ex = (e, t) => e.depth - t.depth;
class Dx {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Os(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    bn(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(Ex), this.isDirty = !1, this.children.forEach(t);
  }
}
function Lx(e, t) {
  const n = We.now(), i = ({ timestamp: r }) => {
    const s = r - n;
    s >= t && (Ot(i), e(s - t));
  };
  return se.setup(i, !0), () => Ot(i);
}
function lr(e) {
  return Ie(e) ? e.get() : e;
}
class Rx {
  constructor() {
    this.members = [];
  }
  add(t) {
    Os(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (bn(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (bn(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const cr = {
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
}, co = ["", "X", "Y", "Z"], Vx = 1e3;
let Fx = 0;
function uo(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function hf(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Ld(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: s } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", se, !(r || s));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && hf(i);
}
function pf({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(o = {}, a = t?.()) {
      this.id = Fx++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Ox), this.nodes.forEach(Ux), this.nodes.forEach(Hx), this.nodes.forEach(zx);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = o, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Dx());
    }
    addEventListener(o, a) {
      return this.eventHandlers.has(o) || this.eventHandlers.set(o, new hr()), this.eventHandlers.get(o).add(a);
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
      this.isSVG = Hn(o) && !Z0(o), this.instance = o;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(o), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        se.read(() => {
          f = window.innerWidth;
        }), e(o, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = Lx(h, 250), cr.hasAnimatedSinceResize && (cr.hasAnimatedSinceResize = !1, this.nodes.forEach(Ql)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || Yx, { onLayoutAnimationStart: g, onLayoutAnimationComplete: w } = c.getProps(), b = !this.targetLayout || !uf(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...ia(m, "layout"),
            onPlay: g,
            onComplete: w
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(d, N, v.path);
        } else
          f || Ql(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const o = this.getStack();
      o && o.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Ot(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Gx), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && hf(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(jx), this.nodes.forEach(Xl);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Yl);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(_x), this.nodes.forEach(Wx), this.nodes.forEach(Ix), this.nodes.forEach($x)) : this.nodes.forEach(Yl), this.clearAllSnapshots();
      const a = We.now();
      Re.delta = bt(0, 1e3 / 60, a - Re.timestamp), Re.timestamp = a, Re.isProcessing = !0, eo.update.process(Re), eo.preRender.process(Re), eo.render.process(Re), Re.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, pa.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Bx), this.sharedNodes.forEach(qx);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !qe(this.snapshot.measuredBox.x) && !qe(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const o = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Le()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const o = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !cf(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      o && this.instance && (a || ln(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(o = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return o && (l = this.removeTransform(l)), Qx(l), {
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
        return Le();
      const a = o.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(Zx))) {
        const { scroll: c } = this.root;
        c && (At(a.x, c.offset.x), At(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(o) {
      const a = Le();
      if (ht(a, o), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && ht(a, o), At(a.x, d.offset.x), At(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(o, a = !1, l) {
      const c = l || Le();
      ht(c, o);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (At(c.x, -f.scroll.offset.x), At(c.y, -f.scroll.offset.y)), ln(f.latestValues) && ir(c, f.latestValues, f.layout?.layoutBox);
      }
      return ln(this.latestValues) && ir(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(o) {
      const a = Le();
      ht(a, o);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!ln(c.latestValues))
          continue;
        let d;
        c.instance && (as(c.latestValues) && c.updateSnapshot(), d = Le(), ht(d, c.measurePageBox())), Bl(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return ln(this.latestValues) && Bl(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Re.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Re.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Le(), this.targetWithTransforms = Le()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), wx(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : ht(this.target, this.layout.layoutBox), Wd(this.target, this.targetDelta)) : ht(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || as(this.parent.latestValues) || _d(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(o, a, l) {
      this.relativeParent = o, this.linkedParentVersion = o.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Le(), this.relativeTargetOrigin = Le(), vr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), ht(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const o = this.getLead(), a = !!this.resumingFrom || this !== o;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Re.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      ht(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      A0(this.layoutCorrected, this.treeScale, this.path, a), o.layout && !o.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (o.target = o.layout.layoutBox, o.targetWithTransforms = Le());
      const { target: p } = o;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (Vl(this.prevProjectionDelta.x, this.projectionDelta.x), Vl(this.prevProjectionDelta.y, this.projectionDelta.y)), si(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !Hl(this.projectionDelta.x, this.prevProjectionDelta.x) || !Hl(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = In(), this.projectionDelta = In(), this.projectionDeltaWithTransform = In();
    }
    setAnimationOrigin(o, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = In();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Le(), m = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, w = m !== g, b = this.getStack(), N = !b || b.members.length <= 1, v = !!(w && !N && this.options.crossfade === !0 && !this.path.some(Xx));
      this.animationProgress = 0;
      let k;
      const E = l?.interpolateProjection(o);
      this.mixTargetDelta = (P) => {
        const S = P / 1e3, T = E?.(S);
        T ? (h.x.translate = T.x, h.x.scale = fe(o.x.scale, 1, S), h.x.origin = o.x.origin, h.x.originPoint = o.x.originPoint, h.y.translate = T.y, h.y.scale = fe(o.y.scale, 1, S), h.y.origin = o.y.origin, h.y.originPoint = o.y.originPoint) : (Zl(h.x, o.x, S), Zl(h.y, o.y, S)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (vr(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Kx(this.relativeTarget, this.relativeTargetOrigin, p, S), k && Mx(this.relativeTarget, k) && (this.isProjectionDirty = !1), k || (k = Le()), ht(k, this.relativeTarget)), w && (this.animationValues = f, Cx(f, d, this.latestValues, S, v, N)), T && T.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = T.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = S;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(o) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Ot(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = se.update(() => {
        cr.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = zt(0)), this.motionValue.jump(0, !1), this.currentAnimation = ff(this.motionValue, [0, 1e3], {
          ...o,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), o.onUpdate && o.onUpdate(a);
          },
          onComplete: () => {
            o.onComplete && o.onComplete(), this.completeAnimation();
          }
        }), eg(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const o = this.getStack();
      o && o.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Vx), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const o = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = o;
      let { target: d } = o;
      if (!(!a || !d || !l)) {
        if (this !== o && this.layout && l && mf(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || Le();
          const f = qe(this.layout.layoutBox.x);
          d.x.min = o.target.x.min, d.x.max = d.x.min + f;
          const h = qe(this.layout.layoutBox.y);
          d.y.min = o.target.y.min, d.y.max = d.y.min + h;
        }
        ht(a, d), ir(a, c), si(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(o, a) {
      this.sharedNodes.has(o) || this.sharedNodes.set(o, new Rx()), this.sharedNodes.get(o).add(a);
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
      l.z && uo("z", o, c, this.animationValues);
      for (let d = 0; d < co.length; d++)
        uo(`rotate${co[d]}`, o, c, this.animationValues), uo(`skew${co[d]}`, o, c, this.animationValues);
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
        this.needsReset = !1, o.visibility = "", o.opacity = "", o.pointerEvents = lr(a?.pointerEvents) || "", o.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (o.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, o.pointerEvents = lr(a?.pointerEvents) || ""), this.hasProjected && !ln(this.latestValues) && (o.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      o.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = Tx(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), o.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      o.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? o.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : o.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in cs) {
        if (d[m] === void 0)
          continue;
        const { correct: g, applyTo: w, isCSSVariable: b } = cs[m], N = f === "none" ? d[m] : g(d[m], c);
        if (w) {
          const v = w.length;
          for (let k = 0; k < v; k++)
            o[w[k]] = N;
        } else
          b ? this.options.visualElement.renderState.vars[m] = N : o[m] = N;
      }
      this.options.layoutId && (o.pointerEvents = c === this ? lr(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((o) => o.currentAnimation?.stop()), this.root.nodes.forEach(Xl), this.root.sharedNodes.clear();
    }
  };
}
function Ix(e) {
  e.updateLayout();
}
function $x(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, s = t.source !== e.layout.source;
    if (r === "size")
      Ct((d) => {
        const f = s ? t.measuredBox[d] : t.layoutBox[d], h = qe(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      us(s ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else mf(r, t.layoutBox, n) && Ct((d) => {
      const f = s ? t.measuredBox[d] : t.layoutBox[d], h = qe(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const o = In();
    si(o, n, t.layoutBox);
    const a = In();
    s ? si(a, e.applyTransform(i, !0), t.measuredBox) : si(a, n, t.layoutBox);
    const l = !cf(o);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = Le();
          vr(m, t.layoutBox, f.layoutBox, p);
          const g = Le();
          vr(g, n, h.layoutBox, p), uf(m, g) || (c = !0), d.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function Ox(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function zx(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Bx(e) {
  e.clearSnapshot();
}
function Xl(e) {
  e.clearMeasurements();
}
function jx(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Yl(e) {
  e.isLayoutDirty = !1;
}
function _x(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Wx(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Ql(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Ux(e) {
  e.resolveTargetDelta();
}
function Hx(e) {
  e.calcProjection();
}
function Gx(e) {
  e.resetSkewAndRotation();
}
function qx(e) {
  e.removeLeadSnapshot();
}
function Zl(e, t, n) {
  e.translate = fe(t.translate, 0, n), e.scale = fe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Jl(e, t, n, i) {
  e.min = fe(t.min, n.min, i), e.max = fe(t.max, n.max, i);
}
function Kx(e, t, n, i) {
  Jl(e.x, t.x, n.x, i), Jl(e.y, t.y, n.y, i);
}
function Xx(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const Yx = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, ec = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), tc = ec("applewebkit/") && !ec("chrome/") ? Math.round : yt;
function nc(e) {
  e.min = tc(e.min), e.max = tc(e.max);
}
function Qx(e) {
  nc(e.x), nc(e.y);
}
function mf(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !bx(Ul(t), Ul(n), 0.2);
}
function Zx(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Jx = pf({
  attachResizeListener: (e, t) => gi(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), fo = {
  current: void 0
}, gf = pf({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!fo.current) {
      const e = new Jx({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), fo.current = e;
    }
    return fo.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Or = vn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function ic(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function e1(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const s = ic(r, t);
      return !n && typeof s == "function" && (n = !0), s;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const s = i[r];
          typeof s == "function" ? s() : ic(e[r], null);
        }
      };
  };
}
function t1(...e) {
  return Er.useCallback(e1(...e), e);
}
class n1 extends Er.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (jn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = jn(i) && i.offsetWidth || 0, s = jn(i) && i.offsetHeight || 0, o = getComputedStyle(n), a = this.props.sizeRef.current;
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
function i1({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: s }) {
  const o = st(), a = R(null), l = R({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Fe(Or), d = s !== !1 ? e.props?.ref ?? e?.ref : void 0, f = t1(a, d);
  return Ps(() => {
    const { width: h, height: p, top: m, left: g, right: w, bottom: b, direction: N } = l.current;
    if (t || s === !1 || !a.current || !h || !p)
      return;
    const v = N === "rtl", k = n === "left" ? v ? `right: ${w}` : `left: ${g}` : v ? `left: ${g}` : `right: ${w}`, E = i === "bottom" ? `bottom: ${b}` : `top: ${m}`;
    a.current.dataset.motionPopId = o;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const S = r ?? document.head;
    return S.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${k}px !important;
            ${E}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), S.contains(P) && S.removeChild(P);
    };
  }, [t]), u(n1, { isPresent: t, childRef: a, sizeRef: l, pop: s, children: s === !1 ? e : Er.cloneElement(e, { ref: f }) });
}
const r1 = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: s, mode: o, anchorX: a, anchorY: l, root: c }) => {
  const d = Ni(o1), f = st(), h = R(n), p = R(i);
  di(() => {
    h.current = n, p.current = i;
  });
  let m = !0, g = ve(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (w) => {
      d.set(w, !0);
      for (const b of d.values())
        if (!b)
          return;
      i && i();
    },
    register: (w) => (d.set(w, !1), () => {
      d.delete(w), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return s && m && (g = { ...g }), ve(() => {
    d.forEach((w, b) => d.set(b, !1));
  }, [n]), Er.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(i1, { pop: o === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(Mi.Provider, { value: g, children: e });
};
function o1() {
  return /* @__PURE__ */ new Map();
}
function xf(e = !0) {
  const t = Fe(Mi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, s = st();
  _(() => {
    if (e)
      return r(s);
  }, [e]);
  const o = me(() => e && i && i(s), [s, i, e]);
  return !n && i ? [!1, o] : [!0];
}
function s1() {
  return a1(Fe(Mi));
}
function a1(e) {
  return e === null ? !0 : e.isPresent;
}
const Wi = (e) => e.key || "";
function rc(e) {
  const t = [];
  return lp.forEach(e, (n) => {
    cp(n) && t.push(n);
  }), t;
}
const Be = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: s = "sync", propagate: o = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = xf(o), h = ve(() => rc(e), [e]), p = o && !d ? [] : h.map(Wi), m = R(!0), g = R(h), w = Ni(() => /* @__PURE__ */ new Map()), b = R(/* @__PURE__ */ new Set()), [N, v] = V(h), [k, E] = V(h);
  di(() => {
    o && !d && !k.length && f?.();
  }, [d, o, k.length, f]), di(() => {
    m.current = !1, g.current = h;
    for (let T = 0; T < k.length; T++) {
      const C = Wi(k[T]);
      p.includes(C) ? (w.delete(C), b.current.delete(C)) : w.get(C) !== !0 && w.set(C, !1);
    }
  }, [k, p.length, p.join("-")]);
  const P = [];
  if (h !== N) {
    let T = [...h], C = 0;
    for (const M of k) {
      const z = p.indexOf(Wi(M));
      z === -1 ? (T.splice(C++, 0, M), P.push(M)) : C = z + P.length + 1;
    }
    return s === "wait" && P.length && (T = P), E(rc(T)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && s === "wait" && k.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: S } = Fe($s);
  return u(X, { children: k.map((T) => {
    const C = Wi(T), M = o && !d ? !1 : h === k || p.includes(C), z = () => {
      if (b.current.has(C))
        return;
      if (w.has(C))
        b.current.add(C), w.set(C, !0);
      else
        return;
      let G = !0;
      w.forEach((j) => {
        j || (G = !1);
      }), G && (S?.(), E(g.current), o && f?.(), i && i());
    };
    return u(r1, { isPresent: M, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: s, root: c, onExitComplete: M ? void 0 : z, anchorX: a, anchorY: l, children: T }, C);
  }) });
}, yf = vn({ strict: !1 }), oc = {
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
let sc = !1;
function l1() {
  if (sc)
    return;
  const e = {};
  for (const t in oc)
    e[t] = {
      isEnabled: (n) => oc[t].some((i) => !!n[i])
    };
  Qd(e), sc = !0;
}
function bf() {
  return l1(), nx();
}
function c1(e) {
  const t = bf();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  Qd(t);
}
const zr = /* @__PURE__ */ vn({});
function u1(e, t) {
  if ($r(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || mi(n) ? n : void 0,
      animate: mi(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function d1(e) {
  const { initial: t, animate: n } = u1(e, Fe(zr));
  return ve(() => ({ initial: t, animate: n }), [ac(t), ac(n)]);
}
function ac(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const ba = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function wf(e, t, n) {
  for (const i in t)
    !Ie(t[i]) && !ef(i, n) && (e[i] = t[i]);
}
function f1({ transformTemplate: e }, t) {
  return ve(() => {
    const n = ba();
    return da(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function h1(e, t) {
  const n = e.style || {}, i = {};
  return wf(i, n, e), Object.assign(i, f1(e, t)), i;
}
function p1(e, t) {
  const n = {}, i = h1(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const vf = () => ({
  ...ba(),
  attrs: {}
});
function m1(e, t, n, i) {
  const r = ve(() => {
    const s = vf();
    return zd(s, t, nf(i), e.transformTemplate, e.style), {
      ...s.attrs,
      style: { ...s.style }
    };
  }, [t]);
  if (e.style) {
    const s = {};
    wf(s, e.style, e), r.style = { ...s, ...r.style };
  }
  return r;
}
const g1 = /* @__PURE__ */ new Set([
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
function kr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || g1.has(e);
}
function x1(e, t) {
  return e.startsWith("on") ? !kr(e) : t?.(e) ?? !kr(e);
}
function y1(e, t, n, i) {
  const r = {};
  for (const s in e)
    s === "values" && typeof e.values == "object" || Ie(e[s]) || (x1(s, i) || n === !0 && kr(s) || !t && !kr(s) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && s.startsWith("onDrag")) && (r[s] = e[s]);
  return r;
}
const b1 = [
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
function wa(e) {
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
      !!(b1.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function w1(e, t, n, { latestValues: i }, r, s = !1, o, a) {
  const c = (o ?? wa(e) ? m1 : p1)(t, i, r, e), d = y1(t, typeof e == "string", s, a), f = e !== Es ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = ve(() => Ie(h) ? h.get() : h, [h]);
  return up(e, {
    ...f,
    children: p
  });
}
function v1({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: k1(n, i, r, e),
    renderState: t()
  };
}
function k1(e, t, n, i) {
  const r = {}, s = i(e, {});
  for (const h in s)
    r[h] = lr(s[h]);
  let { initial: o, animate: a } = e;
  const l = $r(e), c = Xd(e);
  t && c && !l && e.inherit !== !1 && (o === void 0 && (o = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || o === !1;
  const f = d ? a : o;
  if (f && typeof f != "boolean" && !Ir(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = ra(e, h[p]);
      if (m) {
        const { transitionEnd: g, transition: w, ...b } = m;
        for (const N in b) {
          let v = b[N];
          if (Array.isArray(v)) {
            const k = d ? v.length - 1 : 0;
            v = v[k];
          }
          v !== null && (r[N] = v);
        }
        for (const N in g)
          r[N] = g[N];
      }
    }
  }
  return r;
}
const kf = (e) => (t, n) => {
  const i = Fe(zr), r = Fe(Mi), s = () => v1(e, t, i, r);
  return n ? s() : Ni(s);
}, N1 = /* @__PURE__ */ kf({
  scrapeMotionValuesFromProps: ya,
  createRenderState: ba
}), M1 = /* @__PURE__ */ kf({
  scrapeMotionValuesFromProps: rf,
  createRenderState: vf
}), T1 = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function S1(e, t, n) {
  const i = R(n);
  Ps(() => {
    i.current = n;
  });
  const r = R(null);
  return me((s) => {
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
const Nf = vn({});
function En(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function C1(e, t, n, i, r, s) {
  const { visualElement: o } = Fe(zr), a = Fe(yf), l = Fe(Mi), c = Fe(Or), d = c.reducedMotion, f = c.skipAnimations, h = R(null), p = R(!1);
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
  const m = h.current, g = Fe(Nf);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && A1(h.current, n, r, g);
  const w = R(!1);
  Ps(() => {
    m && w.current && m.update(n, l);
  });
  const b = n[Dd], N = R(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return di(() => {
    p.current = !0, m && (w.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), _(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function A1(e, t, n, i) {
  const { layoutId: r, layout: s, drag: o, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Mf(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: s,
    alwaysMeasureLayout: !!o || a && En(a),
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
function Mf(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Mf(e.parent);
}
function ho(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && c1(i);
  const s = n ? n === "svg" : wa(e), o = s ? M1 : N1;
  function a(c, d) {
    let f;
    const h = {
      ...Fe(Or),
      ...c,
      layoutId: P1(c)
    }, { isStatic: p, isValidProp: m } = h, g = d1(c), w = o(c, p);
    if (!p && typeof window < "u") {
      E1(h, i);
      const b = D1(h);
      f = b.MeasureLayout, g.visualElement = C1(e, w, h, r, b.ProjectionNode, s);
    }
    return y(zr.Provider, { value: g, children: [f && g.visualElement ? u(f, { visualElement: g.visualElement, ...h }) : null, w1(e, c, S1(w, g.visualElement, d), w, p, t, s, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Ds(a);
  return l[T1] = e, l;
}
function P1({ layoutId: e }) {
  const t = Fe($s).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function E1(e, t) {
  const n = Fe(yf).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? Tn(!1, i, "lazy-strict-mode") : ot(!1, i, "lazy-strict-mode");
  }
}
function D1(e) {
  const t = bf(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function L1(e, t) {
  if (typeof Proxy > "u")
    return ho;
  const n = /* @__PURE__ */ new Map(), i = (s, o) => ho(s, o, e, t), r = (s, o) => (process.env.NODE_ENV !== "production" && Rr(!1, "motion() is deprecated. Use motion.create() instead."), i(s, o));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (s, o) => o === "create" ? i : (n.has(o) || n.set(o, ho(o, void 0, e, t)), n.get(o))
  });
}
const R1 = (e, t) => t.isSVG ?? wa(e) ? new lx(t) : new sx(t, {
  allowProjection: e !== Es
});
class V1 extends Yt {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = hx(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Ir(t) && (this.unmountControls = t.subscribe(this.node));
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
let F1 = 0;
class I1 extends Yt {
  constructor() {
    super(...arguments), this.id = F1++, this.isExitComplete = !1;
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
          const a = mn(this.node, s, o);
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
const $1 = {
  animation: {
    Feature: V1
  },
  exit: {
    Feature: I1
  }
};
function Pi(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const O1 = (e) => (t) => ma(t) && e(t, Pi(t));
function ai(e, t, n, i) {
  return gi(e, t, O1(n), i);
}
const Tf = ({ current: e }) => e ? e.ownerDocument.defaultView : null, lc = (e, t) => Math.abs(e - t);
function z1(e, t) {
  const n = lc(e.x, t.x), i = lc(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const cc = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Sf {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: s = !1, distanceThreshold: o = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Ui(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = po(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, w = z1(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !w)
        return;
      const { point: b } = m, { timestamp: N } = Re;
      this.history.push({ ...b, timestamp: N });
      const { onStart: v, onMove: k } = this.handlers;
      g || (v && v(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), k && k(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, g) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = Ui(g, this.transformPagePoint), se.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, g) => {
      this.end();
      const { onEnd: w, onSessionEnd: b, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = po(m.type === "pointercancel" ? this.lastMoveEventInfo : Ui(g, this.transformPagePoint), this.history);
      this.startEvent && w && w(m, v), b && b(m, v);
    }, !ma(t))
      return;
    this.dragSnapToOrigin = s, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = o, this.contextWindow = r || window;
    const l = Pi(t), c = Ui(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Re;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, po(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = Ti(ai(this.contextWindow, "pointermove", this.handlePointerMove, p), ai(this.contextWindow, "pointerup", this.handlePointerUp, p), ai(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (cc.has(i.overflowX) || cc.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Ot(this.updatePoint);
  }
}
function Ui(e, t) {
  return t ? { point: t(e.point) } : e;
}
function uc(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function po({ point: e }, t) {
  return {
    point: e,
    delta: uc(e, Cf(t)),
    offset: uc(e, B1(t)),
    velocity: j1(t, 0.1)
  };
}
function B1(e) {
  return e[0];
}
function Cf(e) {
  return e[e.length - 1];
}
function j1(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Cf(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Je(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Je(t) * 2 && (i = e[1]);
  const s = /* @__PURE__ */ it(r.timestamp - i.timestamp);
  if (s === 0)
    return { x: 0, y: 0 };
  const o = {
    x: (r.x - i.x) / s,
    y: (r.y - i.y) / s
  };
  return o.x === 1 / 0 && (o.x = 0), o.y === 1 / 0 && (o.y = 0), o;
}
function _1(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? fe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? fe(n, e, i.max) : Math.min(e, n)), e;
}
function dc(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function W1(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: dc(e.x, n, r),
    y: dc(e.y, t, i)
  };
}
function fc(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function U1(e, t) {
  return {
    x: fc(e.x, t.x),
    y: fc(e.y, t.y)
  };
}
function H1(e, t) {
  let n = 0.5;
  const i = qe(e), r = qe(t);
  return r > i ? n = /* @__PURE__ */ _n(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ _n(e.min, e.max - r, t.min)), bt(0, 1, n);
}
function G1(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const ds = 0.35;
function q1(e = ds) {
  return e === !1 ? e = 0 : e === !0 && (e = ds), {
    x: hc(e, "left", "right"),
    y: hc(e, "top", "bottom")
  };
}
function hc(e, t, n) {
  return {
    min: pc(e, t),
    max: pc(e, n)
  };
}
function pc(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const K1 = /* @__PURE__ */ new WeakMap();
class X1 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Le(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const s = (f) => {
      n && this.snapToCursor(Pi(f).point), this.stopAnimation();
    }, o = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: g } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = F0(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Ct((b) => {
        let N = this.getAxisMotionValue(b).get() || 0;
        if (Pt.test(N)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const k = v.layout.layoutBox[b];
            k && (N = qe(k) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[b] = N;
      }), g && se.update(() => g(f, h), !1, !0), os(this.visualElement, "transform");
      const { animationState: w } = this.visualElement;
      w && w.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: g, onDrag: w } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = Q1(b), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), w && se.update(() => w(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Sf(t, {
      onSessionStart: s,
      onStart: o,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Tf(this.visualElement),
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
    if (!i || !Hi(t, r, this.currentDirection))
      return;
    const s = this.getAxisMotionValue(t);
    let o = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (o = _1(o, this.constraints[t], this.elastic[t])), s.set(o);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && En(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = W1(i.layoutBox, t) : this.constraints = !1, this.elastic = q1(n), r !== this.constraints && !En(t) && i && this.constraints && !this.hasMutatedConstraints && Ct((s) => {
      this.constraints !== !1 && this.getAxisMotionValue(s) && (this.constraints[s] = G1(i.layoutBox[s], this.constraints[s]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !En(t))
      return !1;
    const i = t.current;
    ot(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const s = P0(i, r.root, this.visualElement.getTransformPagePoint());
    let o = U1(r.layout.layoutBox, s);
    if (n) {
      const a = n(S0(o));
      this.hasMutatedConstraints = !!a, a && (o = jd(a));
    }
    return o;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: s, dragSnapToOrigin: o, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Ct((d) => {
      if (!Hi(d, n, this.currentDirection))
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
    return os(this.visualElement, t), i.start(Fr(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Ct((t) => this.getAxisMotionValue(t).stop());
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
    Ct((n) => {
      const { drag: i } = this.getProps();
      if (!Hi(n, i, this.currentDirection))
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
    if (!En(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Ct((o) => {
      const a = this.getAxisMotionValue(o);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[o] = H1({ min: l, max: l }, this.constraints[o]);
      }
    });
    const { transformTemplate: s } = this.visualElement.getProps();
    this.visualElement.current.style.transform = s ? s({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Ct((o) => {
      if (!Hi(o, t, null))
        return;
      const a = this.getAxisMotionValue(o), { min: l, max: c } = this.constraints[o];
      a.set(fe(l, c, r[o]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    K1.set(this.visualElement, this);
    const t = this.visualElement.current, n = ai(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && j0(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      En(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = Y1(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: s } = this.visualElement, o = s.addEventListener("measure", r);
    s && !s.layout && (s.root && s.root.updateScroll(), s.updateLayout()), se.read(r);
    const a = gi(window, "resize", () => this.scalePositionWithinConstraints()), l = s.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (Ct((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), o(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: s = !1, dragElastic: o = ds, dragMomentum: a = !0 } = t;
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
function mc(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function Y1(e, t, n) {
  const i = Al(e, mc(n)), r = Al(t, mc(n));
  return () => {
    i(), r();
  };
}
function Hi(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function Q1(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class Z1 extends Yt {
  constructor(t) {
    super(t), this.removeGroupControls = yt, this.removeListeners = yt, this.controls = new X1(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || yt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const mo = (e) => (t, n) => {
  e && se.update(() => e(t, n), !1, !0);
};
class J1 extends Yt {
  constructor() {
    super(...arguments), this.removePointerDownListener = yt;
  }
  onPointerDown(t) {
    this.session = new Sf(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Tf(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: mo(t),
      onStart: mo(n),
      onMove: mo(i),
      onEnd: (s, o) => {
        delete this.session, r && se.postRender(() => r(s, o));
      }
    };
  }
  mount() {
    this.removePointerDownListener = ai(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let go = !1;
class ey extends dp {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: s } = t;
    s && (n.group && n.group.add(s), i && i.register && r && i.register(s), go && s.root.didUpdate(), s.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), s.setOptions({
      ...s.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), cr.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: s } = this.props, { projection: o } = i;
    return o && (o.isPresent = s, t.layoutDependency !== n && o.setOptions({
      ...o.options,
      layoutDependency: n
    }), go = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== s ? o.willUpdate() : this.safeToRemove(), t.isPresent !== s && (s ? o.promote() : o.relegate() || se.postRender(() => {
      const a = o.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), pa.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    go = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Af(e) {
  const [t, n] = xf(), i = Fe($s);
  return u(ey, { ...e, layoutGroup: i, switchLayoutGroup: Fe(Nf), isPresent: t, safeToRemove: n });
}
const ty = {
  pan: {
    Feature: J1
  },
  drag: {
    Feature: Z1,
    ProjectionNode: gf,
    MeasureLayout: Af
  }
};
function gc(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, s = i[r];
  s && se.postRender(() => s(t, Pi(t)));
}
class ny extends Yt {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = $0(t, (n, i) => (gc(this.node, i, "Start"), (r) => gc(this.node, r, "End"))));
  }
  unmount() {
  }
}
class iy extends Yt {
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
    this.unmount = Ti(gi(this.node.current, "focus", () => this.onFocus()), gi(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function xc(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), s = i[r];
  s && se.postRender(() => s(t, Pi(t)));
}
class ry extends Yt {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = W0(t, (r, s) => (xc(this.node, s, "Start"), (o, { success: a }) => xc(this.node, o, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const fs = /* @__PURE__ */ new WeakMap(), xo = /* @__PURE__ */ new WeakMap(), oy = (e) => {
  const t = fs.get(e.target);
  t && t(e);
}, sy = (e) => {
  e.forEach(oy);
};
function ay({ root: e, ...t }) {
  const n = e || document;
  xo.has(n) || xo.set(n, {});
  const i = xo.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(sy, { root: e, ...t })), i[r];
}
function ly(e, t, n) {
  const i = ay(t);
  return fs.set(e, n), i.observe(e), () => {
    fs.delete(e), i.unobserve(e);
  };
}
const cy = {
  some: 0,
  all: 1
};
class uy extends Yt {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: s } = t, o = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : cy[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, s && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = ly(this.node.current, o, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(dy(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function dy({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const fy = {
  inView: {
    Feature: uy
  },
  tap: {
    Feature: ry
  },
  focus: {
    Feature: iy
  },
  hover: {
    Feature: ny
  }
}, hy = {
  layout: {
    ProjectionNode: gf,
    MeasureLayout: Af
  }
}, py = {
  ...$1,
  ...fy,
  ...ty,
  ...hy
}, my = /* @__PURE__ */ L1(py, R1);
function Pf(e) {
  const t = Ni(() => zt(e)), { isStatic: n } = Fe(Or);
  if (n) {
    const [, i] = V(e);
    _(() => t.on("change", i), []);
  }
  return t;
}
function Ef(e, t) {
  const n = Pf(t()), i = () => n.set(t());
  return i(), di(() => {
    const r = () => se.preRender(i, !1, !0), s = e.map((o) => o.on("change", r));
    return () => {
      s.forEach((o) => o()), Ot(i);
    };
  }), n;
}
function gy(e) {
  ri.current = [], e();
  const t = Ef(ri.current, e);
  return ri.current = void 0, t;
}
function xy(e, t, n, i) {
  if (typeof e == "function")
    return gy(e);
  const s = typeof t == "function" ? t : J0(t, n, i), o = Array.isArray(e) ? yc(e, s) : yc([e], ([l]) => s(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (o.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), o;
}
function yc(e, t) {
  const n = Ni(() => []);
  return Ef(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function xe() {
  !xa.current && Yd();
  const [e] = V(br.current);
  return process.env.NODE_ENV !== "production" && Rr(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function va(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Df(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && va(t) ? la(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function yy(e, t, n) {
  return e * (t + 1) + n * t;
}
function bc(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function by(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (bn(e, r), i--);
  }
}
function wy(e, t, n, i, r, s) {
  by(e, r, s);
  for (let o = 0; o < t.length; o++)
    e.push({
      value: t[o],
      at: fe(r, s, i[o]),
      easing: /* @__PURE__ */ Yu(n, o)
    });
}
function vy(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function ky(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const Ny = "easeInOut", yo = 20;
function My(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const s = t.duration || 0.3, o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, bc(f, m.at, d, c));
      continue;
    }
    let [g, w, b = {}] = m;
    b.at !== void 0 && (f = bc(f, b.at, d, c));
    let N = 0;
    const v = (k, E, P, S = 0, T = 0) => {
      const C = Ty(k), { delay: M = 0, times: z = pd(C), type: G = t.type || "keyframes", repeat: j, repeatType: ee, repeatDelay: W = 0, ...le } = E;
      let { ease: q = t.ease || "easeOut", duration: B } = E;
      const $ = typeof M == "function" ? M(S, T) : M, K = C.length, he = na(G) ? G : r?.[G || "keyframes"];
      if (K <= 2 && he) {
        let Te = 100;
        if (K === 2 && Ay(C)) {
          const wt = C[1] - C[0];
          Te = Math.abs(wt);
        }
        const lt = {
          ...t,
          ...le
        };
        B !== void 0 && (lt.duration = /* @__PURE__ */ Je(B));
        const Oe = cd(lt, Te, he);
        q = Oe.ease, B = Oe.duration;
      }
      B ?? (B = s);
      const $e = f + $;
      z.length === 1 && z[0] === 0 && (z[1] = 1);
      const dt = z.length - C.length;
      if (dt > 0 && hd(z, dt), C.length === 1 && C.unshift(null), j && Tn(j < yo, `Sequence segments can't repeat ${j} times — ignoring repeat option. Use a value below ${yo} or apply repeat at the sequence level instead.`), j && j < yo) {
        const Te = B > 0 ? W / B : 0;
        B = yy(B, j, W);
        const lt = [...C], Oe = [...z];
        q = Array.isArray(q) ? [...q] : [q];
        const wt = [...q], Qt = ee === "reverse" || ee === "mirror";
        let Wt = lt, Lt = wt;
        Qt && (Wt = [...lt].reverse(), ee === "reverse" && (Lt = [...wt].reverse().map((ct) => typeof ct == "function" ? /* @__PURE__ */ _s(ct) : ct)));
        for (let ct = 0; ct < j; ct++) {
          const F = Qt && ct % 2 === 0, Y = F ? Wt : lt, ae = F ? Lt : wt, Pe = (ct + 1) * (1 + Te);
          Te > 0 && (C.push(C[C.length - 1]), z.push(Pe), q.push("linear")), C.push(...Y);
          for (let ie = 0; ie < Y.length; ie++)
            z.push(Oe[ie] + Pe), q.push(ie === 0 ? "linear" : /* @__PURE__ */ Yu(ae, ie - 1));
        }
        vy(z, j, Te);
      }
      const at = $e + B;
      wy(P, C, q, z, $e, at), N = Math.max($ + B, N), h = Math.max(at, h);
    };
    if (Ie(g)) {
      const k = wc(g, a);
      v(w, b, vc("default", k));
    } else {
      const k = Df(g, w, i, l), E = k.length;
      for (let P = 0; P < E; P++) {
        w = w, b = b;
        const S = k[P], T = wc(S, a);
        for (const C in w)
          v(w[C], Sy(b, C), vc(C, T), P, E);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const g in p) {
      const w = p[g];
      w.sort(ky);
      const b = [], N = [], v = [];
      for (let S = 0; S < w.length; S++) {
        const { at: T, value: C, easing: M } = w[S];
        b.push(C), N.push(/* @__PURE__ */ _n(0, h, T)), v.push(M || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), b.unshift(b[0]), v.unshift(Ny)), N[N.length - 1] !== 1 && (N.push(1), b.push(null)), o.has(m) || o.set(m, {
        keyframes: {},
        transition: {}
      });
      const k = o.get(m);
      k.keyframes[g] = b;
      const { type: E, ...P } = t;
      k.transition[g] = {
        ...P,
        duration: h,
        ease: v,
        times: N,
        ...n
      };
    }
  }), o;
}
function wc(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function vc(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function Ty(e) {
  return Array.isArray(e) ? e : [e];
}
function Sy(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const Cy = (e) => typeof e == "number", Ay = (e) => e.every(Cy);
function Py(e, t) {
  return Ie(e) || typeof e == "number" || typeof e == "string" && !va(t);
}
function Lf(e, t, n, i) {
  const r = [];
  if (Py(e, t))
    r.push(ff(e, va(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const s = Df(e, t, i), o = s.length;
    ot(!!o, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < o; a++) {
      const l = s[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, o)), l instanceof Element ? r.push(...R0(l, t, c, Kd.get(l))) : r.push(...$d(a0(l) ?? V0, l, t, c));
    }
  }
  return r;
}
function Ey(e, t, n) {
  const i = [], r = e.map((o) => {
    if (Array.isArray(o) && typeof o[0] == "function") {
      const a = o[0], l = zt(0);
      return l.on("change", a), o.length === 1 ? [l, [0, 1]] : o.length === 2 ? [l, [0, 1], o[1]] : [l, o[1], o[2]];
    }
    return o;
  });
  return My(r, t, n, { spring: pi }).forEach(({ keyframes: o, transition: a }, l) => {
    i.push(...Lf(l, o, a));
  }), i;
}
function Dy(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Ly(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(s, o, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), Dy(s)) {
      const { onComplete: h, ...p } = o || {};
      typeof h == "function" && (c = h), l = Ey(s, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = Lf(s, o, { ...d, ...p }, t);
    }
    const f = new Rg(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      bn(t.animations, f);
    })), f;
  }
  return r;
}
const bo = Object.assign(Ly(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: s0,
  removeEffect: Fd
}), Q = my;
function xi(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function r4(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Rf(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function Ei(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Rf(t);
}
function Vf(e, t = Date.now()) {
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
function Ry(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function o4(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function ne(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Vy = typeof window > "u" ? _ : Qe, Fy = pe.out;
function ka(e) {
  const t = R(null), [n, i] = V(0), [r, s] = V(!1), [o, a] = V(e), l = R(e);
  l.current !== e && (l.current = e, o && a(!1)), Vy(() => {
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
  const c = xe();
  return {
    ref: t,
    height: n,
    animate: { height: e ? o || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Z.settle, ease: Fy },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Iy = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Nr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function $y({ startedAt: e, className: t }) {
  const [n, i] = V(() => Date.now());
  _(() => {
    const s = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(s);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: Ei(r) });
}
function Ff({ open: e }) {
  const t = xe() === !0;
  return /* @__PURE__ */ u(
    Q.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Z.tick, ease: pe.out },
      children: /* @__PURE__ */ u(H, { name: "chevron-down" })
    }
  );
}
function If({ open: e, id: t, className: n, children: i }) {
  const r = ka(e);
  return /* @__PURE__ */ u(Q.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function Oy(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Nr(e, Date.now()))} seconds`;
  const n = Nr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function $f({ step: e, defaultOpen: t }) {
  const [n, i] = V(t ?? e.status === "failed");
  _(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = st(), s = e.status === "running", o = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0 items-center", o ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(H, { name: Iy[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("text-label shrink-0", o ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          s ? /* @__PURE__ */ u($y, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: Ei(Nr(e, Date.now())) }),
          c ? /* @__PURE__ */ u(Ff, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: Oy(e) })
        ]
      }
    ),
    /* @__PURE__ */ y(If, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function zy(e) {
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
function By({ steps: e, defaultCollapsed: t }) {
  const [n, i] = V(!t), r = st();
  _(() => {
    t && i(!1);
  }, [t]);
  const s = e.reduce((o, a) => o + Nr(a, Date.now()), 0);
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: () => i((o) => !o),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(H, { name: "dots" }) }),
          /* @__PURE__ */ y("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ y("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            Ei(s)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(Ff, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(If, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((o) => /* @__PURE__ */ u($f, { step: o }, o.id)) })
  ] });
}
function jy({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: zy(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(By, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u($f, { step: n.step }, n.step.id)
  ) });
}
function _y({ findings: e, passed: t }) {
  const n = e.filter((s) => s.severity === "fail"), i = e.filter((s) => s.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ y("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
      /* @__PURE__ */ y("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((s, o) => /* @__PURE__ */ y("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: O("flex h-[14px] items-center", s.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(H, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-ink-soft", children: s.label || s.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: s.message })
    ] }, `${s.rule}-${o}`))
  ] });
}
function Wy({ startedAt: e }) {
  const [t, n] = V(() => Date.now());
  return _(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(X, { children: Ei(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function s4({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", s = e.status === "error" ? e.error || "Something broke on my end." : null, o = [
    e.revision != null ? xi(e.revision) : null,
    n ? /* @__PURE__ */ u(Wy, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Rf(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: o.map((a, l) => /* @__PURE__ */ y("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(jy, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(_y, { findings: e.findings, passed: i }) : null,
      s ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: s }) : null
    ] })
  ] });
}
function kc(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const yi = jr(/[A-Za-z]/), Na = jr(/[\dA-Za-z]/);
function Uy(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function $n(e) {
  return e !== null && e < -2;
}
function et(e) {
  return e !== null && (e < 0 || e === 32);
}
function Vt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Br = jr(new RegExp("\\p{P}|\\p{S}", "u")), wn = jr(/\s/);
function jr(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function Hy(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const _r = (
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
      return Xy;
    if (typeof e == "function")
      return Wr(e);
    if (typeof e == "object")
      return Array.isArray(e) ? Gy(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        qy(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return Ky(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function Gy(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = _r(e[n]);
  return Wr(i);
  function i(...r) {
    let s = -1;
    for (; ++s < t.length; )
      if (t[s].apply(this, r)) return !0;
    return !1;
  }
}
function qy(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Wr(n);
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
function Ky(e) {
  return Wr(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Wr(e) {
  return t;
  function t(n, i, r) {
    return !!(Yy(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function Xy() {
  return !0;
}
function Yy(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const Of = [], Qy = !0, li = !1, hs = "skip";
function zf(e, t, n, i) {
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
  const c = _r(s), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const g = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof g.type == "string") {
      const b = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(w, "name", {
        value: "node (" + (h.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return w;
    function w() {
      const b = !s || c(h, p, m[m.length - 1] || void 0);
      let N = Of;
      if (a && b && (N = Nc(a(h, m, p)), N[0] === li))
        return N;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && N[0] !== hs) {
          let k = (r ? -1 : v.children.length) + d;
          const E = [...m, v];
          for (; k > -1 && k < v.children.length; ) {
            const P = v.children[k], S = f(P, k, E)();
            if (S[0] === li)
              return S;
            k = typeof S[1] == "number" ? S[1] : k + d;
          }
        }
      }
      if (l && b) {
        const v = Nc(l(h, m, p));
        if (v[0] === hs)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === li || typeof v[1] == "number")
          return v;
      }
      return N;
    }
  }
}
function Nc(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [Qy, e] : e == null ? Of : [e];
}
function Zy(e, t, n) {
  const r = _r((n || {}).ignore || []), s = Jy(t);
  let o = -1;
  for (; ++o < s.length; )
    zf(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return hs;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = s[o][0], m = s[o][1];
    let g = 0, w = !1, b = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const k = N.index, E = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let P = m(...N, E);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = k + 1;
      else {
        if (g !== k && v({ type: "text", value: c.value.slice(g, k) }), Array.isArray(P))
          for (const S of P) v(S);
        else P && v(P);
        g = k + N[0].length, w = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return w ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), h.children.splice(f, 1, ...b)) : b = [c], f + b.length;
    function v(k) {
      const E = b[b.length - 1];
      E && E.type === "text" && k.type === "text" ? E.value += k.value : b.push(k);
    }
  }
}
function Jy(e) {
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
    t.push([eb(r[0]), tb(r[1])]);
  }
  return t;
}
function eb(e) {
  return typeof e == "string" ? new RegExp(Hy(e), "g") : e;
}
function tb(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const wo = "phrasing", vo = ["autolink", "link", "image", "label"];
function nb() {
  return {
    transforms: [cb],
    enter: {
      literalAutolink: rb,
      literalAutolinkEmail: ko,
      literalAutolinkHttp: ko,
      literalAutolinkWww: ko
    },
    exit: {
      literalAutolink: lb,
      literalAutolinkEmail: ab,
      literalAutolinkHttp: ob,
      literalAutolinkWww: sb
    }
  };
}
function ib() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: wo,
        notInConstruct: vo
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: wo,
        notInConstruct: vo
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: wo,
        notInConstruct: vo
      }
    ]
  };
}
function rb(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function ko(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function ob(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function sb(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function ab(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function lb(e) {
  this.exit(e);
}
function cb(e) {
  Zy(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, ub],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, db]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function ub(e, t, n, i, r) {
  let s = "";
  if (!Bf(r) || (/^w/i.test(t) && (n = t + n, t = "", s = "http://"), !fb(n)))
    return !1;
  const o = hb(n + i);
  if (!o[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: s + t + o[0],
    children: [{ type: "text", value: t + o[0] }]
  };
  return o[1] ? [a, { type: "text", value: o[1] }] : a;
}
function db(e, t, n, i) {
  return (
    // Not an expected previous character.
    !Bf(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function fb(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function hb(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = kc(e, "(");
  let s = kc(e, ")");
  for (; i !== -1 && r > s; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), s++;
  return [e, n];
}
function Bf(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || wn(n) || Br(n)) && (!t || n !== 47);
}
function Di(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
jf.peek = kb;
function pb() {
  this.buffer();
}
function mb(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function gb() {
  this.buffer();
}
function xb(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function yb(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Di(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function bb(e) {
  this.exit(e);
}
function wb(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = Di(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function vb(e) {
  this.exit(e);
}
function kb() {
  return "[";
}
function jf(e, t, n, i) {
  const r = n.createTracker(i);
  let s = r.move("[^");
  const o = n.enter("footnoteReference"), a = n.enter("reference");
  return s += r.move(
    n.safe(n.associationId(e), { after: "]", before: s })
  ), a(), o(), s += r.move("]"), s;
}
function Nb() {
  return {
    enter: {
      gfmFootnoteCallString: pb,
      gfmFootnoteCall: mb,
      gfmFootnoteDefinitionLabelString: gb,
      gfmFootnoteDefinition: xb
    },
    exit: {
      gfmFootnoteCallString: yb,
      gfmFootnoteCall: bb,
      gfmFootnoteDefinitionLabelString: wb,
      gfmFootnoteDefinition: vb
    }
  };
}
function Mb(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: jf },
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
        t ? _f : Tb
      )
    )), c(), l;
  }
}
function Tb(e, t, n) {
  return t === 0 ? e : _f(e, t, n);
}
function _f(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Sb = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
Ma.attention = Db;
Ma.peek = Lb;
function Cb() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Pb },
    exit: { strikethrough: Eb }
  };
}
function Ab() {
  return {
    handlers: { delete: Ma },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Sb
      }
    ]
  };
}
function Pb(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Eb(e) {
  this.exit(e);
}
function Ma(e, t, n, i) {
  const r = n.createTracker(i), s = n.stack.includes("strikethrough") ? "~" : "~~", o = n.enter("strikethrough");
  let a = r.move(s);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(s), o(), a;
}
function Db() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Lb() {
  return "~";
}
function Rb(e) {
  return e.length;
}
function Vb(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Rb, s = [], o = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const g = [], w = [];
    let b = -1;
    for (e[d].length > c && (c = e[d].length); ++b < e[d].length; ) {
      const N = Fb(e[d][b]);
      if (n.alignDelimiters !== !1) {
        const v = r(N);
        w[b] = v, (l[b] === void 0 || v > l[b]) && (l[b] = v);
      }
      g.push(N);
    }
    o[d] = g, a[d] = w;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      s[f] = Mc(i[f]);
  else {
    const g = Mc(i);
    for (; ++f < c; )
      s[f] = g;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const g = s[f];
    let w = "", b = "";
    g === 99 ? (w = ":", b = ":") : g === 108 ? w = ":" : g === 114 && (b = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - w.length - b.length
    );
    const v = w + "-".repeat(N) + b;
    n.alignDelimiters !== !1 && (N = w.length + N + b.length, N > l[f] && (l[f] = N), p[f] = N), h[f] = v;
  }
  o.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < o.length; ) {
    const g = o[d], w = a[d], b = n.fillRows === !1 ? Math.max(1, o[d === 1 ? 0 : d].length) : c;
    f = -1;
    const N = [];
    for (; ++f < b; ) {
      const v = g[f] || "";
      let k = "", E = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (w[f] || 0), S = s[f];
        if (S === 114)
          k = " ".repeat(P);
        else if (S === 99) {
          const T = P / 2;
          P % 2 ? (k = " ".repeat(T + 0.5), E = " ".repeat(T - 0.5)) : (k = " ".repeat(T), E = k);
        } else
          E = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(k), N.push(v), n.alignDelimiters !== !1 && N.push(E), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== b - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function Fb(e) {
  return e == null ? "" : String(e);
}
function Mc(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Ib(e, t, n, i) {
  const r = n.enter("blockquote"), s = n.createTracker(i);
  s.move("> "), s.shift(2);
  const o = n.indentLines(
    n.containerFlow(e, s.current()),
    $b
  );
  return r(), o;
}
function $b(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Ob(e, t) {
  return Tc(e, t.inConstruct, !0) && !Tc(e, t.notInConstruct, !1);
}
function Tc(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Sc(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Ob(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function zb(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, s = 0, o = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++s > o && (o = s) : s = 1, r = i + t.length, i = n.indexOf(t, r);
  return o;
}
function Bb(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function jb(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function _b(e, t, n, i) {
  const r = jb(n), s = e.value || "", o = r === "`" ? "GraveAccent" : "Tilde";
  if (Bb(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(s, Wb);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(zb(s, r) + 1, 3)), c = n.enter("codeFenced");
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
function Wb(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ta(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function Ub(e, t, n, i) {
  const r = Ta(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("definition");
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
function Hb(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function bi(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Mr(e) {
  if (e === null || et(e) || wn(e))
    return 1;
  if (Br(e))
    return 2;
}
function Tr(e, t, n) {
  const i = Mr(e), r = Mr(t);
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
Wf.peek = Gb;
function Wf(e, t, n, i) {
  const r = Hb(n), s = n.enter("emphasis"), o = n.createTracker(i), a = o.move(r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Tr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = bi(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Tr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + bi(f));
  const p = o.move(r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Gb(e, t, n) {
  return n.options.emphasis || "*";
}
function Uf(e, t, n, i) {
  let r, s, o;
  typeof t == "function" && typeof n != "function" ? (s = void 0, o = t, r = n) : (s = t, o = n, r = i), zf(e, s, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return o(l, f, d);
  }
}
const qb = {};
function Sa(e, t) {
  const n = qb, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return Hf(e, i, r);
}
function Hf(e, t, n) {
  if (Kb(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Cc(e.children, t, n);
  }
  return Array.isArray(e) ? Cc(e, t, n) : "";
}
function Cc(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = Hf(e[r], t, n);
  return i.join("");
}
function Kb(e) {
  return !!(e && typeof e == "object");
}
function Xb(e, t) {
  let n = !1;
  return Uf(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, li;
  }), !!((!e.depth || e.depth < 3) && Sa(e) && (t.options.setext || n));
}
function Yb(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), s = n.createTracker(i);
  if (Xb(e, n)) {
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
  return /^[\t ]/.test(c) && (c = bi(c.charCodeAt(0)) + c.slice(1)), c = c ? o + " " + c : o, n.options.closeAtx && (c += " " + o), l(), a(), c;
}
Gf.peek = Qb;
function Gf(e) {
  return e.value || "";
}
function Qb() {
  return "<";
}
qf.peek = Zb;
function qf(e, t, n, i) {
  const r = Ta(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.enter("image");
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
function Zb() {
  return "!";
}
Kf.peek = Jb;
function Kf(e, t, n, i) {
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
function Jb() {
  return "!";
}
Xf.peek = ew;
function Xf(e, t, n) {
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
function ew() {
  return "`";
}
function Yf(e, t) {
  const n = Sa(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
Qf.peek = tw;
function Qf(e, t, n, i) {
  const r = Ta(n), s = r === '"' ? "Quote" : "Apostrophe", o = n.createTracker(i);
  let a, l;
  if (Yf(e, n)) {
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
function tw(e, t, n) {
  return Yf(e, n) ? "<" : "[";
}
Zf.peek = nw;
function Zf(e, t, n, i) {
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
function nw() {
  return "[";
}
function Ca(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function iw(e) {
  const t = Ca(e), n = e.options.bulletOther;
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
function rw(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Jf(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function ow(e, t, n, i) {
  const r = n.enter("list"), s = n.bulletCurrent;
  let o = e.ordered ? rw(n) : Ca(n);
  const a = e.ordered ? o === "." ? ")" : "." : iw(n);
  let l = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (o === "*" || o === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Jf(n) === o && d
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
function sw(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function aw(e, t, n, i) {
  const r = sw(n);
  let s = n.bulletCurrent || Ca(n);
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
function lw(e, t, n, i) {
  const r = n.enter("paragraph"), s = n.enter("phrasing"), o = n.containerPhrasing(e, i);
  return s(), r(), o;
}
const cw = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  _r([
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
function uw(e, t, n, i) {
  return (e.children.some(function(o) {
    return cw(o);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function dw(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
eh.peek = fw;
function eh(e, t, n, i) {
  const r = dw(n), s = n.enter("strong"), o = n.createTracker(i), a = o.move(r + r);
  let l = o.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...o.current()
    })
  );
  const c = l.charCodeAt(0), d = Tr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = bi(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = Tr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + bi(f));
  const p = o.move(r + r);
  return s(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function fw(e, t, n) {
  return n.options.strong || "*";
}
function hw(e, t, n, i) {
  return n.safe(e.value, i);
}
function pw(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function mw(e, t, n) {
  const i = (Jf(n) + (n.options.ruleSpaces ? " " : "")).repeat(pw(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const ps = {
  blockquote: Ib,
  break: Sc,
  code: _b,
  definition: Ub,
  emphasis: Wf,
  hardBreak: Sc,
  heading: Yb,
  html: Gf,
  image: qf,
  imageReference: Kf,
  inlineCode: Xf,
  link: Qf,
  linkReference: Zf,
  list: ow,
  listItem: aw,
  paragraph: lw,
  root: uw,
  strong: eh,
  text: hw,
  thematicBreak: mw
};
function gw() {
  return {
    enter: {
      table: xw,
      tableData: Ac,
      tableHeader: Ac,
      tableRow: bw
    },
    exit: {
      codeText: ww,
      table: yw,
      tableData: No,
      tableHeader: No,
      tableRow: No
    }
  };
}
function xw(e) {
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
function yw(e) {
  this.exit(e), this.data.inTable = void 0;
}
function bw(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function No(e) {
  this.exit(e);
}
function Ac(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function ww(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, vw));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function vw(e, t) {
  return t === "|" ? t : e;
}
function kw(e) {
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
    join: [Nw],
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
    const b = d(p, g, w), N = b[0];
    if (N) {
      let v = p.align ? p.align.length : 0, k = -1;
      if (!v)
        for (; ++k < b.length; )
          b[k].length > v && (v = b[k].length);
      for (; N.length < v; ) N.push("");
    }
    return c(b, p.align);
  }
  function a(p, m, g, w) {
    const b = f(p, g, w), N = c([b]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(p, m, g, w) {
    const b = g.enter("tableCell"), N = g.enter("phrasing"), v = g.containerPhrasing(p, {
      ...w,
      before: s,
      after: s
    });
    return N(), b(), v;
  }
  function c(p, m) {
    return Vb(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, g) {
    const { children: w } = p;
    let b = -1;
    const N = [], v = m.enter("table");
    for (; ++b < w.length; )
      N[b] = f(w[b], m, g);
    return v(), N;
  }
  function f(p, m, g) {
    const { children: w } = p;
    let b = -1;
    const N = [], v = m.enter("tableRow");
    for (; ++b < w.length; )
      N[b] = l(w[b], p, m, g);
    return v(), N;
  }
  function h(p, m, g) {
    const w = ps.inlineCode(p, m, g);
    if (!g.stack.includes("tableCell")) return w;
    const b = [];
    let N = 0, v = w.indexOf("|");
    for (; v !== -1; ) {
      let k = v;
      for (; k > N && w.charCodeAt(k - 1) === 92; )
        k--;
      b.push(w.slice(N, v)), (v - k) % 2 === 0 && b.push("\\"), N = v, v = w.indexOf("|", v + 1);
    }
    return b.push(w.slice(N)), b.join("");
  }
}
function Nw(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Mw(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Mw(e, t) {
  let n = !1;
  return Uf(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, li;
  }), !!((!e.depth || e.depth < 3) && Sa(e) && (t.options.setext || n));
}
function Tw() {
  return {
    exit: {
      taskListCheckValueChecked: Pc,
      taskListCheckValueUnchecked: Pc,
      paragraph: Cw
    }
  };
}
function Sw() {
  return {
    handlers: { paragraph: Aw },
    join: [Pw]
  };
}
function Pc(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function Cw(e) {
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
function Aw(e, t, n, i) {
  if (!t || t.type !== "listItem" || th(t) !== e)
    return ps.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", s = n.createTracker(i);
  s.move(r);
  const o = ps.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...s.current() }
  );
  return r + o;
}
function Pw(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = th(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function th(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Ew() {
  return [
    nb(),
    Nb(),
    Cb(),
    gw(),
    Tw()
  ];
}
function Dw(e) {
  return {
    extensions: [
      ib(),
      Mb(e),
      Ab(),
      kw(e),
      Sw()
    ]
  };
}
function ur(e, t, n, i) {
  const r = e.length;
  let s = 0, o;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    o = Array.from(i), o.unshift(t, n), e.splice(...o);
  else
    for (n && e.splice(t, n); s < i.length; )
      o = i.slice(s, s + 1e4), o.unshift(t, 0), e.splice(...o), s += 1e4, t += 1e4;
}
const Ec = {}.hasOwnProperty;
function Lw(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Rw(t, e[n]);
  return t;
}
function Rw(e, t) {
  let n;
  for (n in t) {
    const r = (Ec.call(e, n) ? e[n] : void 0) || (e[n] = {}), s = t[n];
    let o;
    if (s)
      for (o in s) {
        Ec.call(r, o) || (r[o] = []);
        const a = s[o];
        Vw(
          // @ts-expect-error Looks like a list.
          r[o],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Vw(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  ur(e, 0, 0, i);
}
const Fw = {
  tokenize: jw,
  partial: !0
}, nh = {
  tokenize: _w,
  partial: !0
}, ih = {
  tokenize: Ww,
  partial: !0
}, rh = {
  tokenize: Uw,
  partial: !0
}, Iw = {
  tokenize: Hw,
  partial: !0
}, oh = {
  name: "wwwAutolink",
  tokenize: zw,
  previous: ah
}, sh = {
  name: "protocolAutolink",
  tokenize: Bw,
  previous: lh
}, _t = {
  name: "emailAutolink",
  tokenize: Ow,
  previous: ch
}, Dt = {};
function $w() {
  return {
    text: Dt
  };
}
let rn = 48;
for (; rn < 123; )
  Dt[rn] = _t, rn++, rn === 58 ? rn = 65 : rn === 91 && (rn = 97);
Dt[43] = _t;
Dt[45] = _t;
Dt[46] = _t;
Dt[95] = _t;
Dt[72] = [_t, sh];
Dt[104] = [_t, sh];
Dt[87] = [_t, oh];
Dt[119] = [_t, oh];
function Ow(e, t, n) {
  const i = this;
  let r, s;
  return o;
  function o(f) {
    return !ms(f) || !ch.call(i, i.previous) || Aa(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return ms(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Iw, d, c)(f) : f === 45 || f === 95 || Na(f) ? (s = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return s && r && yi(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function zw(e, t, n) {
  const i = this;
  return r;
  function r(o) {
    return o !== 87 && o !== 119 || !ah.call(i, i.previous) || Aa(i.events) ? n(o) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Fw, e.attempt(nh, e.attempt(ih, s), n), n)(o));
  }
  function s(o) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(o);
  }
}
function Bw(e, t, n) {
  const i = this;
  let r = "", s = !1;
  return o;
  function o(f) {
    return (f === 72 || f === 104) && lh.call(i, i.previous) && !Aa(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (yi(f) && r.length < 5)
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
    return f === null || Uy(f) || et(f) || wn(f) || Br(f) ? n(f) : e.attempt(nh, e.attempt(ih, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function jw(e, t, n) {
  let i = 0;
  return r;
  function r(o) {
    return (o === 87 || o === 119) && i < 3 ? (i++, e.consume(o), r) : o === 46 && i === 3 ? (e.consume(o), s) : n(o);
  }
  function s(o) {
    return o === null ? n(o) : t(o);
  }
}
function _w(e, t, n) {
  let i, r, s;
  return o;
  function o(c) {
    return c === 46 || c === 95 ? e.check(rh, l, a)(c) : c === null || et(c) || wn(c) || c !== 45 && Br(c) ? l(c) : (s = !0, e.consume(c), o);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), o;
  }
  function l(c) {
    return r || i || !s ? n(c) : t(c);
  }
}
function Ww(e, t) {
  let n = 0, i = 0;
  return r;
  function r(o) {
    return o === 40 ? (n++, e.consume(o), r) : o === 41 && i < n ? s(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(rh, t, s)(o) : o === null || et(o) || wn(o) ? t(o) : (e.consume(o), r);
  }
  function s(o) {
    return o === 41 && i++, e.consume(o), r;
  }
}
function Uw(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), s) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || et(a) || wn(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || et(a) || wn(a) ? t(a) : i(a);
  }
  function s(a) {
    return yi(a) ? o(a) : n(a);
  }
  function o(a) {
    return a === 59 ? (e.consume(a), i) : yi(a) ? (e.consume(a), o) : n(a);
  }
}
function Hw(e, t, n) {
  return i;
  function i(s) {
    return e.consume(s), r;
  }
  function r(s) {
    return Na(s) ? n(s) : t(s);
  }
}
function ah(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || et(e);
}
function lh(e) {
  return !yi(e);
}
function ch(e) {
  return !(e === 47 || ms(e));
}
function ms(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || Na(e);
}
function Aa(e) {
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
function Gw(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const s = e[r].resolveAll;
    s && !i.includes(s) && (t = s(t, n), i.push(s));
  }
  return t;
}
function Ft(e, t, n, i) {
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
const qw = {
  partial: !0,
  tokenize: Kw
};
function Kw(e, t, n) {
  return i;
  function i(s) {
    return Vt(s) ? Ft(e, r, "linePrefix")(s) : r(s);
  }
  function r(s) {
    return s === null || $n(s) ? t(s) : n(s);
  }
}
const Xw = {
  tokenize: iv,
  partial: !0
};
function Yw() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: ev,
        continuation: {
          tokenize: tv
        },
        exit: nv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Jw
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Qw,
        resolveTo: Zw
      }
    }
  };
}
function Qw(e, t, n) {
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
    const c = Di(i.sliceSerialize({
      start: o.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !s.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Zw(e, t) {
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
function Jw(e, t, n) {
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
      f === null || f === 91 || et(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(Di(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return et(f) || (o = !0), s++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), s++, c) : c(f);
  }
}
function ev(e, t, n) {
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
      m === null || m === 91 || et(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return s = Di(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return et(m) || (a = !0), o++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), o++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(s) || r.push(s), Ft(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function tv(e, t, n) {
  return e.check(qw, t, e.attempt(Xw, t, n));
}
function nv(e) {
  e.exit("gfmFootnoteDefinition");
}
function iv(e, t, n) {
  const i = this;
  return Ft(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(s) {
    const o = i.events[i.events.length - 1];
    return o && o[1].type === "gfmFootnoteDefinitionIndent" && o[2].sliceSerialize(o[1], !0).length === 4 ? t(s) : n(s);
  }
}
function rv(e) {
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
            p && ur(h, h.length, 0, Gw(p, o.slice(c + 1, l), a)), ur(h, h.length, 0, [["exit", f, a], ["enter", o[l][1], a], ["exit", o[l][1], a], ["exit", d, a]]), ur(o, c - 1, l - c + 3, h), l = c + h.length - 2;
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
      const g = Mr(c);
      if (m === 126)
        return f > 1 ? l(m) : (o.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const w = o.exit("strikethroughSequenceTemporary"), b = Mr(m);
      return w._open = !b || b === 2 && !!g, w._close = !g || g === 2 && !!b, a(m);
    }
  }
}
class ov {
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
    sv(this, t, n, i);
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
function sv(e, t, n, i) {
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
function av(e, t) {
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
function lv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: cv,
        resolveAll: uv
      }
    }
  };
}
function cv(e, t, n) {
  const i = this;
  let r = 0, s = 0, o;
  return a;
  function a(M) {
    let z = i.events.length - 1;
    for (; z > -1; ) {
      const {
        type: ee
      } = i.events[z][1];
      if (ee === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ee === "linePrefix")
        z--;
      else
        break;
    }
    const G = z > -1 ? i.events[z][1].type : null, j = G === "tableHead" || G === "tableRow" ? P : l;
    return j === P && i.parser.lazy[i.now().line] ? n(M) : j(M);
  }
  function l(M) {
    return e.enter("tableHead"), e.enter("tableRow"), c(M);
  }
  function c(M) {
    return M === 124 || (o = !0, s += 1), d(M);
  }
  function d(M) {
    return M === null ? n(M) : $n(M) ? s > 1 ? (s = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(M), e.exit("lineEnding"), p) : n(M) : Vt(M) ? Ft(e, d, "whitespace")(M) : (s += 1, o && (o = !1, r += 1), M === 124 ? (e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), o = !0, d) : (e.enter("data"), f(M)));
  }
  function f(M) {
    return M === null || M === 124 || et(M) ? (e.exit("data"), d(M)) : (e.consume(M), M === 92 ? h : f);
  }
  function h(M) {
    return M === 92 || M === 124 ? (e.consume(M), f) : f(M);
  }
  function p(M) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(M) : (e.enter("tableDelimiterRow"), o = !1, Vt(M) ? Ft(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(M) : m(M));
  }
  function m(M) {
    return M === 45 || M === 58 ? w(M) : M === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), g) : E(M);
  }
  function g(M) {
    return Vt(M) ? Ft(e, w, "whitespace")(M) : w(M);
  }
  function w(M) {
    return M === 58 ? (s += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(M), e.exit("tableDelimiterMarker"), b) : M === 45 ? (s += 1, b(M)) : M === null || $n(M) ? k(M) : E(M);
  }
  function b(M) {
    return M === 45 ? (e.enter("tableDelimiterFiller"), N(M)) : E(M);
  }
  function N(M) {
    return M === 45 ? (e.consume(M), N) : M === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(M), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(M));
  }
  function v(M) {
    return Vt(M) ? Ft(e, k, "whitespace")(M) : k(M);
  }
  function k(M) {
    return M === 124 ? m(M) : M === null || $n(M) ? !o || r !== s ? E(M) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(M)) : E(M);
  }
  function E(M) {
    return n(M);
  }
  function P(M) {
    return e.enter("tableRow"), S(M);
  }
  function S(M) {
    return M === 124 ? (e.enter("tableCellDivider"), e.consume(M), e.exit("tableCellDivider"), S) : M === null || $n(M) ? (e.exit("tableRow"), t(M)) : Vt(M) ? Ft(e, S, "whitespace")(M) : (e.enter("data"), T(M));
  }
  function T(M) {
    return M === null || M === 124 || et(M) ? (e.exit("data"), S(M)) : (e.consume(M), M === 92 ? C : T);
  }
  function C(M) {
    return M === 92 || M === 124 ? (e.consume(M), T) : T(M);
  }
}
function uv(e, t) {
  let n = -1, i = !0, r = 0, s = [0, 0, 0, 0], o = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new ov();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (Dc(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, s = [0, 0, 0, 0], o = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, o[2] === 0 && (s[1] !== 0 && (o[0] = o[1], f = Gi(h, t, s, r, void 0, f), s = [0, 0, 0, 0]), o[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (s[1] !== 0 && (o[0] = o[1], f = Gi(h, t, s, r, void 0, f)), s = o, o = [s[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, s[1] !== 0 ? (o[0] = o[1], f = Gi(h, t, s, r, n, f)) : o[1] !== 0 && (f = Gi(h, t, o, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
  }
  for (l !== 0 && Dc(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = av(t.events, n));
  }
  return e;
}
function Gi(e, t, n, i, r, s) {
  const o = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (s.end = Object.assign({}, Dn(t.events, n[0])), e.add(n[0], 0, [["exit", s, t]]));
  const l = Dn(t.events, n[1]);
  if (s = {
    type: o,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", s, t]]), n[2] !== 0) {
    const c = Dn(t.events, n[2]), d = Dn(t.events, n[3]), f = {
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
  return r !== void 0 && (s.end = Object.assign({}, Dn(t.events, r)), e.add(r, 0, [["exit", s, t]]), s = void 0), s;
}
function Dc(e, t, n, i, r) {
  const s = [], o = Dn(t.events, n);
  r && (r.end = Object.assign({}, o), s.push(["exit", r, t])), i.end = Object.assign({}, o), s.push(["exit", i, t]), e.add(n + 1, 0, s);
}
function Dn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const dv = {
  name: "tasklistCheck",
  tokenize: hv
};
function fv() {
  return {
    text: {
      91: dv
    }
  };
}
function hv(e, t, n) {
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
    return et(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), o) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), o) : n(l);
  }
  function o(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return $n(l) ? t(l) : Vt(l) ? e.check({
      tokenize: pv
    }, t, n)(l) : n(l);
  }
}
function pv(e, t, n) {
  return Ft(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function mv(e) {
  return Lw([
    $w(),
    Yw(),
    rv(e),
    lv(),
    fv()
  ]);
}
const gv = {};
function xv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || gv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), s = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), o = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(mv(n)), s.push(Ew()), o.push(Dw(n));
}
const yv = ["img"], bv = {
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
}, wv = [xv];
function a4({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: O(t && "md-streaming"), children: /* @__PURE__ */ u(
    hp,
    {
      skipHtml: !0,
      remarkPlugins: wv,
      disallowedElements: yv,
      components: bv,
      children: e
    }
  ) });
}
const vv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function kv(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function Lc({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function l4({ spec: e }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ y("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(H, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ y("div", { children: [
          /* @__PURE__ */ y("dt", { className: "sr-only", children: [
            ne(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ y("details", { className: "group", children: [
            /* @__PURE__ */ y("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: ne(t.name) }),
              /* @__PURE__ */ y("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ y("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ y("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ u(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${n.preview}`,
                  alt: `Drawing detail on page ${n.page}, ${n.leader} leader`
                }
              ),
              /* @__PURE__ */ y("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                ne(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = kv(t);
        return /* @__PURE__ */ y(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: ne(t.name) }),
              /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: vv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Lc, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(Lc, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: ne(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Nv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function c4({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: s
}) {
  const o = e.stale_parts ?? [], a = t ? o.filter((d) => t.includes(d)) : o, l = Nv(e), c = e.provisional && n;
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(H, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ y("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: ne(e.name) }),
        l ? /* @__PURE__ */ y("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ y("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ y("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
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
      a.length > 0 ? /* @__PURE__ */ y("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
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
function u4(e) {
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
function d4({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ u("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ u("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ y("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ u(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ y("span", { className: "text-xs leading-4 text-ink", children: [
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
const Mv = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Tv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ge = Ds(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: s, children: o, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ y(
    "button",
    {
      ref: c,
      type: a,
      className: O(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Mv[t],
        Tv[n],
        i && "pl-2.5",
        r && "pr-2.5",
        s
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(H, { name: i }) : null,
        o,
        r ? /* @__PURE__ */ u(H, { name: r }) : null
      ]
    }
  );
});
function Li({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ y(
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
        /* @__PURE__ */ u(H, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const Sv = pe.out;
function gs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const s = st(), o = xe(), a = R([]), [l, c] = V(null), d = e.findIndex((g) => g.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (g) => {
    const w = (g + e.length) % e.length;
    a.current[w]?.focus();
  }, m = (g) => {
    g !== n && (Kt("toggle"), i(g));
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
      children: e.map((g, w) => /* @__PURE__ */ y(
        "button",
        {
          ref: (b) => {
            a.current[w] = b;
          },
          type: "button",
          role: "radio",
          "aria-checked": w === f,
          tabIndex: w === h ? 0 : -1,
          onFocus: () => c(w),
          onClick: () => m(g.value),
          onKeyDown: (b) => {
            if (b.key === "ArrowRight" || b.key === "ArrowDown") p(w + 1);
            else if (b.key === "ArrowLeft" || b.key === "ArrowUp") p(w - 1);
            else if (b.key === "Home") p(0);
            else if (b.key === "End") p(e.length - 1);
            else if (b.key === "Enter" || b.key === " ") m(g.value);
            else return;
            b.preventDefault();
          },
          className: O(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            w === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            w === f ? /* @__PURE__ */ u(
              Q.span,
              {
                layoutId: s,
                "aria-hidden": !0,
                transition: { duration: o ? 0 : Z.settle, ease: Sv },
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
const Cv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Av = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function f4(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function h4({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, s] = V(""), [o, a] = V(null), [l, c] = V(""), [d, f] = V(null), [h, p] = V(null), m = e.filter((P) => P.state !== "open"), g = e.find((P) => P.state === "open"), [w, b] = V(g?.id);
  if (g && w !== g.id && (b(g.id), s(""), f(null)), !g) return null;
  const N = o ?? g.unit, v = h === g.id || !!i, k = async (P) => {
    if (!(!t || v)) {
      p(g.id), f(null);
      try {
        await t(g, P);
      } catch (S) {
        f(S instanceof Error ? S.message : String(S));
      } finally {
        p(null);
      }
    }
  }, E = (P) => {
    P.preventDefault(), r.trim() && k({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ y("section", { "aria-label": `Size needed: ${ne(g.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((P) => /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: ne(P.name) }),
      /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ y("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "text-label truncate text-ink", children: ne(g.name) }),
        /* @__PURE__ */ y("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ y("span", { className: "text-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${ne(g.name)}`,
              disabled: v,
              onClick: () => {
                k({ skip: !0 });
              },
              className: "text-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
          g.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${g.diagram}`, alt: `Where to measure ${ne(g.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ y(X, { children: [
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ y("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${ne(g.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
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
              /* @__PURE__ */ u(gs, { label: "Unit", options: Cv, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(gs, { label: "Measured with", options: Av, value: l, onValueChange: c }),
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ge, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ y("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ y(ge, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                k({ guess: !0 });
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
function xs(e, t) {
  const { piece: n, body: i } = t.userData;
  return e.bodies ? e.bodies.indexOf(i ?? -1) : n ? e.pieces.indexOf(n.index) : -1;
}
function uh(e, t, n, i = new ci()) {
  if ("axis" in e) {
    const r = new I(...e.origin);
    return i.makeRotationAxis(new I(...e.axis), (e.positions[t] - e.at) * Math.PI / 180), i.setPosition(r.clone().sub(r.clone().applyMatrix4(i)));
  }
  return i.fromArray([...e.matrices[n][t], 0, 0, 0, 1]).transpose();
}
function Pv(e, t) {
  const n = new ci();
  for (const i of e.children) {
    if (!i.userData.piece && i.userData.body === void 0) continue;
    const r = t ? xs(t.track, i) : -1;
    t && r >= 0 ? uh(t.track, t.frame, r, n) : n.identity(), n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Ur(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function Ev(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Ur) ? "mm" : "°";
}
function Dv(e, t, n, i, r, s, o) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Ur(a)) {
    const l = a[0], c = a[a.length - 1], d = new I(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new Gt((f.x - h.x) * s / 2, (h.y - f.y) * o / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new Gt(Math.min(260, s * 0.45), 0);
}
function Lv(e, t) {
  const n = e.positions.length - 1, i = Math.max(0, e.positions.indexOf(e.at));
  let r = null;
  const s = "matrices" in e ? e.matrices.length : 1;
  for (let o = 0; o < s; o++) {
    const l = t.children.filter((p) => "axis" in e ? xs(e, p) >= 0 : xs(e, p) === o).flatMap((p) => {
      const m = p.geometry.getAttribute("position"), g = Math.ceil(m.count / 4e3);
      return Array.from({ length: Math.ceil(m.count / g) }, (w, b) => new I().fromBufferAttribute(m, b * g));
    });
    if (!l.length) continue;
    const c = l.reduce((p, m) => p.add(m), new I()).divideScalar(l.length), d = new I();
    if ("axis" in e) {
      const p = new I(...e.axis).normalize(), m = new I(...e.origin), g = (v) => v.clone().sub(m).addScaledVector(p, -v.clone().sub(m).dot(p)), w = Math.max(...l.map((v) => g(v).length()));
      let b = g(c);
      b.length() < w * 0.05 && (b = g(l.reduce((v, k) => g(k).length() > g(v).length() ? k : v)));
      const N = l.map((v) => v.clone().sub(m).dot(p));
      d.copy(m).addScaledVector(p, (Math.min(...N) + Math.max(...N)) / 2).addScaledVector(b.normalize(), w * 1.12);
    } else {
      const p = e.matrices[o], m = p[i === n ? 0 : n], g = new I(m[3] - p[i][3], m[7] - p[i][7], m[11] - p[i][11]);
      Ur(p) && g.length() ? (g.normalize(), d.copy(c).addScaledVector(g, Math.max(...l.map((w) => w.clone().sub(c).dot(g))) * 1.1)) : d.copy(l.reduce((w, b) => b.distanceTo(c) > w.distanceTo(c) ? b : w)).sub(c).multiplyScalar(1.05).add(c);
    }
    const f = e.positions.map((p, m) => d.clone().applyMatrix4(uh(e, m, o))), h = f.reduce((p, m, g) => g ? p + m.distanceTo(f[g - 1]) : 0, 0);
    (!r || h > r.far) && (r = { path: f, far: h });
  }
  return r && r.far > 1e-3 ? r.path : [];
}
function Rv(e, t, n, i) {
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
const Vv = (e) => "matrices" in e && e.matrices.every(Ur);
function Fv({ ref: e, track: t, frame: n, path: i, onSeek: r }) {
  const s = R({ handle: null, tag: null }), o = R(null), [a, l] = V(!1), c = () => {
    o.current = null, l(!1);
  }, d = (g) => (w) => {
    s.current[g] = w, typeof e == "function" ? e(s.current) : e && (e.current = s.current);
  }, f = Vv(t), h = Ev(t), p = t.positions[n] !== t.at, m = Number(t.positions[n].toFixed(h === "mm" ? 1 : 0));
  return /* @__PURE__ */ y(X, { children: [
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
          const w = i()[n], b = g.currentTarget.offsetParent?.getBoundingClientRect();
          !w || !b || (g.currentTarget.setPointerCapture(g.pointerId), o.current = { id: g.pointerId, dx: w.x - (g.clientX - b.left), dy: w.y - (g.clientY - b.top), frame: n }, l(!0));
        },
        onPointerMove: (g) => {
          g.stopPropagation();
          const w = o.current, b = g.currentTarget.offsetParent?.getBoundingClientRect();
          if (!w || w.id !== g.pointerId || !b) return;
          const N = Rv(i(), w.frame, g.clientX - b.left + w.dx, g.clientY - b.top + w.dy);
          N !== w.frame && (w.frame = N, r(N));
        },
        onPointerUp: (g) => {
          g.stopPropagation(), c();
        },
        onLostPointerCapture: c,
        onPointerCancel: c,
        children: /* @__PURE__ */ u("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ u("path", { d: f ? "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" : "M2.6 12.6C5.6 7.2 14.4 7.2 17.4 12.6M2.2 8.6L2.6 12.6L6.5 12M17.8 8.6L17.4 12.6L13.5 12" }) })
      }
    ),
    /* @__PURE__ */ y(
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
const Pa = 5e3, Mo = 1e4, To = /* @__PURE__ */ new WeakMap();
function Ea(e) {
  if (To.has(e)) return To.get(e);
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
  return To.set(e, n), n;
}
function Sr(e, t) {
  const n = e.getAttribute("position"), i = e.index, r = new Float32Array(t.length * 9);
  return t.forEach((s, o) => {
    for (let a = 0; a < 3; a++) {
      const l = i.getX(s * 3 + a);
      r.set([n.getX(l), n.getY(l), n.getZ(l)], o * 9 + a * 3);
    }
  }), r;
}
const Ge = (e, t) => new I(e[t * 3], e[t * 3 + 1], e[t * 3 + 2]);
function dh(e) {
  const t = e.length, n = e.reduce((m, g) => m + g[0], 0) / t, i = e.reduce((m, g) => m + g[1], 0) / t;
  let [r, s, o, a, l] = [0, 0, 0, 0, 0];
  for (const [m, g] of e) {
    const [w, b] = [m - n, g - i], N = w * w + b * b;
    r += w * w, s += w * b, o += b * b, a += w * N, l += b * N;
  }
  const c = r * o - s * s;
  if (c < 1e-9 * (r + o) ** 2) return null;
  const [d, f] = [(a * o - l * s) / c / 2, (l * r - a * s) / c / 2], h = Math.sqrt(d * d + f * f + (r + o) / t), p = Math.max(...e.map(([m, g]) => Math.abs(Math.hypot(m - n - d, g - i - f) - h)));
  return { x: d + n, y: f + i, r: h, off: p };
}
function Iv(e) {
  const t = e.length / 9;
  if (t > Pa) return null;
  const n = [];
  let i = 0;
  const r = [];
  for (let k = 0; k < t; k++) {
    const [E, P, S] = [Ge(e, k * 3), Ge(e, k * 3 + 1), Ge(e, k * 3 + 2)], T = P.sub(E).cross(S.sub(E));
    r.push(T.length()), i = Math.max(i, r[k]), n.push(T.normalize());
  }
  const s = n.filter((k, E) => r[E] > i * 1e-3);
  let o = new I();
  for (const k of s) {
    const E = new I().crossVectors(s[0], k);
    E.lengthSq() > o.lengthSq() && (o = E);
  }
  if (o.length() < 0.05 || (o.normalize(), [o.x, o.y, o.z].find((k) => Math.abs(k) > 1e-3) < 0 && o.negate(), s.some((k) => Math.abs(k.dot(o)) > 4e-3))) return null;
  const l = new I().crossVectors(o, Math.abs(o.z) < 0.9 ? new I(0, 0, 1) : new I(1, 0, 0)).normalize(), c = new I().crossVectors(o, l), d = [];
  let [f, h] = [1 / 0, -1 / 0];
  for (let k = 0; k < t * 3; k++) {
    const E = Ge(e, k);
    d.push([E.dot(l), E.dot(c)]), f = Math.min(f, E.dot(o)), h = Math.max(h, E.dot(o));
  }
  const p = dh(d);
  if (!p || p.off > 5e-3 + p.r * 5e-4) return null;
  const m = [...new Set(d.map(([k, E]) => Math.round(Math.atan2(E - p.y, k - p.x) * 18e3 / Math.PI) / 100))].sort((k, E) => k - E);
  if (m.length < 4) return null;
  const g = m.map((k, E) => (m[(E + 1) % m.length] - k + 360) % 360 || 360).sort((k, E) => E - k), w = g[0] < 60 && g[0] < g[1] * 1.8, b = Ge(e, 0).add(Ge(e, 1)).add(Ge(e, 2)).divideScalar(3), N = l.clone().multiplyScalar(p.x).addScaledVector(c, p.y), v = b.sub(N);
  return v.addScaledVector(o, -v.dot(o)), { axis: o, foot: N, radius: p.r, hollow: n[0].dot(v) < 0, lo: f, hi: h, turn: w ? 360 : 360 - g[0], step: w ? g[0] : g[1] };
}
function wi(e, t, n) {
  return t.round.has(n) || t.round.set(n, t.faces[n].length > Pa ? null : Iv(Sr(e, t.faces[n]))), t.round.get(n);
}
const fh = (e, t) => e.hollow === t.hollow && Math.abs(e.radius - t.radius) < 0.01 && Math.abs(e.axis.dot(t.axis)) > 0.99999 && e.foot.distanceTo(t.foot) < 0.01, Ze = (e) => [e.x, e.y, e.z], mt = (e) => `${Math.round(e.x * Mo)},${Math.round(e.y * Mo)},${Math.round(e.z * Mo)}`;
function $v(e) {
  const t = /* @__PURE__ */ new Map();
  for (let n = 0; n < e.length / 9; n++) {
    const i = [Ge(e, n * 3), Ge(e, n * 3 + 1), Ge(e, n * 3 + 2)];
    for (let r = 0; r < 3; r++) {
      const s = [i[r], i[(r + 1) % 3]], [o, a] = s.map(mt);
      if (o === a) continue;
      const l = o < a ? `${o}|${a}` : `${a}|${o}`, c = t.get(l);
      c ? c.times++ : t.set(l, { line: s, times: 1 });
    }
  }
  return [...t.values()].filter((n) => n.times === 1).map((n) => n.line);
}
function Ov([e, t], n) {
  const i = t.clone().sub(e), r = Math.max(0, Math.min(1, n.clone().sub(e).dot(i) / (i.lengthSq() || 1)));
  return e.clone().addScaledVector(i, r);
}
function zv(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const h of e) for (const p of h) n.set(mt(p), [...n.get(mt(p)) ?? [], h]);
  const i = (h, p) => {
    const m = (n.get(mt(h)) ?? []).filter((b) => b !== p);
    if (m.length !== 1) return null;
    const [g, w] = m[0];
    return mt(g) === mt(h) ? [g, w] : [w, g];
  }, r = ([h, p]) => p.clone().sub(h).normalize(), s = (h, p) => Math.acos(Math.max(-1, Math.min(1, r(h).dot(r(p))))) * 180 / Math.PI, o = ([h, p]) => h.distanceTo(p), a = ([h, p]) => [p, h], l = [t, a(t)].some((h) => {
    const p = i(h[1], t);
    return !!p && s(h, p) > 0.3 && s(h, p) < 25 && o(p) < o(h) * 3 && o(h) < o(p) * 3;
  }), c = (h) => {
    const p = [];
    let m = t, g = h;
    for (let w = 0; w < e.length; w++) {
      const b = (n.get(mt(g[1])) ?? []).filter((k) => k !== m), N = i(g[1], m);
      if (!N || b[0] === t) break;
      const v = s(g, N);
      if (l ? v > 25 || o(N) > o(g) * 3 : v > 0.5) break;
      p.push(N[1]), m = b[0], g = N;
    }
    return p;
  }, d = c(t);
  return { points: l && d.length > 0 && mt(d[d.length - 1]) === mt(t[0]) ? [t[0], t[1], ...d] : [...c(a(t)).reverse(), t[0], t[1], ...d], curved: l };
}
const Yn = (e) => new Float32Array(e.length > 1 ? e.slice(1).flatMap((t, n) => [...Ze(e[n]), ...Ze(t), ...Ze(t)]) : [0, 1, 2].flatMap(() => Ze(e[0]))), Rc = (e) => e[0].distanceTo(e[e.length - 1]);
function Da(e, t, n, i, r, s = "part") {
  const { geometry: o } = e, { piece: a, body: l } = e.userData;
  e.updateMatrix();
  const c = { at: Ze(n.clone().applyMatrix4(e.matrix)), normal: Ze(i.clone().transformDirection(e.matrix)), piece: a?.index ?? l ?? -1, slack: 0, on: s }, d = (b) => Ze(b.clone().applyMatrix4(e.matrix)), f = () => ({ feature: { ...c, kind: "spot" }, mesh: e, shape: Yn([n]) }), h = Ea(o);
  if (!h) return f();
  const p = h.of[t];
  if (p === void 0 || h.faces[p].length > Pa) return f();
  const m = Sr(o, h.faces[p]);
  if (r > 0) {
    let b = null;
    h.border.has(p) || h.border.set(p, $v(m));
    const N = h.border.get(p);
    for (const v of N) {
      const k = Ov(v, n).distanceTo(n);
      k <= r && (!b || k < b.far) && (b = { line: v, far: k });
    }
    if (b) {
      const { points: v, curved: k } = zv(N, b.line), E = [v[0], v[v.length - 1]].find((q) => q.distanceTo(n) <= r), P = mt(v[0]) === mt(v[v.length - 1]);
      if (E && !P && Rc(v) > r * 3)
        return { feature: { ...c, kind: "corner", at: d(E) }, mesh: e, shape: Yn([E]) };
      if (!k) return { feature: { ...c, kind: "edge", length: Rc(v) }, mesh: e, shape: Yn(v) };
      const [S, T, C] = [v[0], v[Math.floor(v.length / 3)], v[Math.floor(v.length * 2 / 3)]], M = T.clone().sub(S).cross(C.clone().sub(S)).normalize(), z = T.clone().sub(S).normalize(), G = new I().crossVectors(M, z), j = M.lengthSq() ? dh(v.map((q) => [q.dot(z), q.dot(G)])) : null, ee = v.every((q) => Math.abs(q.clone().sub(S).dot(M)) < 0.01), W = Math.max(...v.slice(1).map((q, B) => q.distanceTo(v[B]))), le = v.slice(1).reduce((q, B, $) => q + B.distanceTo(v[$]), 0);
      if (j && ee && j.off < 5e-3 + j.r * 5e-4) {
        const q = z.clone().multiplyScalar(j.x).addScaledVector(G, j.y).addScaledVector(M, S.dot(M)), B = j.r - Math.sqrt(Math.max(0, j.r ** 2 - (W / 2) ** 2));
        return {
          feature: { ...c, kind: P ? "rim" : "arc", across: j.r * 2, axis: Ze(M.transformDirection(e.matrix)), center: d(q), slack: B },
          mesh: e,
          shape: Yn(v)
        };
      }
      return { feature: { ...c, kind: "arc", length: le, slack: W / 8 }, mesh: e, shape: Yn(v) };
    }
  }
  const g = wi(o, h, p);
  if (g) {
    const b = h.faces.flatMap((P, S) => {
      const T = wi(o, h, S);
      return T && fh(g, T) && T.lo < g.hi - 0.01 && T.hi > g.lo + 0.01 ? [{ i: S, other: T }] : [];
    }), v = Math.min(360, b.reduce((P, S) => P + S.other.turn, 0)) > 350, [k, E] = [Math.min(...b.map((P) => P.other.lo)), Math.max(...b.map((P) => P.other.hi))];
    return {
      feature: {
        ...c,
        kind: g.hollow ? v ? "hole" : "groove" : v ? "post" : "round",
        across: g.radius * 2,
        length: E - k,
        axis: Ze(g.axis.clone().transformDirection(e.matrix)),
        center: d(g.foot.clone().addScaledVector(g.axis, (k + E) / 2)),
        slack: g.radius * (1 - Math.cos(g.step * Math.PI / 360))
      },
      mesh: e,
      shape: b.length > 1 ? Sr(o, b.flatMap((P) => h.faces[P.i])) : m
    };
  }
  let w = !0;
  for (let b = 0; w && b < m.length / 3; b++) w = Math.abs(Ge(m, b).sub(n).dot(i)) < 5e-3;
  return { feature: { ...c, kind: w ? "face" : "curved", slack: w ? 0 : 0.1 }, mesh: e, shape: m };
}
function Bv(e, t) {
  let n = null;
  for (const o of t) {
    const a = Ea(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    o.updateMatrix();
    const l = e.clone().applyMatrix4(o.matrix.clone().invert());
    a.faces.forEach((c, d) => {
      const f = wi(o.geometry, a, d);
      if (!f?.hollow) return;
      const h = l.direction.dot(f.axis);
      if (Math.abs(h) < 0.05) return;
      const p = h < 0 ? f.hi : f.lo, m = (p - l.origin.dot(f.axis)) / h;
      if (m <= 0 || n && m >= n.far) return;
      l.at(m, new I()).sub(f.foot).addScaledVector(f.axis, -p).length() < f.radius && (n = { mesh: o, triangle: c[0], far: m });
    });
  }
  const i = n;
  if (!i) return null;
  const r = e.at(i.far, new I()).applyMatrix4(i.mesh.matrix.clone().invert()), s = Da(i.mesh, i.triangle, r, new I(0, 0, 1), 0);
  return s.feature.kind === "hole" ? { found: { ...s, feature: { ...s.feature, normal: Ze(e.direction.clone().negate()) } }, far: i.far } : null;
}
function jv(e, t) {
  const { kind: n, across: i, length: r } = e.feature;
  if (i === void 0 || !["hole", "groove", "post", "round"].includes(n)) return [e];
  const s = [];
  for (const o of t) {
    const a = Ea(o.geometry);
    if (!a || a.faces.length > 4e3) continue;
    const l = /* @__PURE__ */ new Set();
    a.faces.forEach((c, d) => {
      const f = l.has(d) ? null : wi(o.geometry, a, d);
      if (!f || Math.abs(f.radius * 2 - i) > 0.01) return;
      const h = Sr(o.geometry, c.slice(0, 1)), p = Ge(h, 0).add(Ge(h, 1)).add(Ge(h, 2)).divideScalar(3), m = Da(o, c[0], p, new I(0, 0, 1), 0);
      a.faces.forEach((w, b) => {
        const N = wi(o.geometry, a, b);
        N && fh(f, N) && N.lo < f.hi - 0.01 && N.hi > f.lo + 0.01 && l.add(b);
      });
      const g = Math.max(m.feature.length, r) < Math.min(m.feature.length, r) * 1.5;
      m.feature.kind === n && g && s.push(m);
    });
  }
  return s.length ? s : [e];
}
const _v = new I(), Wv = new I();
function Uv(e, t, n, i) {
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
function Vc(e, t, n) {
  const i = n.getNormal(new I());
  if (!i.lengthSq()) return null;
  const [r, s] = [_v.copy(e).sub(n.a).dot(i), Wv.copy(t).sub(n.a).dot(i)];
  if (r * s > 0 || r === s) return null;
  const o = e.clone().lerp(t, r / (r - s));
  return n.containsPoint(o) ? o : null;
}
function Hv(e, t, n) {
  const [i, r] = [[e.a, e.b, e.c], [t.a, t.b, t.c]];
  let s = null;
  const o = (l, c) => {
    const d = l.distanceTo(c);
    d < (s?.far ?? n) && (s = { far: d, from: l.clone(), to: c.clone() });
  };
  for (let l = 0; l < 3; l++) {
    for (let f = 0; f < 3; f++) o(...Uv(i[l], i[(l + 1) % 3], r[f], r[(f + 1) % 3]));
    const [c, d] = [Vc(i[l], i[(l + 1) % 3], t), Vc(r[l], r[(l + 1) % 3], e)];
    c && o(c, c), d && o(d, d);
  }
  const a = (l) => l.getArea() < 1e-9;
  if (!a(t)) for (const l of i) o(l, t.closestPointToPoint(l, new I()));
  if (!a(e)) for (const l of r) o(e.closestPointToPoint(l, new I()), l);
  return s;
}
function Fc(e, t) {
  return Array.from({ length: e.length / 9 }, (n, i) => {
    const [r, s, o] = [0, 1, 2].map((c) => Ge(e, i * 3 + c).applyMatrix4(t)), a = r.clone().min(s).min(o), l = r.clone().max(s).max(o);
    return { tri: new Pu(r, s, o), lo: Ze(a), hi: Ze(l) };
  });
}
const Ic = (e, t) => {
  let n = 0;
  for (let i = 0; i < 3; i++) n += Math.max(0, e.lo[i] - t.hi[i], t.lo[i] - e.hi[i]) ** 2;
  return n;
};
function Gv(e, t) {
  e.mesh.updateMatrix(), t.mesh.updateMatrix();
  const [n, i] = [Fc(e.shape, e.mesh.matrix), Fc(t.shape, t.mesh.matrix)], r = {
    tri: i[0].tri,
    lo: [0, 1, 2].map((a) => Math.min(...i.map((l) => l.lo[a]))),
    hi: [0, 1, 2].map((a) => Math.max(...i.map((l) => l.hi[a])))
  }, s = n.map((a) => ({ a, far: Ic(a, r) })).sort((a, l) => a.far - l.far);
  let o = { far: 1 / 0, from: n[0].tri.a, to: i[0].tri.a };
  for (const { a, far: l } of s) {
    if (l >= o.far ** 2) break;
    for (const c of i)
      Ic(a, c) >= o.far ** 2 || (o = Hv(a.tri, c.tri, o.far) ?? o);
  }
  return { mm: o.far, from: Ze(o.from), to: Ze(o.to) };
}
function qv(e, t, n = !1) {
  if (!t) return { first: e.feature };
  const [i, r] = [e.feature, t.feature], s = new I(...i.at).distanceTo(new I(...r.at)), o = e.mesh === t.mesh && e.shape.length === t.shape.length && e.shape.every((c, d) => c === t.shape[d]), a = o ? { mm: s, from: i.at, to: r.at } : Gv(e, t), l = { first: i, second: r, spots: s, gap: { ...a, about: !o && i.slack + r.slack > 0.02 }, moved: n && i.piece !== r.piece };
  if (i.axis && r.axis && i.center && r.center && !o) {
    const c = new I(...i.axis);
    if (Math.abs(c.dot(new I(...r.axis))) > 0.9999) {
      const d = new I(...r.center).sub(new I(...i.center));
      l.centers = d.addScaledVector(c, -d.dot(c)).length();
    }
  }
  return l;
}
function $c(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Kv(e, t, n) {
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
    const [g, w] = m.map(([N, v]) => ({ clientX: N * innerWidth, clientY: v * innerHeight }));
    if (p) {
      if (![g, w].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      o = s = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = $c(g, w);
    a && !p && l(a, b), a = b;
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
    const m = $c(p[0], p[1]);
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
class Xv extends Fp {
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
const Yv = pe.out;
function Hr({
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
  const [p, m] = V(!1), [g, w] = V(""), [b, N] = V(), v = R(null), k = R(null), E = R(null), P = st(), S = R(f);
  S.current = f, _(() => {
    S.current?.(p), p || w("");
  }, [p]);
  const T = g.trim().toLowerCase(), C = T ? t.filter((M) => typeof M.label == "string" && M.label.toLowerCase().includes(T)) : t;
  return Qe(() => {
    if (!p || !l) return;
    const M = E.current?.getBoundingClientRect();
    M && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - M.top + 4 } : { top: M.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - M.right } : { left: M.left }
    });
  }, [p, l, n, i]), _(() => {
    if (!p) return;
    const M = (G) => {
      const j = G.target;
      !v.current?.contains(j) && !k.current?.contains(j) && m(!1);
    }, z = (G) => {
      G.key === "Escape" && (m(!1), E.current?.focus());
    };
    return document.addEventListener("pointerdown", M), document.addEventListener("keydown", z), () => {
      document.removeEventListener("pointerdown", M), document.removeEventListener("keydown", z);
    };
  }, [p]), /* @__PURE__ */ y("div", { ref: v, className: O("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: E,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": P,
        disabled: c,
        onClick: (M) => {
          M.preventDefault(), M.stopPropagation(), m((z) => !z);
        },
        onKeyDown: (M) => {
          M.stopPropagation(), M.key === "Escape" && m(!1);
        },
        className: O(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (o ? "rounded-full" : "size-5"),
          !o && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: o ? o(p) : /* @__PURE__ */ u(H, { name: "dots" })
      }
    ),
    gh(
      l,
      /* @__PURE__ */ u(Be, { children: p ? /* @__PURE__ */ y(
        mh,
        {
          id: P,
          ref: k,
          style: l ? b ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: O(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            s
          ),
          children: [
            h ? /* @__PURE__ */ y("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(H, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: Qv,
                  value: g,
                  onChange: (M) => w(M.target.value),
                  onKeyDown: (M) => {
                    M.key === "Enter" && C[0] && (C[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && C.length === 0 ? /* @__PURE__ */ u("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              ph,
              {
                items: C,
                onPick: (M) => {
                  M.onSelect(), M.keepOpen || m(!1);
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
function hh() {
  const [e, t] = V(null), [n, i] = V(), r = R(null), s = st();
  Qe(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), _(() => {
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
  }, a = gh(
    !0,
    /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(
      mh,
      {
        id: s,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          ph,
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
function ph({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(X, { children: e.map((i, r) => /* @__PURE__ */ y(Es, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ y(X, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
    ] }) : null,
    /* @__PURE__ */ y(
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
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u(H, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u(H, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function mh({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const s = s1();
  return /* @__PURE__ */ u(
    Q.div,
    {
      id: e,
      ref: t,
      role: s ? "menu" : "presentation",
      "aria-hidden": s ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Z.tick, ease: Yv },
      style: n,
      className: i,
      children: r
    }
  );
}
function Qv(e) {
  e?.focus({ preventScroll: !0 });
}
function gh(e, t) {
  return e && typeof document < "u" ? Vu(t, document.body) : t;
}
const _e = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, xh = Object.keys(_e);
function An(e, t, n, i) {
  const r = Array.from({ length: 9 }, (s, o) => {
    const a = o % 3 - 1, l = 1 - Math.floor(o / 3), c = _e[e].map((f, h) => f + a * n[h] + l * i[h]), d = xh.filter((f) => _e[f].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: d, center: o === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Zv = [
  An("Front", "rotateY(0deg)", _e.Right, _e.Top),
  An("Right", "rotateY(90deg)", _e.Back, _e.Top),
  An("Back", "rotateY(180deg)", _e.Left, _e.Top),
  An("Left", "rotateY(-90deg)", _e.Front, _e.Top),
  An("Top", "rotateX(90deg)", _e.Right, _e.Back),
  An("Bottom", "rotateX(-90deg)", _e.Right, _e.Front)
];
function Jv(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function e2({ onSave: e, onClose: t }) {
  const [n, i] = V(""), [r, s] = V(!1), [o, a] = V(null);
  return /* @__PURE__ */ y(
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
            ref: t2,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        o ? /* @__PURE__ */ u("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: o }) : null,
        /* @__PURE__ */ y("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ u(ge, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ u(ge, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const t2 = (e) => e?.focus({ preventScroll: !0 });
function n2({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: s, onRemove: o }) {
  const [a, l] = V(""), [c, d] = V(!1), f = n.find((h) => h.name === i);
  return /* @__PURE__ */ y(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Zv.map(({ name: h, rotation: p, cells: m }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${p} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: m.map(({ label: g, direction: w, center: b }) => /* @__PURE__ */ u(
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
                children: b && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              g
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ y("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            Hr,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(H, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64 overflow-y-auto!",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === f, onSelect: () => r?.(h) })),
                ...s ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => d(!0) }] : [],
                ...f && o ? [{ label: `Remove ${f.name}`, onSelect: () => {
                  o(f.name);
                } }] : [],
                ...xh.map((h, p) => ({ label: h, separated: p === 0 && (n.length > 0 || !!s), onSelect: () => t(_e[h]) }))
              ]
            }
          )
        ] }),
        c && s ? /* @__PURE__ */ u(e2, { onSave: s, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const yh = (e, t) => Math.min(e / 5, t / 110);
function i2(e, t, n) {
  const i = e.diameter / 2, r = yh(i, n);
  return [-1, 1].map((s) => {
    const o = new I().setComponent(e.axis, s), a = new Ae(
      new pp(i - r / 2, i + r / 2, 96),
      new Ue({
        toneMapped: !1,
        color: 1517367,
        side: kn,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(o, e.depth / 2), a.quaternion.setFromUnitVectors(new I(0, 0, 1), o), a;
  });
}
function r2(e, t, n, i) {
  const r = e.filter(({ axis: s, center: o, depth: a, diameter: l }) => {
    const c = t.clone().sub(new I(...o)), d = Math.abs(c.getComponent(s)), f = c.setComponent(s, 0), h = l / 2, p = yh(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(s)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const o2 = 5088255, ys = () => yn() ? 7189503 : 2847945, bs = 9226495, Oc = 1.5, on = Math.PI / 180, s2 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function a2({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new ki(t / 2, 24, 16);
  if (e === "cylinder") return new mp(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [s, o, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[s, -a], [o, -a], [o, a], [s, a], [s, -a]].map(([c, d]) => new Gt(c, d));
    return new gp(l, 40).rotateX(Math.PI / 2);
  }
  return new Eu(t, n, i);
}
function bh(e) {
  let t = [new I()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (s, o) => r.clone().addScaledVector(new I(...i), o)));
  return t;
}
function ws(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new Me(), r = new Me(), s = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, o = new Ue({ color: o2, opacity: n, ...s }), a = new qt({ color: t ? bs : ys(), linewidth: Oc, ...s }), l = new qt({ color: t ? bs : ys(), linewidth: Oc, ...s, opacity: 0.4 }), { motion: c } = e, d = new Me();
  if (c?.kind === "hinge") {
    const f = new Fo().setFromAxisAngle(new I(...s2[c.axis]), c.angle * on), h = new I(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], p = new ci().makeRotationFromEuler(new Ha(f.rotate[0] * on, f.rotate[1] * on, f.rotate[2] * on, "XYZ")).multiply(new ci().makeRotationFromEuler(new Ha(h[0] * on, h[1] * on, h[2] * on))).setPosition(...f.at), m = a2(f).applyMatrix4(p), g = new xn().fromEdgesGeometry(new Dr(m, 25));
    for (const w of bh(f)) {
      const b = new Ae(m, o), N = new xt(g, a);
      if (b.position.copy(w), N.position.copy(w), b.renderOrder = 3, N.renderOrder = 4, r.add(b, N), c?.moves.includes(f.label)) {
        const v = new xt(g, l);
        v.position.copy(w), v.renderOrder = 4, d.add(v);
      }
    }
  }
  return i.add(r, d), i;
}
function vs(e) {
  return e.updateWorldMatrix(!0, !0), new It().setFromObject(e.children[0]);
}
function l2(e) {
  e.traverse((t) => {
    t instanceof xt && t.material.color.getHex() !== bs && t.material.color.setHex(ys());
  });
}
function c2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((o) => bh(o).map((a) => a.add(new I(...o.at)))), s = i.length === 1 ? r.length : 1;
    return { text: s > 1 ? `${n} × ${s}` : n, count: s, point: r.reduce((o, a) => o.add(a), new I()).divideScalar(r.length) };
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
}, ks = [ze.part, 15131096, 5212803, 9202334, 5991296, 12159594], Cr = () => yn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: ze.stage, gridMinor: ze.gridMinor, gridMajor: ze.gridMajor, gridBorder: ze.gridBorder }, u2 = { fail: 0.4, warn: 0.38 }, d2 = 0.62, f2 = 25, wh = (e, t) => e === "fail" ? t.fail : t.warn, qi = (e, t) => {
  const n = new Nn();
  return n.setAttribute("position", new Mn(new Float32Array(e), 3)), new ui(n, t);
};
function h2([e, t], n = 10) {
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
  ], f = Cr(), h = new Me();
  return h.add(
    qi(a, new Ht({ color: f.gridMinor, toneMapped: !1 })),
    qi(l, new Ht({ color: f.gridMajor, toneMapped: !1 })),
    qi(d, new Ht({ color: f.gridBorder, toneMapped: !1 })),
    qi(c, new Ht({ color: ze.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function p2(e) {
  const t = new Me(), n = new Ue({ color: Cr().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, s, o] of e) {
    const a = new Ae(new Lr(s - i, o - r), n);
    a.position.set((i + s) / 2, (r + o) / 2, -0.05), t.add(a);
  }
  return t;
}
const Ki = 1.2;
function m2(e) {
  const t = new Ae(
    new Eu(1, Ki, Ki),
    new Ue({ color: ze.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Ki * 2, Ki / 2), t;
}
const vh = (e) => {
  const t = e.getSize(new I());
  return Math.max(t.x, t.y, t.z) || 10;
}, zc = [0.8, 0.64];
function Gr(e, t, n) {
  const i = n.getCenter(new I()), r = vh(n);
  e.up.set(0, 0, 1), e.position.copy(i).add(new I(0.7, -0.75, 0.6)), e.lookAt(i), e.updateMatrixWorld();
  const s = Math.tan(e.fov * Math.PI / 180 / 2), o = new I().setFromMatrixColumn(e.matrixWorld, 0), a = new I().setFromMatrixColumn(e.matrixWorld, 1), l = new I().setFromMatrixColumn(e.matrixWorld, 2);
  let c = r / 2;
  const d = new I();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(i);
    const h = d.dot(l);
    c = Math.max(
      c,
      h + Math.abs(d.dot(o)) / (s * e.aspect * zc[0]),
      h + Math.abs(d.dot(a)) / (s * zc[1])
    );
  }
  e.position.copy(i).addScaledVector(l, c), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function g2(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function kh(e, t, n) {
  const i = vh(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Nh(e, t) {
  return e.updateMatrixWorld(), new vp().setFromProjectionMatrix(
    new ci().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const x2 = /^color-([0-9a-f]{6})-/, y2 = /^piece-\d+-1$/, b2 = /^hardware-(brass|steel|rubber|bulb)$/, La = (e) => b2.test(e), gt = (e) => e === "context" || La(e);
function Mh(e) {
  const t = x2.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const w2 = /^body-\d+-(\d+)$/, Ns = (e) => e.userData.color;
function v2(e) {
  const t = e.filter(({ paint: o }) => !gt(o)), n = /* @__PURE__ */ new Map(), i = ({ part: o, index: a }) => o || `#${a}`, r = t.flatMap(({ piece: o }) => o ?? []).sort((o, a) => o.index - a.index);
  for (const o of r) n.has(i(o)) || n.set(i(o), n.size);
  const s = t.some(({ paint: o }) => Mh(o) !== null);
  return e.map(({ paint: o, piece: a }) => {
    if (s || o === "text" || gt(o)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % ks.length : a.index % 2;
    const l = w2.exec(o);
    return l ? Number(l[1]) % ks.length : null;
  });
}
const k2 = 1.15, N2 = (e) => new xn().fromEdgesGeometry(new Dr(e, f2)), Th = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, kp).l < 0.2, M2 = 0.42;
function Ms(e, t = M2) {
  const n = new gn(e);
  return Th(n) ? n.lerp(new gn(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function T2(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), s = v2(r), o = new Me(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const p = new Du({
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
      a.has(h) || a.set(h, N2(h)), m.add(new xt(a.get(h), new qt({ color: w, linewidth: k2, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (La(d)) {
      const w = d === "hardware-bulb", b = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : w ? n.bulb : n.steel;
      p.color.setHex(b), p.roughness = d === "hardware-rubber" ? 0.8 : 0.45, w ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, g(Ms(b));
      const N = new Ae(
        h,
        new Ue({ color: b, transparent: !0, opacity: 0.35, depthFunc: xp, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      N.renderOrder = 2, m.add(N);
    } else if (d === "context")
      p.color.setHex(n.context), p.transparent = !0, p.opacity = S2, p.side = kn;
    else {
      const w = s[l], b = Mh(d) ?? (d === "text" ? n.text : y2.test(d) ? n.pieceAlt : w !== null ? ks[w] : n.part);
      m.userData.color = b, p.color.setHex(b), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || g(Ms(b));
    }
  }
  return o;
}
const S2 = 0.9, C2 = 0.16;
function Bc(e, t) {
  for (const n of Vi(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? C2 : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const Ri = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function A2(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of Ri(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function P2(e, t) {
  for (const n of Ri(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Sh = (e, t) => Ri(e).filter((n) => n.visible && n.userData.piece.index === t), E2 = 0.06, D2 = 0.25, Xi = 1e-3;
function L2(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new I();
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
const R2 = (e, t) => e.lo[0] < t.hi[0] - Xi && t.lo[0] < e.hi[0] - Xi && e.lo[1] < t.hi[1] - Xi && t.lo[1] < e.hi[1] - Xi, jc = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Ch(e, t, n = [0, 0, 1]) {
  const i = Ri(e), r = new I(...n).normalize(), s = new I().crossVectors(r, Math.abs(r.z) < 0.9 ? new I(0, 0, 1) : new I(1, 0, 0)).normalize(), o = [s, new I().crossVectors(r, s), r], a = L2(i, o), l = [...a.values()], c = [0, 1, 2].map((g) => Math.min(...l.map((w) => w.lo[g]))), d = [0, 1, 2].map((g) => Math.max(...l.map((w) => w.hi[g]))), f = E2 * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([g, w], [b, N]) => w.lo[2] - N.lo[2] || jc(N) - jc(w) || g - b
  ), p = /* @__PURE__ */ new Map();
  for (const [g, w] of h) {
    let b = 0;
    for (const [N, v] of p) {
      const k = a.get(N);
      R2(w, k) && (b = Math.max(b, k.hi[2] + v + f - w.lo[2]));
    }
    p.set(g, b);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const g of i) {
    const w = g.userData.piece.index, b = a.get(w), N = [0, 1].map((v) => ((b.lo[v] + b.hi[v]) / 2 - m[v]) * D2);
    g.position.copy(o[0]).multiplyScalar(N[0]).addScaledVector(o[1], N[1]).addScaledVector(r, p.get(w)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function _c(e, t, n, i) {
  const s = t.intersectObjects(Vi(e).filter((o) => o.visible), !1).find((o) => !i || n.distanceToPoint(o.point) >= 0)?.object.userData.piece;
  return s?.part ? s : null;
}
const V2 = 5592405, F2 = 0.75;
function I2(e, t) {
  for (const n of Ri(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? V2 : 0);
    for (const r of n.children) r instanceof xt && r.material.color.copy(Ms(Ns(n), i ? F2 : void 0));
  }
}
const Vi = (e) => e.children.filter((t) => t.isMesh && !gt(t.name) && t.name !== "target");
function $2(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new It();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new It();
  for (const a of Vi(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new I()), s = new I(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Fo()) : new Fo();
  return e.position.copy(s).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), n.translate(s);
}
function Ar(e, t = !1) {
  const n = new It(), i = new I();
  for (const r of Vi(e)) {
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
const Wc = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: bp
};
function O2(e, t) {
  const n = new Ue({
    ...Wc,
    clippingPlanes: [t],
    side: yp,
    stencilFail: Yr,
    stencilZFail: Yr,
    stencilZPass: Yr
  }), i = new Ue({
    ...Wc,
    clippingPlanes: [t],
    side: wp,
    stencilFail: Qr,
    stencilZFail: Qr,
    stencilZPass: Qr
  });
  return [n, i].map((r) => new Ae(e.geometry, r));
}
function z2(e, t, n, i) {
  const r = new Nn();
  r.setAttribute("position", new Mn(new Float32Array(e), 3));
  const s = new Ue({
    color: wh(t, i),
    transparent: !0,
    opacity: u2[t],
    side: kn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new Ae(r, s);
}
function B2(e, t, n) {
  const i = new Nn();
  i.setAttribute("position", new Mn(new Float32Array(e), 3));
  const r = new ui(
    new Dr(i, 1),
    new Ht({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function j2(e, t, n, i, r) {
  const s = [];
  for (let f = 0; f + 5 < e.length; f += 3) s.push(...e.slice(f, f + 6));
  const o = new Nn();
  o.setAttribute("position", new Mn(new Float32Array(s), 3));
  const a = new Me(), l = new ui(o, new Ht({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new ui(
    o,
    new Ht({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const d = new Ae(new ki(1, 12, 8), new Ue({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
const So = { color: ze.sharp, transparent: !0, depthWrite: !1, toneMapped: !1 };
function _2(e, t, n, i, r = !1) {
  const s = r ? 0.3 : 0.55;
  if (t === "spot" || t === "corner") {
    const l = new Ae(new ki(1, 12, 8), new Ue({ ...So, opacity: r ? 0.6 : 1, depthTest: !1 }));
    return l.position.set(e[0], e[1], e[2]), l.scale.setScalar(n * 0.8), l.renderOrder = 999, l;
  }
  if (t === "edge" || t === "rim" || t === "arc") {
    const l = [];
    for (let d = 0; d < e.length; d += 9) l.push(...e.subarray(d, d + 6));
    const c = new xt(new xn().setPositions(l), new qt({ ...So, opacity: r ? 0.6 : 1, linewidth: 4, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    return c.renderOrder = 4, c;
  }
  const o = new Nn();
  o.setAttribute("position", new Mn(e.slice(), 3));
  const a = new Ae(o, new Ue({ ...So, opacity: s, side: kn, clippingPlanes: [i], polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return a.renderOrder = 4, a;
}
function W2(e, t, n) {
  const i = new Me(), r = (a, l, c, d) => {
    if (!a.length) return;
    const f = new xt(new xn().setPositions(a), new qt({ color: l, linewidth: c, opacity: d, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
    f.renderOrder = 996, i.add(f);
  }, s = [], o = [];
  for (let a = 1; a < e.length; a++)
    (t[a] === "catch" || t[a - 1] === "catch" ? o : s).push(...e[a - 1].toArray(), ...e[a].toArray());
  r(s, yn() ? 10135221 : 4871523, 1.75, 1), r(o, ze.warn, 5, 1);
  for (const a of [0, e.length - 1]) t[a] === "overlap" && i.add(Ra(e[a].toArray(), "fail", n, ze));
  return i;
}
function U2(e, t, n, i) {
  const r = new Me();
  if (e.length === 0) return r;
  const s = new ki(1, 12, 8), o = new Ue({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Ae(s, o);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Nn();
    c.setAttribute("position", new Mn(new Float32Array([...a, ...l]), 3));
    const d = new ui(
      c,
      new Ht({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Ra(e, t, n, i) {
  const r = new Ue({ color: wh(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), s = new Ae(new ki(1, 12, 8), r);
  return s.position.set(e[0], e[1], e[2]), s.scale.setScalar(n), s.renderOrder = 999, s;
}
const H2 = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function we(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), H2(n.material));
  });
}
const G2 = ["x", "y", "z"], q2 = 0.25;
function Ah(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new I());
  for (const r of ["x", "y"]) {
    const s = t[r];
    s !== void 0 && (n.min[r] = i[r] - s / 2, n.max[r] = i[r] + s / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function K2(e, t) {
  const n = [], i = new Pu(), r = new I();
  for (const s of e.children) {
    if (!s.isMesh || gt(s.name) || s.name === "target") continue;
    const { attributes: o, index: a } = s.geometry, l = a?.count ?? o.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(o.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new Nn().setAttribute("position", new Mn(new Float32Array(n), 3)) : null;
}
function X2(e, t, n) {
  const i = [], r = [], s = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Ah(n, e.outline);
    i.push({
      ...s,
      kind: "box",
      axis: "z",
      size: l.getSize(new I()).toArray(),
      at: l.getCenter(new I()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...s, kind: "cylinder", axis: G2[l.axis], size: [c, c, l.depth], at: l.center });
  const o = new Me().add(
    ws({ shapes: i, motion: null }, !1, q2),
    ws({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = K2(t, l);
    if (!d) continue;
    const f = new Ae(d, new Ue({ color: 5088255, opacity: 0.45, side: kn, ...a })), h = new xt(
      new xn().fromEdgesGeometry(new Dr(d)),
      new qt({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const p of [f, h]) p.position.setComponent(l.axis, c * l.travel);
    o.add(f, h);
  }
  return o;
}
const Uc = 2.25;
class Y2 {
  constructor() {
    this.mask = new Np(1, 1, { samples: 4 }), this.flat = new Ue({ color: 16777215 }), this.pieces = new Io(), this.screen = new Io(), this.eye = new Mp(-1, 1, 1, -1, 0, 1), this.ink = new Lu({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new Gt() }, color: { value: new gn() } },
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
    }), this.screen.add(new Ae(new Lr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const s = t.getDrawingBufferSize(new Gt());
    this.mask.setSize(s.x, s.y), this.ink.uniforms.reach.value.set(Uc * t.getPixelRatio() / s.x, Uc * t.getPixelRatio() / s.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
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
const Q2 = 0.42, Z2 = 1.75, J2 = new I(0.4, -0.9, 2.9).normalize();
class ek {
  constructor(t) {
    this.scene = t, this.lamp = new Tp(16777215, Z2), this.ground = new Ae(
      new Lr(1, 1),
      new Sp({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = Q2, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = Cp, t.shadowMap.enabled = !0, t.shadowMap.type = Ap, t.shadowMap.autoUpdate = !1;
    const n = new Pp(t), i = new Ip();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new I()), r = n.getSize(new I()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(J2, r * 3);
    const { shadow: s } = this.lamp;
    Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), s.camera.updateProjectionMatrix(), s.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(yn() ? 0 : 2046556), this.ground.material.opacity = yn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
const Hc = { x: new I(1, 0, 0), y: new I(0, 1, 0), z: new I(0, 0, 1) }, tk = 0.07, nk = 0.32, Gc = 2e-3;
function ik(e, t, n) {
  const i = new gn(e), r = Th(i), s = new Ae(
    new Lr(1, 1),
    new Lu({
      side: kn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new gn(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Ep,
      stencilFail: Zr,
      stencilZFail: Zr,
      stencilZPass: Zr
    })
  );
  return s.renderOrder = t, s.onAfterRender = (o) => o.clearStencil(), s;
}
class rk {
  constructor(t) {
    this.plane = t, this.group = new Me(), this.on = !1, this.away = new Ru(), this.caps = [], this.drawn = [], this.frame = new xt(new xn(), new qt({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const o of t) n.set(Ns(o), [...n.get(Ns(o)) ?? [], o]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, s = 1;
    for (const [o, a] of n) {
      for (const c of a) {
        for (const f of O2(c, this.plane)) this.follow(f, c, r);
        this.follow(new Ae(c.geometry, new Ue({ color: o, opacity: tk, ...i })), c, 3);
        const d = c.children.find((f) => f instanceof xt);
        d && this.follow(new xt(d.geometry, new qt({ color: d.material.color, linewidth: 1, opacity: nk, ...i })), c, 3);
      }
      const l = ik(o, r + 5e-3, s);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= s + o / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = s + o * Math.min(1 - Gc, Math.max(Gc, t.t));
    const a = t.flip ? -this.side : this.side;
    this.plane.normal.copy(Hc[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new I()).length(), c = n.getCenter(new I());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
    const d = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new xn().setPositions(d.flatMap((f, h) => [...f.toArray(), ...d[(h + 1) % 4].toArray()]));
  }
  /** Put the plane where it cuts nothing, without changing the clipping array's length and recompiling shaders (v1:960). */
  park(t) {
    this.on = !1, this.box = null, this.group.visible = !1, this.plane.constant = t;
  }
  /** The cut plane as a rectangle, a little larger than the part. */
  corners() {
    const t = this.box, n = t.getSize(new I()).length() * 0.03, [i, r] = ["x", "y", "z"].filter((s) => s !== this.axis);
    return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, o]) => {
      const a = new I();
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
    const l = s(a.p.clone().addScaledVector(Hc[this.axis], r / 100)), [c, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(c, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function ok({ ref: e, section: t, onSection: n, spot: i }) {
  const r = R(null), s = () => {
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
const Ph = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function sk(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), s = t.worldToLocal(n.position.clone()).sub(r), o = s.length() * Ph(n);
  return { name: e, at: r.toArray(), from: s.normalize().toArray(), across: o };
}
function ak(e, t, n) {
  const i = new I(...e.at), r = new I(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Ph(n))), target: t.localToWorld(i) };
}
const Eh = 1e6, qc = 10, lk = 42, ck = 4e3, uk = Math.PI / 12, Kc = 1.8, dk = 2, Xc = 0.9, fk = 320, Fi = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function qr(e, t) {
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
const Yc = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Qc = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function hk(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), s = n.unschedule ?? ((p) => cancelAnimationFrame(p)), o = t ? Yc(t) : [], a = e ? Yc(e) : [];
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
    f = !1, Qc(o), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && s(d), Qc(o));
  };
}
const pk = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), mk = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Va(e, t, n) {
  if (!e.controls) return !1;
  const i = new I().fromArray(t.position), r = new I().fromArray(t.target);
  if (!kh(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const s = n.getSize(new I()), o = Math.max(s.x, s.y, s.z) || 10;
  return e.camera.near = o / 100, e.camera.far = o * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Nh(e.camera, n);
}
function Dh(e, t) {
  return !e.controls || !kh(e.camera.position, e.controls.target, t) ? !1 : Nh(e.camera, t);
}
function sn(e, t) {
  e.plate && (e.scene.remove(e.plate), we(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? gk(e) : null;
  e.plateSize = n, n && (e.plate = h2(n, e.pitch), e.keptClear && e.plate.add(p2(e.keptClear)), e.scene.add(e.plate));
}
function gk(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new It().setFromObject(e.part) : vs(e.sketch)).getSize(new I()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Co(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Ch(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Gn(e), Ih(e);
}
function Zc(e, t, n) {
  if (!e.part || e.explode || !t && !e.previewing) return;
  const i = e.cut.on && n.section ? Ar(e.part, e.previewing) : null;
  Pv(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding;
  for (const s of e.picks.children) s.matrixWorldNeedsUpdate = !0;
  Gn(e);
  const r = t && e.previewing ? `${t.tracks.indexOf(t.track)}:${t.frame}` : "";
  if (r !== e.posed && (e.posed = r, e.measured.length && n.onMeasure?.(null), i && n.section)) {
    const { axis: s } = n.section, o = Ar(e.part, e.previewing), a = i.min[s] + (i.max[s] - i.min[s]) * n.section.t, l = { ...n.section, t: Math.max(0, Math.min(1, (a - o.min[s]) / (o.max[s] - o.min[s] || 1))) };
    cn(e, l), n.onSection?.(l);
  }
  e.render();
}
function dr(e, t, n) {
  if (!t && !e.trail.children.length) return;
  if (we(e.trail), e.trail.clear(), !e.part || !t || e.explode || !(n || e.previewing)) return e.render(!0);
  const { track: i, frame: r } = t, s = Math.max(0.6, e.size / 90);
  e.trail.position.copy(e.part.position);
  const o = Lh(e, i);
  o.length && e.trail.add(W2(o, i.states, s));
  const a = i.states[r];
  if (a === "overlap" || a === "catch") {
    const l = a === "catch" ? "catch" : "jam", c = i.positions[r], d = (i.marks ?? []).filter((f) => f.kind === l).sort((f, h) => Math.abs(f.at - c) - Math.abs(h.at - c))[0];
    d && e.trail.add(Ra(d.where, a === "catch" ? "warn" : "fail", s * 1.2, ze));
  }
  e.render(!0);
}
function Lh(e, t) {
  return e.part ? (e.paths.has(t) || e.paths.set(t, Lv(t, e.part)), e.paths.get(t)) : [];
}
function Rh(e, t) {
  return e.part ? (e.camera.updateMatrixWorld(), Lh(e, t).map((n) => {
    const i = e.part.localToWorld(n.clone()).project(e.camera);
    return { x: (i.x + 1) / 2 * e.lastW, y: (1 - i.y) / 2 * e.lastH };
  })) : [];
}
const Fa = (e, { mesh: t, shape: n, feature: i }, r = !1) => {
  const s = new Me();
  return s.matrixAutoUpdate = !1, s.matrix = t.matrix, s.matrixWorldNeedsUpdate = !0, s.add(_2(n, i.kind, Math.max(0.6, e.size / 90), e.plane, r));
};
function Vh(e, t) {
  if (t || (e.measured = []), !(!e.ruler.children.length && !e.measured.length)) {
    if (we(e.ruler), e.ruler.clear(), e.part) {
      e.ruler.position.copy(e.part.position);
      for (const i of e.measured) e.ruler.add(Fa(e, i));
      const n = t?.gap;
      n && e.ruler.add(U2([n.from, n.to], Math.max(0.6, e.size / 90) * 0.7, e.plane, ze));
    }
    e.render(!0);
  }
}
function Fh(e, t) {
  if (e.chosen && e.chosen.id !== t && (e.chosen = null), !(!e.picks.children.length && !e.chosen)) {
    if (we(e.picks), e.picks.clear(), e.part && e.chosen) {
      e.picks.position.copy(e.part.position);
      for (const n of e.chosen.found) e.picks.add(Fa(e, n));
    }
    e.render(!0);
  }
}
function ii(e, t) {
  const n = t ? `${t.feature.kind}:${t.mesh.uuid}:${t.shape.length}:${t.shape.slice(0, 9).join()}` : "";
  n !== e.over && (e.over = n, we(e.hover), e.hover.clear(), e.part && t && (e.hover.position.copy(e.part.position), e.hover.add(Fa(e, t, !0))), e.render(!0));
}
function Jc(e) {
  e.paths.clear(), e.measured = [], e.chosen = null, Vh(e, null), Fh(e, null), ii(e, null), dr(e, void 0, !1);
}
const xk = 1.1;
function Pr(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new I(), added: 0 };
}
function Ih(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, Pr(e), e.explode) {
    const t = Ar(e.part), n = t.getCenter(new I()).sub(e.box.getCenter(new I())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), s = (c) => c.getBoundingSphere(new Vp()).radius / Math.sin(r) * xk, o = e.camera.position.clone().sub(e.controls.target), a = o.length(), l = Math.max(0, s(t) - Math.max(a, s(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(o.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function $h(e) {
  e.controls && (e.keptClear && e.plateSize ? g2(e.camera, e.controls, e.plateSize) : Gr(e.camera, e.controls, e.box));
}
function eu(e, t) {
  if (!e.part) return;
  Pr(e), e.explode && Ch(e.part, 0), e.box = $2(e.part, !!e.keptClear), e.size = e.box.getSize(new I()).length(), e.quiet = !0, (e.framed ? Dh(e, e.box) : t && Va(e, t, e.box)) || $h(e), e.quiet = !1, e.framed = !0;
}
function tu(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Gr(e.camera, e.controls, new It(new I(-50, -50, 0), new I(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function yk(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Gn(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = vs(e.sketch), i = n.getCenter(new I());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = vs(e.sketch), e.size = e.box.getSize(new I()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, s = !e.framed;
  e.quiet = !0;
  const o = e.framed ? Dh(e, e.box) : t ? Va(e, t, e.box) : !1;
  o || Gr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, s && !o && Oh(e, r);
}
function Ao(e, t, n) {
  e.sketch = t ? ws(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), yk(e, n);
}
function Qn(e, t) {
  e.change && (e.root.remove(e.change), we(e.change)), e.change = t && e.part ? X2(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Ah(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Gn(e));
}
function bk(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function wk(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, s = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, bk(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, $h(e), e.quiet = !1), e.render();
  };
  if (i || Fi()) return s(1);
  const o = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / (Z.settle * 1e3));
    s(qr(l, pe.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const nu = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function Oh(e, t, n) {
  const i = e.controls;
  if (!i || Fi()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, s = nu(t.position, t.target), o = nu(r.position, r.target), a = tr.euclideanModulo(o.turn - s.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const d = Math.min(1, (performance.now() - l) / (Z.arrive * 1e3)), f = qr(d, pe.out);
    if (i.target.lerpVectors(t.target, r.target, f), d >= 1) e.camera.position.copy(r.position);
    else {
      const h = s.turn + a * f, p = tr.lerp(s.tilt, o.tilt, f), m = new I(Math.cos(h) * Math.cos(p), Math.sin(h) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, tr.lerp(s.away, o.away, f));
    }
    i.update(), d >= 1 && (e.quiet = !1), e.render(!0), d < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function Po(e, t, n, i) {
  if (i || Fi()) {
    if (!t) return;
    e.root.remove(t), we(t);
    return;
  }
  const r = t ?? new Me();
  e.fading = {
    group: r,
    cancel: hk(t, n, {
      seconds: Z.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), we(r), e.render();
      }
    })
  };
}
function Yi(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), we(t.group));
}
function vk(e) {
  const t = e.controls;
  if (!t || Fi()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new I(0, 0, 1), s = performance.now(), o = Z.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / o);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, uk * qr(l, pe.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Ts(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), we(e.purge), e.purge = null);
}
function kk(e) {
  if (!e.plate || !e.plateSize || Fi()) return !1;
  const [t, n] = e.plateSize, i = m2(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, s = performance.now(), o = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - s) / 1e3, l = Math.max(1e-3, t * qr(a / Kc, pe.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Kc - dk;
    if (r.opacity = c <= 0 ? Xc : Xc * (1 - Math.min(1, c / Z.settle)), e.render(), c < Z.settle) {
      e.purgeRaf = requestAnimationFrame(o);
      return;
    }
    Ts(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(o), !0;
}
function iu(e, t, n) {
  !t || n.current || (n.current = kk(e));
}
function cn(e, t) {
  t && e.part ? (e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(Vi(e.part))), e.cut.apply(t, Ar(e.part, e.previewing), e.camera)) : e.cut.park(Eh), e.render();
}
function Eo(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (we(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...i2(r, e.plane, e.size));
    }
    e.render();
  }
}
function Zn(e, t, n, i) {
  for (const o of e.marks.children) we(o);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((o, a) => {
    if (o.face && o.face.length) {
      const c = z2(o.face, o.severity, e.plane, ze);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = d2, c.add(B2(o.face, e.plane, ze))), e.marks.add(c), e.glows.push(c);
    }
    if (!o.where) return;
    const l = Ra(
      [o.where[0] + r.x, o.where[1] + r.y, o.where[2] + r.z],
      o.severity,
      s,
      ze
    );
    e.marks.add(l);
  });
  for (const o of i ?? []) {
    const a = j2(o.line, o.at, s, e.plane, ze);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function ru(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function ou(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Gn(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) La(n.name) && (n.visible = t);
}
function su(e, t, n) {
  P2(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Gn(e);
}
function Nk(e) {
  const t = new It();
  for (const n of e.children) {
    if (!n.isMesh || gt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const Mk = 10;
function Kr(e, t, n, i, r) {
  for (const [s, o, a] of e) {
    const l = t + i + 8 - s, c = n + r + 8 - o, d = a + 8 - n;
    if (l <= 0 || c <= 0 || d <= 0) continue;
    const f = Math.min(l, c, d);
    f === l ? t -= l : n += f === c ? -c : d;
  }
  return [t, n];
}
function Tk(e, t, n, i, r, s) {
  const o = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((k) => k !== o), l = t.min.toArray(), c = t.max.toArray(), d = (k) => {
    const E = e.localToWorld(new I(k[0], k[1], k[2])).project(i);
    return { x: (E.x + 1) / 2 * r, y: (1 - E.y) / 2 * s, z: E.z, world: e.localToWorld(new I(k[0], k[1], k[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const k of [l, c])
    for (const E of [l, c]) {
      const P = (z) => {
        const G = [0, 0, 0];
        return G[o] = z[o], G[a[0]] = k[a[0]], G[a[1]] = E[a[1]], G;
      }, S = d(P(l)), T = d(P(c)), C = d(P(l.map((z, G) => (z + c[G]) / 2)));
      if (C.z > 1) continue;
      const M = n === "z" ? C.x : E === l ? -C.world.distanceTo(i.position) : -1 / 0;
      (!h || M > h.score) && (h = { a: S, b: T, mid: C, score: M });
    }
  if (!h) return null;
  const p = c[o] - l[o];
  let m = h.b.x - h.a.x, g = h.b.y - h.a.y;
  const w = Math.hypot(m, g);
  if (!p || w < 1) return null;
  m /= w, g /= w, (m < -0.2 || Math.abs(m) <= 0.2 && g > 0) && (m = -m, g = -g);
  let b = h.mid.x - f.x, N = h.mid.y - f.y;
  const v = Math.hypot(b, N) || 1;
  return b /= v, N /= v, {
    edge: [h.mid.x, h.mid.y],
    out: [b, N],
    dir: [m, g],
    pxPerMm: w / p
  };
}
const Qi = 14, Sk = 800;
function au(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, s, o] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new I();
  for (const m of Sh(e.part, t)) {
    const g = m.geometry.getAttribute("position");
    for (let w = 0; w < g.count; w += Math.ceil(g.count / Sk))
      m.localToWorld(a.fromBufferAttribute(g, w)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), s = Math.min(s, (1 - a.y) / 2 * e.lastH), o = Math.max(o, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, g, w) => Math.max(g, Math.min(m, w)), d = l.left + l.width - n.offsetWidth, f = r + Qi <= d ? r + Qi : i - Qi - n.offsetWidth >= l.left ? i - Qi - n.offsetWidth : d, h = c((s + o - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = Kr(e.covers, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function Ck(e) {
  const t = new It();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function Ak(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: s, height: o } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = Kr(e.covers, Math.max(i, Math.min(n.x - a / 2, i + s - a)), Math.max(r, Math.min(n.y - l / 2, r + o - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
function Pk(e, t, n, i) {
  const r = [], s = i?.style.visibility === "visible" ? /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(i.style.transform) : null;
  s && r.push([Number(s[1]), Number(s[2])]);
  for (const [o, a] of n.entries()) {
    if (!a?.handle) continue;
    const l = t?.tracks[o], c = l && !e.explode && !e.hiding && e.loaded === e.generation ? Rh(e, l) : [], d = l ? l === t.track ? t.frame : l.positions.indexOf(l.at) : -1, f = c[d];
    for (const S of [a.handle, a.tag]) S && (S.style.visibility = f ? "visible" : "hidden");
    if (!f) continue;
    const { left: h, top: p, width: m, height: g } = e.free, w = (S, T, C, M) => Kr(e.covers, Math.max(h, Math.min(S, h + m - C)), Math.max(p, Math.min(T, p + g - M)), C, M), b = a.handle.offsetWidth;
    let [N, v] = w(f.x - b / 2, f.y - b / 2, b, b);
    for (let S = 0; S < 6 && r.some(([T, C]) => Math.hypot(T - N, C - v) < b + 4); S++) N += 12;
    r.push([N, v]);
    const k = c[Math.max(0, d - 1)], E = c[Math.min(c.length - 1, d + 1)], P = Math.atan2(E.y - k.y, E.x - k.x);
    if (a.handle.style.transform = `translate(${N}px, ${v}px) rotate(${Math.abs(P) > Math.PI / 2 ? P + Math.PI : P}rad)`, a.tag) {
      const S = w(N + b / 2 - a.tag.offsetWidth / 2, v - a.tag.offsetHeight - 8, a.tag.offsetWidth, a.tag.offsetHeight);
      a.tag.style.transform = `translate(${Math.round(S[0])}px, ${Math.round(S[1])}px)`;
    }
  }
}
function p4(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: s, sharpEdges: o, bed: a, up: l, section: c, camera: d, settleKey: f, purge: h, explode: p, className: m } = e, [g, w] = V(!1), b = g || !!e.gridfinity, N = R(null), v = R(null), k = R(null), E = R(!1), P = R(null), S = R(null), T = R(null), C = R(e);
  C.current = e;
  const M = R(!1), z = R([]), G = R([]), j = R(null), ee = R(null), W = R(null), le = R([]), [q, B] = V(null), $ = R([]), K = ve(() => c2(e.sketch), [e.sketch?.id]), he = R(K);
  he.current = K;
  const $e = e.anchors ?? [], dt = e.sizes ?? [], at = [...$e.map((x) => `${x.key}@${x.point.join(",")}`), ...dt.map((x) => `${x.key}@${x.axis}`)].join("|");
  Qe(() => {
    e.anchors?.length && k.current?.place();
  }, [e.anchors]), _(() => {
    k.current?.render();
  }, [at]), _(() => {
    const x = v.current;
    if (!x) return;
    const D = new Io();
    D.background = new gn(Cr().stage);
    const L = new Dp(45, 1, 0.1, 1e4);
    L.up.set(0, 0, 1);
    const J = new Me(), re = new Me(), [oe, te, Se, ce] = [new Me(), new Me(), new Me(), new Me()];
    J.add(re, oe, te, Se, ce), D.add(J);
    const He = new Ru(new I(0, 0, -1), Eh), Ke = new rk(He);
    D.add(Ke.group);
    const ue = new ek(D), A = {
      renderer: null,
      scene: D,
      camera: L,
      controls: null,
      plane: He,
      studio: ue,
      cut: Ke,
      shade: !0,
      root: J,
      rims: new Me(),
      marks: re,
      ruler: oe,
      picks: te,
      hover: Se,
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
      keptClear: e.keptClear,
      plateSize: null,
      pitch: qc,
      purge: null,
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new I(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new It(),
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
      render: () => {
      },
      report: () => {
      },
      place: () => {
      },
      localBox: null
    };
    k.current = A, x.__nurbViewer = A;
    const Zt = document.createElement("canvas");
    Zt.addEventListener("webglcontextrestored", (ye) => {
      A.renderer?.getContext().isContextLost() ? ye.stopImmediatePropagation() : A.render();
    });
    try {
      A.renderer = new Lp({ canvas: Zt, antialias: !0, stencil: !0 });
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const vt = A.renderer?.domElement ?? null;
    let ke;
    if (A.renderer && vt) {
      A.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), A.renderer.localClippingEnabled = !0, vt.className = "block h-full w-full";
      const { renderer: ye } = A;
      ue.furnish(ye), vt.addEventListener("webglcontextrestored", () => {
        ue.furnish(ye), A.render();
      }), x.appendChild(vt), A.controls = new Xv(L, vt), ke = Kv(vt, A.controls, () => {
        P.current = S.current = null;
      });
    }
    const Xe = () => {
      if (A.raf = 0, !A.renderer || !A.controls) return;
      const ye = A.controls.update();
      ye || A.controls.stopMotion(), A.shade && (A.shade = !1, ue.cast(A.renderer, Ck(A))), A.renderer.render(D, L);
      const De = C.current.piece;
      De && A.part && A.loaded === A.generation && (A.outline ??= new Y2(), A.outline.draw(A.renderer, L, Sh(A.part, De.index), yn() ? 15593974 : 1185825)), N.current && Jv(N.current, L), A.place(), ye && A.render(!0);
    };
    A.place = () => {
      const ye = x.getBoundingClientRect();
      A.covers = (C.current.covers ?? []).flatMap(({ current: Ce }) => {
        const tt = Ce?.getBoundingClientRect();
        return tt?.width ? [[tt.left - ye.left, tt.top - ye.top, tt.bottom - ye.top]] : [];
      });
      const De = A.part?.children.find((Ce) => Ce.isMesh && !gt(Ce.name));
      for (const [Ce, tt] of (C.current.anchors ?? []).entries()) {
        const de = z.current[Ce];
        if (!de) continue;
        const Ne = tt.asShown ? A.part : De, ut = Ne ? Ne.localToWorld(new I(...tt.point)).project(L) : null;
        if (!ut || ut.z > 1 || !tt.asShown && (A.explode || A.previewing) || A.loaded !== A.generation) {
          de.style.visibility = "hidden";
          continue;
        }
        const ft = (ut.x + 1) / 2 * A.lastW, nt = A.free.left + A.free.width, Ye = ft > nt - fk;
        de.toggleAttribute("data-flip", Ye), de.style.visibility = "visible";
        const Tt = (1 - ut.y) / 2 * A.lastH;
        if (tt.keepVisible) {
          const Jt = ft - (Ye ? de.offsetWidth : 0), en = Math.max(A.free.left + 10, Math.min(Jt, nt - de.offsetWidth - 10)), tn = A.free.top + A.free.height, Cn = Tt + de.offsetHeight + 24 < tn, Xr = Jt === en ? 0 : Cn ? 20 : -de.offsetHeight - 10, zi = Math.max(A.free.top + 12, Math.min(Tt + Xr, tn - de.offsetHeight - 10));
          de.style.setProperty("--pin-x", `${Jt - en}px`), de.style.setProperty("--pin-y", `${Tt - zi}px`), de.style.transform = `translate(${en}px, ${zi}px)`;
        } else
          de.style.transform = `translate(${ft}px, ${Tt}px)${Ye ? " translateX(-100%)" : ""}`;
      }
      for (const [Ce, tt] of (C.current.sizes ?? []).entries()) {
        const de = G.current[Ce];
        if (!de) continue;
        const Ne = !De || !A.localBox || A.explode ? null : Tk(De, A.changeBox ?? A.localBox, tt.axis, L, A.lastW, A.lastH);
        if (!Ne || Ne.edge[0] < 0 || Ne.edge[0] > A.lastW || Ne.edge[1] < 0 || Ne.edge[1] > A.lastH) {
          de.style.visibility = "hidden";
          continue;
        }
        de.style.visibility = "visible", de.dataset.dx = String(Ne.dir[0]), de.dataset.dy = String(Ne.dir[1]), de.dataset.pxMm = String(Ne.pxPerMm);
        const [ut, ft] = Ne.out, nt = de.offsetWidth / 2, Ye = de.offsetHeight / 2, Tt = Mk + Math.min(ut ? nt / Math.abs(ut) : 1 / 0, ft ? Ye / Math.abs(ft) : 1 / 0), Jt = Ne.edge[0] + ut * Tt - nt, en = Ne.edge[1] + ft * Tt - Ye, { left: tn, top: Cn, width: Xr, height: zi } = A.free, Ua = Kr(A.covers, Math.max(tn + 4, Math.min(Jt, tn + Xr - 2 * nt - 4)), Math.max(Cn + 4, Math.min(en, Cn + zi - 2 * Ye - 4)), 2 * nt, 2 * Ye);
        de.style.transform = `translate(${Ua[0]}px, ${Ua[1]}px)`;
      }
      au(A, C.current.piece?.index, ee.current), Ak(A, W.current), Pk(A, C.current.playback, le.current, W.current);
      const Mt = [];
      for (const [Ce, tt] of he.current.entries()) {
        const de = $.current[Ce];
        if (!de) continue;
        const Ne = A.sketch?.visible ? A.sketch.localToWorld(tt.point.clone()).project(L) : null, [ut, ft] = [de.offsetWidth, de.offsetHeight], nt = Ne ? (Ne.x + 1) / 2 * A.lastW - ut / 2 : 0, Ye = Ne ? (1 - Ne.y) / 2 * A.lastH - ft / 2 : 0, Tt = !!Ne && Ne.z <= 1 && Mt.every(([Jt, en, tn, Cn]) => nt > tn || nt + ut < Jt || Ye > Cn || Ye + ft < en);
        de.style.visibility = Tt ? "visible" : "hidden", Tt && (de.style.transform = `translate(${nt}px, ${Ye}px)`, Mt.push([nt - 4, Ye - 4, nt + ut + 4, Ye + ft + 4]));
      }
    }, A.render = (ye) => {
      ye || (A.shade = !0), !(!A.renderer || A.raf) && (A.raf = requestAnimationFrame(Xe));
    };
    const Ee = (ye, De) => {
      const Mt = Math.floor(ye), Ce = Math.floor(De);
      !Mt || !Ce || Mt === A.lastW && Ce === A.lastH || (A.lastW = Mt, A.lastH = Ce, A.renderer?.setSize(Mt, Ce, !1), kt(!0));
    }, kt = (ye) => {
      const De = C.current.free?.current?.getBoundingClientRect(), Mt = x.getBoundingClientRect(), Ce = De?.width && De.height ? { left: De.left - Mt.left, top: De.top - Mt.top, width: De.width, height: De.height } : { left: 0, top: 0, width: A.lastW, height: A.lastH };
      De && (x.style.setProperty("--free-left", `${Ce.left}px`), x.style.setProperty("--free-bottom", `${A.lastH - Ce.top - Ce.height}px`)), wk(A, Ce, !!C.current.camera || A.touched || !!A.nudgeRaf, ye || !A.free.width);
    }, je = new ResizeObserver((ye) => {
      const De = ye[ye.length - 1].contentRect;
      Ee(De.width, De.height);
    });
    je.observe(x), Ee(x.clientWidth, x.clientHeight);
    const Nt = C.current.free?.current, Kn = Nt ? new ResizeObserver(() => {
      x.clientWidth === A.lastW && x.clientHeight === A.lastH && kt(!1);
    }) : null;
    Nt && Kn?.observe(Nt);
    const Sn = A.report = () => {
      A.camTimer = null, A.controls && C.current.onCamera?.({
        position: A.camera.position.toArray(),
        target: A.controls.target.toArray()
      });
    }, $i = () => {
      A.render(!0), !(A.quiet || !A.part && !A.sketch) && (A.touched = !0, B(null), A.camTimer && clearTimeout(A.camTimer), A.camTimer = setTimeout(Sn, 250));
    };
    A.controls?.addEventListener("change", $i);
    const Oi = () => {
      A.nudgeRaf && (cancelAnimationFrame(A.nudgeRaf), A.nudgeRaf = 0, A.quiet = !1);
    };
    A.controls?.addEventListener("start", Oi);
    const Wa = new MutationObserver(() => {
      D.background = new gn(Cr().stage), A.plateSize && sn(A, A.plateSize), A.sketch && l2(A.sketch), dr(A, A.previewing || C.current.trail ? C.current.playback : void 0, C.current.trail), ue.tint(), A.render();
    });
    return Wa.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Wa.disconnect(), je.disconnect(), Kn?.disconnect(), A.freeRaf && cancelAnimationFrame(A.freeRaf), A.outline?.dispose(), A.raf && cancelAnimationFrame(A.raf), A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.camTimer && (clearTimeout(A.camTimer), Sn()), A.generation++, A.targetGeneration++;
      for (const ye of [A.rims, A.ruler, A.picks, A.hover, A.trail]) we(ye);
      A.controls?.removeEventListener("change", $i), A.controls?.removeEventListener("start", Oi), ke?.(), A.controls?.dispose(), Ke.dispose(), ue.dispose(), Ts(A);
      for (const ye of re.children) we(ye);
      Yi(A), A.part && we(A.part), A.sketch && we(A.sketch), A.change && we(A.change), A.ghost && (A.ghost.geometry.dispose(), A.ghost.material.dispose()), A.plate && we(A.plate), A.renderer?.setAnimationLoop(null), A.renderer?.forceContextLoss(), A.renderer?.dispose(), vt?.remove(), delete x.__nurbViewer, k.current = null;
    };
  }, []), _(() => {
    const x = k.current;
    if (!x || !x.controls) return;
    const D = ++x.generation;
    Yi(x);
    const L = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), we(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      Jc(x), L(), Qn(x, null), ie(x, null), x.pieces = 0, C.current.onPieces?.([]), sn(x, C.current.bed), tu(x), x.cut.detach(), Zn(x, [], null, null), cn(x, C.current.section);
      return;
    }
    const J = new Ga();
    (e.comparison ? J.parseAsync(Uint8Array.from(atob(e.comparison.glb), (oe) => oe.charCodeAt(0)).buffer, "") : J.loadAsync(t)).then((oe) => {
      if (D !== x.generation) {
        we(oe.scene);
        return;
      }
      const te = T2(oe.scene, x.plane, ze);
      if (x.loaded = D, x.loadedUrl = t ?? void 0, !te.children.length) {
        L(), we(te), x.cut.detach(), Zn(x, [], null, null), cn(x, C.current.section);
        return;
      }
      Jc(x);
      const Se = x.part;
      Se && x.ghost && Se.remove(x.ghost), x.ghost && te.add(x.ghost), ou(te, C.current.scenery ?? !0), C.current.comparison && ru(te, C.current.comparison.layer), x.hardware = C.current.hardware ?? !0, C.current.seeThrough && Bc(te, !0), x.root.add(te, x.rims), x.part = te, x.localBox = Nk(te), Qn(x, null), ie(x, null);
      const ce = A2(te);
      x.pieces = ce.length, su(x, te, C.current.hiddenPieces ?? []), eu(x, C.current.camera), Co(x, C.current.explode ?? 0, C.current.up), x.posed = "", Zc(x, C.current.playback, { ...C.current, section: null }), dr(x, C.current.playback, C.current.trail), C.current.onPieces?.(ce), sn(x, C.current.bed), iu(x, C.current.purge, M), T.current = C.current.camera ?? null, Qn(x, C.current.change), x.cut.detach(), cn(x, C.current.section), Eo(x, C.current), Zn(x, C.current.findings ?? [], C.current.highlight, C.current.sharpEdges);
      const He = x.sketch;
      Ao(x, C.current.sketch, null);
      const Ke = Se && He ? new Me().add(Se, He) : Se ?? He;
      Ke && (x.root.add(Ke), Po(x, Ke, te, !!C.current.instantSwap)), x.render();
    }).catch((oe) => {
      if (D !== x.generation) return;
      Qn(x, C.current.change), C.current.comparison?.failed();
      const te = x.sketch;
      Ao(x, C.current.sketch, null), Po(x, te, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, oe);
    });
  }, [t, e.comparison?.glb]), _(() => {
    const x = k.current;
    !x || !e.comparison || (ru(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), _(() => {
    const x = k.current;
    if (!x) return;
    const { sketch: D } = C.current;
    if (t && x.loaded !== x.generation || !D && !x.sketch) return;
    Yi(x);
    const L = x.sketch;
    Ao(x, D, C.current.camera), x.part || sn(x, C.current.bed), Po(x, L, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const Te = JSON.stringify(e.change ?? null);
  _(() => {
    const x = k.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (Qn(x, e.change), x.render());
  }, [Te]);
  const lt = (i ?? [0, 0, 0]).join(",");
  _(() => {
    const x = k.current;
    if (!x || !x.controls) return;
    const D = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new Ga().loadAsync(n).then((L) => {
      if (D !== x.targetGeneration) {
        we(L.scene);
        return;
      }
      const J = mk(L.scene);
      if (!J) return;
      J.attributes.normal || J.computeVertexNormals();
      const re = new Ae(
        J,
        new Du({
          color: ze.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: kn,
          clippingPlanes: [x.plane]
        })
      );
      re.name = "target";
      const oe = lt.split(",").map(Number);
      re.position.set(oe[0], oe[1], oe[2]), x.ghost = re, x.part?.add(re), x.render();
    }).catch(() => {
    });
  }, [n, lt]), Qe(() => {
    const x = k.current;
    x && Eo(x, C.current);
  }, [t, e.holes, e.activeSize]), Qe(() => {
    P.current = S.current = null, v.current && (v.current.style.cursor = "");
  }, [t, !!e.playback]), Qe(() => {
    const x = k.current;
    if (!x) return;
    const D = x.loadedUrl === t ? e.playback : void 0;
    Zc(x, D, C.current), dr(x, D, e.trail);
  }, [e.playback?.track, e.playback?.frame, e.trail, t]), Qe(() => {
    const x = k.current;
    x && Vh(x, e.measurement);
  }, [e.measurement]), Qe(() => {
    const x = k.current;
    x && Fh(x, e.selected);
  }, [e.selected]), _(() => {
    const x = k.current;
    x && !e.measuring && ii(x, null);
  }, [e.measuring]), _(() => {
    const x = k.current;
    !x || x.loaded !== x.generation || Zn(x, r ?? [], s, o);
  }, [r, s, o]), _(() => {
    const x = k.current;
    x && (ou(x.part, e.scenery ?? !0), x.render());
  }, [e.scenery]), _(() => {
    const x = k.current;
    x && (x.hardware = e.hardware ?? !0, Gn(x), x.render());
  }, [e.hardware]), _(() => {
    const x = k.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.keptClear = e.keptClear, x.floorGrid || Ts(x), sn(x, a), tu(x), x.render());
  }, [a?.[0], a?.[1], !a, e.floorGrid, JSON.stringify(e.keptClear)]);
  const Oe = !!e.seeThrough;
  _(() => {
    const x = k.current;
    x?.part && (Yi(x), Bc(x.part, Oe), x.render());
  }, [Oe]);
  const wt = R(f);
  _(() => {
    const x = k.current, D = wt.current;
    wt.current = f, !(!x || f === void 0 || f === D) && vk(x);
  }, [f]), _(() => {
    const x = k.current;
    x && iu(x, h, M);
  }, [h, a?.[0], a?.[1]]), _(() => {
    let x = null;
    const D = () => {
      w(!0), x && clearTimeout(x), x = setTimeout(() => w(!1), ck);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), x && clearTimeout(x);
    };
  }, []), _(() => {
    const x = k.current;
    x && (x.pitch = b ? lk : qc, sn(x, C.current.bed), x.render());
  }, [b]);
  const Qt = (l ?? [0, 0, 1]).join(",");
  _(() => {
    const x = k.current;
    if (!x) return;
    const D = new I(...Qt.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(D, new I(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (eu(x, C.current.camera), Co(x, x.explode, C.current.up), sn(x, C.current.bed), cn(x, C.current.section), Eo(x, C.current), Zn(x, C.current.findings ?? [], C.current.highlight, C.current.sharpEdges)), x.render();
  }, [Qt]), _(() => {
    const x = k.current;
    if (x) {
      x.measured.length && x.explode !== (p ?? 0) && C.current.onMeasure?.(null), Co(x, p ?? 0, C.current.up);
      for (const D of x.picks.children) D.matrixWorldNeedsUpdate = !0;
    }
  }, [p]), _(() => {
    const x = k.current;
    x && cn(x, c);
  }, [c]);
  const Wt = (e.hiddenPieces ?? []).join(",");
  _(() => {
    const x = k.current;
    x?.part && (su(x, x.part, C.current.hiddenPieces ?? []), cn(x, C.current.section));
  }, [Wt]), Qe(() => {
    const x = k.current;
    x && (au(x, e.piece?.index, ee.current), x.render());
  }, [e.piece]);
  const Lt = !!e.onPick || !!e.measuring;
  _(() => {
    const x = k.current;
    x && Lt && ie(x, null);
  }, [Lt]), _(() => {
    const x = k.current;
    if (!x || !(x.part || x.sketch) || !d || pk(d, T.current)) return;
    T.current = d, x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const D = Va(x, d, x.box);
    x.quiet = !1, D && x.render();
  }, [d]);
  function ct(x) {
    const D = k.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), Pr(D), x === "home")
        Gr(D.camera, D.controls, D.box);
      else {
        const L = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(L).add(D.controls.target), D.controls.update();
      }
      Ih(D);
    }
  }
  function F(x) {
    const D = k.current;
    if (!D?.controls || !D.part) return;
    const L = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), Pr(D);
    const { position: J, target: re } = ak(x, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(J), D.controls.target.copy(re), D.controls.update(), D.quiet = !1, D.touched = !0, Oh(D, L, () => {
      B(x.name), D.report();
    }), D.render(!0);
  }
  const Y = (x, D) => {
    const L = v.current?.getBoundingClientRect();
    if (!L?.width || !L.height) return null;
    const J = new Rp();
    return J.setFromCamera(
      new Gt((x.clientX - L.left) / L.width * 2 - 1, -((x.clientY - L.top) / L.height) * 2 + 1),
      D.camera
    ), J;
  };
  function ae(x, D, L, J = !1) {
    const re = (x.part?.children ?? []).filter((ue) => ue.isMesh && ue.visible), oe = (ue) => !x.cut.on || x.plane.distanceToPoint(ue.point) >= 0, te = D.intersectObjects(re.filter((ue) => !gt(ue.name)), !1).find(oe), Se = L ? D.intersectObjects(re.filter((ue) => ue.name === "context"), !1).find(oe) : void 0, ce = Se && (!te || Se.distance < te.distance) ? Se : te, He = (ue) => 2 * Math.tan(tr.degToRad(x.camera.fov / 2)) * ue / (x.free.height || x.lastH || 1);
    if (x.part && !x.cut.on) {
      const ue = Bv(D.ray.clone().applyMatrix4(x.part.matrixWorld.clone().invert()), re.filter((Zt) => !gt(Zt.name)));
      if (ue && (!ce || ce.distance > ue.far && ue.found.feature.across < He(ue.far) * 40)) return ue.found;
    }
    if (!ce?.face || ce.faceIndex == null) return null;
    const Ke = He(x.camera.position.distanceTo(ce.point));
    return Da(ce.object, ce.faceIndex, ce.object.worldToLocal(ce.point.clone()), ce.face.normal, L ? Ke * (J ? 14 : 7) : 0, ce === te ? "part" : "object");
  }
  function Pe(x, D) {
    const L = C.current.playback;
    if (!L || !D || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const J = D.intersectObjects(x.part.children.filter((te) => te.visible && te.isMesh), !1).find((te) => !x.cut.on || x.plane.distanceToPoint(te.point) >= 0), re = J?.object.userData.piece;
    if (!J || !re) return;
    const oe = L.tracks.findIndex((te) => te.pieces.includes(re.index));
    if (oe >= 0) return { index: oe, piece: re, point: J.point };
  }
  const ie = (x, D, L) => {
    const J = j.current, re = v.current?.getBoundingClientRect();
    J && re && D && L ? (J.textContent = ne(D), J.style.transform = `translate(${L.clientX - re.left + 14}px, ${L.clientY - re.top + 14}px)`, J.style.visibility = "visible") : J && (J.style.visibility = "hidden"), v.current && (v.current.style.cursor = D ? "pointer" : ""), !(D === x.lit || !x.part) && (x.lit = D, I2(x.part, D), x.render());
  };
  return /* @__PURE__ */ y(
    "div",
    {
      ref: v,
      className: O("relative block h-full w-full", (e.onPick || e.measuring) && "cursor-crosshair", m),
      onMouseDown: (x) => {
        E.current && x.preventDefault();
      },
      onPointerDown: (x) => {
        E.current = !1;
        const D = k.current, L = C.current.playback;
        if (P.current = null, S.current = x.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !S.current || !L || !D?.part || x.target !== D.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const J = Pe(D, Y(x, D));
        if (!J) return;
        D.controls?.stopMotion();
        const re = L.tracks[J.index], { width: oe, height: te } = x.currentTarget.getBoundingClientRect();
        P.current = {
          id: x.pointerId,
          origin: new Gt(x.clientX, x.clientY),
          index: J.index,
          active: !1,
          start: re === L.track ? L.frame : re.positions.indexOf(re.at),
          path: Dv(re, J.piece.index, J.point, D.part, D.camera, oe, te)
        };
      },
      onLostPointerCapture: () => {
        P.current = null;
      },
      onPointerCancel: () => {
        P.current = S.current = null;
      },
      onPointerMove: (x) => {
        const D = k.current, L = P.current, { onPiece: J, onPick: re, playback: oe } = C.current;
        if (L && oe && L.id === x.pointerId) {
          const ce = new Gt(x.clientX, x.clientY).sub(L.origin);
          if (!L.active) {
            if (ce.length() <= 5) return x.stopPropagation();
            if (S.current = null, D && ie(D, null), Math.abs(ce.cross(L.path)) > Math.abs(ce.dot(L.path))) {
              P.current = null;
              return;
            }
            L.active = !0, x.currentTarget.style.cursor = "grabbing";
          }
          x.stopPropagation();
          const He = oe.tracks[L.index], Ke = He.positions.length - 1, ue = Math.round(ce.dot(L.path) / L.path.lengthSq() * Ke);
          oe.seek(He, Math.max(0, Math.min(Ke, L.start + ue)), !0);
          return;
        }
        if (C.current.measuring) {
          if (!D?.part || x.buttons || x.target !== D.renderer?.domElement) return;
          const ce = Y(x, D);
          return ii(D, ce && ae(D, ce, !0));
        }
        if (!D?.part || !D.pieces || !J && !oe || re || x.buttons) return;
        const te = Y(x, D), Se = Pe(D, te);
        Se ? (ie(D, Se.piece.part || null, x), x.currentTarget.style.cursor = "grab", j.current && Se.piece.part && (j.current.textContent = `${ne(Se.piece.part)} · Drag to move`)) : ie(D, te && J && _c(D.part, te, D.plane, D.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = k.current;
        x && (ie(x, null), ii(x, null));
      },
      onPointerUp: (x) => {
        P.current && (x.currentTarget.style.cursor = ""), P.current = null;
        const D = S.current;
        S.current = null;
        const L = k.current, { onHighlight: J, onPick: re, onPiece: oe, holes: te, faces: Se, onFeature: ce, measuring: He, onMeasure: Ke, onSelect: ue } = C.current;
        if (!D || !L || !J && !re && !oe && !ce && !He && !ue || Math.hypot(x.clientX - D[0], x.clientY - D[1]) > 5) return;
        const A = Y(x, L);
        if (!A) return;
        if (He) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const ke = ae(L, A, !0, x.pointerType === "touch");
          if (!ke) return;
          L.measured = L.measured.length === 1 ? [L.measured[0], ke] : [ke], ii(L, null), Ke?.(qv(L.measured[0], L.measured[1], L.explode > 0 || L.previewing));
          return;
        }
        if (re) {
          if (x.button !== 0 || L.loaded !== L.generation) return;
          const ke = (L.part?.children ?? []).filter((je) => je.isMesh && je.visible), Xe = (je) => !L.cut.on || L.plane.distanceToPoint(je.point) >= 0, Ee = A.intersectObjects(ke.filter((je) => !gt(je.name)), !1).find(Xe), kt = Ee ?? A.intersectObjects(ke.filter((je) => je.name === "context"), !1).find(Xe);
          if (kt?.face) {
            const je = kt.object.worldToLocal(kt.point.clone()), Nt = kt.face.normal;
            re({ point: [je.x, je.y, je.z], normal: [Nt.x, Nt.y, Nt.z], on: Ee ? "part" : "object" });
          }
          return;
        }
        const Zt = L.marks.visible ? A.intersectObjects(L.glows, !1).find((ke) => !L.cut.on || L.plane.distanceToPoint(ke.point) >= 0) : void 0;
        if (Zt) {
          J?.(Zt.object.userData.finding);
          return;
        }
        const vt = oe && L.part ? _c(L.part, A, L.plane, L.cut.on) : null;
        if (vt && oe) {
          ie(L, null), oe(vt);
          return;
        }
        if (oe?.(null), ue && x.button === 0 && L.loaded === L.generation) {
          const ke = ae(L, A, !1), Xe = ke && !["spot", "curved"].includes(ke.feature.kind) ? jv(ke, L.part.children.filter((Ee) => Ee.isMesh && !gt(Ee.name))) : null;
          if (ke && Xe) {
            const Ee = `${ke.mesh.uuid}:${ke.shape.slice(0, 9).join()}`;
            L.chosen = { id: Ee, found: Xe }, ue({ ...ke.feature, id: Ee, count: Xe.length });
          } else ue(null);
        }
        if (ce && (te?.length || Se?.length) && L.part && L.loadedUrl === t && L.loaded === L.generation && !L.explode && x.button === 0) {
          const ke = L.part.children.filter((Ee) => Ee.isMesh && Ee.visible), Xe = A.intersectObjects(ke, !1).find((Ee) => !L.cut.on || L.plane.distanceToPoint(Ee.point) >= 0);
          if (Xe?.face && !gt(Xe.object.name)) {
            const Ee = Xe.object.worldToLocal(Xe.point.clone()), kt = Xe.face.normal, je = r2(te ?? [], Ee, kt, L.size), Nt = Se?.filter(({ axis: Sn, center: $i, sign: Oi }) => Oi * kt.getComponent(Sn) > 0.999 && Math.abs(Ee.getComponent(Sn) - $i[Sn]) < 1e-3), Kn = je ?? (Nt?.length === 1 ? Nt[0] : null);
            if (Kn) {
              E.current = x.pointerType === "touch", ce(Kn);
              return;
            }
          }
        }
        ce?.(null), J?.(null);
      },
      children: [
        $e.map((x, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              z.current[D] = L;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => L.stopPropagation(),
            onPointerUp: (L) => L.stopPropagation(),
            children: x.node
          },
          x.key
        )),
        dt.map((x, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              G.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (L) => {
              E.current = !1, L.stopPropagation();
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
            ref: ee,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (x) => x.stopPropagation(),
            onPointerUp: (x) => x.stopPropagation(),
            onPointerMove: (x) => x.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        K.map(({ text: x }, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (L) => {
              $.current[D] = L;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        e.playback?.tracks.map((x, D) => /* @__PURE__ */ u(
          Fv,
          {
            ref: (L) => {
              le.current[D] = L;
            },
            track: x,
            frame: x === e.playback.track ? e.playback.frame : x.positions.indexOf(x.at),
            path: () => k.current ? Rh(k.current, x) : [],
            onSeek: (L) => C.current.playback?.seek(x, L, !0)
          },
          D
        )),
        c && e.onSection ? /* @__PURE__ */ u(
          ok,
          {
            ref: W,
            section: c,
            onSection: e.onSection,
            spot: () => {
              const x = k.current;
              return x ? x.cut.handle(x.camera, x.lastW, x.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ u(
          "div",
          {
            ref: j,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ y(
          "div",
          {
            className: O("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              b && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ y("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ u("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ u(
                n2,
                {
                  cube: N,
                  snap: ct,
                  views: e.views,
                  at: q,
                  onView: F,
                  onSave: e.onSaveView && t ? async (x) => {
                    const D = k.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(sk(x, D.part, D.camera, D.controls.target)), B(x));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (x) => {
                    await e.onRemoveView?.(x), B(null);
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
const Ek = pe.out, Dk = { duration: Z.settle, ease: Ek }, Lk = { duration: 0 };
function Rk({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = V("idle"), r = R("idle"), s = R(0), o = R(null), a = R(!0), l = R(e);
  l.current = e;
  const c = me(() => {
    o.current && clearTimeout(o.current), o.current = null;
  }, []), d = me(() => {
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
  return _(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function Vk({ still: e }) {
  return /* @__PURE__ */ y(
    Q.svg,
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
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function lu({ d: e, extra: t }) {
  return /* @__PURE__ */ y(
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
function Fk({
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
  const c = xe(), { status: d, run: f, pending: h } = Rk({ action: r, resetAfter: s }), p = c ? Lk : Dk, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(Vk, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(lu, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(lu, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = m.find((w) => w.key === d) ?? m[0];
  return /* @__PURE__ */ y(X, { children: [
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
          h || (Kt("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((w) => /* @__PURE__ */ y(
          Q.span,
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
function Jn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function Ik({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: s,
  pull: o
}) {
  const a = ve(() => s.map((w) => typeof w == "number" ? { value: w } : w), [s]), l = o ?? (i - n) * 0.045, c = R(t);
  c.current = t;
  const d = ve(() => a.findIndex((w) => Jn(w.value) === Jn(e)), [a, e]), f = R(d);
  f.current = d;
  const h = R(!1), p = me(
    (w) => {
      let b = -1, N = l;
      for (let v = 0; v < a.length; v += 1) {
        const k = Math.abs(w - a[v].value);
        k <= N && (N = k, b = v);
      }
      return b >= 0 ? a[b].value : n + Math.round((w - n) / r) * r;
    },
    [l, a, n, r]
  ), m = me(
    (w) => {
      const b = Number(w.target.value);
      if (!Number.isFinite(b)) return;
      const N = h.current;
      h.current = !1;
      const v = Jn(Math.min(i, Math.max(n, N ? b : p(b)))), k = a.findIndex((E) => Jn(E.value) === v);
      k >= 0 && k !== f.current && Kt("tick"), v !== Jn(e) && c.current(v);
    },
    [a, i, n, p, e]
  ), g = me((w) => {
    (w.key.startsWith("Arrow") || w.key === "PageUp" || w.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: g, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function $k({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const s = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: O("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((o, a) => /* @__PURE__ */ u(
      "span",
      {
        title: o.label,
        className: O(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: s > 0 ? `${(o.value - t) / s * 100}%` : "0%" }
      },
      o.value
    )) })
  );
}
const Ok = 9, Do = /* @__PURE__ */ new Set();
function zh(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function Bh(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: zh(e) };
}
function zk({ name: e, font: t, className: n, children: i }) {
  const r = R(null), [s, o] = V(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return _(() => {
    if (s || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && o(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [s]), /* @__PURE__ */ u("span", { ref: r, className: n, style: s ? Bh(e, t) : void 0, children: i });
}
function Bk(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || Do.has(t.name) || (Do.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(zh(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => Do.delete(t.name)));
}
function jk({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: s
}) {
  const [o, a] = V(!1), [l, c] = V(null), [d, f] = V(""), h = R(null), p = R(null), m = ve(() => n.filter((T) => t.includes(T.name) || T.kind === "installed"), [n, t]), g = ve(() => [...new Set(m.map((T) => T.kind))], [m]), w = m.length >= Ok && g.length > 1, b = d.trim().toLowerCase(), N = m.filter((T) => (!w || !l || T.kind === l) && (!b || T.name.toLowerCase().includes(b))), v = n.find((T) => T.name === i), k = n.length > 0 && !v;
  _(() => Bk(m), [m]), _(() => {
    if (!o) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const T = (C) => {
      h.current?.contains(C.target) || a(!1);
    };
    return document.addEventListener("pointerdown", T), () => document.removeEventListener("pointerdown", T);
  }, [o]);
  const E = (T) => r.trim() || T, P = (T) => {
    T.error || (s(T.name), a(!1), h.current?.querySelector("button")?.focus());
  }, S = (T) => {
    const C = [...p.current?.querySelectorAll('[role="option"]') ?? []], M = C.indexOf(document.activeElement);
    if (T.key === "ArrowDown" || T.key === "ArrowUp") {
      T.preventDefault();
      const z = T.key === "ArrowDown" ? Math.min(M + 1, C.length - 1) : Math.max(M - 1, 0);
      C[z]?.focus();
    } else T.key === "Escape" && (T.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ y("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ y(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": o,
        onClick: () => a((T) => !T),
        className: O(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          o ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: Bh(k ? "Standard" : i, v), children: E(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: k ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(H, { name: o ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    o ? /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: S, children: [
      w ? /* @__PURE__ */ u(
        "input",
        {
          type: "search",
          value: d,
          onChange: (T) => f(T.target.value),
          placeholder: "Find a font",
          "aria-label": "Find a font",
          className: "border-b border-line-soft bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-muted"
        }
      ) : null,
      w ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...g].map((T) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === T,
          onClick: () => c(T),
          className: O(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === T ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: T ? T[0].toUpperCase() + T.slice(1) : "All"
        },
        T ?? "all"
      )) }) : null,
      /* @__PURE__ */ y("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((T, C) => {
          const M = T.name === i, z = T.kind === "installed" && N[C - 1]?.kind !== "installed" && C > 0;
          return /* @__PURE__ */ y("div", { role: "presentation", className: "flex flex-col", children: [
            z ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ y(
              "div",
              {
                role: "option",
                "aria-selected": M,
                "aria-disabled": T.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(T),
                onKeyDown: (G) => {
                  (G.key === "Enter" || G.key === " ") && (G.preventDefault(), P(T));
                },
                className: O(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  T.error ? "cursor-default" : "cursor-pointer",
                  M ? "bg-raised" : !T.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(zk, { name: T.name, font: T, className: O("truncate text-xl leading-8", T.error ? "text-muted" : "text-ink"), children: E(T.name) }),
                    /* @__PURE__ */ u("span", { className: O("text-xs leading-4", M ? "font-medium text-ink-soft" : "text-muted"), children: T.error ? `${T.name} · can't be used: ${T.error}` : T.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: M ? /* @__PURE__ */ u(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, T.name);
        })
      ] })
    ] }) : null
  ] });
}
const jh = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", Ia = 12;
function _k(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !jh.includes(i)) ? null : Ii(n).every((i) => Uk(i).every(([r, s]) => n[s][r] === i.name)) ? n : null;
}
const Wk = (e) => e.map((t) => t.join("")).join("/");
function Ii(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, s) => {
      const o = t.get(r);
      t.set(r, o ? { c0: Math.min(o.c0, s), r0: Math.min(o.r0, i), c1: Math.max(o.c1, s), r1: Math.max(o.r1, i) } : { c0: s, r0: i, c1: s, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function Uk(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function _h(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Ii(e);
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
function Hk(e, t) {
  return Ii(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function Gk(e, t) {
  const n = _h(e, t), i = e[n.r0][n.c0];
  return e.map((r, s) => r.map((o, a) => s >= n.r0 && s <= n.r1 && a >= n.c0 && a <= n.c1 ? i : o));
}
function $a(e, t) {
  const n = new Set(e.flat()), i = [...jh].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function qk(e, t) {
  const n = Ii(e).find((s) => s.name === t);
  if (!n) return e;
  const i = $a(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (s, o) => s.map((a, l) => a === t && !(o === n.row && l === n.col) ? i[r++] : a)
  );
}
function Kk(e, t) {
  const n = e[0].length;
  if (t < 1 || t > Ia) return null;
  if (t <= n) return e.map((s) => s.slice(0, t));
  const i = $a(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((s) => [...s, ...Array.from({ length: t - n }, () => i[r++])]);
}
function Xk(e, t) {
  const n = e.length;
  if (t < 1 || t > Ia) return null;
  if (t <= n) return e.slice(0, t);
  const i = $a(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Yk = 256, Qk = 220, St = 4;
function Zk({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: s,
  onValue: o
}) {
  const a = ve(() => _k(t), [t]), [l, c] = V(null), d = R(null), f = R(null);
  if (_(() => c(null), [t]), !a)
    return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: ne(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, g] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], w = Math.min(Yk / m, Qk / g), b = Math.round(m * w), N = Math.round(g * w), v = (b - St) / h, k = (N - St) / p, E = Ii(a), P = l ? _h(a, l) : null, S = P ? Hk(a, P) : [], T = S.length > 1, C = S.length === 1 && S[0].cols * S[0].rows > 1 ? S[0] : null, M = ($) => S.some((K) => K.name === $), z = ($) => {
    const K = s?.[$];
    return K ? `${Math.round(K[0])} × ${Math.round(K[1])}` : null;
  }, G = S.length === 1 ? z(S[0].name) : null, j = ($) => {
    if (!$) return;
    c(null);
    const K = Wk($);
    K !== t && o(K);
  }, ee = ($) => {
    const K = f.current.getBoundingClientRect(), he = Math.min(h - 1, Math.max(0, Math.floor(($.clientX - K.left - St / 2) / v))), $e = Math.min(p - 1, Math.max(0, Math.floor(($.clientY - K.top - St / 2) / k)));
    return { col: he, row: $e };
  }, W = ($) => {
    if ($.button !== 0) return;
    const K = ee($), he = $.shiftKey && l ? { col: l.c0, row: l.r0 } : K;
    d.current = he, c({ c0: he.col, r0: he.row, c1: K.col, r1: K.row }), $.currentTarget.setPointerCapture?.($.pointerId);
  }, le = ($) => {
    if (!d.current || !$.buttons) return;
    const K = ee($);
    c({ c0: d.current.col, r0: d.current.row, c1: K.col, r1: K.row });
  }, q = () => {
    d.current = null;
  }, B = ($, K, he) => /* @__PURE__ */ y("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${$}`,
        disabled: K <= 1,
        onClick: () => j(he(K - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ y("span", { className: "tabular-nums", children: [
      K,
      " ",
      $
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${$}`,
        disabled: K >= Ia,
        onClick: () => j(he(K + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${ne(e.name)}: ${E.length} compartments`, children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: O("text-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: ne(e.name) }),
        i
      ] }),
      /* @__PURE__ */ y("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        E.length,
        " ",
        E.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: W,
          onPointerMove: le,
          onPointerUp: q,
          onPointerCancel: q,
          onKeyDown: ($) => {
            $.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: b + 3, height: N + 3 },
          children: E.map(($) => {
            const K = $.cols * v - St, he = $.rows * k - St, $e = z($.name), dt = $e && K >= $e.length * 6 + 8 && he >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": M($.name),
                "aria-label": $e ? `Compartment ${$e} mm` : `Compartment ${$.cols} by ${$.rows} ${$.cols * $.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (at) => {
                  if (at.key !== "Enter" && at.key !== " ") return;
                  at.preventDefault();
                  const Te = { c0: $.col, r0: $.row, c1: $.col + $.cols - 1, r1: $.row + $.rows - 1 };
                  c(at.shiftKey && l ? { c0: Math.min(l.c0, Te.c0), r0: Math.min(l.r0, Te.r0), c1: Math.max(l.c1, Te.c1), r1: Math.max(l.r1, Te.r1) } : Te);
                },
                className: O(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  M($.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: St / 2 + $.col * v + St / 2,
                  top: St / 2 + $.row * k + St / 2,
                  width: K,
                  height: he
                },
                children: dt ? $e : null
              },
              $.name
            );
          })
        }
      ),
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Front" })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !T,
          onClick: () => P && j(Gk(a, P)),
          className: O(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            T ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: T ? `Join ${S.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !C,
          onClick: () => C && j(qk(a, C.name)),
          className: O(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            C ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ y("div", { className: "flex gap-1.5", children: [
      B("across", h, ($) => Kk(a, $)),
      B("deep", p, ($) => Xk(a, $))
    ] }),
    G ? /* @__PURE__ */ y("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      G,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const Wh = pe.out, Uh = 2.5, Zi = 20, Jk = 10;
function e5({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = V(0), [s, o] = V("idle"), a = R("idle"), l = R(!1), c = R(0), d = R(0), f = R(0), h = R(null), p = R(e);
  p.current = e;
  const m = me((v) => {
    a.current = v, o(v);
  }, []), g = me(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), w = me(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, m("holding"), Kt("press"), f.current)) return;
      d.current = performance.now();
      const k = (E) => {
        const P = Math.max(0, Math.min(64, E - d.current));
        if (d.current = E, c.current += l.current ? P : -P * Uh, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(Zi), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const S = Math.min(Zi, Math.floor(c.current / t * Zi));
        r((T) => T === S ? T : S), f.current = requestAnimationFrame(k);
      };
      f.current = requestAnimationFrame(k);
    },
    [n, t, m]
  ), b = me(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return _(() => {
    const v = () => b(), k = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", k), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", k), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), w({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const k = h.current;
      a.current !== "holding" || !k || Math.hypot(v.clientX - k.x, v.clientY - k.y) > Jk && b();
    },
    onPointerUp: b,
    onPointerCancel: b,
    onPointerLeave: b,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), g());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), w());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && b();
    },
    onBlur: b,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: s, progress: i / Zi, reset: g };
}
function t5({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: s = !1,
  className: o
}) {
  const { bind: a, phase: l, reset: c } = e5({ onConfirm: i, holdMs: n, disabled: s }), d = xe(), f = st(), h = l === "committed", p = Math.round(n / 100) / 10, m = Pf(0), g = xy(m, (w) => `inset(0 ${(1 - w) * 100}% 0 0)`);
  return _(() => {
    if (!h) return;
    const w = setTimeout(c, 1600);
    return () => clearTimeout(w);
  }, [h, c]), _(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = bo(m, 1, { duration: Z.tick, ease: "linear" });
      return () => N.stop();
    }
    const w = m.get();
    if (l === "holding") {
      const N = bo(m, 1, { duration: n * (1 - w) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const b = bo(m, 0, { duration: n * w / Uh / 1e3, ease: Wh });
    return () => b.stop();
  }, [l, n, d, m]), /* @__PURE__ */ y(
    ge,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": s || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${o ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(cu, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          Q.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(cu, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ y("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function cu({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Z.settle, ease: Wh };
  return /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      Q.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ y(
      Q.span,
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
const n5 = pe.out;
function i5({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: s
}) {
  const o = R(null), a = R(null);
  return _(() => {
    o.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ y(
    Q.dialog,
    {
      ref: o,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Z.settle, ease: n5 },
      onCancel: (l) => {
        l.preventDefault(), s();
      },
      onClick: (l) => {
        l.target === l.currentTarget && s();
      },
      "data-tauri-drag-region": "false",
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ y("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(ge, { ref: a, variant: "outline", onClick: s, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(t5, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(ge, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function m4({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [s, o] = V(null);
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
  return /* @__PURE__ */ y(X, { children: [
    s ? /* @__PURE__ */ u(
      i5,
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
      Hr,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ y(X, { children: [
          /* @__PURE__ */ u("span", { className: O("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(H, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function r5({ variants: e, onSave: t, onDone: n }) {
  const i = R(null), [r, s] = V(""), [o, a] = V(!1), [l, c] = V(null), d = r.trim(), f = e.some((p) => p.name === d);
  _(() => {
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
  return /* @__PURE__ */ y("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (p) => {
    h(p);
  }, children: [
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "text-caption text-accent-ink", children: "Save these values as" }),
    /* @__PURE__ */ y("div", { className: "flex items-center gap-1.5", children: [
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
    /* @__PURE__ */ y("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { role: "status", className: O("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "text-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function o5(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -za(e));
  return { lo: Wn(Math.floor(n / r) * r, r), hi: Wn(Math.ceil(i / r) * r, r), step: r };
}
function Oa(e, t) {
  const n = o5(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function za(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Wn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const s5 = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function vi(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : s5.has(e.kind);
}
const Lo = 200;
function a5(e, t) {
  const n = {};
  for (const i of e) {
    if (!vi(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function g4(e, t, n, i) {
  const r = e.filter(vi), s = n.filter((o) => r.every((a) => (t[a.name] ?? a.default) === (o.values[a.name] ?? a.default)));
  return s.find((o) => o.name === i) ?? s[0] ?? null;
}
const l5 = /wall|thickness|lip|rim|shell/;
function c5(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: s, step: o } = Oa(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= s, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (l5.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= s; d += 1) {
      const f = Wn(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Wn(d.value, o);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const uu = "More";
function u5(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(uu, [...t.get(uu) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const d5 = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle)$/, Ba = (e) => e.kind === "int" && !d5.test(e.name);
function f5(e) {
  const t = (i) => i.main || !i.group && (i.kind === "int" ? Ba(i) : i.kind !== "float"), n = e.filter(vi);
  return { choices: n.filter(t), rest: n.filter((i) => !t(i)) };
}
function h5(e) {
  const t = e.every((n) => n.kind === "float" || n.kind === "int" && !Ba(n));
  return `${e.length} ${t ? "size" : "setting"}${e.length === 1 ? "" : "s"}`;
}
function Hh(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
function p5(e) {
  const t = [];
  for (const n of e) {
    const i = t[t.length - 1];
    i && !Array.isArray(i) && i.kind === "int" && n.kind === "int" && i.name.endsWith("_x") && n.name === `${i.name.slice(0, -1)}y` ? t[t.length - 1] = [i, n] : t.push(n);
  }
  return t;
}
const m5 = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, g5 = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, x5 = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function y5(e) {
  return x5.test(e.name) ? "mm" : m5.test(e.name) ? "°" : g5.test(e.name) ? "" : "mm";
}
const Ss = pe.out, du = "mm", fu = 4, b5 = 60, hu = 6;
function w5(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function On(e, t, n) {
  return String(t ? Math.round(e) : Wn(e, n));
}
function v5(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function k5({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function N5({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const s = xe(), o = st();
  return /* @__PURE__ */ y("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ y(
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
          /* @__PURE__ */ u("span", { className: O("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Be, { initial: !1, children: t ? /* @__PURE__ */ u(
      Q.div,
      {
        id: o,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches("input[aria-describedby]") && document.getElementById(o)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: s ? 0 : Z.settle, ease: Ss },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function qn({ param: e, onReset: t }) {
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
function ja({ value: e, int: t, step: n, param: i, floor: r = -1 / 0, onValue: s }) {
  const [o, a] = V(() => On(e, t, n)), l = R(!1);
  if (!l.current) {
    const b = On(e, t, n);
    b !== o && a(b);
  }
  const c = (b) => Math.min(i?.max ?? 1 / 0, Math.max(i?.min ?? -1 / 0, b)), d = () => {
    l.current = !1;
    const b = Number(o), N = c(t ? Math.round(b) : b);
    if (o.trim() === "" || !Number.isFinite(b) || N === e) {
      a(On(e, t, n));
      return;
    }
    s(N);
  }, f = (b, N, v) => {
    const k = c(Math.max(Math.min(r, e), t ? Math.round(b + N * v) : Wn(b + N * v, v)));
    return k !== e && s(k), k;
  }, h = R(null), p = R(0), m = (b) => {
    b.button === 0 && (h.current = { x: b.clientX, from: e, step: n, scrubbing: !1 });
  }, g = (b) => {
    const N = h.current;
    if (!N) return;
    const v = b.clientX - N.x;
    if (!N.scrubbing) {
      if (Math.abs(v) < fu) return;
      N.scrubbing = !0, b.currentTarget.setPointerCapture?.(b.pointerId);
    }
    const k = e;
    if (f(N.from, Math.round(v / fu), N.step) === k) return;
    const P = Date.now();
    P - p.current >= b5 && (p.current = P, Kt("tick"));
  }, w = (b) => {
    const N = h.current;
    h.current = null, N?.scrubbing && b.currentTarget.hasPointerCapture?.(b.pointerId) && b.currentTarget.releasePointerCapture(b.pointerId);
  };
  return {
    value: o,
    onChange: (b) => {
      l.current = !0, a(b.target.value);
    },
    onBlur: d,
    onPointerDown: m,
    onPointerMove: g,
    onPointerUp: w,
    onPointerCancel: w,
    onKeyDown: (b) => {
      if (b.key === "Enter" && d(), b.key === "Escape") {
        const N = h.current;
        h.current = null, l.current = !1, N?.scrubbing ? s(N.from) : a(On(e, t, n));
      }
      (b.key === "ArrowUp" || b.key === "ArrowDown") && (b.preventDefault(), f(e, (b.key === "ArrowUp" ? 1 : -1) * (b.shiftKey ? 10 : 1), n));
    }
  };
}
function Gh({ param: e, onValue: t }) {
  return /* @__PURE__ */ y(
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
const qh = (e) => O("text-label min-w-0 flex-1 truncate", e ? "font-semibold text-ink" : "font-normal text-ink-soft");
function M5({ id: e, param: t, value: n, dirty: i, holeCount: r, onSizeHighlight: s, onValue: o }) {
  const a = t.kind === "int", l = a ? 1 : Math.min(Oa(t, a).step, 10 ** -za(n)), c = ja({ value: n, int: a, step: l, param: t, floor: t.default > 0 ? 0 : void 0, onValue: o }), d = y5(t), f = r ? `${e}-holes` : void 0;
  return /* @__PURE__ */ y(
    "div",
    {
      className: "flex h-[30px] items-center gap-2 px-3.5",
      onFocus: () => s?.("focus", t.name),
      onBlur: (h) => {
        h.currentTarget.contains(h.relatedTarget) || s?.("focus");
      },
      onPointerEnter: (h) => {
        h.pointerType !== "touch" && s?.("hover", t.name);
      },
      onPointerLeave: (h) => {
        h.pointerType !== "touch" && s?.("hover");
      },
      children: [
        f ? /* @__PURE__ */ y("span", { className: "sr-only", id: f, children: [
          "Sizes ",
          r === 1 ? "one through hole" : `${r} through holes`,
          "."
        ] }) : null,
        /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: qh(i), children: ne(t.name) }),
        i ? /* @__PURE__ */ u(Gh, { param: t, onValue: o }) : null,
        /* @__PURE__ */ y("span", { className: "flex h-6 w-[76px] shrink-0 items-center gap-1 rounded-[4px] border border-line px-[7px] focus-within:border-accent", children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: e,
              ...c,
              inputMode: a ? "numeric" : "decimal",
              "aria-label": `${t.name} value`,
              "aria-describedby": f,
              className: O("mono-value min-w-0 flex-1 cursor-ew-resize border-0 bg-transparent p-0 text-right text-ink outline-none", i && "font-bold")
            }
          ),
          d ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value font-normal text-muted", children: d }) : null
        ] })
      ]
    }
  );
}
function Cs({ id: e, param: t, value: n, narrow: i, onValue: r }) {
  const s = t.min ?? (t.default >= 1 ? 1 : t.default >= 0 ? 0 : -1 / 0), o = t.max ?? 1 / 0, a = ja({ value: n, int: !0, step: 1, param: t, floor: s, onValue: r }), l = (c) => /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-label": `${c < 0 ? "Fewer" : "More"} ${ne(Hh(t.name)).toLowerCase()}`,
      title: c < 0 ? "One less" : "One more",
      disabled: c < 0 ? n <= s : n >= o,
      onClick: () => r(n + c),
      className: "flex h-full w-[22px] shrink-0 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:text-faint disabled:opacity-40 disabled:hover:bg-transparent",
      children: /* @__PURE__ */ u(H, { name: c < 0 ? "minus" : "plus" })
    }
  );
  return /* @__PURE__ */ y("span", { className: O("flex h-7 shrink-0 items-center rounded-[4px] border border-line focus-within:border-accent", i ? "w-[66px]" : "w-[74px]"), children: [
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
function T5({ id: e, param: t, value: n, dirty: i, onValue: r }) {
  return /* @__PURE__ */ y("div", { className: "flex h-8 items-center gap-2 px-3.5", children: [
    /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: qh(i), children: ne(Hh(t.name)) }),
    i ? /* @__PURE__ */ u(Gh, { param: t, onValue: r }) : null,
    /* @__PURE__ */ u(Cs, { id: e, param: t, value: n, onValue: r })
  ] });
}
function S5({ label: e, open: t, onOpen: n }) {
  return /* @__PURE__ */ y(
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
        /* @__PURE__ */ u(H, { name: t ? "chevron-up" : "chevron-down", className: "text-ink-soft" })
      ]
    }
  );
}
function x4({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: s,
  restLabel: o,
  unit: a,
  invalid: l,
  holeCount: c,
  onSizeHighlight: d,
  onValue: f
}) {
  const h = t.kind === "int", p = Oa(t, h), m = Math.min(p.lo, n), g = Math.max(p.hi, n), w = h ? 1 : Math.min(p.step, 10 ** -za(n)), b = xe(), N = ve(
    () => c5(t, r, s, o),
    [t, r, s, o]
  ), v = Ik({
    value: n,
    onValueChange: f,
    min: m,
    max: g,
    step: w,
    detents: N,
    pull: (g - m) * 0.045
  }), [k, E] = V(null), [P, S] = V(0);
  _(() => {
    if (!k) return;
    S(k.end === "max" ? 3 : -3);
    const B = setTimeout(() => S(0), b ? 0 : Z.tick * 1e3), $ = setTimeout(() => E(null), 1200);
    return () => {
      clearTimeout(B), clearTimeout($);
    };
  }, [k, b]);
  const T = (B) => E({ end: B }), C = (B) => {
    if (h) {
      f(Math.round(Number(B.target.value)));
      return;
    }
    v.onChange(B);
  }, M = R(!1), z = R(!1), G = (B) => {
    B.button === 0 && (M.current = !0, z.current = !1);
  }, j = (B) => {
    if (!M.current) return;
    const $ = B.currentTarget.getBoundingClientRect(), K = B.clientX > $.right + hu ? "max" : B.clientX < $.left - hu ? "min" : null;
    if (!K) {
      z.current = !1;
      return;
    }
    z.current || (K === "max" && n >= g ? (z.current = !0, T("max")) : K === "min" && n <= m && (z.current = !0, T("min")));
  }, ee = () => {
    M.current = !1, z.current = !1;
  }, W = (B) => {
    const $ = B.key === "ArrowRight" || B.key === "ArrowUp" || B.key === "PageUp", K = B.key === "ArrowLeft" || B.key === "ArrowDown" || B.key === "PageDown";
    $ && n >= g ? T("max") : K && n <= m && T("min"), v.onKeyDown(B);
  }, le = ja({ value: n, int: h, step: w, onValue: f }), q = c ? `${e}-holes` : void 0;
  return /* @__PURE__ */ y(
    "div",
    {
      className: "flex flex-col gap-1 px-3.5",
      onFocus: () => d?.("focus", t.name),
      onBlur: (B) => {
        B.currentTarget.contains(B.relatedTarget) || d?.("focus");
      },
      onPointerEnter: (B) => {
        B.pointerType !== "touch" && d?.("hover", t.name);
      },
      onPointerLeave: (B) => {
        B.pointerType !== "touch" && d?.("hover");
      },
      children: [
        q && /* @__PURE__ */ y("span", { className: "sr-only", id: q, children: [
          "Sizes ",
          c === 1 ? "one through hole" : `${c} through holes`,
          "."
        ] }),
        /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ u(
            "label",
            {
              htmlFor: e,
              title: t.description,
              className: O("text-label min-w-0 truncate", l ? "text-fail" : i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
              children: ne(t.name)
            }
          ),
          /* @__PURE__ */ y("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            v.activeLabel && n !== t.default ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: v.activeLabel }) : null,
            i ? /* @__PURE__ */ y(
              "button",
              {
                type: "button",
                title: `Back to ${t.default}`,
                "aria-label": `Reset ${t.name} to default`,
                onClick: () => f(t.default),
                className: "text-caption rounded-[2px] text-muted decoration-line underline-offset-2 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                children: [
                  "was ",
                  t.default
                ]
              }
            ) : null,
            /* @__PURE__ */ u(
              "input",
              {
                ...le,
                "aria-describedby": a ? `${e}-unit` : q,
                "aria-invalid": l,
                inputMode: h ? "numeric" : "decimal",
                "aria-label": `${t.name} value`,
                className: O(
                  "mono-value w-12 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
                  l ? "text-fail" : "text-ink",
                  i && "font-bold"
                )
              }
            ),
            a && /* @__PURE__ */ u("span", { id: `${e}-unit`, className: "text-caption text-muted", children: a })
          ] })
        ] }),
        /* @__PURE__ */ y(
          Q.div,
          {
            className: "relative",
            animate: { x: P },
            transition: { duration: b ? 0 : Z.tick, ease: Ss },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": q,
                  min: m,
                  max: g,
                  step: w,
                  value: n,
                  onChange: C,
                  onKeyDown: W,
                  onPointerDown: G,
                  onPointerMove: j,
                  onPointerUp: ee,
                  onPointerCancel: ee,
                  onLostPointerCapture: ee,
                  "aria-label": ne(t.name),
                  "aria-invalid": l,
                  "aria-valuetext": a ? `${n} ${a}` : `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": g === m ? 0 : (n - m) / (g - m) }
                }
              ),
              /* @__PURE__ */ u($k, { detents: v.detents, min: m, max: g, activeDetent: v.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(Be, { children: k ? /* @__PURE__ */ u(
          Q.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: b ? 0 : Z.settle, ease: Ss },
            className: "text-caption text-accent-ink",
            children: k.end === "max" ? `${On(g, h, w)} ${a ?? du} · widest this will go` : `${On(m, h, w)} ${a ?? du} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function C5({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-3.5 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
        children: ne(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(qn, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": ne(t.name),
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
function A5({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const s = R(n);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: ne(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(qn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > Lo * 0.8 ? /* @__PURE__ */ y("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        Lo
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: Lo,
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
function P5({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: s,
  sample: o = ""
}) {
  const a = t.options ?? [], l = !!(t.font && s?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
          children: ne(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(qn, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(jk, { id: e, options: a, fonts: s ?? [], value: n, sample: o, onValue: r }) : c ? /* @__PURE__ */ u(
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
const pu = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function E5({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const s = n.toLowerCase(), o = pu.some((a) => a.hex === s);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: ne(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(qn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: s })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      pu.map((a) => /* @__PURE__ */ u(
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
              "aria-label": `${ne(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function D5({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: s
}) {
  const [o, a] = V(!1), [l, c] = V(null), d = r?.kept ?? [], f = R(s);
  f.current = s;
  const h = R(!0);
  _(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (g) => {
    const w = g.target.files?.[0];
    if (g.target.value = "", !(!w || !r)) {
      a(!0), c(null);
      try {
        const b = await r.onAdd(w);
        h.current && f.current(b);
      } catch (b) {
        h.current && c(`${w.name} was not added: ${b instanceof Error ? b.message : String(b)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: ne(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(qn, { param: t, onReset: () => s(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "text-ink"), children: ne(n) })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((g) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": g.name === n,
          "aria-label": ne(g.name),
          title: ne(g.name),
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
      r ? /* @__PURE__ */ y(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: O(
            m,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            o && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(H, { name: "plus" }),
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
                "aria-label": `${ne(t.name)}, add a logo or drawing`,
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
const L5 = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function y4({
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
  variants: b = [],
  onSaveVariant: N,
  fonts: v
}) {
  const k = R(d);
  k.current = d;
  const E = ve(() => i.filter(vi), [i]), P = ve(() => i.filter((F) => !vi(F)), [i]), { choices: S, rest: T } = ve(() => f5(E), [E]), C = ve(() => {
    const F = (Y) => Y.kind === "layout" || Y.kind === "artwork" || Y.kind === "str";
    return p5([...S.filter(F), ...S.filter((Y) => !F(Y))]);
  }, [S]), { lead: M, folds: z } = ve(() => u5(T), [T]), [G, j] = V({}), ee = (F) => G[F] ?? S.length === 0, W = E.find((F) => F.kind === "str" && F.name === "text") ?? E.find((F) => F.kind === "str"), le = W ? String(l[W.name] ?? W.default) : "", q = ve(() => a5(i, l), [i, l]), B = Object.keys(q).length, $ = !S.some((F) => F.name in q) && T.every((F) => !(F.name in q) || F.kind === "int" || F.kind === "float"), [K, he] = V(!1), $e = K ? null : m, dt = R(null), at = me((F) => {
    if (F)
      return () => {
        F.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && dt.current?.textContent && dt.current.focus();
        });
      };
  }, []);
  K && B === 0 && he(!1);
  const Te = st(), lt = R(void 0);
  Qe(() => {
    if (!t || lt.current === t) return;
    const F = z.find((ae) => ae.params.some((Pe) => Pe.name === t.param));
    if (F && !ee(F.name)) {
      j((ae) => ({ ...ae, [F.name]: !0 }));
      return;
    }
    lt.current = t;
    const Y = document.getElementById(Te + t.param);
    Y?.focus({ preventScroll: !0 }), Y?.scrollIntoView?.({ block: "nearest" });
  }, [t, z, G, Te]);
  const Oe = (F, Y) => {
    c({ ...l, [F]: Y });
  }, wt = h?.size_mm ? [h.size_mm[0], h.size_mm[1]] : null, Qt = (F, Y) => {
    const ae = String(l[F.name] ?? F.default);
    return /* @__PURE__ */ u(
      Zk,
      {
        param: F,
        value: ae,
        dirty: Y,
        footprint: wt,
        sizes: h?.compartments?.find((Pe) => Pe.layout === ae)?.cells ?? null,
        reset: Y ? /* @__PURE__ */ u(qn, { param: F, onReset: () => Oe(F.name, F.default) }) : null,
        onValue: (Pe) => Oe(F.name, Pe)
      },
      F.name
    );
  }, Wt = (F) => l[F.name] ?? F.default, Lt = (F) => {
    const Y = { id: `${Te}${F.name}`, param: F, dirty: F.name in q }, ae = l[F.name] ?? F.default;
    if (F.kind === "bool") return /* @__PURE__ */ u(C5, { ...Y, value: ae, onValue: (ie) => Oe(F.name, ie) }, F.name);
    if (Ba(F)) return /* @__PURE__ */ u(T5, { ...Y, value: Wt(F), onValue: (ie) => Oe(F.name, ie) }, F.name);
    if (F.kind === "int" || F.kind === "float") {
      const ie = e?.filter((x) => x.param === F.name).length;
      return /* @__PURE__ */ u(
        M5,
        {
          ...Y,
          holeCount: ie,
          onSizeHighlight: ie ? n : void 0,
          value: ae,
          onValue: (x) => Oe(F.name, x)
        },
        F.name
      );
    }
    if (F.kind === "choice")
      return /* @__PURE__ */ u(P5, { ...Y, value: String(ae), onValue: (ie) => Oe(F.name, ie), fonts: v, sample: le }, F.name);
    if (F.kind === "artwork")
      return /* @__PURE__ */ u(D5, { ...Y, value: String(ae), source: g, onValue: (ie) => Oe(F.name, ie) }, F.name);
    if (F.kind === "layout") return Qt(F, Y.dirty);
    const Pe = F.kind === "str" ? A5 : E5;
    return /* @__PURE__ */ u(Pe, { ...Y, value: String(ae), onValue: (ie) => Oe(F.name, ie) }, F.name);
  }, ct = (F) => {
    if (Array.isArray(F)) {
      const [Y, ae] = F, Pe = Y.name in q || ae.name in q, ie = ne(Y.name.slice(0, -2));
      return /* @__PURE__ */ y("div", { role: "group", "aria-label": ie, className: "flex h-8 items-center gap-1.5 px-3.5", children: [
        /* @__PURE__ */ u("span", { title: [Y.description, ae.description].filter(Boolean).join(`
`), className: O("text-label min-w-0 truncate", Pe ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: ie }),
        Pe ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: `Back to ${Y.default} × ${ae.default}`,
            "aria-label": `Reset ${ie.toLowerCase()} to default`,
            onClick: () => c({ ...l, [Y.name]: Y.default, [ae.name]: ae.default }),
            className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ) : null,
        /* @__PURE__ */ u("span", { className: "flex-1" }),
        /* @__PURE__ */ u(Cs, { narrow: !0, id: Te + Y.name, param: Y, value: Wt(Y), onValue: (x) => Oe(Y.name, x) }),
        /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "text-label font-normal text-muted", children: "×" }),
        /* @__PURE__ */ u(Cs, { narrow: !0, id: Te + ae.name, param: ae, value: Wt(ae), onValue: (x) => Oe(ae.name, x) })
      ] }, Y.name);
    }
    return Lt(F);
  };
  return E.length === 0 && !w && !s ? null : /* @__PURE__ */ y("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    /* @__PURE__ */ y(
      "div",
      {
        className: "flex flex-col",
        onPointerDown: (F) => {
          const Y = F.target;
          if (!d || F.button || !(Y instanceof HTMLInputElement) || Y.type !== "range" && !["numeric", "decimal"].includes(Y.inputMode)) return;
          d(!0);
          const ae = ["pointerup", "pointercancel", "blur"], Pe = () => {
            for (const ie of ae) window.removeEventListener(ie, Pe);
            k.current?.(!1);
          };
          for (const ie of ae) window.addEventListener(ie, Pe);
        },
        children: [
          o,
          C.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-2 py-2", children: C.map(ct) }) : null,
          /* @__PURE__ */ y("div", { className: O("flex flex-col not-first:border-t not-first:border-line-soft", !r && "has-[>[data-rest]:empty]:hidden"), children: [
            s ? /* @__PURE__ */ u(S5, { label: T.length > 0 ? h5(T) : "More", open: r, onOpen: s }) : null,
            /* @__PURE__ */ y("div", { "data-rest": !0, hidden: !r, className: r ? "peer flex flex-col empty:hidden" : void 0, children: [
              p ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
                /* @__PURE__ */ y("p", { className: "text-label flex items-center gap-2 text-fail", children: [
                  /* @__PURE__ */ u(H, { name: "warning" }),
                  "Build failed at these values"
                ] }),
                /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: p }),
                /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
              ] }) : null,
              P.length > 0 ? /* @__PURE__ */ y(X, { children: [
                /* @__PURE__ */ u(k5, { children: "Set by the plan" }),
                /* @__PURE__ */ u("dl", { className: "flex flex-col", children: P.map((F) => /* @__PURE__ */ y("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: F.description, children: [
                  /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
                  /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: ne(F.name) }),
                  /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(l[F.name] ?? F.default) })
                ] }, F.name)) })
              ] }) : null,
              M.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col pb-2", children: M.map(Lt) }) : null,
              z.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col", children: z.map((F) => /* @__PURE__ */ u(
                N5,
                {
                  fold: F,
                  open: ee(F.name),
                  changed: F.params.some((Y) => Y.name in q),
                  onToggle: () => j((Y) => ({ ...Y, [F.name]: !ee(F.name) })),
                  children: F.params.map(Lt)
                },
                F.name
              )) }) : null,
              a,
              w ? /* @__PURE__ */ y(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => w(i.some((F) => F.kind === "color")),
                  className: "text-label chrome flex h-9 items-center gap-2 border-t border-line-soft px-3.5 text-left font-normal text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(H, { name: "chat" }),
                    i.some((F) => F.kind === "color") ? "Suggest other colors" : "Suggest colors"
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
        ref: dt,
        tabIndex: -1,
        role: "status",
        className: $e ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: $e
      }
    ),
    B > 0 && K && N ? /* @__PURE__ */ u("div", { ref: at, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      r5,
      {
        variants: b,
        onSave: N,
        onDone: () => he(!1)
      }
    ) }) : B > 0 ? /* @__PURE__ */ y("div", { ref: at, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
      /* @__PURE__ */ y("div", { className: "flex h-[22px] items-center gap-2", children: [
        /* @__PURE__ */ y("span", { className: "text-label flex-1 whitespace-nowrap text-ink-soft", children: [
          B,
          " unsaved ",
          $ ? B === 1 ? "size" : "sizes" : B === 1 ? "change" : "changes"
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
      /* @__PURE__ */ y("div", { className: "flex gap-1.5 [&_button]:h-[30px] [&_button]:px-1 [&_button]:text-xs", children: [
        /* @__PURE__ */ u("span", { className: "flex min-w-0 flex-1 [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
          Fk,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => f(q)
          }
        ) }),
        N ? /* @__PURE__ */ u(
          ge,
          {
            title: "Keep these values under a name, and switch between them at the top of this card.",
            onClick: () => he(!0),
            className: "min-w-0 flex-1 text-ink",
            children: "Save as variant"
          }
        ) : null
      ] })
    ] }) : null
  ] });
}
function b4({ stats: e, building: t, now: n, room: i, onChooseJoint: r }) {
  if (!e?.size_mm) return null;
  const s = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ y("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(mu, { label: "Finished", size: e.finished_bbox }) : null,
    /* @__PURE__ */ u(mu, { label: e.finished_bbox ? "With fins" : void 0, size: n ?? e.size_mm, fading: t }),
    i ? /* @__PURE__ */ u("span", { className: "text-xs leading-4", title: i.title, children: i.text }) : null,
    s ? /* @__PURE__ */ y("span", { className: "text-caption", children: [
      "Prints in ",
      s,
      " pieces",
      e.joint ? `, ${L5[e.joint]}` : null
    ] }) : null,
    s && e.joint && r ? /* @__PURE__ */ u(ge, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: r, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ y("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        v5(e.meshes)
      ] })
    ) : null
  ] });
}
function mu({ label: e, size: t, fading: n }) {
  return /* @__PURE__ */ y("span", { className: O("text-caption transition-opacity", n && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: w5(t) })
  ] });
}
const Kh = Ds(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: s, children: o, ...a }, l) {
  const [c, d] = V(null), f = me(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Qe(f, [f]), _(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : Vu(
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
}), Xh = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function R5(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const Yh = "nurb.exportFormat";
function V5() {
  try {
    const e = localStorage.getItem(Yh);
    if (Xh.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function w4({ ref: e, partId: t, export: n, status: i, revision: r, runId: s, openIn: o }) {
  const [a, l] = V(V5), [c, d] = V(!1), [f, h] = V(null), [p, m] = V(null), g = R(null), w = R(null), b = R(null), N = R(null), v = R(0);
  fp(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const k = R({ partId: t, revision: r, runId: s });
  _(() => {
    const T = k.current;
    T.partId === t && Object.is(T.revision, r) && Object.is(T.runId, s) || (k.current = { partId: t, revision: r, runId: s }, v.current += 1, h(null), m(null));
  }, [t, r, s]), _(() => {
    if (!c) return;
    const T = (M) => {
      const z = M.target;
      g.current?.contains(z) || N.current?.contains(z) || d(!1);
    }, C = (M) => {
      if (M.key === "Escape") {
        d(!1), w.current?.focus();
        return;
      }
      if (M.key !== "ArrowDown" && M.key !== "ArrowUp") return;
      const z = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (z.length === 0) return;
      M.preventDefault();
      const G = M.key === "ArrowDown" ? 1 : -1, j = z.indexOf(document.activeElement), ee = j === -1 ? G === 1 ? 0 : z.length - 1 : (j + G + z.length) % z.length;
      z[ee].focus();
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", C), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", C);
    };
  }, [c]);
  const E = async (T, C) => {
    const M = ++v.current;
    h(T), m(null);
    try {
      await C(), M === v.current && d(!1);
    } catch (z) {
      if (M !== v.current) return;
      m(z instanceof Error ? z.message : "The export did not finish."), d(!0);
    } finally {
      M === v.current && h(null);
    }
  }, P = (T) => E(T, () => n(T)), S = (T) => {
    l(T);
    try {
      localStorage.setItem(Yh, T);
    } catch {
    }
    P(T);
  };
  return /* @__PURE__ */ y("div", { ref: g, className: "relative flex-1", children: [
    /* @__PURE__ */ y("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ y(
        "button",
        {
          type: "button",
          disabled: f !== null,
          onClick: () => {
            P(a);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u(H, { name: "download" }),
            f ? "Preparing…" : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: w,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": c,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => d((T) => !T),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
        }
      )
    ] }),
    c ? /* @__PURE__ */ y(
      Kh,
      {
        ref: N,
        anchor: w,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: xi(r) }) : null
          ] }),
          p ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ y(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                Xh.map((T) => {
                  const C = f === T.format, M = a === T.format;
                  return /* @__PURE__ */ y(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": M || void 0,
                      onClick: () => S(T.format),
                      className: O(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        M && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "text-label text-ink", children: T.format.toUpperCase() }),
                          M ? /* @__PURE__ */ u(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          C ? /* @__PURE__ */ y("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : T.recommended ? /* @__PURE__ */ u("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: T.caption })
                      ]
                    },
                    T.format
                  );
                }),
                o ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: f !== null,
                    onClick: () => {
                      E("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ y("span", { className: "text-label text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        f === "slicer" ? /* @__PURE__ */ y("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null,
                /* @__PURE__ */ y(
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
                      /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        f === "gif" ? /* @__PURE__ */ y("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
          ),
          i ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: R5(i) }) }) : null
        ]
      }
    ) : null
  ] });
}
function v4({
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
  const c = R(null);
  return _(() => {
    const d = (h) => {
      const p = h.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ y(
    Kh,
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
        /* @__PURE__ */ y("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((d) => {
          const f = d.name === n;
          return /* @__PURE__ */ y(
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
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: d.label }),
                d.name === i ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
              ]
            },
            d.name
          );
        }),
        /* @__PURE__ */ u("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ y(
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
        o ? /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left text-caption text-muted transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u(H, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function _a({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ y(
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
const As = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", Pn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Ji = "text-caption text-muted";
function k4({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: s,
  onClose: o
}) {
  const [a, l] = V("catalog"), [c, d] = V(""), [f, h] = V(null), [p, m] = V(""), [g, w] = V("256"), [b, N] = V("256"), [v, k] = V("256"), [E, P] = V(""), [S, T] = V(""), [C, M] = V(null);
  _(() => {
    const W = (le) => {
      le.key === "Escape" && o();
    };
    return window.addEventListener("keydown", W), () => window.removeEventListener("keydown", W);
  }, [o]);
  const z = ve(() => {
    const W = c.trim().toLowerCase(), le = W ? e.filter(
      ($) => $.label.toLowerCase().includes(W) || $.brand.toLowerCase().includes(W) || As($.bed).toLowerCase().includes(W)
    ) : e, q = [], B = /* @__PURE__ */ new Map();
    for (const $ of le)
      B.has($.brand) || (B.set($.brand, []), q.push($.brand)), B.get($.brand).push($);
    return q.map(($) => ({ brand: $, rows: B.get($) }));
  }, [e, c]), G = (W) => {
    W && !p.trim() && m(W.trim()), M(null), l("custom");
  }, j = () => {
    if (!s) return;
    const W = p.trim();
    if (!W) {
      M("Give this printer a name.");
      return;
    }
    const le = [Number(g), Number(b), Number(v)];
    if (le.some((q) => !Number.isFinite(q) || q < 10 || q > 2e3)) {
      M("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    M(null), s({
      label: W,
      bed: [le[0], le[1], le[2]],
      ...E.trim() ? { slicer: E.trim() } : {},
      ...S ? { slicer_app: S } : {}
    });
  }, ee = C || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (W) => W.target === W.currentTarget && o(),
      children: /* @__PURE__ */ y(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              _a,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(Li, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ y("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ y("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                s ? /* @__PURE__ */ u(
                  gs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (W) => {
                      M(null), l(W);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ y("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: (W) => d(W.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ y(X, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: z.length === 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                s ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: () => G(c),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : z.map((W) => /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: W.brand }),
                W.rows.map((le) => {
                  const q = f === le.name;
                  return /* @__PURE__ */ y(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": q,
                      onClick: () => h(le.name),
                      className: O(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        q ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: q ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: le.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: As(le.bed) })
                      ]
                    },
                    le.name
                  );
                })
              ] }, W.brand)) }),
              ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
              /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                s ? /* @__PURE__ */ y("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => G(c),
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
            ] }) : /* @__PURE__ */ y(
              "form",
              {
                className: "flex min-h-0 flex-1 flex-col",
                onSubmit: (W) => {
                  W.preventDefault(), j();
                },
                children: [
                  /* @__PURE__ */ y("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Ji, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: Pn,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (W) => m(W.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Ji, children: "Build volume (mm)" }),
                      /* @__PURE__ */ y("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${Pn} font-mono tabular-nums`,
                              value: g,
                              onChange: (W) => w(W.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-y",
                              inputMode: "decimal",
                              className: `${Pn} font-mono tabular-nums`,
                              value: b,
                              onChange: (W) => N(W.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-z",
                              inputMode: "decimal",
                              className: `${Pn} font-mono tabular-nums`,
                              value: v,
                              onChange: (W) => k(W.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Ji, children: "Preferred slicer" }),
                      /* @__PURE__ */ y(
                        "select",
                        {
                          name: "slicer-app",
                          className: Pn,
                          value: S,
                          onChange: (W) => T(W.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((W) => /* @__PURE__ */ u("option", { value: W.name, children: W.label }, W.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Ji, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: Pn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: E,
                          onChange: (W) => P(W.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
                  /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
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
const an = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ei = "text-caption text-muted";
function N4({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: s,
  onReset: o,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = V(l), [f, h] = V(e.nozzle), [p, m] = V(String(e.bed[0] ?? 256)), [g, w] = V(String(e.bed[1] ?? 256)), [b, N] = V(String(e.bed[2] ?? 256)), [v, k] = V(e.slicer ?? ""), [E, P] = V(e.slicer_app ?? ""), [S, T] = V(null), [C, M] = V(l);
  _(() => {
    const j = (ee) => {
      ee.key === "Escape" && a();
    };
    return window.addEventListener("keydown", j), () => window.removeEventListener("keydown", j);
  }, [a]);
  const z = () => {
    const j = c.trim();
    if (!j) {
      T("Give this printer a name.");
      return;
    }
    const ee = [Number(p), Number(g), Number(b)];
    if (ee.some((W) => !Number.isFinite(W) || W < 10 || W > 2e3)) {
      T("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    T(null), M(c), s({
      ...e.id ? { name: j, nozzle: f } : { label: j },
      bed: [ee[0], ee[1], ee[2]],
      slicer: v.trim(),
      slicer_app: E
    });
  }, G = S || (C === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (j) => j.target === j.currentTarget && a(),
      children: /* @__PURE__ */ y(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              _a,
              {
                label: "Edit printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(Li, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ y(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (j) => {
                  j.preventDefault(), z();
                },
                children: [
                  /* @__PURE__ */ y("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ y("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ y("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: ei, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: an,
                            value: c,
                            maxLength: 80,
                            onChange: (j) => {
                              d(j.target.value), T(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ y("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: ei, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: an, value: f, onChange: (j) => h(j.target.value), children: e.nozzles.map((j) => /* @__PURE__ */ y("option", { value: j, children: [
                          j,
                          " mm"
                        ] }, j)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ y("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ y("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: ei, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ y("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          As(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ y("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-x",
                              inputMode: "decimal",
                              className: `${an} font-mono tabular-nums`,
                              value: p,
                              onChange: (j) => m(j.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-y",
                              inputMode: "decimal",
                              className: `${an} font-mono tabular-nums`,
                              value: g,
                              onChange: (j) => w(j.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-z",
                              inputMode: "decimal",
                              className: `${an} font-mono tabular-nums`,
                              value: b,
                              onChange: (j) => N(j.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ei, children: "Preferred slicer" }),
                      /* @__PURE__ */ y(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: an,
                          value: E,
                          onChange: (j) => P(j.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((j) => /* @__PURE__ */ u("option", { value: j.name, children: j.label }, j.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ y("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ei, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: an,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: v,
                          onChange: (j) => k(j.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  G ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: G }) : null,
                  /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4", children: [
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
const F5 = "" + new URL("nurb-lockup.svg", import.meta.url).href, I5 = "" + new URL("nurb-mark-16.svg", import.meta.url).href, $5 = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, O5 = "" + new URL("nurb-mark-small.svg", import.meta.url).href, z5 = "" + new URL("favicon.svg", import.meta.url).href, B5 = "" + new URL("auth-plane.svg", import.meta.url).href, j5 = "" + new URL("ghost-bracket.svg", import.meta.url).href, _5 = "" + new URL("404-squiggle.svg", import.meta.url).href, Qh = { lockup: F5, mark: I5, markOutline: $5, markSmall: O5, favicon: z5, authPlane: B5, ghostBracket: j5, squiggle: _5 }, Zh = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), ti = 240, er = 148;
function Ut(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Jh({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((M) => M > 0) ? e : null, r = i ?? [1, 1, 1], s = Math.max(...r), [o, a, l] = r.map((M) => M / s), c = [
    Ut(0, 0, 0),
    Ut(o, 0, 0),
    Ut(o, a, 0),
    Ut(0, a, 0),
    Ut(0, 0, l),
    Ut(o, 0, l),
    Ut(o, a, l),
    Ut(0, a, l)
  ], d = c.map((M) => M[0]), f = c.map((M) => M[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), g = Math.max(...f), w = Math.min((ti - 60) / (p - h), (er - 40) / (g - m)), b = ti / 2 - (h + p) / 2 * w, N = er / 2 - (m + g) / 2 * w, v = (M) => `${(c[M][0] * w + b).toFixed(1)},${(c[M][1] * w + N).toFixed(1)}`, k = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, E = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, P = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, S = ti / 2, T = Math.max(...c.map((M) => M[1])) * w + N + 6, C = (p - h) * w / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${ti} ${er}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ y("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: k }),
    /* @__PURE__ */ u("polygon", { points: E }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ y("svg", { viewBox: `0 0 ${ti} ${er}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: S, cy: T, rx: C, ry: C * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ y("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: k, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const W5 = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', U5 = W5.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function M4({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: U5 }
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
const H5 = pe.out, G5 = { duration: 0 }, q5 = typeof window > "u" ? _ : Qe;
function K5({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = R(null), [r, s] = V({ status: "loading", instant: !1 }), o = R(t);
  o.current = t;
  const a = R(n);
  return a.current = n, q5(() => {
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
function X5({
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
  const f = xe() === !0, { ref: h, status: p, instant: m } = K5({ src: e, onReady: l, onError: c }), g = p === "ready", w = f || m, b = w ? G5 : { duration: Z.arrive, ease: H5 };
  return /* @__PURE__ */ y(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: O("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          Q.img,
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
            transition: b
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(H, { name: "image" }) }) : null
      ]
    }
  );
}
const gu = 3e4;
function Y5(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = V(() => Date.now());
  return _(() => {
    if (!e || Number.isNaN(n)) return;
    const s = n + gu - Date.now();
    if (s <= 0) return;
    const o = setTimeout(() => r(Date.now()), s);
    return () => clearTimeout(o);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < gu : !1;
}
function T4({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const s = Ry(e.bbox), o = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Vf(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Y5(c, e.buildingSince), h = hh(), p = Ou(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ y(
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
                X5,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Jh, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Hr,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Q5, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "text-caption truncate text-muted normal-case", children: [s ? `${s} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ y("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : o ?? (d ? "" : xi(e.revision)) })
        ] })
      ]
    }
  );
}
function Q5({ name: e, onDone: t }) {
  const [n, i] = V(e), r = R(!1), s = (o) => {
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
function S4({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = hh(), r = Ou(), s = Vf(e.builtAt), o = e.pictures.slice(0, 4);
  return /* @__PURE__ */ y("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ y("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
          children: o.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(H, { name: "folder" }) }) : (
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
            ) : /* @__PURE__ */ u(Jh, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Hr,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ y("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ y("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
        /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : s ? `Built ${s}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function C4({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ y("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Zh(Qh.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "text-caption text-on-stage-muted", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ge, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ge, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function A4({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ y("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: Zh(Qh.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function P4({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: s }) {
  return /* @__PURE__ */ y(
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
function Z5({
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
function E4({ children: e, className: t }) {
  return /* @__PURE__ */ u(Z5, { className: O("items-center justify-center", t), children: e });
}
const xu = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, J5 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function e3(e, t) {
  return J5.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function D4({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !e3(i, t);
      return /* @__PURE__ */ y("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${xu.oring}` } : { backgroundColor: xu[i.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ y("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          i.count
        ] })
      ] }, i.name);
    }) }),
    n ? /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        className: "chrome text-caption border-t border-line-soft px-4 py-2 text-left text-accent-ink transition-colors hover:text-accent",
        onClick: n,
        children: t?.length ? "Edit your hardware" : "Add the hardware you own"
      }
    ) : null
  ] });
}
function L4(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const s = t.get(r.name), o = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, s ? { ...s, count: s.count + r.count } : { ...r, note: o ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function R4({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ y(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ y(X, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function V4() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function t3({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center px-4", t), children: e });
}
function F4({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(t3, { className: n, children: /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function I4({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center gap-1 px-3", t), children: e });
}
const n3 = vn(null);
function $4({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: s }) {
  const o = Fe(n3);
  return /* @__PURE__ */ y("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...s ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      _a,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || o ? /* @__PURE__ */ y("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          o ? /* @__PURE__ */ u(Li, { icon: "sidebar", label: `Fold the chat (${o.keys})`, className: "-mr-2", onClick: o.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function i3({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function r3({ rows: e }) {
  return /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u(i3, { children: "Set by the plan" }),
    /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-3", children: e.map((t) => /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
      /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: ne(t.name) }),
      /* @__PURE__ */ u("span", { className: "flex-1" }),
      /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: t.value })
    ] }, t.name)) })
  ] });
}
function O4({
  label: e,
  choices: t = !1,
  unsaved: n = 0,
  variantPicker: i,
  pinned: r,
  notes: s,
  params: o,
  problem: a,
  print: l,
  actions: c,
  printRef: d,
  cardRef: f,
  folded: h = !1,
  onFold: p
}) {
  const m = h && !t, g = i ? /* @__PURE__ */ y("div", { className: "flex h-10 items-center gap-2 border-b border-line-soft px-3.5", children: [
    /* @__PURE__ */ u("span", { className: "text-label flex-1 font-normal text-ink-soft", children: "Variant" }),
    i
  ] }) : null, w = /* @__PURE__ */ y(X, { children: [
    r?.length ? /* @__PURE__ */ u(r3, { rows: r }) : null,
    s
  ] });
  return /* @__PURE__ */ y(
    "aside",
    {
      "aria-label": "Settings and printing",
      className: `pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end justify-between gap-4 *:pointer-events-auto ${m ? "absolute inset-y-0 right-0" : ""}`,
      children: [
        m ? /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            "aria-expanded": !1,
            title: "Show the sizes",
            onClick: () => p?.(!1),
            className: "panel chrome flex h-10 shrink-0 items-center gap-2.5 px-3.5 text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { className: "text-label font-medium text-ink-soft", children: e }),
              n ? /* @__PURE__ */ y("span", { className: "text-label text-accent-ink", children: [
                n,
                " unsaved"
              ] }) : null,
              /* @__PURE__ */ u(H, { name: "chevron-down", className: "text-ink-soft" })
            ]
          }
        ) : null,
        /* @__PURE__ */ u("section", { ref: f, "aria-label": "Settings", hidden: m, className: m ? void 0 : "panel flex min-h-0 w-full flex-col overflow-hidden", children: /* @__PURE__ */ u("div", { className: "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto", children: o({ top: g, details: w }) }) }),
        /* @__PURE__ */ y("section", { ref: d, "aria-label": "Print", className: "panel flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden", children: [
          /* @__PURE__ */ y("div", { className: "min-h-0 overflow-y-auto", children: [
            h && a ? /* @__PURE__ */ y("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
              /* @__PURE__ */ u(H, { name: "warning", className: "text-fail" }),
              /* @__PURE__ */ u("span", { className: "text-label min-w-0 flex-1 truncate font-semibold text-ink", children: a.text }),
              /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: a.onShow,
                  className: "text-label rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  children: "Show"
                }
              )
            ] }) : null,
            l
          ] }),
          /* @__PURE__ */ u("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: c })
        ] })
      ]
    }
  );
}
const o3 = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, s3 = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function z4({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: s }) {
  const o = o3[n];
  return /* @__PURE__ */ y("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          o ? /* @__PURE__ */ u("span", { className: O("shrink-0", s3[n]), children: /* @__PURE__ */ u(H, { name: o }) }) : null,
          /* @__PURE__ */ u("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: O("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: s })
  ] });
}
function B4({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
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
      children: /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
        /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ y("span", { className: "text-label font-normal text-ink-soft", children: [
            s,
            " sharp ",
            s === 1 ? "edge" : "edges"
          ] }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "text-label text-accent-ink", children: i ? "Hide" : "Show" })
        ] }),
        i ? /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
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
const ep = pe.out, Ro = 3;
function yu(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function a3({ from: e, to: t }) {
  const [n, i] = [yu(e), yu(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function j4({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: s,
  onAsk: o
}) {
  const a = xe();
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ y(
    Q.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : Z.settle, ease: ep },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ y("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${xi(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            xi(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ y("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, Ro).map((l) => /* @__PURE__ */ y("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: ne(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: a3(l) })
            ] }, l.name)),
            r.length > Ro ? /* @__PURE__ */ y("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - Ro,
              " more"
            ] }) : null
          ] }) : null,
          r.length && s || o ? /* @__PURE__ */ y("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && s ? /* @__PURE__ */ u(ge, { variant: "ink", onClick: s, children: "Undo" }) : null,
            o ? /* @__PURE__ */ u(ge, { title: "Writes the request in the chat for you to send", onClick: o, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function _4({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = xe(), s = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ u(Be, { children: e.length > 0 ? /* @__PURE__ */ y(
    Q.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Z.settle, ease: ep },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ y("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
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
function W4({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const bu = pe.out;
function U4({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(l3, { expected: t ?? null, label: n }, "building") : null });
}
function H4({ children: e, hint: t }) {
  return /* @__PURE__ */ y(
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
function l3({ expected: e, label: t }) {
  const n = xe(), [i] = V(() => performance.now()), [r, s] = V(0), [o, a] = V(!1);
  return _(() => {
    const l = setInterval(() => s((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ y(
    Q.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Z.settle, ease: bu, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: Z.settle, ease: bu },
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
        /* @__PURE__ */ u("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: Ei(r) }),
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
const tp = pe.out, c3 = 3e3;
function G4({ on: e }) {
  const t = xe();
  return /* @__PURE__ */ u(Be, { children: e ? /* @__PURE__ */ u(
    Q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Z.settle, ease: tp },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function q4({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = xe(), s = R(e), [o, a] = V(!1), [l, c] = V(!1);
  _(() => {
    const h = s.current;
    if (s.current = e, c(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), c3);
    return () => clearTimeout(p);
  }, [e]);
  const d = e ? "working" : o ? "finished" : null, f = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : Z.settle, ease: tp }
  };
  return /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ u(Be, { mode: "popLayout", initial: !1, children: d ? /* @__PURE__ */ u(
    Q.div,
    {
      ...f,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: d === "working" ? /* @__PURE__ */ y(X, { children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ y("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
          e,
          " is working"
        ] }),
        t ? /* @__PURE__ */ u("span", { className: "truncate text-muted max-sm:hidden", children: t }) : null,
        i ? /* @__PURE__ */ y(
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
      ] }) : /* @__PURE__ */ y(X, { children: [
        /* @__PURE__ */ u("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ u("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ u("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    d
  ) : null }) });
}
const u3 = pe.out;
function K4({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const s = xe() === !0, o = s ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ y(
    Q.div,
    {
      ...o,
      transition: { duration: s ? 0 : Z.settle, ease: u3 },
      className: O("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ y("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(ge, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ge, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const wu = pe.out;
function d3(e, t = 900) {
  const [n, i] = V({ direction: null, from: e, changeId: 0, flashing: !1 }), r = R(e), s = R(null);
  return _(() => {
    const o = r.current;
    Object.is(o, e) || (r.current = e, e - o !== 0 && (i((a) => ({
      direction: e > o ? "up" : "down",
      from: o,
      changeId: a.changeId + 1,
      flashing: !0
    })), s.current && clearTimeout(s.current), s.current = setTimeout(() => {
      s.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), _(() => () => s.current ? clearTimeout(s.current) : void 0, []), n;
}
function X4({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: s, flashing: o, changeId: a } = d3(e, i), l = xe(), c = t ? t(e) : String(e), [d, f] = V(c);
  _(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : Z.settle, ease: wu }, p = { duration: l ? 0 : Z.tick * 2, ease: wu };
  return /* @__PURE__ */ y(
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
          Q.span,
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
          Q.span,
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
          Q.svg,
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
const f3 = pe.out, vu = [100, 93, 97, 88, 95, 91];
function h3(e, t) {
  return t > 1 && e === t - 1 ? 62 : vu[(e * 7 + 3) % vu.length];
}
function p3({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = V(!1), s = R(0);
  return _(() => {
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
function Y4({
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
  const { showSkeleton: c } = p3({ loading: e, delay: s, minVisible: o }), d = xe(), f = R(null), h = R(null), [p, m] = V(!1), g = r ?? n * i, w = { duration: d ? 0 : Z.settle, ease: f3 };
  return _(() => {
    const b = f.current;
    if (!b || typeof ResizeObserver > "u") return;
    const N = () => m(b.scrollHeight - b.clientHeight > 1);
    N();
    const v = new ResizeObserver(N);
    return v.observe(b), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ y(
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
          Q.div,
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
          Q.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: w,
            children: Array.from({ length: n }, (b, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${h3(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const ku = pe.out, Nu = 0.35, m3 = 2200;
function Q4({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: s = "Complete",
  className: o
}) {
  const a = xe(), l = st(), [c, d] = V(0), f = e === null;
  _(() => {
    if (!f || a) return;
    const v = performance.now();
    let k = requestAnimationFrame(function E() {
      const P = Nu * (1 - Math.exp(-(performance.now() - v) / m3));
      d((S) => Math.max(S, P)), Nu - P > 2e-3 && (k = requestAnimationFrame(E));
    });
    return () => cancelAnimationFrame(k);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, g = Math.round(m * 100), w = !f && m >= 1, b = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, N = { duration: a ? 0 : Z.settle, ease: ku };
  return /* @__PURE__ */ y("div", { className: O("w-full", o), children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ y("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          Q.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ y(
          Q.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: N,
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
        ...b,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, k) => /* @__PURE__ */ u(
          Q.span,
          {
            "data-lit": k < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: k < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Z.tick, ease: ku }
          },
          k
        )) }) : /* @__PURE__ */ u(
          Q.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: w ? s : f ? r : "" })
  ] });
}
const Vo = pe.out, Mu = { duration: 0 }, Tu = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function g3({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, s] = V(t), o = e ?? r, a = R(n);
  a.current = n;
  const l = R(i);
  l.current = i;
  const c = me((m) => {
    s(m), a.current?.(m);
  }, []), d = me(() => c("folded"), [c]), f = me(() => c("open"), [c]), h = me(() => c(o === "open" ? "folded" : "open"), [c, o]), p = me(() => {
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
function Z4({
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
  const h = xe() === !0, p = st(), m = `${p}-body`, g = `${p}-title`, { state: w, open: b, dismissed: N, toggle: v, fold: k, dismiss: E } = g3({
    state: o,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), S = { duration: h ? 0 : Z.settle, ease: Vo };
  return /* @__PURE__ */ y(X, { children: [
    /* @__PURE__ */ u(
      Q.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: N ? 0 : "auto", opacity: N ? 0 : 1 },
        transition: S,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ y(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: O("rounded-[12px] border", Tu[r].surface, f),
            children: [
              /* @__PURE__ */ y("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0", Tu[r].mark), children: /* @__PURE__ */ u(H, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (T) => {
                      T.key !== "Escape" || !b || (T.stopPropagation(), k());
                    },
                    "aria-expanded": b,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        Q.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? Mu : { duration: Z.tick, ease: Vo },
                          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                s ? /* @__PURE__ */ u(Li, { icon: "xmark", label: d, onClick: E }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                Q.div,
                {
                  id: m,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? Mu : { height: S, opacity: { duration: Z.tick, ease: Vo, delay: b ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ y("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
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
const x3 = pe.out, np = { duration: 0 }, y3 = { duration: Z.coast, ease: "linear", repeat: 1 / 0 };
function J4({ linger: e = 2e3 } = {}) {
  const [t, n] = V(null), i = R(0), r = R(null), s = me(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), o = me(
    (f) => {
      s(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [s]
  ), a = me((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = me(() => {
    s(), n(null);
  }, [s]), c = me(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), s(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [s, e]
  ), d = me(
    (f) => {
      s(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [s]
  );
  return _(() => s, [s]), { activity: t, start: o, update: a, succeed: c, fail: d, dismiss: l };
}
function eN({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = xe() === !0, s = b3(e, r ? 0 : Z.settle * 1e3), o = !e && s !== null, [a, l] = V(""), c = R(/* @__PURE__ */ new Set()), d = s?.tone ?? "working";
  return _(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    c.current.has(f) || (c.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ y("div", { role: "region", "aria-label": n, className: O("pointer-events-none flex justify-center", i), children: [
    s ? /* @__PURE__ */ y(
      Q.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: o ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? np : { duration: Z.settle, ease: x3 },
        style: { transformOrigin: "50% 0%" },
        className: O(
          o ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(w3, { tone: d, reduced: r }),
          /* @__PURE__ */ y("span", { className: "min-w-0 flex-1", children: [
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
          t && d !== "working" ? /* @__PURE__ */ u(Li, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      s.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function b3(e, t) {
  const [n, i] = V(e);
  return e && e !== n && i(e), _(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function w3({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : /* @__PURE__ */ u(
    Q.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? np : y3,
      children: /* @__PURE__ */ u(H, { name: "loader" })
    }
  );
}
const v3 = pe.out, Su = { duration: 0 }, k3 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function tN({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = k3,
  className: r
}) {
  const s = xe() === !0, [o, a] = V(0);
  _(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ y(
    "div",
    {
      className: O(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(Be, { initial: !1, children: e > 0 ? /* @__PURE__ */ y(
          Q.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: s ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: s ? { opacity: 0, transition: Su } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: s ? Su : { duration: Z.settle, ease: v3 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o > 0 ? i(o) : "" })
      ]
    }
  );
}
const ip = pe.out, Ln = { duration: 0 };
function N3({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), s = r.find((a) => a.status === "active"), o = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : s ? `${s.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: o };
}
function M3({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    Q.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Z.settle, ease: ip }
    }
  ) });
}
function T3() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function S3({ reduced: e }) {
  return /* @__PURE__ */ y(
    Q.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? Ln : { duration: Z.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const C3 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function nN({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: s, complete: o, sentence: a } = N3({ steps: e, current: t, failed: n }), l = xe() === !0, [c, d] = V("");
  _(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Z.settle, ease: ip };
  return /* @__PURE__ */ y("div", { className: O("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: s.map((h) => /* @__PURE__ */ y(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Be, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            Q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ln },
              transition: f,
              children: /* @__PURE__ */ u(M3, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            Q.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ln },
              transition: f,
              children: /* @__PURE__ */ u(T3, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            Q.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ln },
              transition: f,
              children: /* @__PURE__ */ u(S3, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            Q.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: Ln },
              transition: Ln
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: O("text-caption min-w-0 flex-1 truncate transition-colors", C3[h.status]), children: h.label }),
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
const A3 = pe.out, rp = /-?\d*\.?\d+/g, P3 = "12", E3 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function D3(e) {
  const t = e.match(rp);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function L3(e, t) {
  const n = e.reduce((r, s) => Math.max(r, s.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, s) => {
    const o = i[s], a = e.find((c) => c[s] !== void 0)?.[s] ?? "", l = o ?? a.replace(rp, P3);
    return { key: s, d: l, visible: !D3(l) };
  });
}
function iN({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: s
}) {
  const o = E3[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = ve(() => L3(o, a), [o, a]), d = xe() ? { duration: 0 } : { duration: Z.settle, ease: A3 };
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
        Q.path,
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
const op = pe.out;
function R3({ value: e }) {
  const t = xe() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    Q.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Z.tick, ease: op },
      children: e
    },
    e
  ) }) });
}
function rN({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = V(0), s = R(!1), o = e.length;
  _(() => {
    if (o === 0) {
      s.current = !1, r(0);
      return;
    }
    s.current || (s.current = !0, Kt("scan"));
  }, [o]);
  const a = ka(!0), l = e[0];
  if (!l) return null;
  const c = i + o, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ y("div", { className: O("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ y("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(R3, { value: d }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ y("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(Q.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Be, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ y(
      Q.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Z.settle, ease: op },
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
const V3 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function F3(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const s = e[r];
    s === "(" || s === "[" || s === "{" ? n++ : s === ")" || s === "]" || s === "}" ? n-- : s === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Cu(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(V3);
  if (!n) return t;
  for (const i of F3(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const s = i.slice(0, r).split(":")[0].trim(), o = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(s) || !o || t.set(s, o);
  }
  return t;
}
function I3(e, t) {
  const n = Cu(e), i = Cu(t), r = [];
  for (const [s, o] of i) {
    const a = n.get(s);
    a === void 0 ? r.push(`added ${s}`) : a !== o && r.push(`${s} ${a} to ${o}`);
  }
  for (const s of n.keys())
    i.has(s) || r.push(`removed ${s}`);
  return r;
}
function $3(e, t) {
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
function O3(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Au = 12;
function oN({ input: e, className: t }) {
  const [n, i] = V(null), [r, s] = V(!1), o = ka(n !== null), a = O3(e), l = a?.before !== void 0 ? I3(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = $3(a.before ?? "", a.after), f = r ? d : d.slice(0, Au);
  return /* @__PURE__ */ y("div", { className: O("flex flex-col gap-1.5", t), children: [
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
    /* @__PURE__ */ u(Q.div, { style: o.style, animate: o.animate, transition: o.transition, onAnimationComplete: o.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: o.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ y(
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
      !r && d.length > Au ? /* @__PURE__ */ u(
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
const sp = pe.out;
function sN({ active: e, label: t = "Drop the photo here" }) {
  const n = xe() === !0;
  return /* @__PURE__ */ u(Be, { initial: !1, children: e ? /* @__PURE__ */ u(
    Q.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Z.tick, ease: sp },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function aN({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, s] = V(0), o = xe() === !0;
  return _(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => s((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Be, { initial: !1, children: /* @__PURE__ */ u(
    Q.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: o ? 0 : Z.settle, ease: sp },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function lN(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  yv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  k4 as AddPrinterDialog,
  rN as ApprovalCard,
  a4 as AssistantMarkdown,
  X5 as BlurUpImage,
  s4 as BuildCard,
  j4 as BuildFailedBanner,
  ge as Button,
  $4 as ChatPanel,
  Z4 as CollapsibleBanner,
  i5 as ConfirmDialog,
  aN as CyclingPlaceholder,
  d4 as DesignsCard,
  $k as DetentMarks,
  sN as DropHint,
  oN as EditChips,
  N4 as EditPrinterDialog,
  A4 as EmptyProject,
  C4 as EmptyShelf,
  w4 as ExportMenu,
  Kh as Floating,
  R4 as FloatingHeader,
  n3 as FoldChatContext,
  D4 as HardwareList,
  t3 as HeaderCell,
  V4 as HeaderDivider,
  I4 as HeaderIcons,
  F4 as HeaderStack,
  t5 as HoldToConfirm,
  H as Icon,
  Li as IconButton,
  iN as IconMorph,
  Jh as IsoBox,
  eN as LiveActivity,
  Fk as LoadingButton,
  M4 as Lockup,
  c4 as MeasurementCard,
  Hr as Menu,
  tN as NewItemsPill,
  _a as PanelStrip,
  O4 as ParamRail,
  x4 as ParamSlider,
  y4 as ParamsPanel,
  T4 as PartCard,
  b4 as PartSize,
  v4 as PrinterMenu,
  _4 as ProblemsBanner,
  Q4 as ProgressBar,
  S4 as ProjectCard,
  z4 as RailDisclosure,
  gs as SegmentedControl,
  B4 as SharpEdges,
  h4 as SizeCard,
  S5 as SizesToggle,
  Y4 as SkeletonSwap,
  l4 as SpecCard,
  P4 as Stage,
  U4 as StageBuilding,
  Z5 as StageColumn,
  E4 as StageEmpty,
  W4 as StageNotice,
  H4 as StageSize,
  q4 as StageWorking,
  nN as TaskSteps,
  $f as ToolStepCard,
  jy as ToolStepGroup,
  K4 as UpdateCard,
  X4 as ValueFlash,
  m4 as VariantPicker,
  p4 as ViewerIsland,
  G4 as WorkingFrame,
  vi as adjustable,
  f4 as askedSizes,
  As as bedLine,
  Qh as brand,
  $3 as changedLines,
  Nv as changedSize,
  Rf as clock,
  Kt as cue,
  g4 as currentVariant,
  za as decimals,
  I3 as diffDefaults,
  kv as dimensionSource,
  a5 as dirtyValues,
  Z as duration,
  pe as ease,
  Ei as elapsedLabel,
  Ry as formatBbox,
  o4 as initials,
  yn as isDark,
  Cu as keywordDefaults,
  Ev as motionUnit,
  lN as photoDescription,
  Oa as rangeFor,
  Q3 as readSoundPrefs,
  Zp as readThemeChoice,
  Vf as relativeTime,
  h5 as restLabel,
  xi as rev,
  Z3 as setSoundEnabled,
  J3 as setSoundVolume,
  e4 as setThemeChoice,
  u4 as settledDesigns,
  o5 as sliderRange,
  O3 as sourceEdit,
  f5 as splitParams,
  r4 as stackLabel,
  t4 as startTheme,
  Wn as tidy,
  L4 as totalHardware,
  Rk as useAsyncAction,
  ka as useAutoHeight,
  K5 as useBlurUpImage,
  g3 as useCollapsibleBanner,
  hh as useContextMenu,
  n4 as useCopyToClipboard,
  e5 as useHoldToConfirm,
  Ou as useIsDark,
  J4 as useLiveActivity,
  p3 as useSkeletonSwap,
  Ik as useSliderDetents,
  N3 as useTaskSteps,
  d3 as useValueFlash,
  ne as words
};
