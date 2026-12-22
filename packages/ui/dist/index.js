import * as gr from "react";
import { useSyncExternalStore as Ch, useState as V, useRef as R, useEffect as z, useCallback as pe, createContext as cn, useLayoutEffect as st, useId as nt, useContext as De, useInsertionEffect as co, useMemo as Ce, Children as Mh, isValidElement as Ah, Fragment as uo, createElement as Ph, forwardRef as fo, Component as Eh, useImperativeHandle as Dh } from "react";
import { jsx as u, jsxs as g, Fragment as K } from "react/jsx-runtime";
import O from "clsx";
import Lh from "react-markdown";
import { Vector3 as _, Vector2 as zt, Matrix4 as Zi, Mesh as Ie, RingGeometry as Rh, MeshBasicMaterial as Ye, DoubleSide as Vn, Group as Ue, Quaternion as xs, Euler as ga, EdgesGeometry as xr, Box3 as At, SphereGeometry as yr, CylinderGeometry as Vh, LatheGeometry as Fh, BoxGeometry as eu, MeshStandardMaterial as tu, GreaterDepth as Ih, IncrementWrapStencilOp as Fr, BackSide as Oh, AlwaysStencilFunc as $h, DecrementWrapStencilOp as Ir, FrontSide as Bh, LineBasicMaterial as Bt, PlaneGeometry as br, BufferGeometry as Fn, BufferAttribute as In, LineSegments as ei, Color as on, Frustum as zh, SRGBColorSpace as jh, Triangle as _h, WebGLRenderTarget as Wh, Scene as ys, OrthographicCamera as Uh, ShaderMaterial as nu, DirectionalLight as Hh, ShadowMaterial as Gh, NeutralToneMapping as qh, PCFShadowMap as Kh, PMREMGenerator as Yh, Plane as iu, ReplaceStencilOp as Or, NotEqualStencilFunc as Xh, PerspectiveCamera as Qh, WebGLRenderer as Zh, Raycaster as Jh, MathUtils as $r, Sphere as ep } from "three";
import { OrbitControls as tp } from "three/addons/controls/OrbitControls.js";
import { createPortal as ru } from "react-dom";
import { GLTFLoader as xa } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as En } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Mt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as ti } from "three/addons/lines/LineSegmentsGeometry.js";
import { RoomEnvironment as np } from "three/addons/environments/RoomEnvironment.js";
const su = {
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
function ip(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(su, e);
}
const ho = 0.05, rp = 0.05, sp = 1e-3, op = 4;
function ap(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + ho);
}
function lp(e, t, n, i) {
  const r = n.attack + n.decay + ho, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function cp(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function up(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + ho));
}
function dp(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(sp) / Math.log(e.feedback)));
}
let Br = null;
function fp(e) {
  if (Br)
    return Br;
  const t = e.createGain();
  t.gain.value = op;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), Br = t, t;
}
function ya(e, t, n) {
  const i = e.currentTime, r = fp(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? cp(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? ap(e, o, l, c) : lp(e, o, l, c);
  }
  const a = (up(t) + dp(t.shimmer) + rp) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Ai = null, bs = !0, vs = 1;
function ou(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function hp(e) {
  typeof e == "boolean" && (bs = e);
}
function pp(e) {
  vs = ou(e, vs);
}
function mp() {
  if (Ai)
    return Ai;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Ai = new e();
  } catch {
    return null;
  }
  return Ai;
}
function gp(e = "chime", t) {
  if (!bs || !ip(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = vs * ou(t?.volume, 1);
  if (n === 0)
    return;
  const i = mp();
  if (!i)
    return;
  const r = su[e];
  if (i.state === "running")
    ya(i, r, n);
  else
    try {
      i.resume().then(() => {
        bs && i.state === "running" && ya(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Mn = "nurb-sound-enabled", po = "nurb-sound-volume", ba = "nurb-completion-sound", mo = 0.6;
function Jt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Ji(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function go(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : mo;
}
function O5() {
  const e = Jt(ba);
  e !== null && (e === "off" && Jt(Mn) === null && Ji(Mn, "off"), Ji(ba, null));
  const t = Jt(Mn) !== "off", n = Jt(po), i = n === null ? mo : go(Number(n));
  return xo(t, i), { enabled: t, volume: i };
}
function $5(e) {
  Ji(Mn, e ? null : "off"), xo(e, xp());
}
function B5(e) {
  const t = go(e);
  Ji(po, String(t)), xo(Jt(Mn) !== "off", t);
}
function xp() {
  const e = Jt(po);
  return e === null ? mo : go(Number(e));
}
function xo(e, t) {
  try {
    hp(e), pp(t);
  } catch {
  }
}
function _t(e, t) {
  if (!(typeof window > "u") && Jt(Mn) !== "off")
    try {
      gp(e, t);
    } catch {
    }
}
const ws = "nurb-theme", au = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function yp() {
  let e = null;
  try {
    e = localStorage.getItem(ws);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function ks() {
  const e = yp(), t = e === "dark" || e === "system" && !!au?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function z5(e) {
  try {
    e === "system" ? localStorage.removeItem(ws) : localStorage.setItem(ws, e);
  } catch {
  }
  ks();
}
function j5() {
  ks(), au?.addEventListener("change", ks);
}
const Dn = () => document.documentElement.dataset.theme === "dark", bp = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, lu = () => Ch(bp, Dn, () => !1), X = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, he = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function _5({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = V("idle"), o = R(null);
  z(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = pe(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = pe(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!vp(l)) throw new Error("clipboard unavailable");
        _t("success"), t?.(l), s("copied");
      } catch (c) {
        _t("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function vp(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const wp = {
  section: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ u("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ u("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ u("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ u("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ u("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ u("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ u("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(K, { children: [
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
  loader: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(K, { children: [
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
  user: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(K, { children: [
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
      children: wp[e]
    }
  );
}
const yo = cn({});
function di(e) {
  const t = R(null);
  return t.current === null && (t.current = e()), t.current;
}
const kp = typeof window < "u", ni = kp ? st : z, fi = /* @__PURE__ */ cn(null);
function bo(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function an(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const ft = (e, t, n) => n > t ? t : n < e ? e : n;
function Ns(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let un = () => {
}, tt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (un = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Ns(t, n));
}, tt = (e, t, n) => {
  if (!e)
    throw new Error(Ns(t, n));
});
const Pt = {}, vo = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), wo = (e) => typeof e == "object" && e !== null, ko = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function cu(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const dt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, hi = (...e) => e.reduce((t, n) => (i) => n(t(i))), Ln = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class er {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return bo(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    an(this.subscriptions, t);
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
const Ke = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Je = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, uu = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, va = /* @__PURE__ */ new Set();
function vr(e, t, n) {
  e || va.has(t) || (console.warn(Ns(t, n)), va.add(t));
}
const Np = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, du = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Tp = 1e-7, Sp = 12;
function Cp(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = du(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Tp && ++a < Sp);
  return s;
}
// @__NO_SIDE_EFFECTS__
function pi(e, t, n, i) {
  if (e === t && n === i)
    return dt;
  const r = (o) => Cp(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : du(r(o), t, i);
}
const fu = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, No = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), hu = /* @__PURE__ */ pi(0.33, 1.53, 0.69, 0.99), To = /* @__PURE__ */ No(hu), pu = /* @__PURE__ */ fu(To), mu = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * To(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), So = (e) => 1 - Math.sin(Math.acos(e)), gu = /* @__PURE__ */ No(So), xu = /* @__PURE__ */ fu(So), Mp = /* @__PURE__ */ pi(0.42, 0, 1, 1), Ap = /* @__PURE__ */ pi(0, 0, 0.58, 1), yu = /* @__PURE__ */ pi(0.42, 0, 0.58, 1), bu = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function vu(e, t) {
  return /* @__PURE__ */ bu(e) ? e[Np(0, e.length, t)] : e;
}
const wu = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", wa = {
  linear: dt,
  easeIn: Mp,
  easeInOut: yu,
  easeOut: Ap,
  circIn: So,
  circInOut: xu,
  circOut: gu,
  backIn: To,
  backInOut: pu,
  backOut: hu,
  anticipate: mu
}, Pp = (e) => typeof e == "string", ka = (e) => {
  if (/* @__PURE__ */ wu(e)) {
    tt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ pi(t, n, i, r);
  } else if (Pp(e))
    return tt(wa[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), wa[e];
  return e;
}, Pi = [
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
function Ep(e) {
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
    schedule: (c, d = !1, f = !1) => {
      const p = f && i ? t : n;
      return d && o.add(c), p.add(c), c;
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
      const d = t;
      t = n, n = d, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(c));
    }
  };
  return l;
}
const Dp = 40;
function ku(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Pi.reduce((k, S) => (k[S] = Ep(o), k), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, x = () => {
    const k = Pt.useManualTiming, S = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, Dp), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, v = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: Pi.reduce((k, S) => {
    const A = s[S];
    return k[S] = (E, C = !1, T = !1) => (n || v(), A.schedule(E, C, T)), k;
  }, {}), cancel: (k) => {
    for (let S = 0; S < Pi.length; S++)
      s[Pi[S]].cancel(k);
  }, state: r, steps: s };
}
const { schedule: ae, cancel: Et, state: Pe, steps: zr } = /* @__PURE__ */ ku(typeof requestAnimationFrame < "u" ? requestAnimationFrame : dt, !0);
let Wi;
function Lp() {
  Wi = void 0;
}
const je = {
  now: () => (Wi === void 0 && je.set(Pe.isProcessing || Pt.useManualTiming ? Pe.timestamp : performance.now()), Wi),
  set: (e) => {
    Wi = e, queueMicrotask(Lp);
  }
}, An = (e) => Math.round(e * 1e5) / 1e5, Nu = (e) => (t) => typeof t == "string" && t.startsWith(e), Tu = /* @__PURE__ */ Nu("--"), Rp = /* @__PURE__ */ Nu("var(--"), Co = (e) => Rp(e) ? Vp.test(e.split("/*")[0].trim()) : !1, Vp = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Na(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const On = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, ii = {
  ...On,
  transform: (e) => ft(0, 1, e)
}, Ei = {
  ...On,
  default: 1
}, Mo = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Fp(e) {
  return e == null;
}
const Ip = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Ao = (e, t) => (n) => !!(typeof n == "string" && Ip.test(n) && n.startsWith(e) || t && !Fp(n) && Object.prototype.hasOwnProperty.call(n, t)), Su = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Mo);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Op = (e) => ft(0, 255, e), jr = {
  ...On,
  transform: (e) => Math.round(Op(e))
}, en = {
  test: /* @__PURE__ */ Ao("rgb", "red"),
  parse: /* @__PURE__ */ Su("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + jr.transform(e) + ", " + jr.transform(t) + ", " + jr.transform(n) + ", " + An(ii.transform(i)) + ")"
};
function $p(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Ts = {
  test: /* @__PURE__ */ Ao("#"),
  parse: $p,
  transform: en.transform
}, mi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Tt = /* @__PURE__ */ mi("deg"), yt = /* @__PURE__ */ mi("%"), W = /* @__PURE__ */ mi("px"), Bp = /* @__PURE__ */ mi("vh"), zp = /* @__PURE__ */ mi("vw"), Ta = {
  ...yt,
  parse: (e) => yt.parse(e) / 100,
  transform: (e) => yt.transform(e * 100)
}, kn = {
  test: /* @__PURE__ */ Ao("hsl", "hue"),
  parse: /* @__PURE__ */ Su("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + yt.transform(An(t)) + ", " + yt.transform(An(n)) + ", " + An(ii.transform(i)) + ")"
}, Ee = {
  test: (e) => en.test(e) || Ts.test(e) || kn.test(e),
  parse: (e) => en.test(e) ? en.parse(e) : kn.test(e) ? kn.parse(e) : Ts.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? en.transform(e) : kn.transform(e),
  getAnimatableNone: (e) => {
    const t = Ee.parse(e);
    return t.alpha = 0, Ee.transform(t);
  }
}, jp = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Cu = /* @__PURE__ */ new RegExp(Mo.source), Mu = /* @__PURE__ */ new RegExp(jp.source, "i");
function _p(e) {
  return isNaN(e) && typeof e == "string" && (Cu.test(e) || Mu.test(e));
}
const Au = "number", Pu = "color", Wp = "var", Up = "var(", Sa = "${}", Hp = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Gp(e) {
  const t = e.toString();
  return Cu.test(t) || Mu.test(t);
}
function ri(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Hp, (l) => (Ee.test(l) ? (i.color.push(o), r.push(Pu), n.push(Ee.parse(l))) : l.startsWith(Up) ? (i.var.push(o), r.push(Wp), n.push(l)) : (i.number.push(o), r.push(Au), n.push(parseFloat(l))), ++o, Sa)).split(Sa);
  return { values: n, split: a, indexes: i, types: r };
}
function qp(e) {
  return ri(e).values;
}
function Eu({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Au ? r += An(i[o]) : s === Pu ? r += Ee.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Kp(e) {
  return Eu(ri(e));
}
const Yp = (e) => typeof e == "number" ? 0 : Ee.test(e) ? Ee.getAnimatableNone(e) : e, Xp = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Yp(e);
function Qp(e) {
  const t = ri(e);
  return Eu(t)(t.values.map((i, r) => Xp(i, t.split[r])));
}
const et = {
  test: _p,
  parse: qp,
  createTransformer: Kp,
  getAnimatableNone: Qp
};
function _r(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Zp({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = _r(l, a, e + 1 / 3), o = _r(l, a, e), s = _r(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function tr(e, t) {
  return (n) => n > 0 ? t : e;
}
const fe = (e, t, n) => e + (t - e) * n, Wr = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Jp = [Ts, en, kn], em = (e) => Jp.find((t) => t.test(e));
function Ca(e) {
  const t = em(e);
  if (!t)
    return un(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === kn && (n = Zp(n)), n;
}
const Ma = (e, t) => {
  const n = Ca(e), i = Ca(t);
  if (!n || !i)
    return tr(e, t);
  const r = { ...n };
  return (o) => (r.red = Wr(n.red, i.red, o), r.green = Wr(n.green, i.green, o), r.blue = Wr(n.blue, i.blue, o), r.alpha = fe(n.alpha, i.alpha, o), en.transform(r));
}, Ss = /* @__PURE__ */ new Set(["none", "hidden"]);
function tm(e, t) {
  return Ss.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function nm(e, t) {
  return (n) => fe(e, t, n);
}
function Po(e) {
  return typeof e == "number" ? nm : typeof e == "string" ? Co(e) ? tr : Ee.test(e) ? Ma : sm : Array.isArray(e) ? Du : typeof e == "object" ? Ee.test(e) ? Ma : im : tr;
}
function Du(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Po(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function im(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Po(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function rm(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const sm = (e, t) => {
  const n = et.createTransformer(t), i = ri(e), r = ri(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Ss.has(e) && !r.values.length || Ss.has(t) && !i.values.length ? tm(e, t) : hi(Du(rm(i, r), r.values), n) : (un(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), tr(e, t));
}, Aa = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function om(e, t) {
  const n = Aa.exec(e);
  if (!n)
    return;
  const i = Aa.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => An(fe(o, s, a)) + r;
}
function Eo(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return fe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = om(e, t);
    if (r)
      return r;
  }
  return Po(e)(e, t);
}
const am = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ae.update(t, n),
    stop: () => Et(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Pe.isProcessing ? Pe.timestamp : je.now()
  };
}, Lu = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Do = 2e4;
function Lo(e, t = 50, n = Do, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Ru(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Lo(i), Do);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Je(r)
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
function Cs(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const lm = 12;
function cm(e, t, n) {
  let i = n;
  for (let r = 1; r < lm; r++)
    i = i - e(i) / t(i);
  return i;
}
const Ur = 1e-3;
function um({ duration: e = ve.duration, bounce: t = ve.bounce, velocity: n = ve.velocity, mass: i = ve.mass }) {
  let r, o;
  un(e <= /* @__PURE__ */ Ke(ve.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = ft(ve.minDamping, ve.maxDamping, s), e = ft(ve.minDuration, ve.maxDuration, /* @__PURE__ */ Je(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, p = Cs(c, s), m = Math.exp(-f);
    return Ur - h / p * m;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, p = s * s * c * c * e, m = Math.exp(-f), x = Cs(c * c, s);
    return (-r(c) + Ur > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -Ur + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = cm(r, o, a);
  if (e = /* @__PURE__ */ Ke(e), isNaN(l))
    return {
      stiffness: ve.stiffness,
      damping: ve.damping,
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
const Vu = ["duration", "bounce"], Fu = ["stiffness", "damping", "mass"];
function nr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function dm(e) {
  let t = {
    velocity: ve.velocity,
    stiffness: ve.stiffness,
    damping: ve.damping,
    mass: ve.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!nr(e, Fu) && nr(e, Vu))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * ft(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ve.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = um({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ve.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function si(e = ve.visualDuration, t = ve.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = dm({
    ...n,
    velocity: -/* @__PURE__ */ Je(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Je(Math.sqrt(s / l)), m = h * p, x = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, v = () => {
    const C = Math.abs(x.delta) < 5;
    x.restSpeed = n.restSpeed || (C ? ve.restSpeed.granular : ve.restSpeed.default), x.restDelta = n.restDelta || (C ? ve.restDelta.granular : ve.restDelta.default);
  };
  v();
  let w, N, k;
  if (h < 1) {
    const C = Cs(p, h), T = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    k = () => {
      T.A = (x.velocity + m * x.delta) / C, T.sinC = m * T.A + x.delta * C, T.cosC = m * x.delta - T.A * C;
    };
    const L = (b) => {
      b !== T.t && (T.t = b, T.env = Math.exp(-m * b), T.sin = Math.sin(C * b), T.cos = Math.cos(C * b));
    };
    w = (b) => (L(b), x.target - T.env * (T.A * T.sin + x.delta * T.cos)), N = (b) => (L(b), T.env * (T.sinC * T.sin + T.cosC * T.cos));
  } else if (h === 1) {
    w = (T) => x.target - Math.exp(-p * T) * (x.delta + (x.velocity + p * x.delta) * T);
    const C = { C: 0 };
    k = () => {
      C.C = x.velocity + p * x.delta;
    }, N = (T) => Math.exp(-p * T) * (p * C.C * T - x.velocity);
  } else {
    const C = p * Math.sqrt(h * h - 1);
    w = (L) => {
      const b = Math.exp(-m * L), $ = Math.min(C * L, 300);
      return x.target - b * ((x.velocity + m * x.delta) * Math.sinh($) + C * x.delta * Math.cosh($)) / C;
    };
    const T = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      T.P = (x.velocity + m * x.delta) / C, T.sinh = m * T.P - x.delta * C, T.cosh = m * x.delta - T.P * C;
    }, N = (L) => {
      const b = Math.exp(-m * L), $ = Math.min(C * L, 300);
      return b * (T.sinh * Math.sinh($) + T.cosh * Math.cosh($));
    };
  }
  k();
  const S = !nr(n, Fu) && nr(n, Vu), A = f && c || null, E = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, T) => {
      x.target = C[C.length - 1], x.delta = x.target - C[0], x.velocity = S ? 0 : -/* @__PURE__ */ Je(T), n.restSpeed && n.restDelta || v(), E.calculatedDuration = A, o.done = !1, k();
    },
    velocity: (C) => /* @__PURE__ */ Ke(N(C)),
    next: (C) => {
      const T = w(C);
      if (f)
        o.done = C >= c;
      else {
        const L = /* @__PURE__ */ Ke(N(C));
        o.done = Math.abs(L) <= x.restSpeed && Math.abs(x.target - T) <= x.restDelta;
      }
      return o.value = o.done ? x.target : T, o;
    },
    toString: () => {
      const C = Math.min(Lo(E), Do), T = Lu((L) => E.next(C * L).value, C, 30);
      return C + "ms " + T;
    },
    toTransition: () => {
    }
  };
  return E;
}
si.applyToOptions = (e) => {
  const t = Ru(e, 100, si);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ke(t.duration), e.type = "keyframes", e;
};
function Ms({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let x = n * t;
  const v = f + x, w = s === void 0 ? v : s(v);
  w !== v && (x = w - f);
  const N = (C) => -x * Math.exp(-C / i), k = (C) => {
    const T = N(C);
    h.done = Math.abs(T) <= c, h.value = h.done ? w : w + T;
  };
  let S, A;
  const E = (C) => {
    p(h.value) && (S = C, A = si({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(C) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: d
    }));
  };
  return E(0), {
    calculatedDuration: null,
    next: (C) => {
      let T = !1;
      return !A && S === void 0 && (T = !0, k(C), E(C)), S !== void 0 && C >= S ? A.next(C - S) : (!T && k(C), h);
    }
  };
}
function fm(e, t, n) {
  const i = [], r = n || Pt.mix || Eo, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || dt : t;
      a = hi(l, a);
    }
    i.push(a);
  }
  return i;
}
function Iu(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (tt(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = fm(t, i, r), l = a.length, c = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Ln(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(ft(e[0], e[o - 1], d)) : c;
}
function Ou(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Ln(0, t, i);
    e.push(fe(n, 1, r));
  }
}
function $u(e) {
  const t = [0];
  return Ou(t, e.length - 1), t;
}
function hm(e, t) {
  return e.map((n) => n * t);
}
function pm(e, t) {
  return e.map(() => t || yu).splice(0, e.length - 1);
}
function Nn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ bu(i) ? i.map(ka) : ka(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (Pt.mix || Eo)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? ft(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = hm(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : $u(t),
    e
  ), a = Iu(s, t, {
    ease: Array.isArray(r) ? r : pm(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const mm = 5;
function gm(e, t, n) {
  const i = Math.max(t - mm, 0);
  return /* @__PURE__ */ uu(n - e(i), t - i);
}
function xm(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : gm((i) => e.next(i).value, t, e.next(t).value);
}
const ym = (e) => e !== null;
function wr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(ym), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const bm = {
  decay: Ms,
  inertia: Ms,
  tween: Nn,
  keyframes: Nn,
  spring: si
};
function Bu(e) {
  typeof e.type == "string" && (e.type = bm[e.type]);
}
function zu(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: je.now(),
    frameTimestamp: Pe.timestamp,
    frameIsProcessing: Pe.isProcessing
  };
}
function ju(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...zu("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function vm(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...zu("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Ro {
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
const wm = (e) => e / 100;
class ir extends Ro {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== je.now() && this.tick(je.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), ju(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Bu(t);
    const { type: n = Nn, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Nn;
    process.env.NODE_ENV !== "production" && l !== Nn && tt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Nn && typeof a[0] != "number" && (this.mixKeyframes = hi(wm, Eo(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Lo(c));
    const { calculatedDuration: d } = c;
    this.calculatedDuration = d, this.resolvedDuration = d + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: x, finalKeyframe: v } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const w = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? w < 0 : w > r;
    this.currentTime = Math.max(w, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let k = this.currentTime, S = i;
    if (f) {
      const T = Math.min(this.currentTime, r) / a;
      let L = Math.floor(T), b = T % 1;
      !b && T >= 1 && (b = 1), b === 1 && L--, L = Math.min(L, f + 1), L % 2 && (h === "reverse" ? (b = 1 - b, p && (b -= p / a)) : h === "mirror" && (S = s)), k = ft(0, 1, b) * a;
    }
    let A;
    N ? (this.delayState.value = d[0], A = this.delayState) : A = S.next(k), o && !N && (A.value = o(A.value));
    let { done: E } = A;
    !N && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return C && m !== Ms && (A.value = wr(d, this.options, v, this.speed)), x && x(A.value), C && this.finish(), A;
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
    return /* @__PURE__ */ Je(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Je(t);
  }
  get time() {
    return /* @__PURE__ */ Je(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ke(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return xm(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(je.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Je(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = am, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(je.now()), this.holdTime = this.currentTime;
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
const km = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Nm(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Mo) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = km.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Tm = /\b([a-z-]*)\(.*?\)/gu, As = {
  ...et,
  getAnimatableNone: (e) => {
    const t = e.match(Tm);
    return t ? t.map(Nm).join(" ") : e;
  }
}, Ps = {
  ...et,
  getAnimatableNone: (e) => {
    const t = et.parse(e);
    return et.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Pa = {
  ...On,
  transform: Math.round
}, Es = {
  rotate: Tt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Tt,
  rotateX: Tt,
  rotateY: Tt,
  rotateZ: Tt,
  scale: Ei,
  scaleX: Ei,
  scaleY: Ei,
  scaleZ: Ei,
  skew: Tt,
  skewX: Tt,
  skewY: Tt,
  distance: W,
  translateX: W,
  translateY: W,
  translateZ: W,
  x: W,
  y: W,
  z: W,
  perspective: W,
  transformPerspective: W,
  opacity: ii,
  originX: Ta,
  originY: Ta,
  originZ: W
}, bt = {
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
  ...Es,
  zIndex: Pa,
  // SVG
  fillOpacity: ii,
  strokeOpacity: ii,
  numOctaves: Pa
}, Sm = {
  ...bt,
  // Color props
  color: Ee,
  backgroundColor: Ee,
  outlineColor: Ee,
  fill: Ee,
  stroke: Ee,
  // Border props
  borderColor: Ee,
  borderTopColor: Ee,
  borderRightColor: Ee,
  borderBottomColor: Ee,
  borderLeftColor: Ee,
  filter: As,
  WebkitFilter: As,
  mask: Ps,
  WebkitMask: Ps
}, _u = (e) => Sm[e], Cm = /* @__PURE__ */ new Set([As, Ps]);
function Vo(e, t) {
  let n = _u(e);
  return Cm.has(n) || (n = et), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Mm(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const tn = (e) => e * 180 / Math.PI, Ds = (e) => {
  const t = tn(Math.atan2(e[1], e[0]));
  return Ls(t);
}, Am = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Ds,
  rotateZ: Ds,
  skewX: (e) => tn(Math.atan(e[1])),
  skewY: (e) => tn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Ls = (e) => (e = e % 360, e < 0 && (e += 360), e), Ea = Ds, Da = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), La = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Pm = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Da,
  scaleY: La,
  scale: (e) => (Da(e) + La(e)) / 2,
  rotateX: (e) => Ls(tn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Ls(tn(Math.atan2(-e[2], e[0]))),
  rotateZ: Ea,
  rotate: Ea,
  skewX: (e) => tn(Math.atan(e[4])),
  skewY: (e) => tn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Rs(e) {
  return e.includes("scale") ? 1 : 0;
}
function Vs(e, t) {
  if (!e || e === "none")
    return Rs(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = Pm, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Am, r = a;
  }
  if (!r)
    return Rs(t);
  const o = i[t], s = r[1].split(",").map(Em);
  return typeof o == "function" ? o(s) : s[o];
}
const Wu = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Vs(n, t);
};
function Em(e) {
  return parseFloat(e.trim());
}
const Wt = [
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
], Rt = /* @__PURE__ */ new Set([...Wt, "pathRotation"]), Ra = (e) => e === On || e === W, Dm = /* @__PURE__ */ new Set(["x", "y", "z"]), Lm = Wt.filter((e) => !Dm.has(e));
function Rm(e) {
  const t = [];
  return Lm.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Vm = /* @__PURE__ */ new Set(["bottom", "right"]);
function Va(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const nn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Va(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Va(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Vs(e, "x"),
  y: ({ transform: e }) => Vs(e, "y")
};
nn.translateX = nn.x;
nn.translateY = nn.y;
const rn = /* @__PURE__ */ new Set();
let Fs = !1, Is = !1, Os = !1;
function Uu() {
  if (Is) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    rn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Vm.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = Rm(r);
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
  Is = !1, Fs = !1, rn.forEach((e) => e.complete(Os)), rn.clear();
}
function Hu() {
  rn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Is = !0);
  });
}
function Fm() {
  Os = !0, Hu(), Uu(), Os = !1;
}
function Im(e, t, n) {
  if (typeof e == "string") {
    if (vo(e) || ko(e))
      return parseFloat(e);
    if (!et.test(e) && et.test(n))
      return Vo(t, n);
  }
  return e ?? void 0;
}
class Fo {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (rn.add(this), Fs || (Fs = !0, ae.read(Hu), ae.resolveKeyframes(Uu))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Im(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Mm(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), rn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (rn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Io = (e) => e.startsWith("--");
function Gu(e, t, n) {
  Io(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Om = {};
function qu(e, t) {
  const n = /* @__PURE__ */ cu(e);
  return () => Om[t] ?? n();
}
const $m = /* @__PURE__ */ qu(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Ku = /* @__PURE__ */ qu(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Kn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Fa = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ Kn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ Kn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ Kn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ Kn([0.33, 1.53, 0.69, 0.99])
};
function Yu(e, t) {
  if (e)
    return typeof e == "function" ? Ku() ? Lu(e, t) : "ease-out" : /* @__PURE__ */ wu(e) ? Kn(e) : Array.isArray(e) ? e.map((n) => Yu(n, t) || Fa.easeOut) : Fa[e];
}
function Bm(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Yu(a, r);
  Array.isArray(f) && (d.easing = f);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(f) ? "linear" : f,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return c && (h.pseudoElement = c), e.animate(d, h);
}
function Oo(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function zm({ type: e, ...t }) {
  return Oo(e) && Ku() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Xu extends Ro {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, tt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = zm(t);
    this.animation = Bm(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = wr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Gu(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, ju(this, t, c);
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
    return /* @__PURE__ */ Je(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Je(t);
  }
  get time() {
    return /* @__PURE__ */ Je(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ke(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && $m() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), dt) : r(this);
  }
}
const Qu = {
  anticipate: mu,
  backInOut: pu,
  circInOut: xu
};
function jm(e) {
  return e in Qu;
}
function _m(e) {
  typeof e.ease == "string" && jm(e.ease) && (e.ease = Qu[e.ease]);
}
const Hr = 10;
class Wm extends Xu {
  constructor(t) {
    _m(t), Bu(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new ir({
      ...s,
      autoplay: !1
    }), l = Math.max(Hr, je.now() - this.startTime), c = ft(0, Hr, l - Hr), d = a.sample(l).value, { name: f } = this.options;
    o && f && Gu(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const Ia = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(et.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Um(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function Hm(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = Ia(r, t), a = Ia(o, t);
  return !s || !a ? (s !== a && un(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Um(e) || (n === "spring" || Oo(n)) && i;
}
function $s(e) {
  e.duration = 0, e.type = "keyframes";
}
const Bs = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), Gm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function qm(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Gm.test(e[t]))
      return !0;
  return !1;
}
const Oa = /* @__PURE__ */ new Set([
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
]), Km = /* @__PURE__ */ cu(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Ym(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(Bs.has(n) || Oa.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Km() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (Bs.has(n) || Oa.has(n) && qm(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Xm = 40;
class Qm extends Ro {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = je.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Fo;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = je.now();
    let f = !0;
    Hm(t, o, s, a) || (f = !1, (Pt.instantAnimations || !l) && d?.(wr(t, i, n)), t[0] = t[t.length - 1], $s(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Xm ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && Ym(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new Wm(i);
      } catch {
        x = new ir(i);
      }
    } else
      x = new ir(i);
    this.pendingTimeline && (this.stopTimeline = x.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = x;
  }
  get finished() {
    return this._animation ? this._animation.finished : super.finished;
  }
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
  get animation() {
    return this._animation || (this.keyframeResolver?.resume(), Fm()), this._animation;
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
class Zm {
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
    return $a(this.animations, "duration");
  }
  get iterationDuration() {
    return $a(this.animations, "iterationDuration");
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
function $a(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Jm extends Zm {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Zu(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Ba = 30, eg = (e) => !isNaN(parseFloat(e)), Yn = {
  current: void 0
};
class Xn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = je.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = je.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = eg(this.current));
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
    return process.env.NODE_ENV !== "production" && vr(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new er())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new er(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    return Yn.current && Yn.current.push(this), this.current;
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
    const t = je.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Ba)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Ba);
    return /* @__PURE__ */ uu(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Dt(e, t) {
  return new Xn(e, t);
}
function Ju(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function $o(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Ju(n, e) : n;
}
const tg = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, ng = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), ig = {
  type: "keyframes",
  duration: 0.8
}, rg = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, sg = (e, { keyframes: t }) => t.length > 2 ? ig : Rt.has(e) ? e.startsWith("scale") ? ng(t[1]) : tg : rg, og = /* @__PURE__ */ new Set([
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
function ag(e) {
  for (const t in e)
    if (!og.has(t))
      return !0;
  return !1;
}
const kr = (e, t, n, i = {}, r, o) => (s) => {
  const a = $o(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ke(l);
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
      s(), a.onComplete && a.onComplete();
    },
    name: e,
    motionValue: t,
    element: o ? void 0 : r
  };
  ag(a) || Object.assign(d, sg(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ke(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ke(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && ($s(d), d.delay === 0 && (f = !0)), (Pt.instantAnimations || Pt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, $s(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = wr(d.keyframes, a);
    if (h !== void 0) {
      ae.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new ir(d) : new Qm(d);
}, lg = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function cg(e) {
  const t = lg.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const ug = 4;
function ed(e, t, n = 1) {
  tt(n <= ug, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = cg(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return vo(s) ? parseFloat(s) : s;
  }
  return Co(r) ? ed(r, t, n + 1) : r;
}
function za(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Bo(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = za(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = za(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function sn(e, t, n) {
  const i = e.getProps();
  return Bo(i, t, n !== void 0 ? n : i.custom, e);
}
const zo = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Wt
]), zs = (e) => Array.isArray(e);
function dg(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Dt(n));
}
function fg(e) {
  return zs(e) ? e[e.length - 1] || 0 : e;
}
function hg(e, t) {
  const n = sn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = fg(o[s]);
    dg(e, s, a);
  }
}
const Le = (e) => !!(e && e.getVelocity);
function pg(e) {
  return !!(Le(e) && e.add);
}
function js(e, t) {
  const n = e.getValue("willChange");
  if (pg(n))
    return n.add(t);
  if (!n && Pt.WillChange) {
    const i = new Pt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function gi(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const mg = "framerAppearId", td = "data-" + gi(mg);
function nd(e) {
  return e.props[td];
}
const gg = typeof window < "u";
function xg({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function id(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Ju(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), v = a[m];
    if (v === void 0 || h && xg(h, m))
      continue;
    const w = {
      delay: n,
      ...$o(o || {}, m)
    };
    d && (w.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(v) && v === N && !w.velocity) {
      ae.update(() => x.set(v));
      continue;
    }
    let k = !1;
    if (gg && window.MotionHandoffAnimation) {
      const E = nd(e);
      if (E) {
        const C = window.MotionHandoffAnimation(E, m, ae);
        C !== null && (w.startTime = C, k = !0);
      }
    }
    js(e, m);
    const S = c ?? e.shouldReduceMotion;
    x.start(kr(m, x, v, S && zo.has(m) ? { type: !1 } : w, e, k));
    const A = x.animation;
    A && f.push(A);
  }
  if (s) {
    const m = () => ae.update(() => {
      s && hg(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function _s(e, t, n = {}) {
  const i = sn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(id(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: d, staggerDirection: f } = r;
    return yg(e, t, l, c, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function yg(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(_s(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Zu(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function bg(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => _s(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = _s(e, t, n);
  else {
    const r = typeof t == "function" ? sn(e, t, n.custom) : t;
    i = Promise.all(id(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const vg = {
  test: (e) => e === "auto",
  parse: (e) => e
}, wg = (e) => (t) => t.test(e), kg = [On, W, yt, Tt, zp, Bp, vg], ja = (e) => kg.find(wg(e));
function Ng(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || ko(e) : !0;
}
const Tg = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Sg(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !Tg.has(o) && Gp(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Vo(n, r));
}
class rd extends Fo {
  constructor(t, n, i, r, o) {
    super(t, n, i, r, o, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let d = 0; d < t.length; d++) {
      let f = t[d];
      if (typeof f == "string" && (f = f.trim(), Co(f))) {
        const h = ed(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !zo.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = ja(r), a = ja(o), l = Na(r), c = Na(o);
    if (l !== c && nn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Ra(s) && Ra(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else nn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Ng(t[r])) && i.push(r);
    i.length && Sg(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return nn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const jo = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], _o = [];
function Cg(e) {
  tt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), sd(e), _o.unshift(e);
}
function sd(e) {
  an(_o, e);
}
function Mg(e) {
  return _o.find((t) => t.test(e));
}
function od(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      ae.update(() => d.set(c));
      continue;
    }
    d.start(kr(l, d, c, s && zo.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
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
function ad(e, t, n, i, r) {
  return od((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Ag(l) ?? e.read(t, o, l), tt(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = Dt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Ag(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Pn(e) {
  return wo(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function $n(e) {
  return wo(e) && "ownerSVGElement" in e;
}
const Lt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function Wo(e, t, n) {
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
class Pg {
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
function Uo(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Pg(t);
    i.set(o, a);
    const l = [];
    for (const c in s) {
      const d = s[c], f = e(o, a, c, d);
      l.push(f);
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
const Eg = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, _a = {};
function Dg(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (_a[s] || (_a[s] = (Eg[s] || s) + "(")) + Lt(a, Es[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Lt(r, Es.pathRotation) + ")"), t || "none";
}
const Lg = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Gr = (e, t) => Lt(e.get(t)?.get(), bt[t]), Ho = (e, t, n, i) => {
  let r, o;
  if (Rt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => Wt.indexOf(a) - Wt.indexOf(l)));
    }
    t.get("transform") || (!Pn(e) && !t.get("transformBox") && Ho(e, t, "transformBox", new Xn("fill-box")), t.set("transform", new Xn("none"), () => {
      e.style.transform = Dg(t);
    })), o = t.get("transform");
  } else Lg.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Xn(""), () => {
    const s = Gr(t, "originX") ?? "50%", a = Gr(t, "originY") ?? "50%", l = Gr(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Io(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Lt(i.get(), bt[n]);
  };
  return t.set(n, i, r, o);
}, Rg = (e) => Pn(e) || $n(e), ld = (e, t) => {
  if (Rt.has(t))
    return Wu(e, t);
  const n = getComputedStyle(e), i = Io(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Vg = /* @__PURE__ */ Uo(Ho, {
  test: Rg,
  read: ld
}), Fg = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Ig = Wt.length;
function Og(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Ig; s++) {
    const a = Wt[s], l = e[a];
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
      const d = Lt(l, bt[a]);
      if (!c) {
        r = !1;
        const f = Fg[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Lt(o, bt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Go(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Rt.has(l)) {
      s = !0;
      continue;
    } else if (Tu(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Lt(c, bt[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = Og(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const $g = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Bg = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function zg(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? $g : Bg;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const qo = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function cd(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Go(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of qo)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && zg(f, r, o, s, !1);
}
function jg(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const Wa = (e, t, n, i, r = n) => {
  const o = jg(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = gi(r));
  const s = bt[n] || bt[r], a = o ? () => {
    e[r] = Lt(i.get(), bt[n]);
  } : () => {
    const l = Lt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function _g(e, t, n, i) {
  return ae.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Xn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Wg = (e, t, n, i) => n.startsWith("path") ? _g(e, t, n, i) : n.startsWith("attr") ? Wa(e, t, n, i, ud(n)) : (n in e.style ? Ho : Wa)(e, t, n, i), Ug = (e, t) => Rt.has(t) ? bt[t]?.default || 0 : qo.includes(t) ? ld(e, t) : (t = ud(t), e.getAttribute(gi(t)) ?? e.getAttribute(t) ?? void 0), Hg = /* @__PURE__ */ Uo(Wg, {
  test: $n,
  read: Ug
});
function ud(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function dd({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function Gg({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function qg(e, t) {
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
function qr(e) {
  return e === void 0 || e === 1;
}
function Ws({ scale: e, scaleX: t, scaleY: n }) {
  return !qr(e) || !qr(t) || !qr(n);
}
function Zt(e) {
  return Ws(e) || fd(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function fd(e) {
  return Ua(e.x) || Ua(e.y);
}
function Ua(e) {
  return e && e !== "0%";
}
function rr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Ha(e, t, n, i, r) {
  return r !== void 0 && (e = rr(e, r, i)), rr(e, n, i) + t;
}
function Us(e, t = 0, n = 1, i, r) {
  e.min = Ha(e.min, t, n, i, r), e.max = Ha(e.max, t, n, i, r);
}
function hd(e, { x: t, y: n }) {
  Us(e.x, t.translate, t.scale, t.originPoint), Us(e.y, n.translate, n.scale, n.originPoint);
}
const Ga = 0.999999999999, qa = 1.0000000000001;
function Kg(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (xt(e.x, -o.scroll.offset.x), xt(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, hd(e, s)), i && Zt(o.latestValues) && Ui(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < qa && t.x > Ga && (t.x = 1), t.y < qa && t.y > Ga && (t.y = 1);
}
function xt(e, t) {
  e.min += t, e.max += t;
}
function Ka(e, t, n, i, r = 0.5) {
  const o = fe(e.min, e.max, r);
  Us(e, t, n, o, i);
}
function Ya(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Ui(e, t, n) {
  const i = n ?? e;
  Ka(e.x, Ya(t.x, i.x), t.scaleX, t.scale, t.originX), Ka(e.y, Ya(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Ko(e, t) {
  return dd(qg(e.getBoundingClientRect(), t));
}
function Yg(e, t, n) {
  const i = Ko(e, n), { scroll: r } = t;
  return r && (xt(i.x, r.offset.x), xt(i.y, r.offset.y)), i;
}
const Xg = {}, Qg = (e) => $n(e) ? Hg : Vg;
class Zg {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = rd;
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
    return Ko(this.current);
  }
  getProps() {
    return Xg;
  }
}
function Jg(e, t, n, i) {
  if (i)
    return od((o) => i.getValue(o, null), t, n, i);
  const r = Qg(e);
  return ad(r, e, t, n, new Zg(r, e));
}
const e0 = /* @__PURE__ */ Uo((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => wo(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Yo } = /* @__PURE__ */ ku(queueMicrotask, !1), ut = {
  x: !1,
  y: !1
};
function pd() {
  return ut.x || ut.y;
}
function t0(e) {
  return e === "x" || e === "y" ? ut[e] ? null : (ut[e] = !0, () => {
    ut[e] = !1;
  }) : ut.x || ut.y ? null : (ut.x = ut.y = !0, () => {
    ut.x = ut.y = !1;
  });
}
function md(e, t) {
  const n = Wo(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function n0(e) {
  return !(e.pointerType === "touch" || pd());
}
function i0(e, t, n = {}) {
  const [i, r, o] = md(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", m);
    }, f = (v) => {
      c && (c(v), c = void 0), d();
    }, h = (v) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, f(v));
    }, p = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, m = (v) => {
      if (v.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        f(v);
      }
    }, x = (v) => {
      if (!n0(v))
        return;
      l = !1;
      const w = t(s, v);
      typeof w == "function" && (c = w, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const gd = (e, t) => t ? e === t ? !0 : gd(e, t.parentElement) : !1, Xo = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, r0 = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function s0(e) {
  return r0.has(e.tagName) || e.isContentEditable === !0;
}
const o0 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function a0(e) {
  return o0.has(e.tagName) || e.isContentEditable === !0;
}
const Hi = /* @__PURE__ */ new WeakSet();
function Xa(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Kr(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const l0 = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Xa(() => {
    if (Hi.has(n))
      return;
    Kr(n, "down");
    const r = Xa(() => {
      Kr(n, "up");
    }), o = () => Kr(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Qa(e) {
  return Xo(e) && !pd();
}
const Za = /* @__PURE__ */ new WeakSet();
function c0(e, t, n = {}) {
  const [i, r, o] = md(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Qa(a) || Za.has(a))
      return;
    Hi.add(l), n.stopPropagation && Za.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), Hi.has(l) && Hi.delete(l), Qa(m) && typeof c == "function" && c(m, { success: x });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || gd(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Pn(a) && (a.addEventListener("focus", (c) => l0(c, r)), !s0(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Gi = /* @__PURE__ */ new WeakMap();
let qi;
const xd = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : $n(i) && "getBBox" in i ? i.getBBox()[t] : i[n], u0 = /* @__PURE__ */ xd("inline", "width", "offsetWidth"), d0 = /* @__PURE__ */ xd("block", "height", "offsetHeight");
function f0({ target: e, borderBoxSize: t }) {
  Gi.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return u0(e, t);
      },
      get height() {
        return d0(e, t);
      }
    });
  });
}
function h0(e) {
  e.forEach(f0);
}
function p0() {
  typeof ResizeObserver > "u" || (qi = new ResizeObserver(h0));
}
function m0(e, t) {
  qi || p0();
  const n = Wo(e);
  return n.forEach((i) => {
    let r = Gi.get(i);
    r || (r = /* @__PURE__ */ new Set(), Gi.set(i, r)), r.add(t), qi?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Gi.get(i);
      r?.delete(t), r?.size || qi?.unobserve(i);
    });
  };
}
const Ki = /* @__PURE__ */ new Set();
let Tn;
function g0() {
  Tn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Ki.forEach((t) => t(e));
  }, window.addEventListener("resize", Tn);
}
function x0(e) {
  return Ki.add(e), Tn || g0(), () => {
    Ki.delete(e), !Ki.size && typeof Tn == "function" && (window.removeEventListener("resize", Tn), Tn = void 0);
  };
}
function Ja(e, t) {
  return typeof e == "function" ? x0(e) : m0(e, t);
}
function y0(e) {
  return $n(e) && e.tagName === "svg";
}
function b0(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Iu(r, o, s);
  return t ? a(i) : a;
}
const el = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Sn = () => ({
  x: el(),
  y: el()
}), tl = () => ({ min: 0, max: 0 }), Ae = () => ({
  x: tl(),
  y: tl()
}), yd = /* @__PURE__ */ new WeakMap();
function Nr(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function oi(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Qo = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], sr = ["initial", ...Qo];
function Tr(e) {
  if (Nr(e.animate))
    return !0;
  for (let t = 0; t < sr.length; t++)
    if (oi(e[sr[t]]))
      return !0;
  return !1;
}
function bd(e) {
  return !!(Tr(e) || e.variants);
}
function v0(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (Le(r))
      e.addValue(i, r);
    else if (Le(o))
      e.addValue(i, Dt(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, Dt(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const or = { current: null }, Zo = { current: !1 }, w0 = typeof window < "u";
function vd() {
  if (Zo.current = !0, !!w0)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => or.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      or.current = !1;
}
const nl = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let ar = {};
function wd(e) {
  ar = e;
}
function k0() {
  return ar;
}
class N0 {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Fo, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = je.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ae.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Tr(n), this.isVariantNode = bd(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && Le(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, yd.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Zo.current || vd(), this.shouldReduceMotion = or.current), process.env.NODE_ENV !== "production" && vr(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Et(this.notifyUpdate), Et(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && Bs.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Xu({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ke(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Rt.has(t);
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
    for (t in ar) {
      const n = ar[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Ae();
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
    for (let i = 0; i < nl.length; i++) {
      const r = nl[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = v0(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = Dt(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (vo(i) || ko(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !et.test(i) && et.test(n) && (i = Vo(t, n))
    ), this.setBaseTarget(t, Le(i) ? i.get() : i)), Le(i) ? i.get() : i;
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
      const o = Bo(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Le(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new er()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Yo.render(this.render);
  }
}
class kd extends N0 {
  constructor() {
    super(...arguments), this.KeyframeResolver = rd;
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
    Le(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class Ut {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function Nd(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function il(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const _n = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (W.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = il(e, t.target.x), i = il(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, T0 = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = et.parse(e);
    if (r.length > 5)
      return i;
    const o = et.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = fe(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Hs = {
  borderRadius: {
    ..._n,
    applyTo: [...jo]
  },
  borderTopLeftRadius: _n,
  borderTopRightRadius: _n,
  borderBottomLeftRadius: _n,
  borderBottomRightRadius: _n,
  boxShadow: T0
};
function Td(e, { layout: t, layoutId: n }) {
  return Rt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Hs[e] || e === "opacity");
}
function Jo(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (Le(i[s]) || r && Le(r[s]) || Td(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function S0(e) {
  return window.getComputedStyle(e);
}
class C0 extends kd {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = Nd;
  }
  mount(t) {
    tt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Rt.has(n))
      return this.projection?.isProjecting ? Rs(n) : Wu(t, n);
    {
      const i = S0(t), r = (Tu(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Ko(t, n);
  }
  build(t, n, i) {
    Go(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Jo(t, n, i);
  }
}
const Sd = /* @__PURE__ */ new Set([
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
]), Cd = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function M0(e, t, n, i) {
  Nd(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Sd.has(r) ? r : gi(r), t.attrs[r]);
}
function Md(e, t, n) {
  const i = Jo(e, t, n);
  for (const r in e)
    if (Le(e[r]) || Le(t[r])) {
      const o = Wt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class A0 extends kd {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Ae;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Rt.has(n)) {
      const i = _u(n);
      return i && i.default || 0;
    }
    if (qo.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Sd.has(n) ? n : gi(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Md(t, n, i);
  }
  build(t, n, i) {
    cd(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    M0(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Cd(t.tagName), super.mount(t);
  }
}
const P0 = sr.length;
function Ad(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Ad(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < P0; n++) {
    const i = sr[n], r = e.props[i];
    (oi(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Pd(e, t) {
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
const E0 = [...Qo].reverse(), D0 = Qo.length;
function L0(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => bg(e, n, i)));
}
function R0(e) {
  let t = L0(e), n = rl(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = sn(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...x } = h;
      d = { ...d, ...x, ...m };
    }
    return d;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = Ad(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let w = 0; w < D0; w++) {
      const N = E0[w], k = n[N], S = d[N] !== void 0 ? d[N] : f[N], A = oi(S), E = N === c ? k.isActive : null;
      E === !1 && (x = w);
      let C = S === f[N] && S !== d[N] && A;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !S && !k.prevProp || // Or if the prop doesn't define an animation
      Nr(S) || typeof S == "boolean")
        continue;
      if (N === "exit" && k.isActive && E !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const T = V0(k.prevProp, S);
      let L = T || // If we're making this variant active, we want to always make it active
      N === c && k.isActive && !C && A || // If we removed a higher-priority variant (i is in reverse order)
      w > x && A, b = !1;
      const $ = Array.isArray(S) ? S : [S];
      let G = $.reduce(o(N), {});
      E === !1 && (G = {});
      const { prevResolvedValues: B = {} } = k, Z = {
        ...B,
        ...G
      }, U = (Q) => {
        L = !0, p.has(Q) && (b = !0, p.delete(Q)), k.needsAnimating[Q] = !0;
        const I = e.getValue(Q);
        I && (I.liveStyle = !1);
      };
      for (const Q in Z) {
        const I = G[Q], q = B[Q];
        if (m.hasOwnProperty(Q))
          continue;
        let re = !1;
        zs(I) && zs(q) ? re = !Pd(I, q) || T : re = I !== q, re ? I != null ? U(Q) : p.add(Q) : I !== void 0 && p.has(Q) ? U(Q) : k.protectedKeys[Q] = !0;
      }
      k.prevProp = S, k.prevResolvedValues = G, k.isActive && (m = { ...m, ...G }), (i || r) && e.blockInitialAnimation && (L = !1);
      const ie = C && T;
      L && (!ie || b) && h.push(...$.map((Q) => {
        const I = { type: N };
        if (typeof Q == "string" && (i || r) && !ie && e.manuallyAnimateOnMount && e.parent) {
          const { parent: q } = e, re = sn(q, Q);
          if (q.enteringChildren && re) {
            const { delayChildren: we } = re.transition || {};
            I.delay = Zu(q.enteringChildren, e, we);
          }
        }
        return {
          animation: Q,
          options: I
        };
      }));
    }
    if (p.size) {
      const w = {};
      if (typeof d.initial != "boolean") {
        const N = sn(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (w.transition = N.transition);
      }
      p.forEach((N) => {
        const k = e.getBaseTarget(N), S = e.getValue(N);
        S && (S.liveStyle = !0), w[N] = k ?? null;
      }), h.push({ animation: w });
    }
    let v = !!h.length;
    return i && (d.initial === !1 || d.initial === d.animate) && !e.manuallyAnimateOnMount && (v = !1), i = !1, r = !1, v ? t(h) : Promise.resolve();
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
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = rl(), r = !0;
    }
  };
}
function V0(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Pd(t, e) : !1;
}
function qt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function rl() {
  return {
    animate: qt(!0),
    whileInView: qt(),
    whileHover: qt(),
    whileTap: qt(),
    whileDrag: qt(),
    whileFocus: qt(),
    exit: qt()
  };
}
function Gs(e, t) {
  e.min = t.min, e.max = t.max;
}
function ct(e, t) {
  Gs(e.x, t.x), Gs(e.y, t.y);
}
function sl(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Ed = 1e-4, F0 = 1 - Ed, I0 = 1 + Ed, Dd = 0.01, O0 = 0 - Dd, $0 = 0 + Dd;
function He(e) {
  return e.max - e.min;
}
function B0(e, t, n) {
  return Math.abs(e - t) <= n;
}
function ol(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = fe(t.min, t.max, e.origin), e.scale = He(n) / He(t), e.translate = fe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= F0 && e.scale <= I0 || isNaN(e.scale)) && (e.scale = 1), (e.translate >= O0 && e.translate <= $0 || isNaN(e.translate)) && (e.translate = 0);
}
function Qn(e, t, n, i) {
  ol(e.x, t.x, n.x, i ? i.originX : void 0), ol(e.y, t.y, n.y, i ? i.originY : void 0);
}
function al(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + He(t);
}
function z0(e, t, n, i) {
  al(e.x, t.x, n.x, i?.x), al(e.y, t.y, n.y, i?.y);
}
function ll(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + He(t);
}
function lr(e, t, n, i) {
  ll(e.x, t.x, n.x, i?.x), ll(e.y, t.y, n.y, i?.y);
}
function cl(e, t, n, i, r) {
  return e -= t, e = rr(e, 1 / n, i), r !== void 0 && (e = rr(e, 1 / r, i)), e;
}
function j0(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (yt.test(t) && (t = parseFloat(t), t = fe(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = fe(o.min, o.max, i);
  e === o && (a -= t), e.min = cl(e.min, t, n, a, r), e.max = cl(e.max, t, n, a, r);
}
function ul(e, t, [n, i, r], o, s) {
  j0(e, t[n], t[i], t[r], t.scale, o, s);
}
const _0 = ["x", "scaleX", "originX"], W0 = ["y", "scaleY", "originY"];
function dl(e, t, n, i) {
  ul(e.x, t, _0, n ? n.x : void 0, i ? i.x : void 0), ul(e.y, t, W0, n ? n.y : void 0, i ? i.y : void 0);
}
function fl(e) {
  return e.translate === 0 && e.scale === 1;
}
function Ld(e) {
  return fl(e.x) && fl(e.y);
}
function hl(e, t) {
  return e.min === t.min && e.max === t.max;
}
function U0(e, t) {
  return hl(e.x, t.x) && hl(e.y, t.y);
}
function pl(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Rd(e, t) {
  return pl(e.x, t.x) && pl(e.y, t.y);
}
function ml(e) {
  return He(e.x) / He(e.y);
}
function gl(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function gt(e) {
  return [e("x"), e("y")];
}
function H0(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const G0 = jo.length, xl = (e) => typeof e == "string" ? parseFloat(e) : e, yl = (e) => typeof e == "number" || W.test(e);
function q0(e, t, n, i, r, o) {
  r ? (e.opacity = fe(0, n.opacity ?? 1, K0(i)), e.opacityExit = fe(t.opacity ?? 1, 0, Y0(i))) : o && (e.opacity = fe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < G0; s++) {
    const a = jo[s];
    let l = bl(t, a), c = bl(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || yl(l) === yl(c) ? (e[a] = Math.max(fe(xl(l), xl(c), i), 0), (yt.test(c) || yt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = fe(t.rotate || 0, n.rotate || 0, i));
}
function bl(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const K0 = /* @__PURE__ */ Vd(0, 0.5, gu), Y0 = /* @__PURE__ */ Vd(0.5, 0.95, dt);
function Vd(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Ln(e, t, i));
}
function Fd(e, t, n) {
  const i = Le(e) ? e : Dt(e);
  return i.start(kr("", i, t, n)), i.animation;
}
function ai(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const X0 = (e, t) => e.depth - t.depth;
class Q0 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    bo(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    an(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(X0), this.isDirty = !1, this.children.forEach(t);
  }
}
function Z0(e, t) {
  const n = je.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (Et(i), e(o - t));
  };
  return ae.setup(i, !0), () => Et(i);
}
function Yi(e) {
  return Le(e) ? e.get() : e;
}
class J0 {
  constructor() {
    this.members = [];
  }
  add(t) {
    bo(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (an(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (an(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const Xi = {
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
}, Yr = ["", "X", "Y", "Z"], ex = 1e3;
let tx = 0;
function Xr(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Id(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = nd(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ae, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Id(i);
}
function Od({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = tx++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(rx), this.nodes.forEach(ux), this.nodes.forEach(dx), this.nodes.forEach(sx);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new Q0());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new er()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = $n(s) && !y0(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ae.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = Z0(h, 250), Xi.hasAnimatedSinceResize && (Xi.hasAnimatedSinceResize = !1, this.nodes.forEach(kl)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || gx, { onLayoutAnimationStart: x, onLayoutAnimationComplete: v } = c.getProps(), w = !this.targetLayout || !Rd(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...$o(m, "layout"),
            onPlay: x,
            onComplete: v
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(d, N, k.path);
        } else
          f || kl(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Et(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(fx), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Id(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
      this.prevTransformTemplateValue = c ? c(this.latestValues, "") : void 0, this.updateSnapshot(), s && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const l = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(ax), this.nodes.forEach(vl);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(wl);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(lx), this.nodes.forEach(cx), this.nodes.forEach(nx), this.nodes.forEach(ix)) : this.nodes.forEach(wl), this.clearAllSnapshots();
      const a = je.now();
      Pe.delta = ft(0, 1e3 / 60, a - Pe.timestamp), Pe.timestamp = a, Pe.isProcessing = !0, zr.update.process(Pe), zr.preRender.process(Pe), zr.render.process(Pe), Pe.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Yo.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(ox), this.sharedNodes.forEach(hx);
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
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !He(this.snapshot.measuredBox.x) && !He(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Ae()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Ld(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || Zt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), xx(l), {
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
        return Ae();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(yx))) {
        const { scroll: c } = this.root;
        c && (xt(a.x, c.offset.x), xt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = Ae();
      if (ct(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && ct(a, s), xt(a.x, d.offset.x), xt(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || Ae();
      ct(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (xt(c.x, -f.scroll.offset.x), xt(c.y, -f.scroll.offset.y)), Zt(f.latestValues) && Ui(c, f.latestValues, f.layout?.layoutBox);
      }
      return Zt(this.latestValues) && Ui(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = Ae();
      ct(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Zt(c.latestValues))
          continue;
        let d;
        c.instance && (Ws(c.latestValues) && c.updateSnapshot(), d = Ae(), ct(d, c.measurePageBox())), dl(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return Zt(this.latestValues) && dl(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Pe.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(s = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(s || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: d, layoutId: f } = this.options;
      if (!this.layout || !(d || f))
        return;
      this.resolvedRelativeTargetAt = Pe.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Ae(), this.targetWithTransforms = Ae()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), z0(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : ct(this.target, this.layout.layoutBox), hd(this.target, this.targetDelta)) : ct(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || Ws(this.parent.latestValues) || fd(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Ae(), this.relativeTargetOrigin = Ae(), lr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), ct(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Pe.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      ct(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Kg(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = Ae());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (sl(this.prevProjectionDelta.x, this.projectionDelta.x), sl(this.prevProjectionDelta.y, this.projectionDelta.y)), Qn(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !gl(this.projectionDelta.x, this.prevProjectionDelta.x) || !gl(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Sn(), this.projectionDelta = Sn(), this.projectionDeltaWithTransform = Sn();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Sn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Ae(), m = c ? c.source : void 0, x = this.layout ? this.layout.source : void 0, v = m !== x, w = this.getStack(), N = !w || w.members.length <= 1, k = !!(v && !N && this.options.crossfade === !0 && !this.path.some(mx));
      this.animationProgress = 0;
      let S;
      const A = l?.interpolateProjection(s);
      this.mixTargetDelta = (E) => {
        const C = E / 1e3, T = A?.(C);
        T ? (h.x.translate = T.x, h.x.scale = fe(s.x.scale, 1, C), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = T.y, h.y.scale = fe(s.y.scale, 1, C), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Nl(h.x, s.x, C), Nl(h.y, s.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (lr(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), px(this.relativeTarget, this.relativeTargetOrigin, p, C), S && U0(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = Ae()), ct(S, this.relativeTarget)), v && (this.animationValues = f, q0(f, d, this.latestValues, C, k, N)), T && T.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = T.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Et(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ae.update(() => {
        Xi.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Dt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Fd(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), vm(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(ex), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && $d(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || Ae();
          const f = He(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = He(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        ct(a, d), Ui(a, c), Qn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new J0()), this.sharedNodes.get(s).add(a);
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
      l.z && Xr("z", s, c, this.animationValues);
      for (let d = 0; d < Yr.length; d++)
        Xr(`rotate${Yr[d]}`, s, c, this.animationValues), Xr(`skew${Yr[d]}`, s, c, this.animationValues);
      s.render();
      for (const d in c)
        s.setStaticValue(d, c[d]), this.animationValues && (this.animationValues[d] = c[d]);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = Yi(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Yi(a?.pointerEvents) || ""), this.hasProjected && !Zt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = H0(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Hs) {
        if (d[m] === void 0)
          continue;
        const { correct: x, applyTo: v, isCSSVariable: w } = Hs[m], N = f === "none" ? d[m] : x(d[m], c);
        if (v) {
          const k = v.length;
          for (let S = 0; S < k; S++)
            s[v[S]] = N;
        } else
          w ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Yi(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(vl), this.root.sharedNodes.clear();
    }
  };
}
function nx(e) {
  e.updateLayout();
}
function ix(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      gt((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = He(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Gs(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else $d(r, t.layoutBox, n) && gt((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = He(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Sn();
    Qn(s, n, t.layoutBox);
    const a = Sn();
    o ? Qn(a, e.applyTransform(i, !0), t.measuredBox) : Qn(a, n, t.layoutBox);
    const l = !Ld(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = Ae();
          lr(m, t.layoutBox, f.layoutBox, p);
          const x = Ae();
          lr(x, n, h.layoutBox, p), Rd(m, x) || (c = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function rx(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function sx(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function ox(e) {
  e.clearSnapshot();
}
function vl(e) {
  e.clearMeasurements();
}
function ax(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function wl(e) {
  e.isLayoutDirty = !1;
}
function lx(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function cx(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function kl(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function ux(e) {
  e.resolveTargetDelta();
}
function dx(e) {
  e.calcProjection();
}
function fx(e) {
  e.resetSkewAndRotation();
}
function hx(e) {
  e.removeLeadSnapshot();
}
function Nl(e, t, n) {
  e.translate = fe(t.translate, 0, n), e.scale = fe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Tl(e, t, n, i) {
  e.min = fe(t.min, n.min, i), e.max = fe(t.max, n.max, i);
}
function px(e, t, n, i) {
  Tl(e.x, t.x, n.x, i), Tl(e.y, t.y, n.y, i);
}
function mx(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const gx = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Sl = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Cl = Sl("applewebkit/") && !Sl("chrome/") ? Math.round : dt;
function Ml(e) {
  e.min = Cl(e.min), e.max = Cl(e.max);
}
function xx(e) {
  Ml(e.x), Ml(e.y);
}
function $d(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !B0(ml(t), ml(n), 0.2);
}
function yx(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const bx = Od({
  attachResizeListener: (e, t) => ai(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Qr = {
  current: void 0
}, Bd = Od({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Qr.current) {
      const e = new bx({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Qr.current = e;
    }
    return Qr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Sr = cn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Al(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function vx(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Al(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Al(e[r], null);
        }
      };
  };
}
function wx(...e) {
  return gr.useCallback(vx(...e), e);
}
class kx extends gr.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Pn(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Pn(i) && i.offsetWidth || 0, o = Pn(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Nx({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = nt(), a = R(null), l = R({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = De(Sr), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = wx(a, d);
  return co(() => {
    const { width: h, height: p, top: m, left: x, right: v, bottom: w, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", S = n === "left" ? k ? `right: ${v}` : `left: ${x}` : k ? `left: ${x}` : `right: ${v}`, A = i === "bottom" ? `bottom: ${w}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const E = document.createElement("style");
    c && (E.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${S}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(E) && C.removeChild(E);
    };
  }, [t]), u(kx, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : gr.cloneElement(e, { ref: f }) });
}
const Tx = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = di(Sx), f = nt(), h = R(n), p = R(i);
  ni(() => {
    h.current = n, p.current = i;
  });
  let m = !0, x = Ce(() => (m = !1, {
    id: f,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (v) => {
      d.set(v, !0);
      for (const w of d.values())
        if (!w)
          return;
      i && i();
    },
    register: (v) => (d.set(v, !1), () => {
      d.delete(v), !h.current && !d.size && p.current?.();
    })
  }), [n, d, i]);
  return o && m && (x = { ...x }), Ce(() => {
    d.forEach((v, w) => d.set(w, !1));
  }, [n]), gr.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Nx, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(fi.Provider, { value: x, children: e });
};
function Sx() {
  return /* @__PURE__ */ new Map();
}
function zd(e = !0) {
  const t = De(fi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = nt();
  z(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = pe(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function Cx() {
  return Mx(De(fi));
}
function Mx(e) {
  return e === null ? !0 : e.isPresent;
}
const Di = (e) => e.key || "";
function Pl(e) {
  const t = [];
  return Mh.forEach(e, (n) => {
    Ah(n) && t.push(n);
  }), t;
}
const Oe = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = zd(s), h = Ce(() => Pl(e), [e]), p = s && !d ? [] : h.map(Di), m = R(!0), x = R(h), v = di(() => /* @__PURE__ */ new Map()), w = R(/* @__PURE__ */ new Set()), [N, k] = V(h), [S, A] = V(h);
  ni(() => {
    s && !d && !S.length && f?.();
  }, [d, s, S.length, f]), ni(() => {
    m.current = !1, x.current = h;
    for (let T = 0; T < S.length; T++) {
      const L = Di(S[T]);
      p.includes(L) ? (v.delete(L), w.current.delete(L)) : v.get(L) !== !0 && v.set(L, !1);
    }
  }, [S, p.length, p.join("-")]);
  const E = [];
  if (h !== N) {
    let T = [...h], L = 0;
    for (const b of S) {
      const $ = p.indexOf(Di(b));
      $ === -1 ? (T.splice(L++, 0, b), E.push(b)) : L = $ + E.length + 1;
    }
    return o === "wait" && E.length && (T = E), A(Pl(T)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = De(yo);
  return u(K, { children: S.map((T) => {
    const L = Di(T), b = s && !d ? !1 : h === S || p.includes(L), $ = () => {
      if (w.current.has(L))
        return;
      if (v.has(L))
        w.current.add(L), v.set(L, !0);
      else
        return;
      let G = !0;
      v.forEach((B) => {
        B || (G = !1);
      }), G && (C?.(), A(x.current), s && f?.(), i && i());
    };
    return u(Tx, { isPresent: b, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: b ? void 0 : $, anchorX: a, anchorY: l, children: T }, L);
  }) });
}, jd = cn({ strict: !1 }), El = {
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
let Dl = !1;
function Ax() {
  if (Dl)
    return;
  const e = {};
  for (const t in El)
    e[t] = {
      isEnabled: (n) => El[t].some((i) => !!n[i])
    };
  wd(e), Dl = !0;
}
function _d() {
  return Ax(), k0();
}
function Px(e) {
  const t = _d();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  wd(t);
}
const Cr = /* @__PURE__ */ cn({});
function Ex(e, t) {
  if (Tr(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || oi(n) ? n : void 0,
      animate: oi(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Dx(e) {
  const { initial: t, animate: n } = Ex(e, De(Cr));
  return Ce(() => ({ initial: t, animate: n }), [Ll(t), Ll(n)]);
}
function Ll(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const ea = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function Wd(e, t, n) {
  for (const i in t)
    !Le(t[i]) && !Td(i, n) && (e[i] = t[i]);
}
function Lx({ transformTemplate: e }, t) {
  return Ce(() => {
    const n = ea();
    return Go(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Rx(e, t) {
  const n = e.style || {}, i = {};
  return Wd(i, n, e), Object.assign(i, Lx(e, t)), i;
}
function Vx(e, t) {
  const n = {}, i = Rx(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Ud = () => ({
  ...ea(),
  attrs: {}
});
function Fx(e, t, n, i) {
  const r = Ce(() => {
    const o = Ud();
    return cd(o, t, Cd(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    Wd(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const Ix = /* @__PURE__ */ new Set([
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
function cr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Ix.has(e);
}
function Ox(e, t) {
  return e.startsWith("on") ? !cr(e) : t?.(e) ?? !cr(e);
}
function $x(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || Le(e[o]) || (Ox(o, i) || n === !0 && cr(o) || !t && !cr(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const Bx = [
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
function ta(e) {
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
      !!(Bx.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function zx(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? ta(e) ? Fx : Vx)(t, i, r, e), d = $x(t, typeof e == "string", o, a), f = e !== uo ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = Ce(() => Le(h) ? h.get() : h, [h]);
  return Ph(e, {
    ...f,
    children: p
  });
}
function jx({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: _x(n, i, r, e),
    renderState: t()
  };
}
function _x(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Yi(o[h]);
  let { initial: s, animate: a } = e;
  const l = Tr(e), c = bd(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !Nr(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = Bo(e, h[p]);
      if (m) {
        const { transitionEnd: x, transition: v, ...w } = m;
        for (const N in w) {
          let k = w[N];
          if (Array.isArray(k)) {
            const S = d ? k.length - 1 : 0;
            k = k[S];
          }
          k !== null && (r[N] = k);
        }
        for (const N in x)
          r[N] = x[N];
      }
    }
  }
  return r;
}
const Hd = (e) => (t, n) => {
  const i = De(Cr), r = De(fi), o = () => jx(e, t, i, r);
  return n ? o() : di(o);
}, Wx = /* @__PURE__ */ Hd({
  scrapeMotionValuesFromProps: Jo,
  createRenderState: ea
}), Ux = /* @__PURE__ */ Hd({
  scrapeMotionValuesFromProps: Md,
  createRenderState: Ud
}), Hx = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Gx(e, t, n) {
  const i = R(n);
  co(() => {
    i.current = n;
  });
  const r = R(null);
  return pe((o) => {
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
const Gd = cn({});
function bn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function qx(e, t, n, i, r, o) {
  const { visualElement: s } = De(Cr), a = De(jd), l = De(fi), c = De(Sr), d = c.reducedMotion, f = c.skipAnimations, h = R(null), p = R(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: s,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: d,
    skipAnimations: f,
    isSVG: o
  }), p.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const m = h.current, x = De(Gd);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Kx(h.current, n, r, x);
  const v = R(!1);
  co(() => {
    m && v.current && m.update(n, l);
  });
  const w = n[td], N = R(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return ni(() => {
    p.current = !0, m && (v.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), z(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Kx(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : qd(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && bn(a),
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
    crossfade: f,
    layoutScroll: l,
    layoutRoot: c,
    layoutAnchor: d
  });
}
function qd(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : qd(e.parent);
}
function Zr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Px(i);
  const o = n ? n === "svg" : ta(e), s = o ? Ux : Wx;
  function a(c, d) {
    let f;
    const h = {
      ...De(Sr),
      ...c,
      layoutId: Yx(c)
    }, { isStatic: p, isValidProp: m } = h, x = Dx(c), v = s(c, p);
    if (!p && typeof window < "u") {
      Xx(h, i);
      const w = Qx(h);
      f = w.MeasureLayout, x.visualElement = qx(e, v, h, r, w.ProjectionNode, o);
    }
    return g(Cr.Provider, { value: x, children: [f && x.visualElement ? u(f, { visualElement: x.visualElement, ...h }) : null, zx(e, c, Gx(v, x.visualElement, d), v, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = fo(a);
  return l[Hx] = e, l;
}
function Yx({ layoutId: e }) {
  const t = De(yo).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Xx(e, t) {
  const n = De(jd).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? un(!1, i, "lazy-strict-mode") : tt(!1, i, "lazy-strict-mode");
  }
}
function Qx(e) {
  const t = _d(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function Zx(e, t) {
  if (typeof Proxy > "u")
    return Zr;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Zr(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && vr(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Zr(s, void 0, e, t)), n.get(s))
  });
}
const Jx = (e, t) => t.isSVG ?? ta(e) ? new A0(t) : new C0(t, {
  allowProjection: e !== uo
});
class e1 extends Ut {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = R0(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    Nr(t) && (this.unmountControls = t.subscribe(this.node));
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
let t1 = 0;
class n1 extends Ut {
  constructor() {
    super(...arguments), this.id = t1++, this.isExitComplete = !1;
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
          const a = sn(this.node, o, s);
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
const i1 = {
  animation: {
    Feature: e1
  },
  exit: {
    Feature: n1
  }
};
function xi(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const r1 = (e) => (t) => Xo(t) && e(t, xi(t));
function Zn(e, t, n, i) {
  return ai(e, t, r1(n), i);
}
const Kd = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Rl = (e, t) => Math.abs(e - t);
function s1(e, t) {
  const n = Rl(e.x, t.x), i = Rl(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Vl = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Yd {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Li(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Jr(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, v = s1(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !v)
        return;
      const { point: w } = m, { timestamp: N } = Pe;
      this.history.push({ ...w, timestamp: N });
      const { onStart: k, onMove: S } = this.handlers;
      x || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = Li(x, this.transformPagePoint), ae.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: v, onSessionEnd: w, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = Jr(m.type === "pointercancel" ? this.lastMoveEventInfo : Li(x, this.transformPagePoint), this.history);
      this.startEvent && v && v(m, k), w && w(m, k);
    }, !Xo(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = xi(t), c = Li(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Pe;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Jr(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = hi(Zn(this.contextWindow, "pointermove", this.handlePointerMove, p), Zn(this.contextWindow, "pointerup", this.handlePointerUp, p), Zn(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Vl.has(i.overflowX) || Vl.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Et(this.updatePoint);
  }
}
function Li(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Fl(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Jr({ point: e }, t) {
  return {
    point: e,
    delta: Fl(e, Xd(t)),
    offset: Fl(e, o1(t)),
    velocity: a1(t, 0.1)
  };
}
function o1(e) {
  return e[0];
}
function Xd(e) {
  return e[e.length - 1];
}
function a1(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Xd(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ke(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ke(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Je(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function l1(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? fe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? fe(n, e, i.max) : Math.min(e, n)), e;
}
function Il(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function c1(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Il(e.x, n, r),
    y: Il(e.y, t, i)
  };
}
function Ol(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function u1(e, t) {
  return {
    x: Ol(e.x, t.x),
    y: Ol(e.y, t.y)
  };
}
function d1(e, t) {
  let n = 0.5;
  const i = He(e), r = He(t);
  return r > i ? n = /* @__PURE__ */ Ln(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Ln(e.min, e.max - r, t.min)), ft(0, 1, n);
}
function f1(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const qs = 0.35;
function h1(e = qs) {
  return e === !1 ? e = 0 : e === !0 && (e = qs), {
    x: $l(e, "left", "right"),
    y: $l(e, "top", "bottom")
  };
}
function $l(e, t, n) {
  return {
    min: Bl(e, t),
    max: Bl(e, n)
  };
}
function Bl(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const p1 = /* @__PURE__ */ new WeakMap();
class m1 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Ae(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(xi(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: x } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = t0(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), gt((w) => {
        let N = this.getAxisMotionValue(w).get() || 0;
        if (yt.test(N)) {
          const { projection: k } = this.visualElement;
          if (k && k.layout) {
            const S = k.layout.layoutBox[w];
            S && (N = He(S) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[w] = N;
      }), x && ae.update(() => x(f, h), !1, !0), js(this.visualElement, "transform");
      const { animationState: v } = this.visualElement;
      v && v.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: v } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: w } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = x1(w), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, w), this.updateAxis("y", h.point, w), this.visualElement.render(), v && ae.update(() => v(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Yd(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Kd(this.visualElement),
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
    if (!i || !Ri(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = l1(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && bn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = c1(i.layoutBox, t) : this.constraints = !1, this.elastic = h1(n), r !== this.constraints && !bn(t) && i && this.constraints && !this.hasMutatedConstraints && gt((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = f1(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !bn(t))
      return !1;
    const i = t.current;
    tt(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Yg(i, r.root, this.visualElement.getTransformPagePoint());
    let s = u1(r.layout.layoutBox, o);
    if (n) {
      const a = n(Gg(s));
      this.hasMutatedConstraints = !!a, a && (s = dd(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = gt((d) => {
      if (!Ri(d, n, this.currentDirection))
        return;
      let f = l && l[d] || {};
      (s === !0 || s === d) && (f = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, p = r ? 40 : 1e7, m = {
        type: "inertia",
        velocity: i ? t[d] : 0,
        bounceStiffness: h,
        bounceDamping: p,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...f
      };
      return this.startAxisValueAnimation(d, m);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return js(this.visualElement, t), i.start(kr(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    gt((t) => this.getAxisMotionValue(t).stop());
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
    gt((n) => {
      const { drag: i } = this.getProps();
      if (!Ri(n, i, this.currentDirection))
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
    if (!bn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    gt((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = d1({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), gt((s) => {
      if (!Ri(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(fe(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    p1.set(this.visualElement, this);
    const t = this.visualElement.current, n = Zn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && a0(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      bn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = g1(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ae.read(r);
    const a = ai(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (gt((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = qs, dragMomentum: a = !0 } = t;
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
function zl(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function g1(e, t, n) {
  const i = Ja(e, zl(n)), r = Ja(t, zl(n));
  return () => {
    i(), r();
  };
}
function Ri(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function x1(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class y1 extends Ut {
  constructor(t) {
    super(t), this.removeGroupControls = dt, this.removeListeners = dt, this.controls = new m1(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || dt;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const es = (e) => (t, n) => {
  e && ae.update(() => e(t, n), !1, !0);
};
class b1 extends Ut {
  constructor() {
    super(...arguments), this.removePointerDownListener = dt;
  }
  onPointerDown(t) {
    this.session = new Yd(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Kd(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: es(t),
      onStart: es(n),
      onMove: es(i),
      onEnd: (o, s) => {
        delete this.session, r && ae.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Zn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let ts = !1;
class v1 extends Eh {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), ts && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Xi.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), ts = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ae.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Yo.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    ts = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Qd(e) {
  const [t, n] = zd(), i = De(yo);
  return u(v1, { ...e, layoutGroup: i, switchLayoutGroup: De(Gd), isPresent: t, safeToRemove: n });
}
const w1 = {
  pan: {
    Feature: b1
  },
  drag: {
    Feature: y1,
    ProjectionNode: Bd,
    MeasureLayout: Qd
  }
};
function jl(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ae.postRender(() => o(t, xi(t)));
}
class k1 extends Ut {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = i0(t, (n, i) => (jl(this.node, i, "Start"), (r) => jl(this.node, r, "End"))));
  }
  unmount() {
  }
}
class N1 extends Ut {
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
    this.unmount = hi(ai(this.node.current, "focus", () => this.onFocus()), ai(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function _l(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ae.postRender(() => o(t, xi(t)));
}
class T1 extends Ut {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = c0(t, (r, o) => (_l(this.node, o, "Start"), (s, { success: a }) => _l(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Ks = /* @__PURE__ */ new WeakMap(), ns = /* @__PURE__ */ new WeakMap(), S1 = (e) => {
  const t = Ks.get(e.target);
  t && t(e);
}, C1 = (e) => {
  e.forEach(S1);
};
function M1({ root: e, ...t }) {
  const n = e || document;
  ns.has(n) || ns.set(n, {});
  const i = ns.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(C1, { root: e, ...t })), i[r];
}
function A1(e, t, n) {
  const i = M1(t);
  return Ks.set(e, n), i.observe(e), () => {
    Ks.delete(e), i.unobserve(e);
  };
}
const P1 = {
  some: 0,
  all: 1
};
class E1 extends Ut {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : P1[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = c ? d : f;
      h && h(l);
    };
    this.stopObserver = A1(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(D1(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function D1({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const L1 = {
  inView: {
    Feature: E1
  },
  tap: {
    Feature: T1
  },
  focus: {
    Feature: N1
  },
  hover: {
    Feature: k1
  }
}, R1 = {
  layout: {
    ProjectionNode: Bd,
    MeasureLayout: Qd
  }
}, V1 = {
  ...i1,
  ...L1,
  ...w1,
  ...R1
}, F1 = /* @__PURE__ */ Zx(V1, Jx);
function Zd(e) {
  const t = di(() => Dt(e)), { isStatic: n } = De(Sr);
  if (n) {
    const [, i] = V(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function Jd(e, t) {
  const n = Zd(t()), i = () => n.set(t());
  return i(), ni(() => {
    const r = () => ae.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), Et(i);
    };
  }), n;
}
function I1(e) {
  Yn.current = [], e();
  const t = Jd(Yn.current, e);
  return Yn.current = void 0, t;
}
function O1(e, t, n, i) {
  if (typeof e == "function")
    return I1(e);
  const o = typeof t == "function" ? t : b0(t, n, i), s = Array.isArray(e) ? Wl(e, o) : Wl([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function Wl(e, t) {
  const n = di(() => []);
  return Jd(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function xe() {
  !Zo.current && vd();
  const [e] = V(or.current);
  return process.env.NODE_ENV !== "production" && vr(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function na(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function ef(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && na(t) ? Wo(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function $1(e, t, n) {
  return e * (t + 1) + n * t;
}
function Ul(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function B1(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (an(e, r), i--);
  }
}
function z1(e, t, n, i, r, o) {
  B1(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: fe(r, o, i[s]),
      easing: /* @__PURE__ */ vu(n, s)
    });
}
function j1(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function _1(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const W1 = "easeInOut", is = 20;
function U1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Ul(f, m.at, d, c));
      continue;
    }
    let [x, v, w = {}] = m;
    w.at !== void 0 && (f = Ul(f, w.at, d, c));
    let N = 0;
    const k = (S, A, E, C = 0, T = 0) => {
      const L = H1(S), { delay: b = 0, times: $ = $u(L), type: G = t.type || "keyframes", repeat: B, repeatType: Z, repeatDelay: U = 0, ...ie } = A;
      let { ease: te = t.ease || "easeOut", duration: Q } = A;
      const I = typeof b == "function" ? b(C, T) : b, q = L.length, re = Oo(G) ? G : r?.[G || "keyframes"];
      if (q <= 2 && re) {
        let Te = 100;
        if (q === 2 && K1(L)) {
          const ne = L[1] - L[0];
          Te = Math.abs(ne);
        }
        const me = {
          ...t,
          ...ie
        };
        Q !== void 0 && (me.duration = /* @__PURE__ */ Ke(Q));
        const j = Ru(me, Te, re);
        te = j.ease, Q = j.duration;
      }
      Q ?? (Q = o);
      const we = f + I;
      $.length === 1 && $[0] === 0 && ($[1] = 1);
      const it = $.length - L.length;
      if (it > 0 && Ou($, it), L.length === 1 && L.unshift(null), B && un(B < is, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${is} or apply repeat at the sequence level instead.`), B && B < is) {
        const Te = Q > 0 ? U / Q : 0;
        Q = $1(Q, B, U);
        const me = [...L], j = [...$];
        te = Array.isArray(te) ? [...te] : [te];
        const ne = [...te], ke = Z === "reverse" || Z === "mirror";
        let P = me, ee = ne;
        ke && (P = [...me].reverse(), Z === "reverse" && (ee = [...ne].reverse().map((le) => typeof le == "function" ? /* @__PURE__ */ No(le) : le)));
        for (let le = 0; le < B; le++) {
          const _e = ke && le % 2 === 0, Ne = _e ? P : me, Ft = _e ? ee : ne, ot = (le + 1) * (1 + Te);
          Te > 0 && (L.push(L[L.length - 1]), $.push(ot), te.push("linear")), L.push(...Ne);
          for (let y = 0; y < Ne.length; y++)
            $.push(j[y] + ot), te.push(y === 0 ? "linear" : /* @__PURE__ */ vu(Ft, y - 1));
        }
        j1($, B, Te);
      }
      const Re = we + Q;
      z1(E, L, te, $, we, Re), N = Math.max(I + Q, N), h = Math.max(Re, h);
    };
    if (Le(x)) {
      const S = Hl(x, a);
      k(v, w, Gl("default", S));
    } else {
      const S = ef(x, v, i, l), A = S.length;
      for (let E = 0; E < A; E++) {
        v = v, w = w;
        const C = S[E], T = Hl(C, a);
        for (const L in v)
          k(v[L], G1(w, L), Gl(L, T), E, A);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const v = p[x];
      v.sort(_1);
      const w = [], N = [], k = [];
      for (let C = 0; C < v.length; C++) {
        const { at: T, value: L, easing: b } = v[C];
        w.push(L), N.push(/* @__PURE__ */ Ln(0, h, T)), k.push(b || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), w.unshift(w[0]), k.unshift(W1)), N[N.length - 1] !== 1 && (N.push(1), w.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(m);
      S.keyframes[x] = w;
      const { type: A, ...E } = t;
      S.transition[x] = {
        ...E,
        duration: h,
        ease: k,
        times: N,
        ...n
      };
    }
  }), s;
}
function Hl(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Gl(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function H1(e) {
  return Array.isArray(e) ? e : [e];
}
function G1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const q1 = (e) => typeof e == "number", K1 = (e) => e.every(q1);
function Y1(e, t) {
  return Le(e) || typeof e == "number" || typeof e == "string" && !na(t);
}
function tf(e, t, n, i) {
  const r = [];
  if (Y1(e, t))
    r.push(Fd(e, na(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = ef(e, t, i), s = o.length;
    tt(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Jg(l, t, c, yd.get(l))) : r.push(...ad(Mg(l) ?? e0, l, t, c));
    }
  }
  return r;
}
function X1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = Dt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return U1(r, t, n, { spring: si }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...tf(l, s, a));
  }), i;
}
function Q1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function Z1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), Q1(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (c = h), l = X1(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (c = h), l = tf(o, s, { ...d, ...p }, t);
    }
    const f = new Jm(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      an(t.animations, f);
    })), f;
  }
  return r;
}
const rs = Object.assign(Z1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Cg,
  removeEffect: sd
}), Y = F1;
function li(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function U5(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function nf(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function yi(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : nf(t);
}
function rf(e, t = Date.now()) {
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
function J1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function H5(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function oe(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const ey = typeof window > "u" ? z : st, ty = he.out;
function ia(e) {
  const t = R(null), [n, i] = V(0), [r, o] = V(!1), [s, a] = V(e), l = R(e);
  l.current !== e && (l.current = e, s && a(!1)), ey(() => {
    const d = t.current;
    if (!d) return;
    const f = () => {
      const p = d.getBoundingClientRect().height;
      i((m) => Math.abs(m - p) < 0.5 ? m : p);
    };
    if (f(), o(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(f);
    return h.observe(d), () => h.disconnect();
  }, []);
  const c = xe();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : X.settle, ease: ty },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const ny = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function ur(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function iy({ startedAt: e, className: t }) {
  const [n, i] = V(() => Date.now());
  z(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: yi(r) });
}
function sf({ open: e }) {
  const t = xe() === !0;
  return /* @__PURE__ */ u(
    Y.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : X.tick, ease: he.out },
      children: /* @__PURE__ */ u(H, { name: "chevron-down" })
    }
  );
}
function of({ open: e, id: t, className: n, children: i }) {
  const r = ia(e);
  return /* @__PURE__ */ u(Y.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function ry(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ur(e, Date.now()))} seconds`;
  const n = ur(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function af({ step: e, defaultOpen: t }) {
  const [n, i] = V(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = nt(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: O(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(H, { name: ny[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("text-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(iy, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: yi(ur(e, Date.now())) }),
          c ? /* @__PURE__ */ u(sf, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: ry(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(of, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function sy(e) {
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
function oy({ steps: e, defaultCollapsed: t }) {
  const [n, i] = V(!t), r = nt();
  z(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + ur(a, Date.now()), 0);
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u(H, { name: "dots" }) }),
          /* @__PURE__ */ g("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ g("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            yi(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(sf, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(of, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(af, { step: s }, s.id)) })
  ] });
}
function ay({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: sy(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(oy, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(af, { step: n.step }, n.step.id)
  ) });
}
function ly({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ g("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
      /* @__PURE__ */ g("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ g("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: O("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(H, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-ink-soft", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function cy({ startedAt: e }) {
  const [t, n] = V(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(K, { children: yi(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function G5({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error || "Something broke on my end." : null, s = [
    e.revision != null ? li(e.revision) : null,
    n ? /* @__PURE__ */ u(cy, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? nf(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u(H, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: s.map((a, l) => /* @__PURE__ */ g("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(ay, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(ly, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function ql(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const ci = Ar(/[A-Za-z]/), ra = Ar(/[\dA-Za-z]/);
function uy(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Cn(e) {
  return e !== null && e < -2;
}
function Xe(e) {
  return e !== null && (e < 0 || e === 32);
}
function St(e) {
  return e === -2 || e === -1 || e === 32;
}
const Mr = Ar(new RegExp("\\p{P}|\\p{S}", "u")), ln = Ar(/\s/);
function Ar(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function dy(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Pr = (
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
      return my;
    if (typeof e == "function")
      return Er(e);
    if (typeof e == "object")
      return Array.isArray(e) ? fy(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        hy(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return py(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function fy(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Pr(e[n]);
  return Er(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function hy(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Er(n);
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
function py(e) {
  return Er(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Er(e) {
  return t;
  function t(n, i, r) {
    return !!(gy(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function my() {
  return !0;
}
function gy(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const lf = [], xy = !0, Jn = !1, Ys = "skip";
function cf(e, t, n, i) {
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
  const c = Pr(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const x = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof x.type == "string") {
      const w = (
        // `hast`
        typeof x.tagName == "string" ? x.tagName : (
          // `xast`
          typeof x.name == "string" ? x.name : void 0
        )
      );
      Object.defineProperty(v, "name", {
        value: "node (" + (h.type + (w ? "<" + w + ">" : "")) + ")"
      });
    }
    return v;
    function v() {
      const w = !o || c(h, p, m[m.length - 1] || void 0);
      let N = lf;
      if (a && w && (N = Kl(a(h, m, p)), N[0] === Jn))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== Ys) {
          let S = (r ? -1 : k.children.length) + d;
          const A = [...m, k];
          for (; S > -1 && S < k.children.length; ) {
            const E = k.children[S], C = f(E, S, A)();
            if (C[0] === Jn)
              return C;
            S = typeof C[1] == "number" ? C[1] : S + d;
          }
        }
      }
      if (l && w) {
        const k = Kl(l(h, m, p));
        if (k[0] === Ys)
          throw new Error(
            "Unexpected value `" + k[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (k[0] === Jn || typeof k[1] == "number")
          return k;
      }
      return N;
    }
  }
}
function Kl(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [xy, e] : e == null ? lf : [e];
}
function yy(e, t, n) {
  const r = Pr((n || {}).ignore || []), o = by(t);
  let s = -1;
  for (; ++s < o.length; )
    cf(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return Ys;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, v = !1, w = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const S = N.index, A = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let E = m(...N, A);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        p.lastIndex = S + 1;
      else {
        if (x !== S && k({ type: "text", value: c.value.slice(x, S) }), Array.isArray(E))
          for (const C of E) k(C);
        else E && k(E);
        x = S + N[0].length, v = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return v ? (x < c.value.length && k({ type: "text", value: c.value.slice(x) }), h.children.splice(f, 1, ...w)) : w = [c], f + w.length;
    function k(S) {
      const A = w[w.length - 1];
      A && A.type === "text" && S.type === "text" ? A.value += S.value : w.push(S);
    }
  }
}
function by(e) {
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
    t.push([vy(r[0]), wy(r[1])]);
  }
  return t;
}
function vy(e) {
  return typeof e == "string" ? new RegExp(dy(e), "g") : e;
}
function wy(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const ss = "phrasing", os = ["autolink", "link", "image", "label"];
function ky() {
  return {
    transforms: [Py],
    enter: {
      literalAutolink: Ty,
      literalAutolinkEmail: as,
      literalAutolinkHttp: as,
      literalAutolinkWww: as
    },
    exit: {
      literalAutolink: Ay,
      literalAutolinkEmail: My,
      literalAutolinkHttp: Sy,
      literalAutolinkWww: Cy
    }
  };
}
function Ny() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: ss,
        notInConstruct: os
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: ss,
        notInConstruct: os
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: ss,
        notInConstruct: os
      }
    ]
  };
}
function Ty(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function as(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function Sy(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function Cy(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function My(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function Ay(e) {
  this.exit(e);
}
function Py(e) {
  yy(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Ey],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Dy]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function Ey(e, t, n, i, r) {
  let o = "";
  if (!uf(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !Ly(n)))
    return !1;
  const s = Ry(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function Dy(e, t, n, i) {
  return (
    // Not an expected previous character.
    !uf(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function Ly(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Ry(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = ql(e, "(");
  let o = ql(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function uf(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || ln(n) || Mr(n)) && (!t || n !== 47);
}
function bi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
df.peek = _y;
function Vy() {
  this.buffer();
}
function Fy(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Iy() {
  this.buffer();
}
function Oy(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function $y(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = bi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function By(e) {
  this.exit(e);
}
function zy(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = bi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function jy(e) {
  this.exit(e);
}
function _y() {
  return "[";
}
function df(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function Wy() {
  return {
    enter: {
      gfmFootnoteCallString: Vy,
      gfmFootnoteCall: Fy,
      gfmFootnoteDefinitionLabelString: Iy,
      gfmFootnoteDefinition: Oy
    },
    exit: {
      gfmFootnoteCallString: $y,
      gfmFootnoteCall: By,
      gfmFootnoteDefinitionLabelString: zy,
      gfmFootnoteDefinition: jy
    }
  };
}
function Uy(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: df },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const c = o.enter("footnoteDefinition"), d = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), d(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? ff : Hy
      )
    )), c(), l;
  }
}
function Hy(e, t, n) {
  return t === 0 ? e : ff(e, t, n);
}
function ff(e, t, n) {
  return (n ? "" : "    ") + e;
}
const Gy = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
sa.attention = Qy;
sa.peek = Zy;
function qy() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Yy },
    exit: { strikethrough: Xy }
  };
}
function Ky() {
  return {
    handlers: { delete: sa },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: Gy
      }
    ]
  };
}
function Yy(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Xy(e) {
  this.exit(e);
}
function sa(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function Qy() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function Zy() {
  return "~";
}
function Jy(e) {
  return e.length;
}
function eb(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Jy, o = [], s = [], a = [], l = [];
  let c = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], v = [];
    let w = -1;
    for (e[d].length > c && (c = e[d].length); ++w < e[d].length; ) {
      const N = tb(e[d][w]);
      if (n.alignDelimiters !== !1) {
        const k = r(N);
        v[w] = k, (l[w] === void 0 || k > l[w]) && (l[w] = k);
      }
      x.push(N);
    }
    s[d] = x, a[d] = v;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Yl(i[f]);
  else {
    const x = Yl(i);
    for (; ++f < c; )
      o[f] = x;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const x = o[f];
    let v = "", w = "";
    x === 99 ? (v = ":", w = ":") : x === 108 ? v = ":" : x === 114 && (w = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - v.length - w.length
    );
    const k = v + "-".repeat(N) + w;
    n.alignDelimiters !== !1 && (N = v.length + N + w.length, N > l[f] && (l[f] = N), p[f] = N), h[f] = k;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < s.length; ) {
    const x = s[d], v = a[d], w = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const N = [];
    for (; ++f < w; ) {
      const k = x[f] || "";
      let S = "", A = "";
      if (n.alignDelimiters !== !1) {
        const E = l[f] - (v[f] || 0), C = o[f];
        if (C === 114)
          S = " ".repeat(E);
        else if (C === 99) {
          const T = E / 2;
          E % 2 ? (S = " ".repeat(T + 0.5), A = " ".repeat(T - 0.5)) : (S = " ".repeat(T), A = S);
        } else
          A = " ".repeat(E);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(S), N.push(k), n.alignDelimiters !== !1 && N.push(A), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== w - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function tb(e) {
  return e == null ? "" : String(e);
}
function Yl(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function nb(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    ib
  );
  return r(), s;
}
function ib(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function rb(e, t) {
  return Xl(e, t.inConstruct, !0) && !Xl(e, t.notInConstruct, !1);
}
function Xl(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Ql(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && rb(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function sb(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function ob(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function ab(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function lb(e, t, n, i) {
  const r = ab(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (ob(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, cb);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(sb(o, r) + 1, 3)), c = n.enter("codeFenced");
  let d = a.move(l);
  if (e.lang) {
    const f = n.enter(`codeFencedLang${s}`);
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
    const f = n.enter(`codeFencedMeta${s}`);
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
`), o && (d += a.move(o + `
`)), d += a.move(l), c(), d;
}
function cb(e, t, n) {
  return (n ? "" : "    ") + e;
}
function oa(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function ub(e, t, n, i) {
  const r = oa(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function db(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function ui(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function dr(e) {
  if (e === null || Xe(e) || ln(e))
    return 1;
  if (Mr(e))
    return 2;
}
function fr(e, t, n) {
  const i = dr(e), r = dr(t);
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
hf.peek = fb;
function hf(e, t, n, i) {
  const r = db(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = fr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = ui(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = fr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ui(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function fb(e, t, n) {
  return n.options.emphasis || "*";
}
function pf(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), cf(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const hb = {};
function aa(e, t) {
  const n = hb, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return mf(e, i, r);
}
function mf(e, t, n) {
  if (pb(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Zl(e.children, t, n);
  }
  return Array.isArray(e) ? Zl(e, t, n) : "";
}
function Zl(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = mf(e[r], t, n);
  return i.join("");
}
function pb(e) {
  return !!(e && typeof e == "object");
}
function mb(e, t) {
  let n = !1;
  return pf(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Jn;
  }), !!((!e.depth || e.depth < 3) && aa(e) && (t.options.setext || n));
}
function gb(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (mb(e, n)) {
    const d = n.enter("headingSetext"), f = n.enter("phrasing"), h = n.containerPhrasing(e, {
      ...o.current(),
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
  const s = "#".repeat(r), a = n.enter("headingAtx"), l = n.enter("phrasing");
  o.move(s + " ");
  let c = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...o.current()
  });
  return /^[\t ]/.test(c) && (c = ui(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
gf.peek = xb;
function gf(e) {
  return e.value || "";
}
function xb() {
  return "<";
}
xf.peek = yb;
function xf(e, t, n, i) {
  const r = oa(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function yb() {
  return "!";
}
yf.peek = bb;
function yf(e, t, n, i) {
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
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !c || c !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function bb() {
  return "!";
}
bf.peek = vb;
function bf(e, t, n) {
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
function vb() {
  return "`";
}
function vf(e, t) {
  const n = aa(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
wf.peek = wb;
function wf(e, t, n, i) {
  const r = oa(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (vf(e, n)) {
    const d = n.stack;
    n.stack = [], a = n.enter("autolink");
    let f = s.move("<");
    return f += s.move(
      n.containerPhrasing(e, {
        before: f,
        after: ">",
        ...s.current()
      })
    ), f += s.move(">"), a(), n.stack = d, f;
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
function wb(e, t, n) {
  return vf(e, n) ? "<" : "[";
}
kf.peek = kb;
function kf(e, t, n, i) {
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
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !c || c !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function kb() {
  return "[";
}
function la(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Nb(e) {
  const t = la(e), n = e.options.bulletOther;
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
function Tb(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function Nf(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Sb(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Tb(n) : la(n);
  const a = e.ordered ? s === "." ? ")" : "." : Nb(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), Nf(n) === s && d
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
  l && (s = a), n.bulletCurrent = s;
  const c = n.containerFlow(e, i);
  return n.bulletLastUsed = s, n.bulletCurrent = o, r(), c;
}
function Cb(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function Mb(e, t, n, i) {
  const r = Cb(n);
  let o = n.bulletCurrent || la(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    d
  );
  return l(), c;
  function d(f, h, p) {
    return h ? (p ? "" : " ".repeat(s)) + f : (p ? o : o + " ".repeat(s - o.length)) + f;
  }
}
function Ab(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const Pb = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Pr([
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
function Eb(e, t, n, i) {
  return (e.children.some(function(s) {
    return Pb(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Db(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
Tf.peek = Lb;
function Tf(e, t, n, i) {
  const r = Db(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), d = fr(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  d.inside && (l = ui(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = fr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ui(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Lb(e, t, n) {
  return n.options.strong || "*";
}
function Rb(e, t, n, i) {
  return n.safe(e.value, i);
}
function Vb(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Fb(e, t, n) {
  const i = (Nf(n) + (n.options.ruleSpaces ? " " : "")).repeat(Vb(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Xs = {
  blockquote: nb,
  break: Ql,
  code: lb,
  definition: ub,
  emphasis: hf,
  hardBreak: Ql,
  heading: gb,
  html: gf,
  image: xf,
  imageReference: yf,
  inlineCode: bf,
  link: wf,
  linkReference: kf,
  list: Sb,
  listItem: Mb,
  paragraph: Ab,
  root: Eb,
  strong: Tf,
  text: Rb,
  thematicBreak: Fb
};
function Ib() {
  return {
    enter: {
      table: Ob,
      tableData: Jl,
      tableHeader: Jl,
      tableRow: Bb
    },
    exit: {
      codeText: zb,
      table: $b,
      tableData: ls,
      tableHeader: ls,
      tableRow: ls
    }
  };
}
function Ob(e) {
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
function $b(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Bb(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function ls(e) {
  this.exit(e);
}
function Jl(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function zb(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, jb));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function jb(e, t) {
  return t === "|" ? t : e;
}
function _b(e) {
  const t = e || {}, {
    tableCellPadding: n,
    tablePipeAlign: i,
    stringLength: r
  } = t, o = n ? " " : "|";
  return {
    handlers: {
      inlineCode: h,
      table: s,
      tableCell: l,
      tableRow: a
    },
    join: [Wb],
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
  function s(p, m, x, v) {
    const w = d(p, x, v), N = w[0];
    if (N) {
      let k = p.align ? p.align.length : 0, S = -1;
      if (!k)
        for (; ++S < w.length; )
          w[S].length > k && (k = w[S].length);
      for (; N.length < k; ) N.push("");
    }
    return c(w, p.align);
  }
  function a(p, m, x, v) {
    const w = f(p, x, v), N = c([w]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(p, m, x, v) {
    const w = x.enter("tableCell"), N = x.enter("phrasing"), k = x.containerPhrasing(p, {
      ...v,
      before: o,
      after: o
    });
    return N(), w(), k;
  }
  function c(p, m) {
    return eb(p, {
      align: m,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function d(p, m, x) {
    const { children: v } = p;
    let w = -1;
    const N = [], k = m.enter("table");
    for (; ++w < v.length; )
      N[w] = f(v[w], m, x);
    return k(), N;
  }
  function f(p, m, x) {
    const { children: v } = p;
    let w = -1;
    const N = [], k = m.enter("tableRow");
    for (; ++w < v.length; )
      N[w] = l(v[w], p, m, x);
    return k(), N;
  }
  function h(p, m, x) {
    const v = Xs.inlineCode(p, m, x);
    if (!x.stack.includes("tableCell")) return v;
    const w = [];
    let N = 0, k = v.indexOf("|");
    for (; k !== -1; ) {
      let S = k;
      for (; S > N && v.charCodeAt(S - 1) === 92; )
        S--;
      w.push(v.slice(N, k)), (k - S) % 2 === 0 && w.push("\\"), N = k, k = v.indexOf("|", k + 1);
    }
    return w.push(v.slice(N)), w.join("");
  }
}
function Wb(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ub(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Ub(e, t) {
  let n = !1;
  return pf(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Jn;
  }), !!((!e.depth || e.depth < 3) && aa(e) && (t.options.setext || n));
}
function Hb() {
  return {
    exit: {
      taskListCheckValueChecked: ec,
      taskListCheckValueUnchecked: ec,
      paragraph: qb
    }
  };
}
function Gb() {
  return {
    handlers: { paragraph: Kb },
    join: [Yb]
  };
}
function ec(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function qb(e) {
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
function Kb(e, t, n, i) {
  if (!t || t.type !== "listItem" || Sf(t) !== e)
    return Xs.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Xs.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function Yb(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Sf(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Sf(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Xb() {
  return [
    ky(),
    Wy(),
    qy(),
    Ib(),
    Hb()
  ];
}
function Qb(e) {
  return {
    extensions: [
      Ny(),
      Uy(e),
      Ky(),
      _b(e),
      Gb()
    ]
  };
}
function Qi(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const tc = {}.hasOwnProperty;
function Zb(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Jb(t, e[n]);
  return t;
}
function Jb(e, t) {
  let n;
  for (n in t) {
    const r = (tc.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        tc.call(r, s) || (r[s] = []);
        const a = o[s];
        ev(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function ev(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Qi(e, 0, 0, i);
}
const tv = {
  tokenize: av,
  partial: !0
}, Cf = {
  tokenize: lv,
  partial: !0
}, Mf = {
  tokenize: cv,
  partial: !0
}, Af = {
  tokenize: uv,
  partial: !0
}, nv = {
  tokenize: dv,
  partial: !0
}, Pf = {
  name: "wwwAutolink",
  tokenize: sv,
  previous: Df
}, Ef = {
  name: "protocolAutolink",
  tokenize: ov,
  previous: Lf
}, Vt = {
  name: "emailAutolink",
  tokenize: rv,
  previous: Rf
}, vt = {};
function iv() {
  return {
    text: vt
  };
}
let Kt = 48;
for (; Kt < 123; )
  vt[Kt] = Vt, Kt++, Kt === 58 ? Kt = 65 : Kt === 91 && (Kt = 97);
vt[43] = Vt;
vt[45] = Vt;
vt[46] = Vt;
vt[95] = Vt;
vt[72] = [Vt, Ef];
vt[104] = [Vt, Ef];
vt[87] = [Vt, Pf];
vt[119] = [Vt, Pf];
function rv(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Qs(f) || !Rf.call(i, i.previous) || ca(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Qs(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(nv, d, c)(f) : f === 45 || f === 95 || ra(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && ci(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function sv(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Df.call(i, i.previous) || ca(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(tv, e.attempt(Cf, e.attempt(Mf, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function ov(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && Lf.call(i, i.previous) && !ca(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (ci(f) && r.length < 5)
      return r += String.fromCodePoint(f), e.consume(f), a;
    if (f === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(f), l;
    }
    return n(f);
  }
  function l(f) {
    return f === 47 ? (e.consume(f), o ? c : (o = !0, l)) : n(f);
  }
  function c(f) {
    return f === null || uy(f) || Xe(f) || ln(f) || Mr(f) ? n(f) : e.attempt(Cf, e.attempt(Mf, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function av(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function lv(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(Af, l, a)(c) : c === null || Xe(c) || ln(c) || c !== 45 && Mr(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function cv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Af, t, o)(s) : s === null || Xe(s) || ln(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function uv(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || Xe(a) || ln(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Xe(a) || ln(a) ? t(a) : i(a);
  }
  function o(a) {
    return ci(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : ci(a) ? (e.consume(a), s) : n(a);
  }
}
function dv(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return ra(o) ? n(o) : t(o);
  }
}
function Df(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Xe(e);
}
function Lf(e) {
  return !ci(e);
}
function Rf(e) {
  return !(e === 47 || Qs(e));
}
function Qs(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || ra(e);
}
function ca(e) {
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
function fv(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function Ct(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return St(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return St(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const hv = {
  partial: !0,
  tokenize: pv
};
function pv(e, t, n) {
  return i;
  function i(o) {
    return St(o) ? Ct(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Cn(o) ? t(o) : n(o);
  }
}
const mv = {
  tokenize: Nv,
  partial: !0
};
function gv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: vv,
        continuation: {
          tokenize: wv
        },
        exit: kv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: bv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: xv,
        resolveTo: yv
      }
    }
  };
}
function xv(e, t, n) {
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
    const c = bi(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function yv(e, t) {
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
function bv(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o = 0, s;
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
      o > 999 || // Closing brace with nothing.
      f === 93 && !s || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      f === null || f === 91 || Xe(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(bi(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Xe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, c) : c(f);
  }
}
function vv(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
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
      s > 999 || // Closing brace with nothing.
      m === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      m === null || m === 91 || Xe(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const x = e.exit("gfmFootnoteDefinitionLabelString");
      return o = bi(i.sliceSerialize(x)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Xe(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), Ct(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
  }
  function p(m) {
    return t(m);
  }
}
function wv(e, t, n) {
  return e.check(hv, t, e.attempt(mv, t, n));
}
function kv(e) {
  e.exit("gfmFootnoteDefinition");
}
function Nv(e, t, n) {
  const i = this;
  return Ct(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Tv(e) {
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
            const d = {
              type: "strikethrough",
              start: Object.assign({}, s[c][1].start),
              end: Object.assign({}, s[l][1].end)
            }, f = {
              type: "strikethroughText",
              start: Object.assign({}, s[c][1].end),
              end: Object.assign({}, s[l][1].start)
            }, h = [["enter", d, a], ["enter", s[c][1], a], ["exit", s[c][1], a], ["enter", f, a]], p = a.parser.constructs.insideSpan.null;
            p && Qi(h, h.length, 0, fv(p, s.slice(c + 1, l), a)), Qi(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), Qi(s, c - 1, l - c + 3, h), l = c + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const c = this.previous, d = this.events;
    let f = 0;
    return h;
    function h(m) {
      return c === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(m) : (s.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const x = dr(c);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const v = s.exit("strikethroughSequenceTemporary"), w = dr(m);
      return v._open = !w || w === 2 && !!x, v._close = !x || x === 2 && !!w, a(m);
    }
  }
}
class Sv {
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
    Cv(this, t, n, i);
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
function Cv(e, t, n, i) {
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
function Mv(e, t) {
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
function Av() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Pv,
        resolveAll: Ev
      }
    }
  };
}
function Pv(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(b) {
    let $ = i.events.length - 1;
    for (; $ > -1; ) {
      const {
        type: Z
      } = i.events[$][1];
      if (Z === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      Z === "linePrefix")
        $--;
      else
        break;
    }
    const G = $ > -1 ? i.events[$][1].type : null, B = G === "tableHead" || G === "tableRow" ? E : l;
    return B === E && i.parser.lazy[i.now().line] ? n(b) : B(b);
  }
  function l(b) {
    return e.enter("tableHead"), e.enter("tableRow"), c(b);
  }
  function c(b) {
    return b === 124 || (s = !0, o += 1), d(b);
  }
  function d(b) {
    return b === null ? n(b) : Cn(b) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(b), e.exit("lineEnding"), p) : n(b) : St(b) ? Ct(e, d, "whitespace")(b) : (o += 1, s && (s = !1, r += 1), b === 124 ? (e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(b)));
  }
  function f(b) {
    return b === null || b === 124 || Xe(b) ? (e.exit("data"), d(b)) : (e.consume(b), b === 92 ? h : f);
  }
  function h(b) {
    return b === 92 || b === 124 ? (e.consume(b), f) : f(b);
  }
  function p(b) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(b) : (e.enter("tableDelimiterRow"), s = !1, St(b) ? Ct(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(b) : m(b));
  }
  function m(b) {
    return b === 45 || b === 58 ? v(b) : b === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), x) : A(b);
  }
  function x(b) {
    return St(b) ? Ct(e, v, "whitespace")(b) : v(b);
  }
  function v(b) {
    return b === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(b), e.exit("tableDelimiterMarker"), w) : b === 45 ? (o += 1, w(b)) : b === null || Cn(b) ? S(b) : A(b);
  }
  function w(b) {
    return b === 45 ? (e.enter("tableDelimiterFiller"), N(b)) : A(b);
  }
  function N(b) {
    return b === 45 ? (e.consume(b), N) : b === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(b), e.exit("tableDelimiterMarker"), k) : (e.exit("tableDelimiterFiller"), k(b));
  }
  function k(b) {
    return St(b) ? Ct(e, S, "whitespace")(b) : S(b);
  }
  function S(b) {
    return b === 124 ? m(b) : b === null || Cn(b) ? !s || r !== o ? A(b) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(b)) : A(b);
  }
  function A(b) {
    return n(b);
  }
  function E(b) {
    return e.enter("tableRow"), C(b);
  }
  function C(b) {
    return b === 124 ? (e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), C) : b === null || Cn(b) ? (e.exit("tableRow"), t(b)) : St(b) ? Ct(e, C, "whitespace")(b) : (e.enter("data"), T(b));
  }
  function T(b) {
    return b === null || b === 124 || Xe(b) ? (e.exit("data"), C(b)) : (e.consume(b), b === 92 ? L : T);
  }
  function L(b) {
    return b === 92 || b === 124 ? (e.consume(b), T) : T(b);
  }
}
function Ev(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Sv();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (nc(h, t, l, c, d), d = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", c, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = Vi(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = Vi(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = Vi(h, t, o, r, n, f)) : s[1] !== 0 && (f = Vi(h, t, s, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && nc(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = Mv(t.events, n));
  }
  return e;
}
function Vi(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, vn(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = vn(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = vn(t.events, n[2]), d = vn(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", f, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, x = n[3] - n[2] - 1;
        e.add(m, x, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", f, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, vn(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function nc(e, t, n, i, r) {
  const o = [], s = vn(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function vn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Dv = {
  name: "tasklistCheck",
  tokenize: Rv
};
function Lv() {
  return {
    text: {
      91: Dv
    }
  };
}
function Rv(e, t, n) {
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
    return Xe(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Cn(l) ? t(l) : St(l) ? e.check({
      tokenize: Vv
    }, t, n)(l) : n(l);
  }
}
function Vv(e, t, n) {
  return Ct(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Fv(e) {
  return Zb([
    iv(),
    gv(),
    Tv(e),
    Av(),
    Lv()
  ]);
}
const Iv = {};
function Ov(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Iv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Fv(n)), o.push(Xb()), s.push(Qb(n));
}
const $v = ["img"], Bv = {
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
}, zv = [Ov];
function q5({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: O(t && "md-streaming"), children: /* @__PURE__ */ u(
    Lh,
    {
      skipHtml: !0,
      remarkPlugins: zv,
      disallowedElements: $v,
      components: Bv,
      children: e
    }
  ) });
}
const jv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function _v(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function ic({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function K5({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u(H, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ g("div", { children: [
          /* @__PURE__ */ g("dt", { className: "sr-only", children: [
            oe(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: oe(t.name) }),
              /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ g("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ g("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ u(
                "img",
                {
                  className: "max-h-40 w-full rounded-control border border-line-soft bg-white object-contain",
                  src: `data:image/jpeg;base64,${n.preview}`,
                  alt: `Drawing detail on page ${n.page}, ${n.leader} leader`
                }
              ),
              /* @__PURE__ */ g("figcaption", { className: "text-xs leading-4 text-ink-soft", children: [
                oe(n.view),
                " view · ",
                n.label,
                n.hidden ? " · Hidden edge" : ""
              ] })
            ] })
          ] }) })
        ] }, t.name);
        const i = _v(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: oe(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: jv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ic, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ic, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: oe(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Wv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function Y5({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Wv(e), c = e.provisional && n;
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u(H, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ g("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: oe(e.name) }),
        l ? /* @__PURE__ */ g("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      c || i ? /* @__PURE__ */ g("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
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
      a.length > 0 ? /* @__PURE__ */ g("div", { className: "mt-1 flex items-center gap-2 rounded-[6px] bg-warn-wash px-2.5 py-1.5", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ u("span", { className: "text-caption min-w-0 flex-1 truncate text-warn", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ u(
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
function X5(e) {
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
function Q5({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ u("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ u("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ u(
        "img",
        {
          src: `data:image/png;base64,${n.picture}`,
          alt: n.method,
          className: "aspect-[4/3] w-full rounded-control bg-raised object-contain"
        }
      ),
      /* @__PURE__ */ g("span", { className: "text-xs leading-4 text-ink", children: [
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
const Uv = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, Hv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, ge = fo(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: O(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Uv[t],
        Hv[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u(H, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u(H, { name: r }) : null
      ]
    }
  );
});
function vi({
  icon: e,
  label: t,
  active: n = !1,
  className: i,
  ...r
}) {
  return /* @__PURE__ */ g(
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
const Gv = he.out;
function Zs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = nt(), s = xe(), a = R([]), [l, c] = V(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (x) => {
    const v = (x + e.length) % e.length;
    a.current[v]?.focus();
  }, m = (x) => {
    x !== n && (_t("toggle"), i(x));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || c(null);
      },
      className: O(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((x, v) => /* @__PURE__ */ g(
        "button",
        {
          ref: (w) => {
            a.current[v] = w;
          },
          type: "button",
          role: "radio",
          "aria-checked": v === f,
          tabIndex: v === h ? 0 : -1,
          onFocus: () => c(v),
          onClick: () => m(x.value),
          onKeyDown: (w) => {
            if (w.key === "ArrowRight" || w.key === "ArrowDown") p(v + 1);
            else if (w.key === "ArrowLeft" || w.key === "ArrowUp") p(v - 1);
            else if (w.key === "Home") p(0);
            else if (w.key === "End") p(e.length - 1);
            else if (w.key === "Enter" || w.key === " ") m(x.value);
            else return;
            w.preventDefault();
          },
          className: O(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            v === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            v === f ? /* @__PURE__ */ u(
              Y.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : X.settle, ease: Gv },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const qv = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Kv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function Z5(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function J5({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = V(""), [s, a] = V(null), [l, c] = V(""), [d, f] = V(null), [h, p] = V(null), m = e.filter((E) => E.state !== "open"), x = e.find((E) => E.state === "open"), [v, w] = V(x?.id);
  if (x && v !== x.id && (w(x.id), o(""), f(null)), !x) return null;
  const N = s ?? x.unit, k = h === x.id || !!i, S = async (E) => {
    if (!(!t || k)) {
      p(x.id), f(null);
      try {
        await t(x, E);
      } catch (C) {
        f(C instanceof Error ? C.message : String(C));
      } finally {
        p(null);
      }
    }
  }, A = (E) => {
    E.preventDefault(), r.trim() && S({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${oe(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((E) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: oe(E.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        E.state === "guessed" ? "~" : "",
        E.value_mm,
        " mm"
      ] })
    ] }, E.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: A, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "text-label truncate text-ink", children: oe(x.name) }),
        /* @__PURE__ */ g("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ g("span", { className: "text-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${oe(x.name)}`,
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
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
          x.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${oe(x.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(K, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${oe(x.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${x.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (E) => {
                    o(E.target.value), f(null);
                  },
                  className: O(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Zs, { label: "Unit", options: qv, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Zs, { label: "Measured with", options: Kv, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(ge, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(ge, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(ge, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function Yv(e, t) {
  const n = new Zi();
  for (const i of e.children) {
    const r = i.userData.piece;
    if (!r) continue;
    const o = t?.track.pieces.indexOf(r.index) ?? -1;
    if (n.identity(), t && o >= 0) {
      const { track: s, frame: a } = t;
      if ("axis" in s) {
        const l = new _(...s.origin);
        n.makeRotationAxis(new _(...s.axis), (s.positions[a] - s.at) * Math.PI / 180), n.setPosition(l.clone().sub(l.clone().applyMatrix4(n)));
      } else
        n.fromArray([...s.matrices[o][a], 0, 0, 0, 1]).transpose();
    }
    n.decompose(i.position, i.quaternion, i.scale);
  }
  e.updateMatrixWorld(!0);
}
function Vf(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function e3(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Vf) ? "mm" : "°";
}
function Xv(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Vf(a)) {
    const l = a[0], c = a[a.length - 1], d = new _(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new zt((f.x - h.x) * o / 2, (h.y - f.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new zt(Math.min(260, o * 0.45), 0);
}
function rc(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Qv(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let o = null, s = null, a = null;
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
    const [x, v] = m.map(([N, k]) => ({ clientX: N * innerWidth, clientY: k * innerHeight }));
    if (p) {
      if (![x, v].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const w = rc(x, v);
    a && !p && l(a, w), a = w;
  }
  window.addEventListener("nurb-touch", c, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      o = null;
      return;
    }
    h.preventDefault(), n();
    const m = rc(p[0], p[1]);
    o && h.type === "touchmove" && l(o, m), o = m;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: p, clientY: m, scale: x } = h, v = { x: p, y: m, span: x };
    h.type === "gesturechange" && s && !o && l(s, v), s = h.type === "gestureend" ? null : v;
  }
  for (const h of ["touchstart", "touchmove", "touchend", "touchcancel"])
    e.addEventListener(h, d, r);
  for (const h of ["gesturestart", "gesturechange", "gestureend"])
    e.addEventListener(h, f, r);
  return () => i.abort();
}
class Zv extends tp {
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
const Jv = he.out;
function Dr({
  label: e,
  items: t,
  align: n = "right",
  above: i,
  className: r,
  menuClassName: o,
  trigger: s,
  footer: a,
  portal: l,
  disabled: c,
  triggerClassName: d,
  onOpenChange: f,
  filter: h
}) {
  const [p, m] = V(!1), [x, v] = V(""), [w, N] = V(), k = R(null), S = R(null), A = R(null), E = nt(), C = R(f);
  C.current = f, z(() => {
    C.current?.(p), p || v("");
  }, [p]);
  const T = x.trim().toLowerCase(), L = T ? t.filter((b) => typeof b.label == "string" && b.label.toLowerCase().includes(T)) : t;
  return st(() => {
    if (!p || !l) return;
    const b = A.current?.getBoundingClientRect();
    b && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - b.top + 4 } : { top: b.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - b.right } : { left: b.left }
    });
  }, [p, l, n, i]), z(() => {
    if (!p) return;
    const b = (G) => {
      const B = G.target;
      !k.current?.contains(B) && !S.current?.contains(B) && m(!1);
    }, $ = (G) => {
      G.key === "Escape" && (m(!1), A.current?.focus());
    };
    return document.addEventListener("pointerdown", b), document.addEventListener("keydown", $), () => {
      document.removeEventListener("pointerdown", b), document.removeEventListener("keydown", $);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: k, className: O("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: A,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": E,
        disabled: c,
        onClick: (b) => {
          b.preventDefault(), b.stopPropagation(), m(($) => !$);
        },
        onKeyDown: (b) => {
          b.stopPropagation(), b.key === "Escape" && m(!1);
        },
        className: O(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(H, { name: "dots" })
      }
    ),
    $f(
      l,
      /* @__PURE__ */ u(Oe, { children: p ? /* @__PURE__ */ g(
        Of,
        {
          id: E,
          ref: S,
          style: l ? w ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: O(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ g("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u(H, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: ew,
                  value: x,
                  onChange: (b) => v(b.target.value),
                  onKeyDown: (b) => {
                    b.key === "Enter" && L[0] && (L[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && L.length === 0 ? /* @__PURE__ */ u("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              If,
              {
                items: L,
                onPick: (b) => {
                  b.onSelect(), b.keepOpen || m(!1);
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
function Ff() {
  const [e, t] = V(null), [n, i] = V(), r = R(null), o = nt();
  st(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), z(() => {
    if (!e) return;
    const l = (f) => {
      r.current?.contains(f.target) || t(null);
    }, c = (f) => f.key === "Escape" && t(null), d = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", d), window.addEventListener("scroll", d, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", d), window.removeEventListener("scroll", d, !0);
    };
  }, [e]);
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = $f(
    !0,
    /* @__PURE__ */ u(Oe, { children: e ? /* @__PURE__ */ u(
      Of,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          If,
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
function If({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(K, { children: e.map((i, r) => /* @__PURE__ */ g(uo, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(K, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
    ] }) : null,
    /* @__PURE__ */ g(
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
function Of({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = Cx();
  return /* @__PURE__ */ u(
    Y.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: X.tick, ease: Jv },
      style: n,
      className: i,
      children: r
    }
  );
}
function ew(e) {
  e?.focus({ preventScroll: !0 });
}
function $f(e, t) {
  return e && typeof document < "u" ? ru(t, document.body) : t;
}
const ze = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Bf = Object.keys(ze);
function mn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = ze[e].map((f, h) => f + a * n[h] + l * i[h]), d = Bf.filter((f) => ze[f].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const tw = [
  mn("Front", "rotateY(0deg)", ze.Right, ze.Top),
  mn("Right", "rotateY(90deg)", ze.Back, ze.Top),
  mn("Back", "rotateY(180deg)", ze.Left, ze.Top),
  mn("Left", "rotateY(-90deg)", ze.Front, ze.Top),
  mn("Top", "rotateX(90deg)", ze.Right, ze.Back),
  mn("Bottom", "rotateX(-90deg)", ze.Right, ze.Front)
];
function nw(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function iw({ onSave: e, onClose: t }) {
  const [n, i] = V(""), [r, o] = V(!1), [s, a] = V(null);
  return /* @__PURE__ */ g(
    "form",
    {
      onSubmit: async (c) => {
        if (c.preventDefault(), !!n.trim()) {
          o(!0);
          try {
            await e(n.trim()), t();
          } catch (d) {
            a(d instanceof Error ? d.message : "The view did not save."), o(!1);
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
            ref: rw,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (c) => i(c.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        s ? /* @__PURE__ */ u("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: s }) : null,
        /* @__PURE__ */ g("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ u(ge, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ u(ge, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const rw = (e) => e?.focus({ preventScroll: !0 });
function sw({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: o, onRemove: s }) {
  const [a, l] = V(""), [c, d] = V(!1), f = n.find((h) => h.name === i);
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ u("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ u("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: tw.map(({ name: h, rotation: p, cells: m }) => /* @__PURE__ */ u(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${p} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: m.map(({ label: x, direction: v, center: w }) => /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                tabIndex: -1,
                "aria-label": `${x} view`,
                title: `${x} view`,
                className: `pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${a === x ? "bg-accent text-white" : ""}`,
                onPointerEnter: () => l(x),
                onPointerLeave: () => l(""),
                onClick: () => {
                  l(""), t(v);
                },
                children: w && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              x
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            Dr,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ u(H, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64 overflow-y-auto!",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === f, onSelect: () => r?.(h) })),
                ...o ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => d(!0) }] : [],
                ...f && s ? [{ label: `Remove ${f.name}`, onSelect: () => {
                  s(f.name);
                } }] : [],
                ...Bf.map((h, p) => ({ label: h, separated: p === 0 && (n.length > 0 || !!o), onSelect: () => t(ze[h]) }))
              ]
            }
          )
        ] }),
        c && o ? /* @__PURE__ */ u(iw, { onSave: o, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const zf = (e, t) => Math.min(e / 5, t / 110);
function ow(e, t, n) {
  const i = e.diameter / 2, r = zf(i, n);
  return [-1, 1].map((o) => {
    const s = new _().setComponent(e.axis, o), a = new Ie(
      new Rh(i - r / 2, i + r / 2, 96),
      new Ye({
        toneMapped: !1,
        color: 1517367,
        side: Vn,
        clippingPlanes: [t],
        polygonOffset: !0,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        depthWrite: !1
      })
    );
    return a.position.set(...e.center).addScaledVector(s, e.depth / 2), a.quaternion.setFromUnitVectors(new _(0, 0, 1), s), a;
  });
}
function aw(e, t, n, i) {
  const r = e.filter(({ axis: o, center: s, depth: a, diameter: l }) => {
    const c = t.clone().sub(new _(...s)), d = Math.abs(c.getComponent(o)), f = c.setComponent(o, 0), h = l / 2, p = zf(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const lw = 5088255, Js = () => Dn() ? 7189503 : 2847945, eo = 9226495, sc = 1.5, Yt = Math.PI / 180, cw = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function uw({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new yr(t / 2, 24, 16);
  if (e === "cylinder") return new Vh(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [o, s, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[o, -a], [s, -a], [s, a], [o, a], [o, -a]].map(([c, d]) => new zt(c, d));
    return new Fh(l, 40).rotateX(Math.PI / 2);
  }
  return new eu(t, n, i);
}
function jf(e) {
  let t = [new _()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (o, s) => r.clone().addScaledVector(new _(...i), s)));
  return t;
}
function to(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new Ue(), r = new Ue(), o = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, s = new Ye({ color: lw, opacity: n, ...o }), a = new En({ color: t ? eo : Js(), linewidth: sc, ...o }), l = new En({ color: t ? eo : Js(), linewidth: sc, ...o, opacity: 0.4 }), { motion: c } = e, d = new Ue();
  if (c?.kind === "hinge") {
    const f = new xs().setFromAxisAngle(new _(...cw[c.axis]), c.angle * Yt), h = new _(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], p = new Zi().makeRotationFromEuler(new ga(f.rotate[0] * Yt, f.rotate[1] * Yt, f.rotate[2] * Yt, "XYZ")).multiply(new Zi().makeRotationFromEuler(new ga(h[0] * Yt, h[1] * Yt, h[2] * Yt))).setPosition(...f.at), m = uw(f).applyMatrix4(p), x = new ti().fromEdgesGeometry(new xr(m, 25));
    for (const v of jf(f)) {
      const w = new Ie(m, s), N = new Mt(x, a);
      if (w.position.copy(v), N.position.copy(v), w.renderOrder = 3, N.renderOrder = 4, r.add(w, N), c?.moves.includes(f.label)) {
        const k = new Mt(x, l);
        k.position.copy(v), k.renderOrder = 4, d.add(k);
      }
    }
  }
  return i.add(r, d), i;
}
function no(e) {
  return e.updateWorldMatrix(!0, !0), new At().setFromObject(e.children[0]);
}
function dw(e) {
  e.traverse((t) => {
    t instanceof Mt && t.material.color.getHex() !== eo && t.material.color.setHex(Js());
  });
}
function fw(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((s) => jf(s).map((a) => a.add(new _(...s.at)))), o = i.length === 1 ? r.length : 1;
    return { text: o > 1 ? `${n} × ${o}` : n, count: o, point: r.reduce((s, a) => s.add(a), new _()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const qe = {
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
}, io = [qe.part, 15131096, 5212803, 9202334, 5991296, 12159594], hr = () => Dn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: qe.stage, gridMinor: qe.gridMinor, gridMajor: qe.gridMajor, gridBorder: qe.gridBorder }, hw = { fail: 0.4, warn: 0.38 }, pw = 0.62, mw = 25, _f = (e, t) => e === "fail" ? t.fail : t.warn, Fi = (e, t) => {
  const n = new Fn();
  return n.setAttribute("position", new In(new Float32Array(e), 3)), new ei(n, t);
};
function gw([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let p = o; p < i; p += o)
    (p % s === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = o; p < r; p += o)
    (p % s === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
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
  ], f = hr(), h = new Ue();
  return h.add(
    Fi(a, new Bt({ color: f.gridMinor, toneMapped: !1 })),
    Fi(l, new Bt({ color: f.gridMajor, toneMapped: !1 })),
    Fi(d, new Bt({ color: f.gridBorder, toneMapped: !1 })),
    Fi(c, new Bt({ color: qe.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function xw(e) {
  const t = new Ue(), n = new Ye({ color: hr().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, o, s] of e) {
    const a = new Ie(new br(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
const Ii = 1.2;
function yw(e) {
  const t = new Ie(
    new eu(1, Ii, Ii),
    new Ye({ color: qe.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Ii * 2, Ii / 2), t;
}
const Wf = (e) => {
  const t = e.getSize(new _());
  return Math.max(t.x, t.y, t.z) || 10;
}, oc = [0.8, 0.64];
function Lr(e, t, n) {
  const i = n.getCenter(new _()), r = Wf(n);
  e.up.set(0, 0, 1), e.position.copy(i).add(new _(0.7, -0.75, 0.6)), e.lookAt(i), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), s = new _().setFromMatrixColumn(e.matrixWorld, 0), a = new _().setFromMatrixColumn(e.matrixWorld, 1), l = new _().setFromMatrixColumn(e.matrixWorld, 2);
  let c = r / 2;
  const d = new _();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(i);
    const h = d.dot(l);
    c = Math.max(
      c,
      h + Math.abs(d.dot(s)) / (o * e.aspect * oc[0]),
      h + Math.abs(d.dot(a)) / (o * oc[1])
    );
  }
  e.position.copy(i).addScaledVector(l, c), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function bw(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Uf(e, t, n) {
  const i = Wf(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Hf(e, t) {
  return e.updateMatrixWorld(), new zh().setFromProjectionMatrix(
    new Zi().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const vw = /^color-([0-9a-f]{6})-/, ww = /^piece-\d+-1$/, kw = /^hardware-(brass|steel|rubber|bulb)$/, ua = (e) => kw.test(e), jt = (e) => e === "context" || ua(e);
function Gf(e) {
  const t = vw.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Nw = /^body-\d+-(\d+)$/, ro = (e) => e.userData.color;
function Tw(e) {
  const t = e.filter(({ paint: s }) => !jt(s)), n = /* @__PURE__ */ new Map(), i = ({ part: s, index: a }) => s || `#${a}`, r = t.flatMap(({ piece: s }) => s ?? []).sort((s, a) => s.index - a.index);
  for (const s of r) n.has(i(s)) || n.set(i(s), n.size);
  const o = t.some(({ paint: s }) => Gf(s) !== null);
  return e.map(({ paint: s, piece: a }) => {
    if (o || s === "text" || jt(s)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % io.length : a.index % 2;
    const l = Nw.exec(s);
    return l ? Number(l[1]) % io.length : null;
  });
}
const Sw = 1.15, Cw = (e) => new ti().fromEdgesGeometry(new xr(e, mw)), qf = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, jh).l < 0.2, Mw = 0.42;
function so(e, t = Mw) {
  const n = new on(e);
  return qf(n) ? n.lerp(new on(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function Aw(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), o = Tw(r), s = new Ue(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const p = new tu({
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
    const m = new Ie(h, p);
    for (const v of [].concat(c.material)) v.dispose();
    m.name = d, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), f && (m.userData.piece = f), s.add(m);
    const x = (v) => {
      a.has(h) || a.set(h, Cw(h)), m.add(new Mt(a.get(h), new En({ color: v, linewidth: Sw, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (ua(d)) {
      const v = d === "hardware-bulb", w = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : v ? n.bulb : n.steel;
      p.color.setHex(w), p.roughness = d === "hardware-rubber" ? 0.8 : 0.45, v ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, x(so(w));
      const N = new Ie(
        h,
        new Ye({ color: w, transparent: !0, opacity: 0.35, depthFunc: Ih, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      N.renderOrder = 2, m.add(N);
    } else if (d === "context")
      p.color.setHex(n.context), p.transparent = !0, p.opacity = Pw, p.side = Vn;
    else {
      const v = o[l], w = Gf(d) ?? (d === "text" ? n.text : ww.test(d) ? n.pieceAlt : v !== null ? io[v] : n.part);
      m.userData.color = w, p.color.setHex(w), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || x(so(w));
    }
  }
  return s;
}
const Pw = 0.9, Ew = 0.16;
function ac(e, t) {
  for (const n of ki(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? Ew : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const wi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Dw(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of wi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function Lw(e, t) {
  for (const n of wi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Kf = (e, t) => wi(e).filter((n) => n.visible && n.userData.piece.index === t), Rw = 0.06, Vw = 0.25, Oi = 1e-3;
function Fw(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new _();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: o, max: s } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let c = 0; c < 8; c++)
      i.set(c & 1 ? s.x : o.x, c & 2 ? s.y : o.y, c & 4 ? s.z : o.z), t.forEach((d, f) => {
        const h = i.dot(d);
        l.lo[f] = Math.min(l.lo[f], h), l.hi[f] = Math.max(l.hi[f], h);
      });
    n.set(a, l);
  }
  return n;
}
const Iw = (e, t) => e.lo[0] < t.hi[0] - Oi && t.lo[0] < e.hi[0] - Oi && e.lo[1] < t.hi[1] - Oi && t.lo[1] < e.hi[1] - Oi, lc = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Yf(e, t, n = [0, 0, 1]) {
  const i = wi(e), r = new _(...n).normalize(), o = new _().crossVectors(r, Math.abs(r.z) < 0.9 ? new _(0, 0, 1) : new _(1, 0, 0)).normalize(), s = [o, new _().crossVectors(r, o), r], a = Fw(i, s), l = [...a.values()], c = [0, 1, 2].map((x) => Math.min(...l.map((v) => v.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((v) => v.hi[x]))), f = Rw * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([x, v], [w, N]) => v.lo[2] - N.lo[2] || lc(N) - lc(v) || x - w
  ), p = /* @__PURE__ */ new Map();
  for (const [x, v] of h) {
    let w = 0;
    for (const [N, k] of p) {
      const S = a.get(N);
      Iw(v, S) && (w = Math.max(w, S.hi[2] + k + f - v.lo[2]));
    }
    p.set(x, w);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const x of i) {
    const v = x.userData.piece.index, w = a.get(v), N = [0, 1].map((k) => ((w.lo[k] + w.hi[k]) / 2 - m[k]) * Vw);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(v)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function cc(e, t, n, i) {
  const o = t.intersectObjects(ki(e).filter((s) => s.visible), !1).find((s) => !i || n.distanceToPoint(s.point) >= 0)?.object.userData.piece;
  return o?.part ? o : null;
}
const Ow = 5592405, $w = 0.75;
function Bw(e, t) {
  for (const n of wi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Ow : 0);
    for (const r of n.children) r instanceof Mt && r.material.color.copy(so(ro(n), i ? $w : void 0));
  }
}
const ki = (e) => e.children.filter((t) => t.isMesh && !jt(t.name) && t.name !== "target");
function zw(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new At();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new At();
  for (const a of ki(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new _()), o = new _(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new xs()) : new xs();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function Xf(e) {
  const t = new At();
  for (const n of ki(e)) t.expandByObject(n);
  return t;
}
const uc = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: $h
};
function jw(e, t) {
  const n = new Ye({
    ...uc,
    clippingPlanes: [t],
    side: Oh,
    stencilFail: Fr,
    stencilZFail: Fr,
    stencilZPass: Fr
  }), i = new Ye({
    ...uc,
    clippingPlanes: [t],
    side: Bh,
    stencilFail: Ir,
    stencilZFail: Ir,
    stencilZPass: Ir
  });
  return [n, i].map((r) => new Ie(e.geometry, r));
}
function _w(e, t, n, i) {
  const r = new Fn();
  r.setAttribute("position", new In(new Float32Array(e), 3));
  const o = new Ye({
    color: _f(t, i),
    transparent: !0,
    opacity: hw[t],
    side: Vn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new Ie(r, o);
}
function Ww(e, t, n) {
  const i = new Fn();
  i.setAttribute("position", new In(new Float32Array(e), 3));
  const r = new ei(
    new xr(i, 1),
    new Bt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Uw(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new Fn();
  s.setAttribute("position", new In(new Float32Array(o), 3));
  const a = new Ue(), l = new ei(s, new Bt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new ei(
    s,
    new Bt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const d = new Ie(new yr(1, 12, 8), new Ye({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function Hw(e, t, n, i) {
  const r = new Ue();
  if (e.length === 0) return r;
  const o = new yr(1, 12, 8), s = new Ye({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Ie(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Fn();
    c.setAttribute("position", new In(new Float32Array([...a, ...l]), 3));
    const d = new ei(
      c,
      new Bt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Gw(e, t, n, i) {
  const r = new Ye({ color: _f(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), o = new Ie(new yr(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const qw = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Fe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), qw(n.material));
  });
}
const Kw = ["x", "y", "z"], Yw = 0.25;
function Qf(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new _());
  for (const r of ["x", "y"]) {
    const o = t[r];
    o !== void 0 && (n.min[r] = i[r] - o / 2, n.max[r] = i[r] + o / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function Xw(e, t) {
  const n = [], i = new _h(), r = new _();
  for (const o of e.children) {
    if (!o.isMesh || jt(o.name) || o.name === "target") continue;
    const { attributes: s, index: a } = o.geometry, l = a?.count ?? s.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(s.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new Fn().setAttribute("position", new In(new Float32Array(n), 3)) : null;
}
function Qw(e, t, n) {
  const i = [], r = [], o = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Qf(n, e.outline);
    i.push({
      ...o,
      kind: "box",
      axis: "z",
      size: l.getSize(new _()).toArray(),
      at: l.getCenter(new _()).toArray()
    });
  }
  for (const { hole: l, diameter: c } of e.holes ?? [])
    r.push({ ...o, kind: "cylinder", axis: Kw[l.axis], size: [c, c, l.depth], at: l.center });
  const s = new Ue().add(
    to({ shapes: i, motion: null }, !1, Yw),
    to({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = Xw(t, l);
    if (!d) continue;
    const f = new Ie(d, new Ye({ color: 5088255, opacity: 0.45, side: Vn, ...a })), h = new Mt(
      new ti().fromEdgesGeometry(new xr(d)),
      new En({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const p of [f, h]) p.position.setComponent(l.axis, c * l.travel);
    s.add(f, h);
  }
  return s;
}
const dc = 2.25;
class Zw {
  constructor() {
    this.mask = new Wh(1, 1, { samples: 4 }), this.flat = new Ye({ color: 16777215 }), this.pieces = new ys(), this.screen = new ys(), this.eye = new Uh(-1, 1, 1, -1, 0, 1), this.ink = new nu({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new zt() }, color: { value: new on() } },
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
    }), this.screen.add(new Ie(new br(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const o = t.getDrawingBufferSize(new zt());
    this.mask.setSize(o.x, o.y), this.ink.uniforms.reach.value.set(dc * t.getPixelRatio() / o.x, dc * t.getPixelRatio() / o.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const s of i) {
      const a = new Ie(s.geometry, this.flat);
      a.matrixAutoUpdate = !1, a.matrix.copy(s.matrixWorld), this.pieces.add(a);
    }
    t.setRenderTarget(this.mask), t.setClearColor(0, 0), t.clear(), t.render(this.pieces, n), t.setRenderTarget(null), t.autoClear = !1, t.render(this.screen, this.eye), t.autoClear = !0, this.pieces.clear();
  }
  dispose() {
    this.mask.dispose(), this.flat.dispose(), this.ink.dispose(), this.screen.children[0].geometry.dispose();
  }
}
const Jw = 0.42, e2 = 1.75, t2 = new _(0.4, -0.9, 2.9).normalize();
class n2 {
  constructor(t) {
    this.scene = t, this.lamp = new Hh(16777215, e2), this.ground = new Ie(
      new br(1, 1),
      new Gh({ depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: 4, polygonOffsetUnits: 40 })
    ), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = Jw, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = qh, t.shadowMap.enabled = !0, t.shadowMap.type = Kh, t.shadowMap.autoUpdate = !1;
    const n = new Yh(t), i = new np();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new _()), r = n.getSize(new _()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(t2, r * 3);
    const { shadow: o } = this.lamp;
    Object.assign(o.camera, { left: -r, right: r, top: r, bottom: -r, near: r, far: r * 6 }), o.camera.updateProjectionMatrix(), o.normalBias = r / 250, this.ground.position.set(i.x, i.y, Math.min(0, n.min.z) - r / 1e3), this.ground.scale.setScalar(r * 8);
  }
  /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
  tint() {
    this.ground.material.color.setHex(Dn() ? 0 : 2046556), this.ground.material.opacity = Dn() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
const fc = { x: new _(1, 0, 0), y: new _(0, 1, 0), z: new _(0, 0, 1) }, i2 = 0.07, r2 = 0.32, hc = 2e-3;
function s2(e, t, n) {
  const i = new on(e), r = qf(i), o = new Ie(
    new br(1, 1),
    new nu({
      side: Vn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new on(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFunc: Xh,
      stencilFail: Or,
      stencilZFail: Or,
      stencilZPass: Or
    })
  );
  return o.renderOrder = t, o.onAfterRender = (s) => s.clearStencil(), o;
}
class o2 {
  constructor(t) {
    this.plane = t, this.group = new Ue(), this.on = !1, this.away = new iu(), this.caps = [], this.drawn = [], this.frame = new Mt(new ti(), new En({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const s of t) n.set(ro(s), [...n.get(ro(s)) ?? [], s]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, o = 1;
    for (const [s, a] of n) {
      for (const c of a) {
        for (const f of jw(c, this.plane)) this.follow(f, c, r);
        this.follow(new Ie(c.geometry, new Ye({ color: s, opacity: i2, ...i })), c, 3);
        const d = c.children.find((f) => f instanceof Mt);
        d && this.follow(new Mt(d.geometry, new En({ color: d.material.color, linewidth: 1, opacity: r2, ...i })), c, 3);
      }
      const l = s2(s, r + 5e-3, o);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= o + s / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = o + s * Math.min(1 - hc, Math.max(hc, t.t));
    const a = t.flip ? -this.side : this.side;
    this.plane.normal.copy(fc[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new _()).length(), c = n.getCenter(new _());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
    const d = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new ti().setPositions(d.flatMap((f, h) => [...f.toArray(), ...d[(h + 1) % 4].toArray()]));
  }
  /** Put the plane where it cuts nothing, without changing the clipping array's length and recompiling shaders (v1:960). */
  park(t) {
    this.on = !1, this.box = null, this.group.visible = !1, this.plane.constant = t;
  }
  /** The cut plane as a rectangle, a little larger than the part. */
  corners() {
    const t = this.box, n = t.getSize(new _()).length() * 0.03, [i, r] = ["x", "y", "z"].filter((o) => o !== this.axis);
    return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([o, s]) => {
      const a = new _();
      return a[this.axis] = this.at, a[i] = o ? t.max[i] + n : t.min[i] - n, a[r] = s ? t.max[r] + n : t.min[r] - n, a;
    });
  }
  /** Where the handle stands on screen, the way a drag moves the cut toward the high end, and how much of the part a pixel is. */
  handle(t, n, i) {
    if (!this.on || !this.box) return null;
    const r = this.box.max[this.axis] - this.box.min[this.axis] || 1, o = (h) => {
      const p = h.clone().project(t);
      return { x: (p.x + 1) / 2 * n, y: (1 - p.y) / 2 * i, z: p.z };
    }, s = this.corners(), a = s.map((h, p) => h.clone().lerp(s[(p + 1) % 4], 0.5)).map((h) => ({ p: h, at: o(h) })).filter(({ at: h }) => h.z <= 1).sort((h, p) => p.at.x - p.at.y / 2 - (h.at.x - h.at.y / 2))[0];
    if (!a) return null;
    const l = o(a.p.clone().addScaledVector(fc[this.axis], r / 100)), [c, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(c, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function a2({ ref: e, section: t, onSection: n, spot: i }) {
  const r = R(null), o = () => {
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
      children: /* @__PURE__ */ u("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ u("path", { d: "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" }) })
    }
  );
}
const Zf = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function l2(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), o = t.worldToLocal(n.position.clone()).sub(r), s = o.length() * Zf(n);
  return { name: e, at: r.toArray(), from: o.normalize().toArray(), across: s };
}
function c2(e, t, n) {
  const i = new _(...e.at), r = new _(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Zf(n))), target: t.localToWorld(i) };
}
const Jf = 1e6, pc = 10, u2 = 42, d2 = 4e3, f2 = Math.PI / 12, mc = 1.8, h2 = 2, gc = 0.9, p2 = 320, Ni = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Rr(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, c, d) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * d + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = s(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const d = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(d) < 1e-6) break;
    a -= c / d;
  }
  return s(a, i, o);
}
const xc = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, yc = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function m2(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? xc(t) : [], a = e ? xc(e) : [];
  for (const p of s)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const p = Math.min(1, (i() - l) / c);
    for (const m of s) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      d = r(h);
      return;
    }
    f = !1, yc(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), yc(s));
  };
}
const g2 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), x2 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function da(e, t, n) {
  if (!e.controls) return !1;
  const i = new _().fromArray(t.position), r = new _().fromArray(t.target);
  if (!Uf(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new _()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Hf(e.camera, n);
}
function eh(e, t) {
  return !e.controls || !Uf(e.camera.position, e.controls.target, t) ? !1 : Hf(e.camera, t);
}
function Xt(e, t) {
  e.plate && (e.scene.remove(e.plate), Fe(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? y2(e) : null;
  e.plateSize = n, n && (e.plate = gw(n, e.pitch), e.keptClear && e.plate.add(xw(e.keptClear)), e.scene.add(e.plate));
}
function y2(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new At().setFromObject(e.part) : no(e.sketch)).getSize(new _()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function cs(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Yf(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Bn(e), th(e);
}
function bc(e, t) {
  !e.part || e.explode || !t && !e.previewing || (Yv(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding, Bn(e), e.render());
}
const b2 = 1.1;
function pr(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new _(), added: 0 };
}
function th(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, pr(e), e.explode) {
    const t = Xf(e.part), n = t.getCenter(new _()).sub(e.box.getCenter(new _())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new ep()).radius / Math.sin(r) * b2, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function nh(e) {
  e.controls && (e.keptClear && e.plateSize ? bw(e.camera, e.controls, e.plateSize) : Lr(e.camera, e.controls, e.box));
}
function vc(e, t) {
  if (!e.part) return;
  pr(e), e.explode && Yf(e.part, 0), e.box = zw(e.part, !!e.keptClear), e.size = e.box.getSize(new _()).length(), e.quiet = !0, (e.framed ? eh(e, e.box) : t && da(e, t, e.box)) || nh(e), e.quiet = !1, e.framed = !0;
}
function wc(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Lr(e.camera, e.controls, new At(new _(-50, -50, 0), new _(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function v2(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Bn(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = no(e.sketch), i = n.getCenter(new _());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = no(e.sketch), e.size = e.box.getSize(new _()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, o = !e.framed;
  e.quiet = !0;
  const s = e.framed ? eh(e, e.box) : t ? da(e, t, e.box) : !1;
  s || Lr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, o && !s && ih(e, r);
}
function us(e, t, n) {
  e.sketch = t ? to(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), v2(e, n);
}
function Wn(e, t) {
  e.change && (e.root.remove(e.change), Fe(e.change)), e.change = t && e.part ? Qw(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Qf(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Bn(e));
}
function w2(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function k2(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, o = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, w2(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, nh(e), e.quiet = !1), e.render();
  };
  if (i || Ni()) return o(1);
  const s = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / (X.settle * 1e3));
    o(Rr(l, he.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const kc = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function ih(e, t, n) {
  const i = e.controls;
  if (!i || Ni()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, o = kc(t.position, t.target), s = kc(r.position, r.target), a = $r.euclideanModulo(s.turn - o.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const d = Math.min(1, (performance.now() - l) / (X.arrive * 1e3)), f = Rr(d, he.out);
    if (i.target.lerpVectors(t.target, r.target, f), d >= 1) e.camera.position.copy(r.position);
    else {
      const h = o.turn + a * f, p = $r.lerp(o.tilt, s.tilt, f), m = new _(Math.cos(h) * Math.cos(p), Math.sin(h) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, $r.lerp(o.away, s.away, f));
    }
    i.update(), d >= 1 && (e.quiet = !1), e.render(!0), d < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function ds(e, t, n, i) {
  if (i || Ni()) {
    if (!t) return;
    e.root.remove(t), Fe(t);
    return;
  }
  const r = t ?? new Ue();
  e.fading = {
    group: r,
    cancel: m2(t, n, {
      seconds: X.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Fe(r), e.render();
      }
    })
  };
}
function $i(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Fe(t.group));
}
function N2(e) {
  const t = e.controls;
  if (!t || Ni()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new _(0, 0, 1), o = performance.now(), s = X.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, f2 * Rr(l, he.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function oo(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Fe(e.purge), e.purge = null);
}
function T2(e) {
  if (!e.plate || !e.plateSize || Ni()) return !1;
  const [t, n] = e.plateSize, i = yw(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Rr(a / mc, he.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - mc - h2;
    if (r.opacity = c <= 0 ? gc : gc * (1 - Math.min(1, c / X.settle)), e.render(), c < X.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    oo(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Nc(e, t, n) {
  !t || n.current || (n.current = T2(e));
}
function gn(e, t) {
  t && e.part ? (e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(ki(e.part))), e.cut.apply(t, Xf(e.part), e.camera)) : e.cut.park(Jf), e.render();
}
function fs(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Fe(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...ow(r, e.plane, e.size));
    }
    e.render();
  }
}
function Un(e, t, n, i, r) {
  for (const a of e.marks.children) Fe(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = _w(a.face, a.severity, e.plane, qe);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = pw, d.add(Ww(a.face, e.plane, qe))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = Gw(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      qe
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = Uw(a.line, a.at, s, e.plane, qe);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = Hw(r, s, e.plane, qe);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Tc(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Sc(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Bn(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) ua(n.name) && (n.visible = t);
}
function Cc(e, t, n) {
  Lw(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Bn(e);
}
function S2(e) {
  const t = new At();
  for (const n of e.children) {
    if (!n.isMesh || jt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const C2 = 10;
function fa(e, t, n, i, r) {
  if (!e) return [t, n];
  const o = t + i + 8 - e[0], s = n + r + 8 - e[1];
  return o <= 0 || s <= 0 ? [t, n] : o < s ? [t - o, n] : [t, n - s];
}
function M2(e, t, n, i, r) {
  const o = (p) => e.localToWorld(p).project(n), s = new _(...t.center), a = o(s.clone());
  if (a.z > 1) return null;
  const l = "diameter" in t, f = (l ? [0, 1, 2].filter((p) => p !== t.axis) : [t.axis]).map((p) => {
    const m = o(s.clone().add(new _().setComponent(p, l ? 1 : t.travel))), x = (m.x - a.x) * i / 2, v = (a.y - m.y) * r / 2, w = Math.hypot(x, v), N = (l && x < 0 ? -w : w) || 1;
    return { dir: [x / N, v / N], pxPerMm: w };
  }).sort((p, m) => m.pxPerMm - p.pxPerMm)[0];
  f.pxPerMm < 0.1 && (f.pxPerMm = 0);
  const h = l ? t.diameter * f.pxPerMm / 2 : 0;
  return { ...f, edge: [(1 + a.x) * i / 2, (1 - a.y) * r / 2 - h], out: [0, -1] };
}
function A2(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((S) => S !== s), l = t.min.toArray(), c = t.max.toArray(), d = (S) => {
    const A = e.localToWorld(new _(S[0], S[1], S[2])).project(i);
    return { x: (A.x + 1) / 2 * r, y: (1 - A.y) / 2 * o, z: A.z, world: e.localToWorld(new _(S[0], S[1], S[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const S of [l, c])
    for (const A of [l, c]) {
      const E = ($) => {
        const G = [0, 0, 0];
        return G[s] = $[s], G[a[0]] = S[a[0]], G[a[1]] = A[a[1]], G;
      }, C = d(E(l)), T = d(E(c)), L = d(E(l.map(($, G) => ($ + c[G]) / 2)));
      if (L.z > 1) continue;
      const b = n === "z" ? L.x : A === l ? -L.world.distanceTo(i.position) : -1 / 0;
      (!h || b > h.score) && (h = { a: C, b: T, mid: L, score: b });
    }
  if (!h) return null;
  const p = c[s] - l[s];
  let m = h.b.x - h.a.x, x = h.b.y - h.a.y;
  const v = Math.hypot(m, x);
  if (!p || v < 1) return null;
  m /= v, x /= v, (m < -0.2 || Math.abs(m) <= 0.2 && x > 0) && (m = -m, x = -x);
  let w = h.mid.x - f.x, N = h.mid.y - f.y;
  const k = Math.hypot(w, N) || 1;
  return w /= k, N /= k, {
    edge: [h.mid.x, h.mid.y],
    out: [w, N],
    dir: [m, x],
    pxPerMm: v / p
  };
}
const Bi = 14, P2 = 800;
function Mc(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, o, s] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new _();
  for (const m of Kf(e.part, t)) {
    const x = m.geometry.getAttribute("position");
    for (let v = 0; v < x.count; v += Math.ceil(x.count / P2))
      m.localToWorld(a.fromBufferAttribute(x, v)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), o = Math.min(o, (1 - a.y) / 2 * e.lastH), s = Math.max(s, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, x, v) => Math.max(x, Math.min(m, v)), d = l.left + l.width - n.offsetWidth, f = r + Bi <= d ? r + Bi : i - Bi - n.offsetWidth >= l.left ? i - Bi - n.offsetWidth : d, h = c((o + s - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = fa(e.corner, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function E2(e) {
  const t = new At();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function D2(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: o, height: s } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = fa(e.corner, Math.max(i, Math.min(n.x - a / 2, i + o - a)), Math.max(r, Math.min(n.y - l / 2, r + s - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
function t3(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: p, explode: m, className: x } = e, [v, w] = V(!1), N = v || !!e.gridfinity, k = R(null), S = R(null), A = R(null), E = R(!1), C = R(null), T = R(null), L = R(null), b = R(e);
  b.current = e;
  const $ = R(!1), G = R([]), B = R([]), Z = R(null), U = R(null), ie = R(null), [te, Q] = V(null), I = R([]), q = Ce(() => fw(e.sketch), [e.sketch?.id]), re = R(q);
  re.current = q;
  const we = e.anchors ?? [], it = e.sizes ?? [], Re = [...we.map((y) => `${y.key}@${y.point.join(",")}`), ...it.map((y) => `${y.key}@${y.axis}:${y.feature?.center}`)].join("|");
  st(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), z(() => {
    A.current?.render();
  }, [Re]), z(() => {
    const y = S.current;
    if (!y) return;
    const D = new ys();
    D.background = new on(hr().stage);
    const F = new Qh(45, 1, 0.1, 1e4);
    F.up.set(0, 0, 1);
    const J = new Ue(), ce = new Ue();
    J.add(ce), D.add(J);
    const ue = new iu(new _(0, 0, -1), Jf), se = new o2(ue);
    D.add(se.group);
    const Se = new n2(D), M = {
      renderer: null,
      scene: D,
      camera: F,
      controls: null,
      plane: ue,
      studio: Se,
      cut: se,
      shade: !0,
      root: J,
      rims: new Ue(),
      marks: ce,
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
      pitch: pc,
      purge: null,
      glows: [],
      previewing: !1,
      explode: 0,
      hardware: !0,
      lit: null,
      pieces: 0,
      eased: { shift: new _(), added: 0 },
      free: { left: 0, top: 0, width: 0, height: 0 },
      freeRaf: 0,
      outline: null,
      box: new At(),
      size: 0,
      framed: !1,
      generation: 0,
      loaded: 0,
      targetGeneration: 0,
      quiet: !1,
      touched: !1,
      corner: null,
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
    A.current = M, y.__nurbViewer = M;
    const Be = document.createElement("canvas");
    Be.addEventListener("webglcontextrestored", (ye) => {
      M.renderer?.getContext().isContextLost() ? ye.stopImmediatePropagation() : M.render();
    });
    try {
      M.renderer = new Zh({ canvas: Be, antialias: !0, stencil: !0 });
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const $e = M.renderer?.domElement ?? null;
    let Ht;
    if (M.renderer && $e) {
      M.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), M.renderer.localClippingEnabled = !0, $e.className = "block h-full w-full";
      const { renderer: ye } = M;
      Se.furnish(ye), $e.addEventListener("webglcontextrestored", () => {
        Se.furnish(ye), M.render();
      }), y.appendChild($e), M.controls = new Zv(F, $e), Ht = Qv($e, M.controls, () => {
        C.current = T.current = null;
      });
    }
    const It = () => {
      if (M.raf = 0, !M.renderer || !M.controls) return;
      const ye = M.controls.update();
      ye || M.controls.stopMotion(), M.shade && (M.shade = !1, Se.cast(M.renderer, E2(M))), M.renderer.render(D, F);
      const Me = b.current.piece;
      Me && M.part && M.loaded === M.generation && (M.outline ??= new Zw(), M.outline.draw(M.renderer, F, Kf(M.part, Me.index), Dn() ? 15593974 : 1185825)), k.current && nw(k.current, F), M.place(), ye && M.render(!0);
    };
    M.place = () => {
      const ye = b.current.corner?.current?.getBoundingClientRect(), Me = ye?.width ? y.getBoundingClientRect() : null;
      M.corner = ye && Me ? [ye.left - Me.left, ye.top - Me.top] : null;
      const Ze = M.part?.children.find((Ot) => Ot.isMesh && !jt(Ot.name));
      for (const [Ot, kt] of (b.current.anchors ?? []).entries()) {
        const de = G.current[Ot];
        if (!de) continue;
        const be = Ze ? Ze.localToWorld(new _(...kt.point)).project(F) : null;
        if (!be || be.z > 1 || M.explode || M.loaded !== M.generation) {
          de.style.visibility = "hidden";
          continue;
        }
        const lt = (be.x + 1) / 2 * M.lastW, pt = M.free.left + M.free.width, Ge = lt > pt - p2;
        de.toggleAttribute("data-flip", Ge), de.style.visibility = "visible";
        const We = (1 - be.y) / 2 * M.lastH;
        if (kt.keepVisible) {
          const Nt = lt - (Ge ? de.offsetWidth : 0), Gt = Math.max(M.free.left + 10, Math.min(Nt, pt - de.offsetWidth - 10)), fn = M.free.top + M.free.height, hn = We + de.offsetHeight + 24 < fn, pn = Nt === Gt ? 0 : hn ? 20 : -de.offsetHeight - 10, Mi = Math.max(M.free.top + 12, Math.min(We + pn, fn - de.offsetHeight - 10));
          de.style.setProperty("--pin-x", `${Nt - Gt}px`), de.style.setProperty("--pin-y", `${We - Mi}px`), de.style.transform = `translate(${Gt}px, ${Mi}px)`;
        } else
          de.style.transform = `translate(${lt}px, ${We}px)${Ge ? " translateX(-100%)" : ""}`;
      }
      for (const [Ot, kt] of (b.current.sizes ?? []).entries()) {
        const de = B.current[Ot];
        if (!de) continue;
        const be = !Ze || !M.localBox || M.explode ? null : kt.feature ? M2(Ze, kt.feature, F, M.lastW, M.lastH) : A2(Ze, M.changeBox ?? M.localBox, kt.axis, F, M.lastW, M.lastH);
        if (!be || !kt.feature && (be.edge[0] < 0 || be.edge[0] > M.lastW || be.edge[1] < 0 || be.edge[1] > M.lastH)) {
          de.style.visibility = "hidden";
          continue;
        }
        de.style.visibility = "visible", de.dataset.dx = String(be.dir[0]), de.dataset.dy = String(be.dir[1]), de.dataset.pxMm = String(be.pxPerMm);
        const [lt, pt] = be.out, Ge = de.offsetWidth / 2, We = de.offsetHeight / 2, Nt = C2 + Math.min(lt ? Ge / Math.abs(lt) : 1 / 0, pt ? We / Math.abs(pt) : 1 / 0), Gt = be.edge[0] + lt * Nt - Ge, fn = be.edge[1] + pt * Nt - We, { left: hn, top: pn, width: Mi, height: Sh } = M.free, ma = fa(M.corner, Math.max(hn + 4, Math.min(Gt, hn + Mi - 2 * Ge - 4)), Math.max(pn + 4, Math.min(fn, pn + Sh - 2 * We - 4)), 2 * Ge, 2 * We);
        de.style.transform = `translate(${ma[0]}px, ${ma[1]}px)`;
      }
      Mc(M, b.current.piece?.index, U.current), D2(M, ie.current);
      const rt = [];
      for (const [Ot, kt] of re.current.entries()) {
        const de = I.current[Ot];
        if (!de) continue;
        const be = M.sketch?.visible ? M.sketch.localToWorld(kt.point.clone()).project(F) : null, [lt, pt] = [de.offsetWidth, de.offsetHeight], Ge = be ? (be.x + 1) / 2 * M.lastW - lt / 2 : 0, We = be ? (1 - be.y) / 2 * M.lastH - pt / 2 : 0, Nt = !!be && be.z <= 1 && rt.every(([Gt, fn, hn, pn]) => Ge > hn || Ge + lt < Gt || We > pn || We + pt < fn);
        de.style.visibility = Nt ? "visible" : "hidden", Nt && (de.style.transform = `translate(${Ge}px, ${We}px)`, rt.push([Ge - 4, We - 4, Ge + lt + 4, We + pt + 4]));
      }
    }, M.render = (ye) => {
      ye || (M.shade = !0), !(!M.renderer || M.raf) && (M.raf = requestAnimationFrame(It));
    };
    const at = (ye, Me) => {
      const Ze = Math.floor(ye), rt = Math.floor(Me);
      !Ze || !rt || Ze === M.lastW && rt === M.lastH || (M.lastW = Ze, M.lastH = rt, M.renderer?.setSize(Ze, rt, !1), Qe(!0));
    }, Qe = (ye) => {
      const Me = b.current.free?.current?.getBoundingClientRect(), Ze = y.getBoundingClientRect(), rt = Me?.width && Me.height ? { left: Me.left - Ze.left, top: Me.top - Ze.top, width: Me.width, height: Me.height } : { left: 0, top: 0, width: M.lastW, height: M.lastH };
      Me && (y.style.setProperty("--free-left", `${rt.left}px`), y.style.setProperty("--free-bottom", `${M.lastH - rt.top - rt.height}px`)), k2(M, rt, !!b.current.camera || M.touched || !!M.nudgeRaf, ye || !M.free.width);
    }, ht = new ResizeObserver((ye) => {
      const Me = ye[ye.length - 1].contentRect;
      at(Me.width, Me.height);
    });
    ht.observe(y), at(y.clientWidth, y.clientHeight);
    const Ve = b.current.free?.current, wt = Ve ? new ResizeObserver(() => {
      y.clientWidth === M.lastW && y.clientHeight === M.lastH && Qe(!1);
    }) : null;
    Ve && wt?.observe(Ve);
    const jn = M.report = () => {
      M.camTimer = null, M.controls && b.current.onCamera?.({
        position: M.camera.position.toArray(),
        target: M.controls.target.toArray()
      });
    }, dn = () => {
      M.render(!0), !(M.quiet || !M.part && !M.sketch) && (M.touched = !0, Q(null), M.camTimer && clearTimeout(M.camTimer), M.camTimer = setTimeout(jn, 250));
    };
    M.controls?.addEventListener("change", dn);
    const Si = () => {
      M.nudgeRaf && (cancelAnimationFrame(M.nudgeRaf), M.nudgeRaf = 0, M.quiet = !1);
    };
    M.controls?.addEventListener("start", Si);
    const Ci = new MutationObserver(() => {
      D.background = new on(hr().stage), M.plateSize && Xt(M, M.plateSize), M.sketch && dw(M.sketch), Se.tint(), M.render();
    });
    return Ci.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Ci.disconnect(), ht.disconnect(), wt?.disconnect(), M.freeRaf && cancelAnimationFrame(M.freeRaf), M.outline?.dispose(), M.raf && cancelAnimationFrame(M.raf), M.nudgeRaf && cancelAnimationFrame(M.nudgeRaf), M.camTimer && (clearTimeout(M.camTimer), jn()), M.generation++, M.targetGeneration++, Fe(M.rims), M.controls?.removeEventListener("change", dn), M.controls?.removeEventListener("start", Si), Ht?.(), M.controls?.dispose(), se.dispose(), Se.dispose(), oo(M);
      for (const ye of ce.children) Fe(ye);
      $i(M), M.part && Fe(M.part), M.sketch && Fe(M.sketch), M.change && Fe(M.change), M.ghost && (M.ghost.geometry.dispose(), M.ghost.material.dispose()), M.plate && Fe(M.plate), M.renderer?.setAnimationLoop(null), M.renderer?.forceContextLoss(), M.renderer?.dispose(), $e?.remove(), delete y.__nurbViewer, A.current = null;
    };
  }, []), z(() => {
    const y = A.current;
    if (!y || !y.controls) return;
    const D = ++y.generation;
    $i(y);
    const F = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), Fe(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      F(), Wn(y, null), ot(y, null), y.pieces = 0, b.current.onPieces?.([]), Xt(y, b.current.bed), wc(y), y.cut.detach(), Un(y, [], null, null), gn(y, b.current.section);
      return;
    }
    const J = new xa();
    (e.comparison ? J.parseAsync(Uint8Array.from(atob(e.comparison.glb), (ue) => ue.charCodeAt(0)).buffer, "") : J.loadAsync(t)).then((ue) => {
      if (D !== y.generation) {
        Fe(ue.scene);
        return;
      }
      const se = Aw(ue.scene, y.plane, qe);
      if (y.loaded = D, y.loadedUrl = t ?? void 0, !se.children.length) {
        F(), Fe(se), y.cut.detach(), Un(y, [], null, null), gn(y, b.current.section);
        return;
      }
      const Se = y.part;
      Se && y.ghost && Se.remove(y.ghost), y.ghost && se.add(y.ghost), Sc(se, b.current.scenery ?? !0), b.current.comparison && Tc(se, b.current.comparison.layer), y.hardware = b.current.hardware ?? !0, b.current.seeThrough && ac(se, !0), y.root.add(se, y.rims), y.part = se, y.localBox = S2(se), Wn(y, null), ot(y, null);
      const M = Dw(se);
      y.pieces = M.length, Cc(y, se, b.current.hiddenPieces ?? []), vc(y, b.current.camera), cs(y, b.current.explode ?? 0, b.current.up), bc(y, b.current.playback), b.current.onPieces?.(M), Xt(y, b.current.bed), Nc(y, b.current.purge, $), L.current = b.current.camera ?? null, Wn(y, b.current.change), y.cut.detach(), gn(y, b.current.section), fs(y, b.current), Un(y, b.current.findings ?? [], b.current.highlight, b.current.sharpEdges, b.current.measure);
      const Be = y.sketch;
      us(y, b.current.sketch, null);
      const $e = Se && Be ? new Ue().add(Se, Be) : Se ?? Be;
      $e && (y.root.add($e), ds(y, $e, se, !!b.current.instantSwap)), y.render();
    }).catch((ue) => {
      if (D !== y.generation) return;
      Wn(y, b.current.change), b.current.comparison?.failed();
      const se = y.sketch;
      us(y, b.current.sketch, null), ds(y, se, y.sketch, !0), y.render(), console.warn(`ViewerIsland: could not load ${t}`, ue);
    });
  }, [t, e.comparison?.glb]), z(() => {
    const y = A.current;
    !y || !e.comparison || (Tc(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]), z(() => {
    const y = A.current;
    if (!y) return;
    const { sketch: D } = b.current;
    if (t && y.loaded !== y.generation || !D && !y.sketch) return;
    $i(y);
    const F = y.sketch;
    us(y, D, b.current.camera), y.part || Xt(y, b.current.bed), ds(y, F, y.sketch, !1), y.render();
  }, [e.sketch?.id]);
  const Te = JSON.stringify(e.change ?? null);
  z(() => {
    const y = A.current;
    !y || t && y.loaded !== y.generation || !e.change && !y.change || (Wn(y, e.change), y.render());
  }, [Te]);
  const me = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const y = A.current;
    if (!y || !y.controls) return;
    const D = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new xa().loadAsync(n).then((F) => {
      if (D !== y.targetGeneration) {
        Fe(F.scene);
        return;
      }
      const J = x2(F.scene);
      if (!J) return;
      J.attributes.normal || J.computeVertexNormals();
      const ce = new Ie(
        J,
        new tu({
          color: qe.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Vn,
          clippingPlanes: [y.plane]
        })
      );
      ce.name = "target";
      const ue = me.split(",").map(Number);
      ce.position.set(ue[0], ue[1], ue[2]), y.ghost = ce, y.part?.add(ce), y.render();
    }).catch(() => {
    });
  }, [n, me]), st(() => {
    const y = A.current;
    y && fs(y, b.current);
  }, [t, e.holes, e.activeSize]), st(() => {
    C.current = T.current = null, S.current && (S.current.style.cursor = "");
  }, [t, !!e.playback]), st(() => {
    const y = A.current;
    y && bc(y, y.loadedUrl === t ? e.playback : void 0);
  }, [e.playback, t]), z(() => {
    const y = A.current;
    !y || y.loaded !== y.generation || Un(y, r ?? [], o, s, a);
  }, [r, o, s, a]), z(() => {
    const y = A.current;
    y && (Sc(y.part, e.scenery ?? !0), y.render());
  }, [e.scenery]), z(() => {
    const y = A.current;
    y && (y.hardware = e.hardware ?? !0, Bn(y), y.render());
  }, [e.hardware]), z(() => {
    const y = A.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.keptClear = e.keptClear, y.floorGrid || oo(y), Xt(y, l), wc(y), y.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid, JSON.stringify(e.keptClear)]);
  const j = !!e.seeThrough;
  z(() => {
    const y = A.current;
    y?.part && ($i(y), ac(y.part, j), y.render());
  }, [j]);
  const ne = R(h);
  z(() => {
    const y = A.current, D = ne.current;
    ne.current = h, !(!y || h === void 0 || h === D) && N2(y);
  }, [h]), z(() => {
    const y = A.current;
    y && Nc(y, p, $);
  }, [p, l?.[0], l?.[1]]), z(() => {
    let y = null;
    const D = () => {
      w(!0), y && clearTimeout(y), y = setTimeout(() => w(!1), d2);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), y && clearTimeout(y);
    };
  }, []), z(() => {
    const y = A.current;
    y && (y.pitch = N ? u2 : pc, Xt(y, b.current.bed), y.render());
  }, [N]);
  const ke = (c ?? [0, 0, 1]).join(",");
  z(() => {
    const y = A.current;
    if (!y) return;
    const D = new _(...ke.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(D, new _(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (vc(y, b.current.camera), cs(y, y.explode, b.current.up), Xt(y, b.current.bed), gn(y, b.current.section), fs(y, b.current), Un(y, b.current.findings ?? [], b.current.highlight, b.current.sharpEdges, b.current.measure)), y.render();
  }, [ke]), z(() => {
    const y = A.current;
    y && cs(y, m ?? 0, b.current.up);
  }, [m]), z(() => {
    const y = A.current;
    y && gn(y, d);
  }, [d]);
  const P = (e.hiddenPieces ?? []).join(",");
  z(() => {
    const y = A.current;
    y?.part && (Cc(y, y.part, b.current.hiddenPieces ?? []), gn(y, b.current.section));
  }, [P]), st(() => {
    const y = A.current;
    y && (Mc(y, e.piece?.index, U.current), y.render());
  }, [e.piece]);
  const ee = !!e.onPick;
  z(() => {
    const y = A.current;
    y && ee && ot(y, null);
  }, [ee]), z(() => {
    const y = A.current;
    if (!y || !(y.part || y.sketch) || !f || g2(f, L.current)) return;
    L.current = f, y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !0;
    const D = da(y, f, y.box);
    y.quiet = !1, D && y.render();
  }, [f]);
  function le(y) {
    const D = A.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), pr(D), y === "home")
        Lr(D.camera, D.controls, D.box);
      else {
        const F = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(y), y[0] === 0 && y[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(F).add(D.controls.target), D.controls.update();
      }
      th(D);
    }
  }
  function _e(y) {
    const D = A.current;
    if (!D?.controls || !D.part) return;
    const F = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), pr(D);
    const { position: J, target: ce } = c2(y, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(J), D.controls.target.copy(ce), D.controls.update(), D.quiet = !1, D.touched = !0, ih(D, F, () => {
      Q(y.name), D.report();
    }), D.render(!0);
  }
  const Ne = (y, D) => {
    const F = S.current?.getBoundingClientRect();
    if (!F?.width || !F.height) return null;
    const J = new Jh();
    return J.setFromCamera(
      new zt((y.clientX - F.left) / F.width * 2 - 1, -((y.clientY - F.top) / F.height) * 2 + 1),
      D.camera
    ), J;
  };
  function Ft(y, D) {
    const F = b.current.playback;
    if (!F || !D || !y.part || y.loadedUrl !== t || y.loaded !== y.generation) return;
    const J = D.intersectObjects(y.part.children.filter((se) => se.visible && se.isMesh), !1).find((se) => !y.cut.on || y.plane.distanceToPoint(se.point) >= 0), ce = J?.object.userData.piece;
    if (!J || !ce) return;
    const ue = F.tracks.findIndex((se) => se.pieces.includes(ce.index));
    if (ue >= 0) return { index: ue, piece: ce, point: J.point };
  }
  const ot = (y, D, F) => {
    const J = Z.current, ce = S.current?.getBoundingClientRect();
    J && ce && D && F ? (J.textContent = oe(D), J.style.transform = `translate(${F.clientX - ce.left + 14}px, ${F.clientY - ce.top + 14}px)`, J.style.visibility = "visible") : J && (J.style.visibility = "hidden"), S.current && (S.current.style.cursor = D ? "pointer" : ""), !(D === y.lit || !y.part) && (y.lit = D, Bw(y.part, D), y.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: S,
      className: O("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (y) => {
        E.current && y.preventDefault();
      },
      onPointerDown: (y) => {
        E.current = !1;
        const D = A.current, F = b.current.playback;
        if (C.current = null, T.current = y.isPrimary === !1 || D?.controls?.enabled === !1 ? null : [y.clientX, y.clientY], !T.current || !F || !D?.part || y.target !== D.renderer?.domElement || y.button !== 0 || y.shiftKey || y.ctrlKey || y.metaKey) return;
        const J = Ft(D, Ne(y, D));
        if (!J) return;
        D.controls?.stopMotion();
        const ce = F.tracks[J.index], { width: ue, height: se } = y.currentTarget.getBoundingClientRect();
        C.current = {
          id: y.pointerId,
          origin: new zt(y.clientX, y.clientY),
          index: J.index,
          active: !1,
          start: ce === F.track ? F.frame : ce.positions.indexOf(ce.at),
          path: Xv(ce, J.piece.index, J.point, D.part, D.camera, ue, se)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = T.current = null;
      },
      onPointerMove: (y) => {
        const D = A.current, F = C.current, { onPiece: J, onPick: ce, playback: ue } = b.current;
        if (F && ue && F.id === y.pointerId) {
          const M = new zt(y.clientX, y.clientY).sub(F.origin);
          if (!F.active) {
            if (M.length() <= 5) return y.stopPropagation();
            if (T.current = null, D && ot(D, null), Math.abs(M.cross(F.path)) > Math.abs(M.dot(F.path))) {
              C.current = null;
              return;
            }
            F.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const Be = ue.tracks[F.index], $e = Be.positions.length - 1, Ht = Math.round(M.dot(F.path) / F.path.lengthSq() * $e);
          ue.seek(Be, Math.max(0, Math.min($e, F.start + Ht)), !0);
          return;
        }
        if (!D?.part || !D.pieces || !J && !ue || ce || y.buttons) return;
        const se = Ne(y, D), Se = Ft(D, se);
        Se ? (ot(D, Se.piece.part || null, y), y.currentTarget.style.cursor = "grab", Z.current && Se.piece.part && (Z.current.textContent = `${oe(Se.piece.part)} · Drag to move`)) : ot(D, se && J && cc(D.part, se, D.plane, D.cut.on)?.part || null, y);
      },
      onPointerLeave: () => {
        const y = A.current;
        y && ot(y, null);
      },
      onPointerUp: (y) => {
        C.current && (y.currentTarget.style.cursor = ""), C.current = null;
        const D = T.current;
        T.current = null;
        const F = A.current, { onHighlight: J, onPick: ce, onPiece: ue, holes: se, faces: Se, onFeature: M } = b.current;
        if (!D || !F || !J && !ce && !ue && !M || Math.hypot(y.clientX - D[0], y.clientY - D[1]) > 5) return;
        const Be = Ne(y, F);
        if (!Be) return;
        if (ce) {
          if (y.button !== 0 || F.loaded !== F.generation) return;
          const It = (F.part?.children ?? []).filter((Ve) => Ve.isMesh && Ve.visible), at = (Ve) => !F.cut.on || F.plane.distanceToPoint(Ve.point) >= 0, Qe = Be.intersectObjects(It.filter((Ve) => !jt(Ve.name)), !1).find(at), ht = Qe ?? Be.intersectObjects(It.filter((Ve) => Ve.name === "context"), !1).find(at);
          if (ht?.face) {
            const Ve = ht.object.worldToLocal(ht.point.clone()), wt = ht.face.normal;
            ce({ point: [Ve.x, Ve.y, Ve.z], normal: [wt.x, wt.y, wt.z], on: Qe ? "part" : "object" });
          }
          return;
        }
        const $e = F.marks.visible ? Be.intersectObjects(F.glows, !1).find((It) => !F.cut.on || F.plane.distanceToPoint(It.point) >= 0) : void 0;
        if ($e) {
          J?.($e.object.userData.finding);
          return;
        }
        const Ht = ue && F.part ? cc(F.part, Be, F.plane, F.cut.on) : null;
        if (Ht && ue) {
          ot(F, null), ue(Ht);
          return;
        }
        if (ue?.(null), M && (se?.length || Se?.length) && F.part && F.loadedUrl === t && F.loaded === F.generation && !F.explode && y.button === 0) {
          const It = F.part.children.filter((Qe) => Qe.isMesh && Qe.visible), at = Be.intersectObjects(It, !1).find((Qe) => !F.cut.on || F.plane.distanceToPoint(Qe.point) >= 0);
          if (at?.face && !jt(at.object.name)) {
            const Qe = at.object.worldToLocal(at.point.clone()), ht = at.face.normal, Ve = aw(se ?? [], Qe, ht, F.size), wt = Se?.filter(({ axis: dn, center: Si, sign: Ci }) => Ci * ht.getComponent(dn) > 0.999 && Math.abs(Qe.getComponent(dn) - Si[dn]) < 1e-3), jn = Ve ?? (wt?.length === 1 ? wt[0] : null);
            if (jn) {
              E.current = y.pointerType === "touch", M(jn);
              return;
            }
          }
        }
        M?.(null), J?.(null);
      },
      children: [
        we.map((y, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (F) => {
              G.current[D] = F;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (F) => F.stopPropagation(),
            onPointerUp: (F) => F.stopPropagation(),
            children: y.node
          },
          y.key
        )),
        it.map((y, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (F) => {
              B.current[D] = F;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (F) => {
              E.current = !1, F.stopPropagation();
            },
            onPointerUp: (F) => F.stopPropagation(),
            onWheel: (F) => S.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", F.nativeEvent)),
            children: y.node
          },
          y.key
        )),
        e.piece ? /* @__PURE__ */ u(
          "div",
          {
            ref: U,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (y) => y.stopPropagation(),
            onPointerUp: (y) => y.stopPropagation(),
            onPointerMove: (y) => y.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        q.map(({ text: y }, D) => /* @__PURE__ */ u(
          "div",
          {
            ref: (F) => {
              I.current[D] = F;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: y
          },
          y
        )),
        d && e.onSection ? /* @__PURE__ */ u(
          a2,
          {
            ref: ie,
            section: d,
            onSection: e.onSection,
            spot: () => {
              const y = A.current;
              return y ? y.cut.handle(y.camera, y.lastW, y.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ u(
          "div",
          {
            ref: Z,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ g(
          "div",
          {
            className: O("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              N && e.floorGrid !== !1 && /* @__PURE__ */ u("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ g("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ u("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ u(
                sw,
                {
                  cube: k,
                  snap: le,
                  views: e.views,
                  at: te,
                  onView: _e,
                  onSave: e.onSaveView && t ? async (y) => {
                    const D = A.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(l2(y, D.part, D.camera, D.controls.target)), Q(y));
                  } : void 0,
                  onRemove: e.onRemoveView && (async (y) => {
                    await e.onRemoveView?.(y), Q(null);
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
const L2 = he.out, R2 = { duration: X.settle, ease: L2 }, V2 = { duration: 0 };
function F2({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = V("idle"), r = R("idle"), o = R(0), s = R(null), a = R(!0), l = R(e);
  l.current = e;
  const c = pe(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = pe(() => {
    if (r.current === "pending") return;
    c();
    const f = ++o.current;
    r.current = "pending", i("pending");
    const h = (p) => {
      !a.current || f !== o.current || (r.current = p, i(p), s.current = setTimeout(() => {
        !a.current || f !== o.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return z(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function I2({ still: e }) {
  return /* @__PURE__ */ g(
    Y.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: X.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Ac({ d: e, extra: t }) {
  return /* @__PURE__ */ g(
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
function O2({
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
  const c = xe(), { status: d, run: f, pending: h } = F2({ action: r, resetAfter: o }), p = c ? V2 : R2, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(I2, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Ac, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Ac, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((v) => v.key === d) ?? m[0];
  return /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u(
      ge,
      {
        variant: s,
        disabled: a,
        "aria-label": x.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (_t("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((v) => /* @__PURE__ */ g(
          Y.span,
          {
            initial: !1,
            animate: v.key === d ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: p,
            style: { color: v.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              v.icon,
              v.text
            ]
          },
          v.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function Hn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function $2({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = Ce(() => o.map((v) => typeof v == "number" ? { value: v } : v), [o]), l = s ?? (i - n) * 0.045, c = R(t);
  c.current = t;
  const d = Ce(() => a.findIndex((v) => Hn(v.value) === Hn(e)), [a, e]), f = R(d);
  f.current = d;
  const h = R(!1), p = pe(
    (v) => {
      let w = -1, N = l;
      for (let k = 0; k < a.length; k += 1) {
        const S = Math.abs(v - a[k].value);
        S <= N && (N = S, w = k);
      }
      return w >= 0 ? a[w].value : n + Math.round((v - n) / r) * r;
    },
    [l, a, n, r]
  ), m = pe(
    (v) => {
      const w = Number(v.target.value);
      if (!Number.isFinite(w)) return;
      const N = h.current;
      h.current = !1;
      const k = Hn(Math.min(i, Math.max(n, N ? w : p(w)))), S = a.findIndex((A) => Hn(A.value) === k);
      S >= 0 && S !== f.current && _t("tick"), k !== Hn(e) && c.current(k);
    },
    [a, i, n, p, e]
  ), x = pe((v) => {
    (v.key.startsWith("Arrow") || v.key === "PageUp" || v.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function B2({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: O("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: O(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const z2 = 9, hs = /* @__PURE__ */ new Set();
function rh(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function sh(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: rh(e) };
}
function j2({ name: e, font: t, className: n, children: i }) {
  const r = R(null), [o, s] = V(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return z(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? sh(e, t) : void 0, children: i });
}
function _2(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || hs.has(t.name) || (hs.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(rh(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => hs.delete(t.name)));
}
function W2({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, c] = V(null), [d, f] = V(""), h = R(null), p = R(null), m = Ce(() => n.filter((T) => t.includes(T.name) || T.kind === "installed"), [n, t]), x = Ce(() => [...new Set(m.map((T) => T.kind))], [m]), v = m.length >= z2 && x.length > 1, w = d.trim().toLowerCase(), N = m.filter((T) => (!v || !l || T.kind === l) && (!w || T.name.toLowerCase().includes(w))), k = n.find((T) => T.name === i), S = n.length > 0 && !k;
  z(() => _2(m), [m]), z(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const T = (L) => {
      h.current?.contains(L.target) || a(!1);
    };
    return document.addEventListener("pointerdown", T), () => document.removeEventListener("pointerdown", T);
  }, [s]);
  const A = (T) => r.trim() || T, E = (T) => {
    T.error || (o(T.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (T) => {
    const L = [...p.current?.querySelectorAll('[role="option"]') ?? []], b = L.indexOf(document.activeElement);
    if (T.key === "ArrowDown" || T.key === "ArrowUp") {
      T.preventDefault();
      const $ = T.key === "ArrowDown" ? Math.min(b + 1, L.length - 1) : Math.max(b - 1, 0);
      L[$]?.focus();
    } else T.key === "Escape" && (T.preventDefault(), a(!1), h.current?.querySelector("button")?.focus());
  };
  return /* @__PURE__ */ g("div", { ref: h, className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ g(
      "button",
      {
        id: e,
        type: "button",
        "aria-haspopup": "listbox",
        "aria-expanded": s,
        onClick: () => a((T) => !T),
        className: O(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: sh(S ? "Standard" : i, k), children: A(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: S ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      v ? /* @__PURE__ */ u(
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
      v ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((T) => /* @__PURE__ */ u(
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
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((T, L) => {
          const b = T.name === i, $ = T.kind === "installed" && N[L - 1]?.kind !== "installed" && L > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            $ ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": b,
                "aria-disabled": T.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => E(T),
                onKeyDown: (G) => {
                  (G.key === "Enter" || G.key === " ") && (G.preventDefault(), E(T));
                },
                className: O(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  T.error ? "cursor-default" : "cursor-pointer",
                  b ? "bg-raised" : !T.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(j2, { name: T.name, font: T, className: O("truncate text-xl leading-8", T.error ? "text-muted" : "text-ink"), children: A(T.name) }),
                    /* @__PURE__ */ u("span", { className: O("text-xs leading-4", b ? "font-medium text-ink-soft" : "text-muted"), children: T.error ? `${T.name} · can't be used: ${T.error}` : T.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: b ? /* @__PURE__ */ u(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, T.name);
        })
      ] })
    ] }) : null
  ] });
}
const oh = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", ha = 12;
function U2(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !oh.includes(i)) ? null : Ti(n).every((i) => G2(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const H2 = (e) => e.map((t) => t.join("")).join("/");
function Ti(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function G2(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function ah(e, t) {
  let n = { c0: Math.min(t.c0, t.c1), r0: Math.min(t.r0, t.r1), c1: Math.max(t.c0, t.c1), r1: Math.max(t.r0, t.r1) };
  const i = Ti(e);
  for (; ; ) {
    const r = i.filter((s) => s.col <= n.c1 && s.col + s.cols - 1 >= n.c0 && s.row <= n.r1 && s.row + s.rows - 1 >= n.r0), o = {
      c0: Math.min(n.c0, ...r.map((s) => s.col)),
      r0: Math.min(n.r0, ...r.map((s) => s.row)),
      c1: Math.max(n.c1, ...r.map((s) => s.col + s.cols - 1)),
      r1: Math.max(n.r1, ...r.map((s) => s.row + s.rows - 1))
    };
    if (o.c0 === n.c0 && o.r0 === n.r0 && o.c1 === n.c1 && o.r1 === n.r1) return n;
    n = o;
  }
}
function q2(e, t) {
  return Ti(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function K2(e, t) {
  const n = ah(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function pa(e, t) {
  const n = new Set(e.flat()), i = [...oh].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function Y2(e, t) {
  const n = Ti(e).find((o) => o.name === t);
  if (!n) return e;
  const i = pa(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function X2(e, t) {
  const n = e[0].length;
  if (t < 1 || t > ha) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = pa(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function Q2(e, t) {
  const n = e.length;
  if (t < 1 || t > ha) return null;
  if (t <= n) return e.slice(0, t);
  const i = pa(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Z2 = 256, J2 = 220, mt = 4;
function ek({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = Ce(() => U2(t), [t]), [l, c] = V(null), d = R(null), f = R(null);
  if (z(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: oe(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], v = Math.min(Z2 / m, J2 / x), w = Math.round(m * v), N = Math.round(x * v), k = (w - mt) / h, S = (N - mt) / p, A = Ti(a), E = l ? ah(a, l) : null, C = E ? q2(a, E) : [], T = C.length > 1, L = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, b = (I) => C.some((q) => q.name === I), $ = (I) => {
    const q = o?.[I];
    return q ? `${Math.round(q[0])} × ${Math.round(q[1])}` : null;
  }, G = C.length === 1 ? $(C[0].name) : null, B = (I) => {
    if (!I) return;
    c(null);
    const q = H2(I);
    q !== t && s(q);
  }, Z = (I) => {
    const q = f.current.getBoundingClientRect(), re = Math.min(h - 1, Math.max(0, Math.floor((I.clientX - q.left - mt / 2) / k))), we = Math.min(p - 1, Math.max(0, Math.floor((I.clientY - q.top - mt / 2) / S)));
    return { col: re, row: we };
  }, U = (I) => {
    if (I.button !== 0) return;
    const q = Z(I), re = I.shiftKey && l ? { col: l.c0, row: l.r0 } : q;
    d.current = re, c({ c0: re.col, r0: re.row, c1: q.col, r1: q.row }), I.currentTarget.setPointerCapture?.(I.pointerId);
  }, ie = (I) => {
    if (!d.current || !I.buttons) return;
    const q = Z(I);
    c({ c0: d.current.col, r0: d.current.row, c1: q.col, r1: q.row });
  }, te = () => {
    d.current = null;
  }, Q = (I, q, re) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${I}`,
        disabled: q <= 1,
        onClick: () => B(re(q - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      q,
      " ",
      I
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${I}`,
        disabled: q >= ha,
        onClick: () => B(re(q + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${oe(e.name)}: ${A.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: O("text-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: oe(e.name) }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        A.length,
        " ",
        A.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ u(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: U,
          onPointerMove: ie,
          onPointerUp: te,
          onPointerCancel: te,
          onKeyDown: (I) => {
            I.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: w + 3, height: N + 3 },
          children: A.map((I) => {
            const q = I.cols * k - mt, re = I.rows * S - mt, we = $(I.name), it = we && q >= we.length * 6 + 8 && re >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": b(I.name),
                "aria-label": we ? `Compartment ${we} mm` : `Compartment ${I.cols} by ${I.rows} ${I.cols * I.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (Re) => {
                  if (Re.key !== "Enter" && Re.key !== " ") return;
                  Re.preventDefault();
                  const Te = { c0: I.col, r0: I.row, c1: I.col + I.cols - 1, r1: I.row + I.rows - 1 };
                  c(Re.shiftKey && l ? { c0: Math.min(l.c0, Te.c0), r0: Math.min(l.r0, Te.r0), c1: Math.max(l.c1, Te.c1), r1: Math.max(l.r1, Te.r1) } : Te);
                },
                className: O(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  b(I.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: mt / 2 + I.col * k + mt / 2,
                  top: mt / 2 + I.row * S + mt / 2,
                  width: q,
                  height: re
                },
                children: it ? we : null
              },
              I.name
            );
          })
        }
      ),
      /* @__PURE__ */ u("span", { className: "text-[11px] leading-3 text-faint", children: "Front" })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !T,
          onClick: () => E && B(K2(a, E)),
          className: O(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            T ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: T ? `Join ${C.length}` : "Join"
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          disabled: !L,
          onClick: () => L && B(Y2(a, L.name)),
          className: O(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            L ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      Q("across", h, (I) => X2(a, I)),
      Q("deep", p, (I) => Q2(a, I))
    ] }),
    G ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      G,
      " mm inside"
    ] }) : null,
    E ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const lh = he.out, ch = 2.5, zi = 20, tk = 10;
function nk({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = V(0), [o, s] = V("idle"), a = R("idle"), l = R(!1), c = R(0), d = R(0), f = R(0), h = R(null), p = R(e);
  p.current = e;
  const m = pe((k) => {
    a.current = k, s(k);
  }, []), x = pe(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), v = pe(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), _t("press"), f.current)) return;
      d.current = performance.now();
      const S = (A) => {
        const E = Math.max(0, Math.min(64, A - d.current));
        if (d.current = A, c.current += l.current ? E : -E * ch, c.current >= t) {
          f.current = 0, c.current = t, l.current = !1, h.current = null, r(zi), m("committed"), p.current();
          return;
        }
        if (c.current <= 0 && !l.current) {
          f.current = 0, c.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(zi, Math.floor(c.current / t * zi));
        r((T) => T === C ? T : C), f.current = requestAnimationFrame(S);
      };
      f.current = requestAnimationFrame(S);
    },
    [n, t, m]
  ), w = pe(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return z(() => {
    const k = () => w(), S = () => {
      document.hidden && w();
    };
    return window.addEventListener("blur", k), document.addEventListener("visibilitychange", S), () => {
      window.removeEventListener("blur", k), document.removeEventListener("visibilitychange", S), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [w]), { bind: {
    onPointerDown: (k) => {
      k.pointerType === "mouse" && k.button !== 0 || (k.currentTarget.setPointerCapture?.(k.pointerId), v({ x: k.clientX, y: k.clientY }));
    },
    onPointerMove: (k) => {
      const S = h.current;
      a.current !== "holding" || !S || Math.hypot(k.clientX - S.x, k.clientY - S.y) > tk && w();
    },
    onPointerUp: w,
    onPointerCancel: w,
    onPointerLeave: w,
    onKeyDown: (k) => {
      if (k.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (k.preventDefault(), x());
        return;
      }
      k.repeat || (k.key === " " || k.key === "Enter") && (k.preventDefault(), v());
    },
    onKeyUp: (k) => {
      (k.key === " " || k.key === "Enter") && w();
    },
    onBlur: w,
    onClick: (k) => k.preventDefault(),
    onContextMenu: (k) => k.preventDefault()
  }, phase: o, progress: i / zi, reset: x };
}
function ik({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = nk({ onConfirm: i, holdMs: n, disabled: o }), d = xe(), f = nt(), h = l === "committed", p = Math.round(n / 100) / 10, m = Zd(0), x = O1(m, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  return z(() => {
    if (!h) return;
    const v = setTimeout(c, 1600);
    return () => clearTimeout(v);
  }, [h, c]), z(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = rs(m, 1, { duration: X.tick, ease: "linear" });
      return () => N.stop();
    }
    const v = m.get();
    if (l === "holding") {
      const N = rs(m, 1, { duration: n * (1 - v) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const w = rs(m, 0, { duration: n * v / ch / 1e3, ease: lh });
    return () => w.stop();
  }, [l, n, d, m]), /* @__PURE__ */ g(
    ge,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Pc, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          Y.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Pc, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ g("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function Pc({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: X.settle, ease: lh };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      Y.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ g(
      Y.span,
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
const rk = he.out;
function sk({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = R(null), a = R(null);
  return z(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    Y.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: X.settle, ease: rk },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ g("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(ge, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(ik, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(ge, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function n3({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = V(null);
  if (e.length === 0) return null;
  const a = t?.name ?? (n ? "Not saved" : "Defaults"), l = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((c) => ({
      label: c.name,
      checked: t?.name === c.name,
      title: c.dropped.length ? `Saved with ${c.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(c)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => s(t.name) }] : []
  ];
  return /* @__PURE__ */ g(K, { children: [
    o ? /* @__PURE__ */ u(
      sk,
      {
        title: `Delete ${o}?`,
        onCancel: () => s(null),
        onConfirm: () => {
          r(o), s(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ u(
      Dr,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(K, { children: [
          /* @__PURE__ */ u("span", { className: O("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(H, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function ok({ variants: e, onSave: t, onDone: n }) {
  const i = R(null), [r, o] = V(""), [s, a] = V(!1), [l, c] = V(null), d = r.trim(), f = e.some((p) => p.name === d);
  z(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!d || s)) {
      a(!0), c(null);
      try {
        await t(d), n();
      } catch (m) {
        c(m instanceof Error ? m.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ g("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (p) => {
    h(p);
  }, children: [
    /* @__PURE__ */ u("label", { htmlFor: "variant-name", className: "text-caption text-accent-ink", children: "Save these values as" }),
    /* @__PURE__ */ g("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "input",
        {
          id: "variant-name",
          autoFocus: !0,
          value: r,
          maxLength: 40,
          placeholder: "0.6 nozzle, Large, PETG",
          onChange: (p) => o(p.target.value),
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
          "aria-disabled": s || void 0,
          "aria-busy": s || void 0,
          className: "text-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40",
          children: s ? "Saving" : f ? "Replace" : "Save"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex items-start gap-2", children: [
      /* @__PURE__ */ u("p", { role: "status", className: O("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "text-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function ak(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -dh(e));
  return { lo: Rn(Math.floor(n / r) * r, r), hi: Rn(Math.ceil(i / r) * r, r), step: r };
}
function uh(e, t) {
  const n = ak(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function dh(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Rn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const lk = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function mr(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : lk.has(e.kind);
}
const ps = 200;
function ck(e, t) {
  const n = {};
  for (const i of e) {
    if (!mr(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function i3(e, t, n, i) {
  const r = e.filter(mr), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const uk = /wall|thickness|lip|rim|shell/;
function dk(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = uh(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (uk.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = Rn(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Rn(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const Ec = "More";
function fk(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Ec, [...t.get(Ec) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const ao = he.out, Dc = "mm", Lc = 4, hk = 60, Rc = 6;
function pk(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function xn(e, t, n) {
  return String(t ? Math.round(e) : Rn(e, n));
}
function mk(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function gk({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function xk({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = xe(), s = nt();
  return /* @__PURE__ */ g("div", { className: "border-t border-line-soft last:border-b", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        "aria-expanded": t,
        "aria-controls": s,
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
    /* @__PURE__ */ u(Oe, { initial: !1, children: t ? /* @__PURE__ */ u(
      Y.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches(".param-slider[aria-describedby]") && document.getElementById(s)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : X.settle, ease: ao },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function zn({ param: e, onReset: t }) {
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
function yk({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  unit: a,
  invalid: l,
  holeCount: c,
  onSizeHighlight: d,
  onValue: f
}) {
  const h = t.kind === "int", p = uh(t, h), m = Math.min(p.lo, n), x = Math.max(p.hi, n), v = h ? 1 : Math.min(p.step, 10 ** -dh(n)), [w, N] = V(() => xn(n, h, v)), k = R(!1);
  if (!k.current) {
    const j = xn(n, h, v);
    j !== w && N(j);
  }
  const S = xe(), A = Ce(
    () => dk(t, r, o, s),
    [t, r, o, s]
  ), E = $2({
    value: n,
    onValueChange: f,
    min: m,
    max: x,
    step: v,
    detents: A,
    pull: (x - m) * 0.045
  }), [C, T] = V(null), [L, b] = V(0);
  z(() => {
    if (!C) return;
    b(C.end === "max" ? 3 : -3);
    const j = setTimeout(() => b(0), S ? 0 : X.tick * 1e3), ne = setTimeout(() => T(null), 1200);
    return () => {
      clearTimeout(j), clearTimeout(ne);
    };
  }, [C, S]);
  const $ = (j) => T({ end: j }), G = (j) => {
    if (h) {
      f(Math.round(Number(j.target.value)));
      return;
    }
    E.onChange(j);
  }, B = R(!1), Z = R(!1), U = (j) => {
    j.button === 0 && (B.current = !0, Z.current = !1);
  }, ie = (j) => {
    if (!B.current) return;
    const ne = j.currentTarget.getBoundingClientRect(), ke = j.clientX > ne.right + Rc ? "max" : j.clientX < ne.left - Rc ? "min" : null;
    if (!ke) {
      Z.current = !1;
      return;
    }
    Z.current || (ke === "max" && n >= x ? (Z.current = !0, $("max")) : ke === "min" && n <= m && (Z.current = !0, $("min")));
  }, te = () => {
    B.current = !1, Z.current = !1;
  }, Q = (j) => {
    const ne = j.key === "ArrowRight" || j.key === "ArrowUp" || j.key === "PageUp", ke = j.key === "ArrowLeft" || j.key === "ArrowDown" || j.key === "PageDown";
    ne && n >= x ? $("max") : ke && n <= m && $("min"), E.onKeyDown(j);
  }, I = () => {
    k.current = !1;
    const j = Number(w), ne = h ? Math.round(j) : j;
    if (w.trim() === "" || !Number.isFinite(j) || ne === n) {
      N(xn(n, h, v));
      return;
    }
    f(ne);
  }, q = (j, ne, ke) => {
    const P = h ? Math.round(j + ne * ke) : Rn(j + ne * ke, ke);
    return P !== n && f(P), P;
  }, re = R(null), we = R(0), it = (j) => {
    j.button === 0 && (re.current = { x: j.clientX, from: n, step: v, scrubbing: !1 });
  }, Re = (j) => {
    const ne = re.current;
    if (!ne) return;
    const ke = j.clientX - ne.x;
    if (!ne.scrubbing) {
      if (Math.abs(ke) < Lc) return;
      ne.scrubbing = !0, j.currentTarget.setPointerCapture?.(j.pointerId);
    }
    const P = n;
    if (q(ne.from, Math.round(ke / Lc), ne.step) === P) return;
    const le = Date.now();
    le - we.current >= hk && (we.current = le, _t("tick"));
  }, Te = (j) => {
    const ne = re.current;
    re.current = null, ne?.scrubbing && j.currentTarget.hasPointerCapture?.(j.pointerId) && j.currentTarget.releasePointerCapture(j.pointerId);
  }, me = c ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex flex-col gap-1 px-3.5",
      onFocus: () => d?.("focus", t.name),
      onBlur: (j) => {
        j.currentTarget.contains(j.relatedTarget) || d?.("focus");
      },
      onPointerEnter: (j) => {
        j.pointerType !== "touch" && d?.("hover", t.name);
      },
      onPointerLeave: (j) => {
        j.pointerType !== "touch" && d?.("hover");
      },
      children: [
        me && /* @__PURE__ */ g("span", { className: "sr-only", id: me, children: [
          "Sizes ",
          c === 1 ? "one through hole" : `${c} through holes`,
          "."
        ] }),
        /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ u(
            "label",
            {
              htmlFor: e,
              title: t.description,
              className: O("text-label min-w-0 truncate", l ? "text-fail" : i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
              children: oe(t.name)
            }
          ),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            E.activeLabel && n !== t.default ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: E.activeLabel }) : null,
            i ? /* @__PURE__ */ g(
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
                value: w,
                onChange: (j) => {
                  k.current = !0, N(j.target.value);
                },
                onBlur: I,
                onPointerDown: it,
                onPointerMove: Re,
                onPointerUp: Te,
                onPointerCancel: Te,
                onKeyDown: (j) => {
                  if (j.key === "Enter" && I(), j.key === "Escape") {
                    const ne = re.current;
                    re.current = null, k.current = !1, ne?.scrubbing ? f(ne.from) : N(xn(n, h, v));
                  }
                  (j.key === "ArrowUp" || j.key === "ArrowDown") && (j.preventDefault(), q(n, (j.key === "ArrowUp" ? 1 : -1) * (j.shiftKey ? 10 : 1), v));
                },
                "aria-describedby": a ? `${e}-unit` : me,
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
        /* @__PURE__ */ g(
          Y.div,
          {
            className: "relative",
            animate: { x: L },
            transition: { duration: S ? 0 : X.tick, ease: ao },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": me,
                  min: m,
                  max: x,
                  step: v,
                  value: n,
                  onChange: G,
                  onKeyDown: Q,
                  onPointerDown: U,
                  onPointerMove: ie,
                  onPointerUp: te,
                  onPointerCancel: te,
                  onLostPointerCapture: te,
                  "aria-label": oe(t.name),
                  "aria-invalid": l,
                  "aria-valuetext": a ? `${n} ${a}` : `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": x === m ? 0 : (n - m) / (x - m) }
                }
              ),
              /* @__PURE__ */ u(B2, { detents: E.detents, min: m, max: x, activeDetent: E.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(Oe, { children: C ? /* @__PURE__ */ u(
          Y.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: S ? 0 : X.settle, ease: ao },
            className: "text-caption text-accent-ink",
            children: C.end === "max" ? `${xn(x, h, v)} ${a ?? Dc} · widest this will go` : `${xn(m, h, v)} ${a ?? Dc} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function Vc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-3.5 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
        children: oe(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(zn, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": oe(t.name),
        onClick: () => r(!n),
        className: O(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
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
function Fc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = R(n);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(zn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > ps * 0.8 ? /* @__PURE__ */ g("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        ps
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: ps,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: O(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Ic({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), c = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
          children: oe(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(zn, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(W2, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${a.length}, minmax(0, 1fr))` },
        children: a.map((d, f) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": d === n,
            onClick: () => r(d),
            className: O(
              "truncate px-2 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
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
const Oc = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function $c({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Oc.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(zn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Oc.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: O(
            "size-5 shrink-0 rounded-control border border-line transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            a.hex === o && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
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
            "relative size-5 shrink-0 cursor-pointer overflow-hidden rounded-control border border-line focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            !s && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          style: {
            background: s ? "conic-gradient(#e53935, #fdd835, #43a047, #1e88e5, #8e24aa, #e53935)" : o
          },
          children: /* @__PURE__ */ u(
            "input",
            {
              id: e,
              type: "color",
              value: o,
              onChange: (a) => r(a.target.value),
              "aria-label": `${oe(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function Bc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, c] = V(null), d = r?.kept ?? [], f = R(o);
  f.current = o;
  const h = R(!0);
  z(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (x) => {
    const v = x.target.files?.[0];
    if (x.target.value = "", !(!v || !r)) {
      a(!0), c(null);
      try {
        const w = await r.onAdd(v);
        h.current && f.current(w);
      } catch (w) {
        h.current && c(`${v.name} was not added: ${w instanceof Error ? w.message : String(w)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(zn, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: O("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "text-ink"), children: oe(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": oe(x.name),
          title: oe(x.name),
          onClick: () => {
            c(null), o(x.name);
          },
          className: O(
            m,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            x.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ u("img", { src: x.picture, alt: "", className: "size-full object-contain", draggable: !1 })
        },
        x.name
      )),
      r ? /* @__PURE__ */ g(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: O(
            m,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ u(H, { name: "plus" }),
            /* @__PURE__ */ u(
              "input",
              {
                id: e,
                type: "file",
                accept: ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg",
                disabled: s,
                onChange: (x) => {
                  p(x);
                },
                "aria-label": `${oe(t.name)}, add a logo or drawing`,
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
const bk = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function r3({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  measurements: r,
  nozzle: o,
  values: s,
  onChange: a,
  onHold: l,
  onApply: c,
  stats: d,
  error: f,
  note: h,
  artwork: p,
  onSuggestColors: m,
  variants: x = [],
  onSaveVariant: v,
  fonts: w
}) {
  const N = R(l);
  N.current = l;
  const k = Ce(() => i.filter(mr), [i]), S = Ce(() => i.filter((P) => !mr(P)), [i]), { lead: A, folds: E } = Ce(() => fk(k), [k]), C = A.filter((P) => P.kind === "bool"), T = A.filter((P) => P.kind === "int" || P.kind === "float"), L = [
    ...A.filter((P) => P.kind === "layout"),
    ...A.filter((P) => P.kind === "artwork"),
    ...A.filter((P) => P.kind === "str"),
    ...A.filter((P) => P.kind === "choice")
  ], b = A.filter((P) => P.kind === "color"), [$, G] = V({}), B = (P) => $[P] ?? A.length === 0, Z = k.find((P) => P.kind === "str" && P.name === "text") ?? k.find((P) => P.kind === "str"), U = Z ? String(s[Z.name] ?? Z.default) : "", ie = Ce(() => ck(i, s), [i, s]), te = Object.keys(ie).length, Q = i.every((P) => !(P.name in ie) || P.kind === "int" || P.kind === "float"), [I, q] = V(!1), re = I ? null : h, we = R(null), it = pe((P) => {
    if (P)
      return () => {
        P.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && we.current?.textContent && we.current.focus();
        });
      };
  }, []);
  I && te === 0 && q(!1);
  const Re = nt(), Te = R(void 0);
  st(() => {
    if (!t || Te.current === t) return;
    const P = E.find((le) => le.params.some((_e) => _e.name === t.param));
    if (P && !B(P.name)) {
      G((le) => ({ ...le, [P.name]: !0 }));
      return;
    }
    Te.current = t;
    const ee = document.getElementById(Re + t.param);
    ee?.focus({ preventScroll: !0 }), ee?.scrollIntoView?.({ block: "nearest" });
  }, [t, E, $, Re]);
  const me = (P, ee) => {
    a({ ...s, [P]: ee });
  }, j = d?.size_mm ? [d.size_mm[0], d.size_mm[1]] : null, ne = (P, ee) => {
    const le = String(s[P.name] ?? P.default);
    return /* @__PURE__ */ u(
      ek,
      {
        param: P,
        value: le,
        dirty: ee,
        footprint: j,
        sizes: d?.compartments?.find((_e) => _e.layout === le)?.cells ?? null,
        reset: ee ? /* @__PURE__ */ u(zn, { param: P, onReset: () => me(P.name, P.default) }) : null,
        onValue: (_e) => me(P.name, _e)
      },
      P.name
    );
  }, ke = (P) => {
    const ee = { id: `${Re}${P.name}`, param: P, dirty: P.name in ie }, le = s[P.name] ?? P.default;
    if (P.kind === "bool") return /* @__PURE__ */ u(Vc, { ...ee, value: le, onValue: (Ne) => me(P.name, Ne) }, P.name);
    if (P.kind === "int" || P.kind === "float") {
      const Ne = e?.filter((Ft) => Ft.param === P.name).length;
      return /* @__PURE__ */ u(
        yk,
        {
          ...ee,
          holeCount: Ne,
          onSizeHighlight: Ne ? n : void 0,
          value: le,
          measurements: r,
          nozzle: o,
          onValue: (Ft) => me(P.name, Ft)
        },
        P.name
      );
    }
    if (P.kind === "choice")
      return /* @__PURE__ */ u(Ic, { ...ee, value: String(le), onValue: (Ne) => me(P.name, Ne), fonts: w, sample: U }, P.name);
    if (P.kind === "artwork")
      return /* @__PURE__ */ u(Bc, { ...ee, value: String(le), source: p, onValue: (Ne) => me(P.name, Ne) }, P.name);
    if (P.kind === "layout") return ne(P, ee.dirty);
    const _e = P.kind === "str" ? Fc : $c;
    return /* @__PURE__ */ u(_e, { ...ee, value: String(le), onValue: (Ne) => me(P.name, Ne) }, P.name);
  };
  return k.length === 0 && !m ? null : /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    f ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "text-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u(H, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: f }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ g(
      "div",
      {
        className: "flex flex-col gap-2 py-2.5 empty:hidden",
        onPointerDown: (P) => {
          const ee = P.target;
          if (!l || P.button || !(ee instanceof HTMLInputElement) || ee.type !== "range" && !["numeric", "decimal"].includes(ee.inputMode)) return;
          l(!0);
          const le = ["pointerup", "pointercancel", "blur"], _e = () => {
            for (const Ne of le) window.removeEventListener(Ne, _e);
            N.current?.(!1);
          };
          for (const Ne of le) window.addEventListener(Ne, _e);
        },
        children: [
          S.length > 0 ? /* @__PURE__ */ g(K, { children: [
            /* @__PURE__ */ u(gk, { children: "Set by the plan" }),
            /* @__PURE__ */ u("dl", { className: "flex flex-col", children: S.map((P) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: P.description, children: [
              /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
              /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: oe(P.name) }),
              /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(s[P.name] ?? P.default) })
            ] }, P.name)) })
          ] }) : null,
          L.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-1", children: L.map((P) => {
            const ee = {
              id: `${Re}${P.name}`,
              param: P,
              value: String(s[P.name] ?? P.default),
              dirty: P.name in ie,
              onValue: (le) => me(P.name, le)
            };
            return P.kind === "artwork" ? /* @__PURE__ */ u(Bc, { ...ee, source: p }, P.name) : P.kind === "layout" ? ne(P, ee.dirty) : P.kind === "str" ? /* @__PURE__ */ u(Fc, { ...ee }, P.name) : /* @__PURE__ */ u(Ic, { ...ee, fonts: w, sample: U }, P.name);
          }) }) : null,
          b.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-1", children: b.map((P) => /* @__PURE__ */ u(
            $c,
            {
              id: `${Re}${P.name}`,
              param: P,
              value: String(s[P.name] ?? P.default),
              dirty: P.name in ie,
              onValue: (ee) => me(P.name, ee)
            },
            P.name
          )) }) : null,
          C.length + T.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            C.map((P) => /* @__PURE__ */ u(
              Vc,
              {
                id: `${Re}${P.name}`,
                param: P,
                value: s[P.name] ?? P.default,
                dirty: P.name in ie,
                onValue: (ee) => me(P.name, ee)
              },
              P.name
            )),
            T.map(ke)
          ] }) : null,
          E.length > 0 ? /* @__PURE__ */ u("div", { className: O("-mb-2.5", A.length > 0 || S.length > 0 ? "mt-1" : "-mt-2.5"), children: E.map((P) => /* @__PURE__ */ u(
            xk,
            {
              fold: P,
              open: B(P.name),
              changed: P.params.some((ee) => ee.name in ie),
              onToggle: () => G((ee) => ({ ...ee, [P.name]: !B(P.name) })),
              children: P.params.map(ke)
            },
            P.name
          )) }) : null
        ]
      }
    ),
    /* @__PURE__ */ u(
      "p",
      {
        ref: we,
        tabIndex: -1,
        role: "status",
        className: re ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: re
      }
    ),
    te > 0 && I && v ? /* @__PURE__ */ u("div", { ref: it, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      ok,
      {
        variants: x,
        onSave: v,
        onDone: () => q(!1)
      }
    ) }) : te > 0 ? /* @__PURE__ */ g("div", { ref: it, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-[22px] items-center gap-2", children: [
        /* @__PURE__ */ g("span", { className: "text-label flex-1 whitespace-nowrap text-ink-soft", children: [
          te,
          " unsaved ",
          Q ? te === 1 ? "size" : "sizes" : te === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => a({}),
            className: "text-label shrink-0 rounded-control text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ g("div", { className: "flex gap-1.5 [&_button]:h-[30px] [&_button]:px-1 [&_button]:text-xs", children: [
        /* @__PURE__ */ u("span", { className: "flex min-w-0 flex-1 [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
          O2,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => c(ie)
          }
        ) }),
        v ? /* @__PURE__ */ u(
          ge,
          {
            title: "Keep these values under a name, and switch between them at the top of this panel.",
            onClick: () => q(!0),
            className: "min-w-0 flex-1 text-ink",
            children: "Save as variant"
          }
        ) : null
      ] })
    ] }) : null,
    m ? /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        title: "Writes the request in the chat for you to send",
        onClick: () => m(i.some((P) => P.kind === "color")),
        className: "text-label chrome flex h-9 items-center gap-2 border-t border-line-soft px-3.5 text-left font-normal text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u(H, { name: "chat" }),
          i.some((P) => P.kind === "color") ? "Suggest other colors" : "Suggest colors"
        ]
      }
    ) : null
  ] });
}
function s3({ stats: e, building: t, onChooseJoint: n }) {
  if (!e?.size_mm) return null;
  const i = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ g("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(zc, { label: "Finished", size: e.finished_bbox }) : null,
    /* @__PURE__ */ u(zc, { label: e.finished_bbox ? "With fins" : void 0, size: e.size_mm, fading: t }),
    i ? /* @__PURE__ */ g("span", { className: "text-caption", children: [
      "Prints in ",
      i,
      " pieces",
      e.joint ? `, ${bk[e.joint]}` : null
    ] }) : null,
    i && e.joint && n ? /* @__PURE__ */ u(ge, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: n, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ g("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        mk(e.meshes)
      ] })
    ) : null
  ] });
}
function zc({ label: e, size: t, fading: n }) {
  return /* @__PURE__ */ g("span", { className: O("text-caption transition-opacity", n && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: pk(t) })
  ] });
}
const fh = fo(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = V(null), f = pe(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return st(f, [f]), z(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : ru(
    /* @__PURE__ */ u(
      "div",
      {
        ref: l,
        style: { position: "fixed", left: c?.left ?? 0, bottom: c?.bottom ?? 0, width: n },
        className: o,
        ...a,
        children: s
      }
    ),
    document.body
  );
}), hh = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function vk(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const ph = "nurb.exportFormat";
function wk() {
  try {
    const e = localStorage.getItem(ph);
    if (hh.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function o3({ ref: e, partId: t, export: n, status: i, revision: r, runId: o, openIn: s }) {
  const [a, l] = V(wk), [c, d] = V(!1), [f, h] = V(null), [p, m] = V(null), x = R(null), v = R(null), w = R(null), N = R(null), k = R(0);
  Dh(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => w.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const S = R({ partId: t, revision: r, runId: o });
  z(() => {
    const T = S.current;
    T.partId === t && Object.is(T.revision, r) && Object.is(T.runId, o) || (S.current = { partId: t, revision: r, runId: o }, k.current += 1, h(null), m(null));
  }, [t, r, o]), z(() => {
    if (!c) return;
    const T = (b) => {
      const $ = b.target;
      x.current?.contains($) || N.current?.contains($) || d(!1);
    }, L = (b) => {
      if (b.key === "Escape") {
        d(!1), v.current?.focus();
        return;
      }
      if (b.key !== "ArrowDown" && b.key !== "ArrowUp") return;
      const $ = Array.from(w.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if ($.length === 0) return;
      b.preventDefault();
      const G = b.key === "ArrowDown" ? 1 : -1, B = $.indexOf(document.activeElement), Z = B === -1 ? G === 1 ? 0 : $.length - 1 : (B + G + $.length) % $.length;
      $[Z].focus();
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", L), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", L);
    };
  }, [c]);
  const A = async (T, L) => {
    const b = ++k.current;
    h(T), m(null);
    try {
      await L(), b === k.current && d(!1);
    } catch ($) {
      if (b !== k.current) return;
      m($ instanceof Error ? $.message : "The export did not finish."), d(!0);
    } finally {
      b === k.current && h(null);
    }
  }, E = (T) => A(T, () => n(T)), C = (T) => {
    l(T);
    try {
      localStorage.setItem(ph, T);
    } catch {
    }
    E(T);
  };
  return /* @__PURE__ */ g("div", { ref: x, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          disabled: f !== null,
          onClick: () => {
            E(a);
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
          ref: v,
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
    c ? /* @__PURE__ */ g(
      fh,
      {
        ref: N,
        anchor: v,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: li(r) }) : null
          ] }),
          p ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: w,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                hh.map((T) => {
                  const L = f === T.format, b = a === T.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": b || void 0,
                      onClick: () => C(T.format),
                      className: O(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        b && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "text-label text-ink", children: T.format.toUpperCase() }),
                          b ? /* @__PURE__ */ u(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          L ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
                s ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: f !== null,
                    onClick: () => {
                      A("slicer", s.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ g("span", { className: "text-label text-ink", children: [
                          "Open in ",
                          s.name
                        ] }),
                        f === "slicer" ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null,
                /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: f !== null,
                    onClick: () => {
                      E("gif");
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ u("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        f === "gif" ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
          i ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: vk(i) }) }) : null
        ]
      }
    ) : null
  ] });
}
function a3({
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
  const c = R(null);
  return z(() => {
    const d = (h) => {
      const p = h.target;
      c.current?.contains(p) || a.current?.contains(p) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ g(
    fh,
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
        /* @__PURE__ */ g("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: e ? "Whole project" : "This part" })
        ] }),
        t.map((d) => {
          const f = d.name === n;
          return /* @__PURE__ */ g(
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
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
            ]
          }
        ),
        s ? /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: s,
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
function Vr({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ g(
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
const lo = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", yn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ji = "text-caption text-muted";
function l3({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = V("catalog"), [c, d] = V(""), [f, h] = V(null), [p, m] = V(""), [x, v] = V("256"), [w, N] = V("256"), [k, S] = V("256"), [A, E] = V(""), [C, T] = V(""), [L, b] = V(null);
  z(() => {
    const U = (ie) => {
      ie.key === "Escape" && s();
    };
    return window.addEventListener("keydown", U), () => window.removeEventListener("keydown", U);
  }, [s]);
  const $ = Ce(() => {
    const U = c.trim().toLowerCase(), ie = U ? e.filter(
      (I) => I.label.toLowerCase().includes(U) || I.brand.toLowerCase().includes(U) || lo(I.bed).toLowerCase().includes(U)
    ) : e, te = [], Q = /* @__PURE__ */ new Map();
    for (const I of ie)
      Q.has(I.brand) || (Q.set(I.brand, []), te.push(I.brand)), Q.get(I.brand).push(I);
    return te.map((I) => ({ brand: I, rows: Q.get(I) }));
  }, [e, c]), G = (U) => {
    U && !p.trim() && m(U.trim()), b(null), l("custom");
  }, B = () => {
    if (!o) return;
    const U = p.trim();
    if (!U) {
      b("Give this printer a name.");
      return;
    }
    const ie = [Number(x), Number(w), Number(k)];
    if (ie.some((te) => !Number.isFinite(te) || te < 10 || te > 2e3)) {
      b("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    b(null), o({
      label: U,
      bed: [ie[0], ie[1], ie[2]],
      ...A.trim() ? { slicer: A.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, Z = L || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (U) => U.target === U.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Vr,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(vi, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ u(
                  Zs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (U) => {
                      b(null), l(U);
                    },
                    className: "shrink-0"
                  }
                ) : null
              ] }),
              a === "catalog" ? /* @__PURE__ */ g("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: c,
                    onChange: (U) => d(U.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(K, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: $.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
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
              ] }) : $.map((U) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: U.brand }),
                U.rows.map((ie) => {
                  const te = f === ie.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": te,
                      onClick: () => h(ie.name),
                      className: O(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        te ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: te ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ie.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: lo(ie.bed) })
                      ]
                    },
                    ie.name
                  );
                })
              ] }, U.brand)) }),
              Z ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: Z }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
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
                /* @__PURE__ */ u(ge, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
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
            ] }) : /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-1 flex-col",
                onSubmit: (U) => {
                  U.preventDefault(), B();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ji, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: yn,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (U) => m(U.target.value),
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ji, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-x",
                              inputMode: "decimal",
                              className: `${yn} font-mono tabular-nums`,
                              value: x,
                              onChange: (U) => v(U.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-y",
                              inputMode: "decimal",
                              className: `${yn} font-mono tabular-nums`,
                              value: w,
                              onChange: (U) => N(U.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "bed-z",
                              inputMode: "decimal",
                              className: `${yn} font-mono tabular-nums`,
                              value: k,
                              onChange: (U) => S(U.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    t && t.length > 0 ? /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ji, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: yn,
                          value: C,
                          onChange: (U) => T(U.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((U) => /* @__PURE__ */ u("option", { value: U.name, children: U.label }, U.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ji, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "slicer-profile",
                          className: yn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: A,
                          onChange: (U) => E(U.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  Z ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: Z }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(ge, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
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
const Qt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Gn = "text-caption text-muted";
function c3({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = V(l), [f, h] = V(e.nozzle), [p, m] = V(String(e.bed[0] ?? 256)), [x, v] = V(String(e.bed[1] ?? 256)), [w, N] = V(String(e.bed[2] ?? 256)), [k, S] = V(e.slicer ?? ""), [A, E] = V(e.slicer_app ?? ""), [C, T] = V(null), [L, b] = V(l);
  z(() => {
    const B = (Z) => {
      Z.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const $ = () => {
    const B = c.trim();
    if (!B) {
      T("Give this printer a name.");
      return;
    }
    const Z = [Number(p), Number(x), Number(w)];
    if (Z.some((U) => !Number.isFinite(U) || U < 10 || U > 2e3)) {
      T("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    T(null), b(c), o({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [Z[0], Z[1], Z[2]],
      slicer: k.trim(),
      slicer_app: A
    });
  }, G = C || (L === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (B) => B.target === B.currentTarget && a(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              Vr,
              {
                label: "Edit printer",
                inset: 14,
                trailing: /* @__PURE__ */ u(vi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (B) => {
                  B.preventDefault(), $();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: Gn, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: Qt,
                            value: c,
                            maxLength: 80,
                            onChange: (B) => {
                              d(B.target.value), T(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: Gn, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: Qt, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ g("option", { value: B, children: [
                          B,
                          " mm"
                        ] }, B)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ g("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: Gn, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          lo(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-x",
                              inputMode: "decimal",
                              className: `${Qt} font-mono tabular-nums`,
                              value: p,
                              onChange: (B) => m(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-y",
                              inputMode: "decimal",
                              className: `${Qt} font-mono tabular-nums`,
                              value: x,
                              onChange: (B) => v(B.target.value)
                            }
                          )
                        ] }),
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ u(
                            "input",
                            {
                              name: "edit-bed-z",
                              inputMode: "decimal",
                              className: `${Qt} font-mono tabular-nums`,
                              value: w,
                              onChange: (B) => N(B.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Gn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: Qt,
                          value: A,
                          onChange: (B) => E(B.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((B) => /* @__PURE__ */ u("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Gn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: Qt,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: k,
                          onChange: (B) => S(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  G ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: G }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4", children: [
                    !e.custom && e.customized && s ? /* @__PURE__ */ u(
                      "button",
                      {
                        type: "button",
                        disabled: i,
                        onClick: s,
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
const kk = "" + new URL("nurb-lockup.svg", import.meta.url).href, Nk = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Tk = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Sk = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Ck = "" + new URL("favicon.svg", import.meta.url).href, Mk = "" + new URL("auth-plane.svg", import.meta.url).href, Ak = "" + new URL("ghost-bracket.svg", import.meta.url).href, Pk = "" + new URL("404-squiggle.svg", import.meta.url).href, mh = { lockup: kk, mark: Nk, markOutline: Tk, markSmall: Sk, favicon: Ck, authPlane: Mk, ghostBracket: Ak, squiggle: Pk }, gh = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), qn = 240, _i = 148;
function $t(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function xh({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((b) => b > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((b) => b / o), c = [
    $t(0, 0, 0),
    $t(s, 0, 0),
    $t(s, a, 0),
    $t(0, a, 0),
    $t(0, 0, l),
    $t(s, 0, l),
    $t(s, a, l),
    $t(0, a, l)
  ], d = c.map((b) => b[0]), f = c.map((b) => b[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), x = Math.max(...f), v = Math.min((qn - 60) / (p - h), (_i - 40) / (x - m)), w = qn / 2 - (h + p) / 2 * v, N = _i / 2 - (m + x) / 2 * v, k = (b) => `${(c[b][0] * v + w).toFixed(1)},${(c[b][1] * v + N).toFixed(1)}`, S = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, A = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, E = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, C = qn / 2, T = Math.max(...c.map((b) => b[1])) * v + N + 6, L = (p - h) * v / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${qn} ${_i}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: S }),
    /* @__PURE__ */ u("polygon", { points: A }),
    /* @__PURE__ */ u("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${qn} ${_i}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: T, rx: L, ry: L * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Ek = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Dk = Ek.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function u3({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Dk }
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
const Lk = he.out, Rk = { duration: 0 }, Vk = typeof window > "u" ? z : st;
function Fk({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = R(null), [r, o] = V({ status: "loading", instant: !1 }), s = R(t);
  s.current = t;
  const a = R(n);
  return a.current = n, Vk(() => {
    const l = i.current, c = (m, x) => o((v) => v.status === m && v.instant === x ? v : { status: m, instant: x });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (c("ready", f), s.current?.());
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
function Ik({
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
  className: d
}) {
  const f = xe() === !0, { ref: h, status: p, instant: m } = Fk({ src: e, onReady: l, onError: c }), x = p === "ready", v = f || m, w = v ? Rk : { duration: X.arrive, ease: Lk };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: O("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          Y.img,
          {
            ref: h,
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
              v ? { opacity: x ? 1 : 0, filter: "blur(0px)", scale: 1 } : x ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: w
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(H, { name: "image" }) }) : null
      ]
    }
  );
}
const jc = 3e4;
function Ok(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = V(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + jc - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < jc : !1;
}
function d3({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = J1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = rf(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Ok(c, e.buildingSince), h = Ff(), p = lu(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      onContextMenu: (x) => h.open(x, i ? void 0 : n),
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
                Ik,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(xh, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Dr,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u($k, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ u("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u(H, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "text-caption truncate text-muted normal-case", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : li(e.revision)) })
        ] })
      ]
    }
  );
}
function $k({ name: e, onDone: t }) {
  const [n, i] = V(e), r = R(!1), o = (s) => {
    r.current || (r.current = !0, t(s && s.trim() && s.trim() !== e ? s.trim() : null));
  };
  return /* @__PURE__ */ u(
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
function f3({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Ff(), r = lu(), o = rf(e.builtAt), s = e.pictures.slice(0, 4);
  return /* @__PURE__ */ g("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ g("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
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
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u(H, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(xh, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Dr,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ g("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
        /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function h3({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", style: gh(mh.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "text-caption text-on-stage-muted", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(ge, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(ge, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function p3({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: gh(mh.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function m3({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: O("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "relative flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Bk({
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
function g3({ children: e, className: t }) {
  return /* @__PURE__ */ u(Bk, { className: O("items-center justify-center", t), children: e });
}
const _c = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, zk = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function jk(e, t) {
  return zk.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function x3({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !jk(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${_c.oring}` } : { backgroundColor: _c[i.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ u("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ u("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ g("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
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
function y3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function b3({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ g(K, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function v3() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function _k({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center px-4", t), children: e });
}
function w3({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(_k, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function k3({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: O("flex h-full items-center gap-1 px-3", t), children: e });
}
const Wk = cn(null);
function N3({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  const s = De(Wk);
  return /* @__PURE__ */ g("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Vr,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || s ? /* @__PURE__ */ g("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          s ? /* @__PURE__ */ u(vi, { icon: "sidebar", label: `Fold the chat (${s.keys})`, className: "-mr-2", onClick: s.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function Uk({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function T3({
  count: e,
  unsaved: t = 0,
  variantPicker: n,
  pinned: i,
  params: r,
  notes: o,
  problem: s,
  print: a,
  actions: l,
  printRef: c,
  folded: d = !1,
  onFold: f
}) {
  return /* @__PURE__ */ g(
    "aside",
    {
      "aria-label": "Sizes and printing",
      className: `pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end justify-between gap-4 *:pointer-events-auto ${d ? "absolute inset-y-0 right-0" : ""}`,
      children: [
        d ? /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            "aria-expanded": !1,
            title: "Show the sizes",
            onClick: () => f?.(!1),
            className: "panel chrome flex h-10 shrink-0 items-center gap-2.5 px-3.5 text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { className: "text-label font-semibold", children: "Sizes" }),
              /* @__PURE__ */ u("span", { className: `text-label ${t ? "text-accent-ink" : "font-normal text-muted"}`, children: t ? `${t} unsaved` : e }),
              /* @__PURE__ */ u(H, { name: "chevron-down", className: "text-ink-soft" })
            ]
          }
        ) : null,
        /* @__PURE__ */ g("section", { "aria-label": "Sizes", hidden: d, className: d ? void 0 : "panel flex min-h-0 w-full flex-col overflow-hidden", children: [
          /* @__PURE__ */ u(
            Vr,
            {
              label: "Sizes",
              inset: 14,
              trailing: /* @__PURE__ */ g("span", { className: "flex min-w-0 items-center gap-1", children: [
                n,
                f ? /* @__PURE__ */ u(
                  "button",
                  {
                    type: "button",
                    "aria-expanded": !0,
                    "aria-label": "Fold the sizes",
                    title: "Fold the sizes",
                    onClick: () => f(!0),
                    className: "-mr-2 flex size-7 shrink-0 items-center justify-center rounded-[4px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                    children: /* @__PURE__ */ u(H, { name: "chevron-up" })
                  }
                ) : null
              ] })
            }
          ),
          /* @__PURE__ */ g("div", { className: "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto", children: [
            i && i.length > 0 ? /* @__PURE__ */ g(K, { children: [
              /* @__PURE__ */ u(Uk, { children: "Set by the plan" }),
              /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-1", children: i.map((h) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
                /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: oe(h.name) }),
                /* @__PURE__ */ u("span", { className: "flex-1" }),
                /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: h.value })
              ] }, h.name)) })
            ] }) : null,
            r,
            o
          ] })
        ] }),
        /* @__PURE__ */ g("section", { ref: c, "aria-label": "Print", className: "panel flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden", children: [
          /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto", children: [
            d && s ? /* @__PURE__ */ g("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
              /* @__PURE__ */ u(H, { name: "warning", className: "text-fail" }),
              /* @__PURE__ */ u("span", { className: "text-label min-w-0 flex-1 truncate font-semibold text-ink", children: s.text }),
              /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: s.onShow,
                  className: "text-label rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  children: "Show"
                }
              )
            ] }) : null,
            a
          ] }),
          /* @__PURE__ */ u("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: l })
        ] })
      ]
    }
  );
}
const Hk = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, Gk = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function S3({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = Hk[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: O("shrink-0", Gk[n]), children: /* @__PURE__ */ u(H, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: O("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
function C3({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: O(
        "flex w-full items-start gap-2 border-t border-line-soft px-3.5 py-[9px] text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
        /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ g("span", { className: "text-label font-normal text-ink-soft", children: [
            o,
            " sharp ",
            o === 1 ? "edge" : "edges"
          ] }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "text-label text-accent-ink", children: i ? "Hide" : "Show" })
        ] }),
        i ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
          "The chamfer landed on ",
          t,
          " of ",
          e,
          " edges. ",
          o === 1 ? "This one had" : `These ${o} had`,
          " no room for it, so",
          " ",
          o === 1 ? "it prints" : "they print",
          " sharp.",
          n < o ? ` ${o - n} of them moved with the part afterwards, so the view can't mark ${o - n === 1 ? "it" : "them"}.` : null
        ] }) : null
      ] })
    }
  );
}
const yh = he.out, ms = 3;
function Wc(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function qk({ from: e, to: t }) {
  const [n, i] = [Wc(e), Wc(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function M3({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: o,
  onAsk: s
}) {
  const a = xe();
  return /* @__PURE__ */ u(Oe, { children: e ? /* @__PURE__ */ g(
    Y.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : X.settle, ease: yh },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${li(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            li(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ g("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, ms).map((l) => /* @__PURE__ */ g("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: oe(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: qk(l) })
            ] }, l.name)),
            r.length > ms ? /* @__PURE__ */ g("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - ms,
              " more"
            ] }) : null
          ] }) : null,
          r.length && o || s ? /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && o ? /* @__PURE__ */ u(ge, { variant: "ink", onClick: o, children: "Undo" }) : null,
            s ? /* @__PURE__ */ u(ge, { title: "Writes the request in the chat for you to send", onClick: s, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function A3({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = xe(), o = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ u(Oe, { children: e.length > 0 ? /* @__PURE__ */ g(
    Y.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : X.settle, ease: yh },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: "Fix before printing" }),
          /* @__PURE__ */ u("ul", { className: "-mx-1.5 flex flex-col", children: e.map((s, a) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((l) => l.message === s.message) !== a ? null : /* @__PURE__ */ u("li", { children: /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": s.message === o,
                disabled: !n,
                onClick: () => n?.(s.message === o ? null : a),
                className: O(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  s.message === o && "bg-fail/8"
                ),
                children: s.message.charAt(0).toUpperCase() + s.message.slice(1)
              }
            ) }, `${s.rule}:${s.message}`)
          )) }),
          i ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(ge, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function P3({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const Uc = he.out;
function E3({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(Oe, { children: e ? /* @__PURE__ */ u(Kk, { expected: t ?? null, label: n }, "building") : null });
}
function D3({ children: e, hint: t }) {
  return /* @__PURE__ */ g(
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
function Kk({ expected: e, label: t }) {
  const n = xe(), [i] = V(() => performance.now()), [r, o] = V(0), [s, a] = V(!1);
  return z(() => {
    const l = setInterval(() => o((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ g(
    Y.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: X.settle, ease: Uc, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: X.settle, ease: Uc },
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
        /* @__PURE__ */ u("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: yi(r) }),
        e ? /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ u(
          "span",
          {
            className: "block h-full origin-left bg-accent ease-out",
            style: {
              transform: `scaleX(${s ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: n ? "0ms" : `${Math.max(0.3, e) * 1e3}ms`
            }
          }
        ) }) : null
      ]
    }
  );
}
const bh = he.out, Yk = 3e3;
function L3({ on: e }) {
  const t = xe();
  return /* @__PURE__ */ u(Oe, { children: e ? /* @__PURE__ */ u(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : X.settle, ease: bh },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function R3({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = xe(), o = R(e), [s, a] = V(!1), [l, c] = V(!1);
  z(() => {
    const h = o.current;
    if (o.current = e, c(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), Yk);
    return () => clearTimeout(p);
  }, [e]);
  const d = e ? "working" : s ? "finished" : null, f = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : X.settle, ease: bh }
  };
  return /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ u(Oe, { mode: "popLayout", initial: !1, children: d ? /* @__PURE__ */ u(
    Y.div,
    {
      ...f,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: d === "working" ? /* @__PURE__ */ g(K, { children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ g("span", { className: "shrink-0 font-semibold whitespace-nowrap text-ink", children: [
          e,
          " is working"
        ] }),
        t ? /* @__PURE__ */ u("span", { className: "truncate text-muted max-sm:hidden", children: t }) : null,
        i ? /* @__PURE__ */ g(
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
      ] }) : /* @__PURE__ */ g(K, { children: [
        /* @__PURE__ */ u("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ u("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ u("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    d
  ) : null }) });
}
const Xk = he.out;
function V3({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = xe() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    Y.div,
    {
      ...s,
      transition: { duration: o ? 0 : X.settle, ease: Xk },
      className: O("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ g("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(ge, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(ge, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Hc = he.out;
function Qk(e, t = 900) {
  const [n, i] = V({ direction: null, from: e, changeId: 0, flashing: !1 }), r = R(e), o = R(null);
  return z(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), z(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function F3({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = Qk(e, i), l = xe(), c = t ? t(e) : String(e), [d, f] = V(c);
  z(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : X.settle, ease: Hc }, p = { duration: l ? 0 : X.tick * 2, ease: Hc };
  return /* @__PURE__ */ g(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: O(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          Y.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: O(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Oe, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Oe, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          Y.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: h },
            transition: h,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: o === "up" ? /* @__PURE__ */ u("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ u("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${o}`
        ) : null }) }),
        /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${d}` : d })
      ]
    }
  );
}
const Zk = he.out, Gc = [100, 93, 97, 88, 95, 91];
function Jk(e, t) {
  return t > 1 && e === t - 1 ? 62 : Gc[(e * 7 + 3) % Gc.length];
}
function e5({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = V(!1), o = R(0);
  return z(() => {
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
function I3({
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
  const { showSkeleton: c } = e5({ loading: e, delay: o, minVisible: s }), d = xe(), f = R(null), h = R(null), [p, m] = V(!1), x = r ?? n * i, v = { duration: d ? 0 : X.settle, ease: Zk };
  return z(() => {
    const w = f.current;
    if (!w || typeof ResizeObserver > "u") return;
    const N = () => m(w.scrollHeight - w.clientHeight > 1);
    N();
    const k = new ResizeObserver(N);
    return k.observe(w), h.current && k.observe(h.current), () => k.disconnect();
  }, []), /* @__PURE__ */ g(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: x },
      className: O("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          Y.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: v,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(Oe, { initial: !1, children: c ? /* @__PURE__ */ u(
          Y.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: v,
            children: Array.from({ length: n }, (w, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${Jk(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const qc = he.out, Kc = 0.35, t5 = 2200;
function O3({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = xe(), l = nt(), [c, d] = V(0), f = e === null;
  z(() => {
    if (!f || a) return;
    const k = performance.now();
    let S = requestAnimationFrame(function A() {
      const E = Kc * (1 - Math.exp(-(performance.now() - k) / t5));
      d((C) => Math.max(C, E)), Kc - E > 2e-3 && (S = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(S);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), v = !f && m >= 1, w = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : X.settle, ease: qc };
  return /* @__PURE__ */ g("div", { className: O("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          Y.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          Y.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: N,
            children: [
              x,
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
        ...w,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (k, S) => /* @__PURE__ */ u(
          Y.span,
          {
            "data-lit": S < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : X.tick, ease: qc }
          },
          S
        )) }) : /* @__PURE__ */ u(
          Y.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: v ? o : f ? r : "" })
  ] });
}
const gs = he.out, Yc = { duration: 0 }, Xc = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function n5({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = V(t), s = e ?? r, a = R(n);
  a.current = n;
  const l = R(i);
  l.current = i;
  const c = pe((m) => {
    o(m), a.current?.(m);
  }, []), d = pe(() => c("folded"), [c]), f = pe(() => c("open"), [c]), h = pe(() => c(s === "open" ? "folded" : "open"), [c, s]), p = pe(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: s,
    open: s === "open",
    folded: s === "folded",
    dismissed: s === "dismissed",
    fold: d,
    expand: f,
    toggle: h,
    dismiss: p
  };
}
function $3({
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
  dismissLabel: d = "Dismiss notice",
  className: f
}) {
  const h = xe() === !0, p = nt(), m = `${p}-body`, x = `${p}-title`, { state: v, open: w, dismissed: N, toggle: k, fold: S, dismiss: A } = n5({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), E = !!(t || n || i), C = { duration: h ? 0 : X.settle, ease: gs };
  return /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u(
      Y.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: N ? 0 : "auto", opacity: N ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ g(
          "div",
          {
            role: "region",
            "aria-labelledby": x,
            className: O("rounded-[12px] border", Xc[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex shrink-0", Xc[r].mark), children: /* @__PURE__ */ u(H, { name: r === "neutral" ? "box" : "warning" }) }),
                E ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: k,
                    onKeyDown: (T) => {
                      T.key !== "Escape" || !w || (T.stopPropagation(), S());
                    },
                    "aria-expanded": w,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        Y.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: w ? 180 : 0 },
                          transition: h ? Yc : { duration: X.tick, ease: gs },
                          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(vi, { icon: "xmark", label: d, onClick: A }) : null
              ] }),
              E ? /* @__PURE__ */ u(
                Y.div,
                {
                  id: m,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: h ? Yc : { height: C, opacity: { duration: X.tick, ease: gs, delay: w ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ g("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: v === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const i5 = he.out, vh = { duration: 0 }, r5 = { duration: X.coast, ease: "linear", repeat: 1 / 0 };
function B3({ linger: e = 2e3 } = {}) {
  const [t, n] = V(null), i = R(0), r = R(null), o = pe(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = pe(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = pe((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = pe(() => {
    o(), n(null);
  }, [o]), c = pe(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = pe(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return z(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function z3({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = xe() === !0, o = s5(e, r ? 0 : X.settle * 1e3), s = !e && o !== null, [a, l] = V(""), c = R(/* @__PURE__ */ new Set()), d = o?.tone ?? "working";
  return z(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    c.current.has(f) || (c.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: O("pointer-events-none flex justify-center", i), children: [
    o ? /* @__PURE__ */ g(
      Y.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: s ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? vh : { duration: X.settle, ease: i5 },
        style: { transformOrigin: "50% 0%" },
        className: O(
          s ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(o5, { tone: d, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: o.title }),
            o.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: O(
                  "block",
                  d === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: o.detail
              }
            ) : null
          ] }),
          t && d !== "working" ? /* @__PURE__ */ u(vi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      o.id
    ) : null,
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function s5(e, t) {
  const [n, i] = V(e);
  return e && e !== n && i(e), z(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function o5({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : /* @__PURE__ */ u(
    Y.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? vh : r5,
      children: /* @__PURE__ */ u(H, { name: "loader" })
    }
  );
}
const a5 = he.out, Qc = { duration: 0 }, l5 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function j3({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = l5,
  className: r
}) {
  const o = xe() === !0, [s, a] = V(0);
  z(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ g(
    "div",
    {
      className: O(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(Oe, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          Y.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Qc } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Qc : { duration: X.settle, ease: a5 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const wh = he.out, wn = { duration: 0 };
function c5({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function u5({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    Y.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : X.settle, ease: wh }
    }
  ) });
}
function d5() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function f5({ reduced: e }) {
  return /* @__PURE__ */ g(
    Y.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? wn : { duration: X.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const h5 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function _3({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = c5({ steps: e, current: t, failed: n }), l = xe() === !0, [c, d] = V("");
  z(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : X.settle, ease: wh };
  return /* @__PURE__ */ g("div", { className: O("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Oe, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: wn },
              transition: f,
              children: /* @__PURE__ */ u(u5, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: wn },
              transition: f,
              children: /* @__PURE__ */ u(d5, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: wn },
              transition: f,
              children: /* @__PURE__ */ u(f5, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            Y.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: wn },
              transition: wn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: O("text-caption min-w-0 flex-1 truncate transition-colors", h5[h.status]), children: h.label }),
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
    /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": s || n ? "polite" : "off", children: s ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const p5 = he.out, kh = /-?\d*\.?\d+/g, m5 = "12", g5 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function x5(e) {
  const t = e.match(kh);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function y5(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(kh, m5);
    return { key: o, d: l, visible: !x5(l) };
  });
}
function W3({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = g5[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ce(() => y5(s, a), [s, a]), d = xe() ? { duration: 0 } : { duration: X.settle, ease: p5 };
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
      className: o,
      style: { display: "block" },
      children: l.map((f) => /* @__PURE__ */ u(
        Y.path,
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
const Nh = he.out;
function b5({ value: e }) {
  const t = xe() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Oe, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    Y.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : X.tick, ease: Nh },
      children: e
    },
    e
  ) }) });
}
function U3({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = V(0), o = R(!1), s = e.length;
  z(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, _t("scan"));
  }, [s]);
  const a = ia(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: O("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(b5, { value: d }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ g("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(Y.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Oe, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      Y.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: X.settle, ease: Nh },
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
const v5 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function w5(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Zc(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(v5);
  if (!n) return t;
  for (const i of w5(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function k5(e, t) {
  const n = Zc(e), i = Zc(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function N5(e, t) {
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
function T5(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Jc = 12;
function H3({ input: e, className: t }) {
  const [n, i] = V(null), [r, o] = V(!1), s = ia(n !== null), a = T5(e), l = a?.before !== void 0 ? k5(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = N5(a.before ?? "", a.after), f = r ? d : d.slice(0, Jc);
  return /* @__PURE__ */ g("div", { className: O("flex flex-col gap-1.5", t), children: [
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
    /* @__PURE__ */ u(Y.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ g(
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
      !r && d.length > Jc ? /* @__PURE__ */ u(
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
const Th = he.out;
function G3({ active: e, label: t = "Drop the photo here" }) {
  const n = xe() === !0;
  return /* @__PURE__ */ u(Oe, { initial: !1, children: e ? /* @__PURE__ */ u(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : X.tick, ease: Th },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function q3({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = V(0), s = xe() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: O("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Oe, { initial: !1, children: /* @__PURE__ */ u(
    Y.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : X.settle, ease: Th },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function K3(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  $v as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  l3 as AddPrinterDialog,
  U3 as ApprovalCard,
  q5 as AssistantMarkdown,
  Ik as BlurUpImage,
  G5 as BuildCard,
  M3 as BuildFailedBanner,
  ge as Button,
  N3 as ChatPanel,
  $3 as CollapsibleBanner,
  sk as ConfirmDialog,
  q3 as CyclingPlaceholder,
  Q5 as DesignsCard,
  B2 as DetentMarks,
  G3 as DropHint,
  H3 as EditChips,
  c3 as EditPrinterDialog,
  p3 as EmptyProject,
  h3 as EmptyShelf,
  o3 as ExportMenu,
  fh as Floating,
  b3 as FloatingHeader,
  Wk as FoldChatContext,
  x3 as HardwareList,
  _k as HeaderCell,
  v3 as HeaderDivider,
  k3 as HeaderIcons,
  w3 as HeaderStack,
  ik as HoldToConfirm,
  H as Icon,
  vi as IconButton,
  W3 as IconMorph,
  xh as IsoBox,
  z3 as LiveActivity,
  O2 as LoadingButton,
  u3 as Lockup,
  Y5 as MeasurementCard,
  Dr as Menu,
  j3 as NewItemsPill,
  Vr as PanelStrip,
  T3 as ParamRail,
  yk as ParamSlider,
  r3 as ParamsPanel,
  d3 as PartCard,
  s3 as PartSize,
  a3 as PrinterMenu,
  A3 as ProblemsBanner,
  O3 as ProgressBar,
  f3 as ProjectCard,
  S3 as RailDisclosure,
  Zs as SegmentedControl,
  C3 as SharpEdges,
  J5 as SizeCard,
  I3 as SkeletonSwap,
  K5 as SpecCard,
  m3 as Stage,
  E3 as StageBuilding,
  Bk as StageColumn,
  g3 as StageEmpty,
  P3 as StageNotice,
  D3 as StageSize,
  R3 as StageWorking,
  _3 as TaskSteps,
  af as ToolStepCard,
  ay as ToolStepGroup,
  V3 as UpdateCard,
  F3 as ValueFlash,
  n3 as VariantPicker,
  t3 as ViewerIsland,
  L3 as WorkingFrame,
  mr as adjustable,
  Z5 as askedSizes,
  lo as bedLine,
  mh as brand,
  N5 as changedLines,
  Wv as changedSize,
  nf as clock,
  _t as cue,
  i3 as currentVariant,
  dh as decimals,
  k5 as diffDefaults,
  _v as dimensionSource,
  ck as dirtyValues,
  X as duration,
  he as ease,
  yi as elapsedLabel,
  J1 as formatBbox,
  H5 as initials,
  Dn as isDark,
  Zc as keywordDefaults,
  e3 as motionUnit,
  K3 as photoDescription,
  uh as rangeFor,
  O5 as readSoundPrefs,
  yp as readThemeChoice,
  rf as relativeTime,
  li as rev,
  $5 as setSoundEnabled,
  B5 as setSoundVolume,
  z5 as setThemeChoice,
  X5 as settledDesigns,
  ak as sliderRange,
  T5 as sourceEdit,
  U5 as stackLabel,
  j5 as startTheme,
  Rn as tidy,
  y3 as totalHardware,
  F2 as useAsyncAction,
  ia as useAutoHeight,
  Fk as useBlurUpImage,
  n5 as useCollapsibleBanner,
  Ff as useContextMenu,
  _5 as useCopyToClipboard,
  nk as useHoldToConfirm,
  lu as useIsDark,
  B3 as useLiveActivity,
  e5 as useSkeletonSwap,
  $2 as useSliderDetents,
  c5 as useTaskSteps,
  Qk as useValueFlash,
  oe as words
};
