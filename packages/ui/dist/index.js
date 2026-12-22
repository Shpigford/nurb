import * as mr from "react";
import { useSyncExternalStore as kh, useState as V, useRef as R, useEffect as z, useCallback as pe, createContext as cn, useLayoutEffect as st, useId as nt, useContext as De, useInsertionEffect as ao, useMemo as Ce, Children as Nh, isValidElement as Th, Fragment as lo, createElement as Sh, forwardRef as co, Component as Ch, useImperativeHandle as Mh } from "react";
import { jsx as c, jsxs as g, Fragment as K } from "react/jsx-runtime";
import $ from "clsx";
import Ah from "react-markdown";
import { Vector3 as _, Vector2 as zt, Matrix4 as Qi, Mesh as Ie, RingGeometry as Ph, MeshBasicMaterial as Ye, DoubleSide as Vn, Group as Ue, Quaternion as ms, Euler as pa, EdgesGeometry as gr, Box3 as At, SphereGeometry as xr, CylinderGeometry as Eh, LatheGeometry as Dh, BoxGeometry as Qc, MeshStandardMaterial as Zc, GreaterDepth as Lh, IncrementWrapStencilOp as Vr, BackSide as Rh, AlwaysStencilFunc as Vh, DecrementWrapStencilOp as Fr, FrontSide as Fh, LineBasicMaterial as Bt, PlaneGeometry as yr, BufferGeometry as Fn, BufferAttribute as In, LineSegments as ei, Color as on, Frustum as Ih, Triangle as $h, WebGLRenderTarget as Oh, Scene as gs, OrthographicCamera as Bh, ShaderMaterial as Jc, DirectionalLight as zh, ShadowMaterial as jh, NeutralToneMapping as _h, PCFShadowMap as Wh, PMREMGenerator as Uh, Plane as eu, ReplaceStencilOp as Ir, NotEqualStencilFunc as Hh, PerspectiveCamera as Gh, WebGLRenderer as qh, Raycaster as Kh, Sphere as Yh } from "three";
import { OrbitControls as Xh } from "three/addons/controls/OrbitControls.js";
import { createPortal as tu } from "react-dom";
import { GLTFLoader as ma } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as En } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Mt } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as ti } from "three/addons/lines/LineSegmentsGeometry.js";
import { RoomEnvironment as Qh } from "three/addons/environments/RoomEnvironment.js";
const nu = {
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
function Zh(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(nu, e);
}
const uo = 0.05, Jh = 0.05, ep = 1e-3, tp = 4;
function np(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + uo);
}
function ip(e, t, n, i) {
  const r = n.attack + n.decay + uo, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let f = 0; f < o; f++)
    a[f] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const u = e.createBiquadFilter();
  u.type = n.filterType, u.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (u.Q.value = n.filterQ);
  const d = e.createGain();
  d.gain.setValueAtTime(1e-4, i), d.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), d.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(u).connect(d).connect(t), l.start(i), l.stop(i + r);
}
function rp(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function sp(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + uo));
}
function op(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(ep) / Math.log(e.feedback)));
}
let $r = null;
function ap(e) {
  if ($r)
    return $r;
  const t = e.createGain();
  t.gain.value = tp;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), $r = t, t;
}
function ga(e, t, n) {
  const i = e.currentTime, r = ap(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? rp(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const u = i + (l.offset ?? 0);
    l.kind === "tone" ? np(e, o, l, u) : ip(e, o, l, u);
  }
  const a = (sp(t) + op(t.shimmer) + Jh) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let Mi = null, xs = !0, ys = 1;
function iu(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function lp(e) {
  typeof e == "boolean" && (xs = e);
}
function cp(e) {
  ys = iu(e, ys);
}
function up() {
  if (Mi)
    return Mi;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    Mi = new e();
  } catch {
    return null;
  }
  return Mi;
}
function dp(e = "chime", t) {
  if (!xs || !Zh(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ys * iu(t?.volume, 1);
  if (n === 0)
    return;
  const i = up();
  if (!i)
    return;
  const r = nu[e];
  if (i.state === "running")
    ga(i, r, n);
  else
    try {
      i.resume().then(() => {
        xs && i.state === "running" && ga(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Mn = "nurb-sound-enabled", fo = "nurb-sound-volume", xa = "nurb-completion-sound", ho = 0.6;
function Jt(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function Zi(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function po(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : ho;
}
function L5() {
  const e = Jt(xa);
  e !== null && (e === "off" && Jt(Mn) === null && Zi(Mn, "off"), Zi(xa, null));
  const t = Jt(Mn) !== "off", n = Jt(fo), i = n === null ? ho : po(Number(n));
  return mo(t, i), { enabled: t, volume: i };
}
function R5(e) {
  Zi(Mn, e ? null : "off"), mo(e, fp());
}
function V5(e) {
  const t = po(e);
  Zi(fo, String(t)), mo(Jt(Mn) !== "off", t);
}
function fp() {
  const e = Jt(fo);
  return e === null ? ho : po(Number(e));
}
function mo(e, t) {
  try {
    lp(e), cp(t);
  } catch {
  }
}
function _t(e, t) {
  if (!(typeof window > "u") && Jt(Mn) !== "off")
    try {
      dp(e, t);
    } catch {
    }
}
const bs = "nurb-theme", ru = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function hp() {
  let e = null;
  try {
    e = localStorage.getItem(bs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function vs() {
  const e = hp(), t = e === "dark" || e === "system" && !!ru?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function F5(e) {
  try {
    e === "system" ? localStorage.removeItem(bs) : localStorage.setItem(bs, e);
  } catch {
  }
  vs();
}
function I5() {
  vs(), ru?.addEventListener("change", vs);
}
const Dn = () => document.documentElement.dataset.theme === "dark", pp = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, su = () => kh(pp, Dn, () => !1), X = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, he = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function $5({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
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
        else if (!mp(l)) throw new Error("clipboard unavailable");
        _t("success"), t?.(l), s("copied");
      } catch (u) {
        _t("error"), n?.(u), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function mp(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const gp = {
  section: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "6", y1: ".75", x2: "6", y2: "11.25" }),
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "5.25" })
  ] }),
  layers: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "m6.405,1.362l4.087,2.437c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0L1.507,4.702c-.343-.205-.343-.699,0-.904L5.595,1.362c.249-.149.561-.149.81,0Z" }),
    /* @__PURE__ */ c("path", { d: "m10.493,7.298c.343.205.343.699,0,.904l-4.087,2.437c-.249.149-.561.149-.81,0l-4.087-2.437c-.343-.205-.343-.699,0-.904" })
  ] }),
  turn: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "m10.718,3.694c-.854-1.743-2.646-2.944-4.718-2.944-2.899,0-5.25,2.351-5.25,5.25,0,2.899,2.351,5.25,5.25,5.25,2.34,0,4.322-1.531,5-3.646" }),
    /* @__PURE__ */ c("polyline", { points: "7.75 3.75 10.75 3.75 10.75 .75" })
  ] }),
  // The set has no struck-out eye at 12px, so this is its eye with a line through it.
  "eye-slash": /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ c("line", { x1: "1.5", y1: "10.5", x2: "10.5", y2: "1.5" })
  ] }),
  focus: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "1.75" }),
    /* @__PURE__ */ c("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ c("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ c("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ c("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  sidebar: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "4.75", y1: "1.75", x2: "4.75", y2: "10.25" }),
    /* @__PURE__ */ c("rect", { x: ".75", y: "1.75", width: "10.5", height: "8.5", rx: "2", ry: "2" })
  ] }),
  "chevron-right": /* @__PURE__ */ c("polyline", { points: "4.25 10.25 8.5 6 4.25 1.75" }),
  grid: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("rect", { x: "1.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ c("rect", { x: "7.25", y: "1.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ c("rect", { x: "1.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" }),
    /* @__PURE__ */ c("rect", { x: "7.25", y: "7.25", width: "3.5", height: "3.5", rx: "1", ry: "1" })
  ] }),
  microphone: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "m10.75,5c0,2.619-2.131,4.75-4.75,4.75S1.25,7.619,1.25,5" }),
    /* @__PURE__ */ c("rect", { x: "3.75", y: ".75", width: "4.5", height: "6.5", rx: "2.25", ry: "2.25" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: "9.75", x2: "6", y2: "11.25" })
  ] }),
  // Drawn here, not from the Nucleo set: a board with four holes.
  pegboard: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("rect", { x: ".75", y: ".75", width: "10.5", height: "10.5", rx: "2", ry: "2" }),
    /* @__PURE__ */ c("line", { x1: "4", y1: "3.5", x2: "4", y2: "4.5" }),
    /* @__PURE__ */ c("line", { x1: "8", y1: "3.5", x2: "8", y2: "4.5" }),
    /* @__PURE__ */ c("line", { x1: "4", y1: "7.5", x2: "4", y2: "8.5" }),
    /* @__PURE__ */ c("line", { x1: "8", y1: "7.5", x2: "8", y2: "8.5" })
  ] }),
  share: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ c("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ c("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ c("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ c("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ c("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ c("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ c("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ c("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ c("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ c("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ c("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ c("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ c("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ c("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ c("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ c("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ c("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ c("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ c("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ c("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ c("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "M7 7C7.97631 6.02369 7.97631 4.44078 7 3.46447L5.55292 2.01788C4.57661 1.04157 2.9937 1.04157 2.01739 2.01788C1.05869 2.97658 1.0414 4.5202 1.96552 5.5" }),
    /* @__PURE__ */ c("path", { d: "M5 5C4.02369 5.97631 4.02369 7.55922 5 8.53553L6.44197 9.97758C7.41828 10.9539 9.00119 10.9539 9.9775 9.97758C10.9347 9.02036 10.9534 7.48002 10.0336 6.5" })
  ] }),
  stop: /* @__PURE__ */ c(
    "path",
    {
      d: "M3.75 11C2.23122 11 1 9.76878 1 8.25V3.75C1 2.23122 2.23122 1 3.75 1L8.25 1C9.76878 1 11 2.23122 11 3.75V8.25C11 9.76878 9.76878 11 8.25 11H3.75Z",
      fill: "currentColor",
      stroke: "none"
    }
  ),
  chat: /* @__PURE__ */ c("path", { d: "m8.75,8.75h-4.75l-2.75,2.5V3.25c0-1.105.895-2,2-2h5.5c1.105,0,2,.895,2,2v3.5c0,1.105-.895,2-2,2Z" }),
  loader: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ c("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ c("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ c("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ c("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ c("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ c("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ c("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ c("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ c("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ c("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ c("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ c("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: ".75", fill: "currentColor" }),
    /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "4" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: ".75", x2: "6", y2: "2" }),
    /* @__PURE__ */ c("line", { x1: "9.086", y1: "1.753", x2: "8.351", y2: "2.764" }),
    /* @__PURE__ */ c("line", { x1: "10.993", y1: "4.378", x2: "9.804", y2: "4.764" }),
    /* @__PURE__ */ c("line", { x1: "10.993", y1: "7.622", x2: "9.804", y2: "7.236" }),
    /* @__PURE__ */ c("line", { x1: "9.086", y1: "10.247", x2: "8.351", y2: "9.236" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: "11.25", x2: "6", y2: "10" }),
    /* @__PURE__ */ c("line", { x1: "2.914", y1: "10.247", x2: "3.649", y2: "9.236" }),
    /* @__PURE__ */ c("line", { x1: "1.007", y1: "7.622", x2: "2.196", y2: "7.236" }),
    /* @__PURE__ */ c("line", { x1: "1.007", y1: "4.378", x2: "2.196", y2: "4.764" }),
    /* @__PURE__ */ c("line", { x1: "2.914", y1: "1.753", x2: "3.649", y2: "2.764" })
  ] }),
  user: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ c("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ c("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ c("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ c("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ c("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ c("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ c("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ c("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  file: /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c("path", { d: "m6.75,4.25h3.5c0-.321-.127-.627-.353-.853l-2.295-2.295c-.226-.226-.532-.353-.851-.353v3.5Z", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ c("polyline", { points: "6.75 .75 6.75 4.25 10.25 4.25" }),
    /* @__PURE__ */ c("path", { d: "m7.603,1.103l2.294,2.294c.226.226.353.532.353.852v5.001c0,1.105-.895,2-2,2H3.75c-1.105,0-2-.895-2-2V2.75C1.75,1.645,2.645.75,3.75.75h3.001c.32,0,.626.127.852.353Z" })
  ] }),
  pointer: /* @__PURE__ */ c("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function H({ name: e, className: t, ...n }) {
  return /* @__PURE__ */ c(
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
      children: gp[e]
    }
  );
}
const go = cn({});
function di(e) {
  const t = R(null);
  return t.current === null && (t.current = e()), t.current;
}
const xp = typeof window < "u", ni = xp ? st : z, fi = /* @__PURE__ */ cn(null);
function xo(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function an(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const ft = (e, t, n) => n > t ? t : n < e ? e : n;
function ws(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let un = () => {
}, tt = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (un = (e, t, n) => {
  !e && typeof console < "u" && console.warn(ws(t, n));
}, tt = (e, t, n) => {
  if (!e)
    throw new Error(ws(t, n));
});
const Pt = {}, yo = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), bo = (e) => typeof e == "object" && e !== null, vo = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function ou(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const dt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, hi = (...e) => e.reduce((t, n) => (i) => n(t(i))), Ln = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class Ji {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return xo(this.subscriptions, t), () => this.remove(t);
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
const Ke = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Je = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, au = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, ya = /* @__PURE__ */ new Set();
function br(e, t, n) {
  e || ya.has(t) || (console.warn(ws(t, n)), ya.add(t));
}
const yp = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, lu = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, bp = 1e-7, vp = 12;
function wp(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = lu(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > bp && ++a < vp);
  return s;
}
// @__NO_SIDE_EFFECTS__
function pi(e, t, n, i) {
  if (e === t && n === i)
    return dt;
  const r = (o) => wp(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : lu(r(o), t, i);
}
const cu = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, wo = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), uu = /* @__PURE__ */ pi(0.33, 1.53, 0.69, 0.99), ko = /* @__PURE__ */ wo(uu), du = /* @__PURE__ */ cu(ko), fu = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * ko(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), No = (e) => 1 - Math.sin(Math.acos(e)), hu = /* @__PURE__ */ wo(No), pu = /* @__PURE__ */ cu(No), kp = /* @__PURE__ */ pi(0.42, 0, 1, 1), Np = /* @__PURE__ */ pi(0, 0, 0.58, 1), mu = /* @__PURE__ */ pi(0.42, 0, 0.58, 1), gu = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function xu(e, t) {
  return /* @__PURE__ */ gu(e) ? e[yp(0, e.length, t)] : e;
}
const yu = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", ba = {
  linear: dt,
  easeIn: kp,
  easeInOut: mu,
  easeOut: Np,
  circIn: No,
  circInOut: pu,
  circOut: hu,
  backIn: ko,
  backInOut: du,
  backOut: uu,
  anticipate: fu
}, Tp = (e) => typeof e == "string", va = (e) => {
  if (/* @__PURE__ */ yu(e)) {
    tt(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ pi(t, n, i, r);
  } else if (Tp(e))
    return tt(ba[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), ba[e];
  return e;
}, Ai = [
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
function Sp(e) {
  let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), i = !1, r = !1;
  const o = /* @__PURE__ */ new Set();
  let s = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  };
  function a(u) {
    o.has(u) && (n.add(u), e()), u(s);
  }
  const l = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (u, d = !1, f = !1) => {
      const p = f && i ? t : n;
      return d && o.add(u), p.add(u), u;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (u) => {
      n.delete(u), o.delete(u);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (u) => {
      if (s = u, i) {
        r = !0;
        return;
      }
      i = !0;
      const d = t;
      t = n, n = d, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(u));
    }
  };
  return l;
}
const Cp = 40;
function bu(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Ai.reduce((k, S) => (k[S] = Sp(o), k), {}), { setup: a, read: l, resolveKeyframes: u, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, x = () => {
    const k = Pt.useManualTiming, S = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, Cp), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), u.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(x));
  }, v = () => {
    n = !0, i = !0, r.isProcessing || e(x);
  };
  return { schedule: Ai.reduce((k, S) => {
    const M = s[S];
    return k[S] = (E, C = !1, T = !1) => (n || v(), M.schedule(E, C, T)), k;
  }, {}), cancel: (k) => {
    for (let S = 0; S < Ai.length; S++)
      s[Ai[S]].cancel(k);
  }, state: r, steps: s };
}
const { schedule: ae, cancel: Et, state: Pe, steps: Or } = /* @__PURE__ */ bu(typeof requestAnimationFrame < "u" ? requestAnimationFrame : dt, !0);
let _i;
function Mp() {
  _i = void 0;
}
const je = {
  now: () => (_i === void 0 && je.set(Pe.isProcessing || Pt.useManualTiming ? Pe.timestamp : performance.now()), _i),
  set: (e) => {
    _i = e, queueMicrotask(Mp);
  }
}, An = (e) => Math.round(e * 1e5) / 1e5, vu = (e) => (t) => typeof t == "string" && t.startsWith(e), wu = /* @__PURE__ */ vu("--"), Ap = /* @__PURE__ */ vu("var(--"), To = (e) => Ap(e) ? Pp.test(e.split("/*")[0].trim()) : !1, Pp = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function wa(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const $n = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, ii = {
  ...$n,
  transform: (e) => ft(0, 1, e)
}, Pi = {
  ...$n,
  default: 1
}, So = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Ep(e) {
  return e == null;
}
const Dp = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Co = (e, t) => (n) => !!(typeof n == "string" && Dp.test(n) && n.startsWith(e) || t && !Ep(n) && Object.prototype.hasOwnProperty.call(n, t)), ku = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(So);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, Lp = (e) => ft(0, 255, e), Br = {
  ...$n,
  transform: (e) => Math.round(Lp(e))
}, en = {
  test: /* @__PURE__ */ Co("rgb", "red"),
  parse: /* @__PURE__ */ ku("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Br.transform(e) + ", " + Br.transform(t) + ", " + Br.transform(n) + ", " + An(ii.transform(i)) + ")"
};
function Rp(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ks = {
  test: /* @__PURE__ */ Co("#"),
  parse: Rp,
  transform: en.transform
}, mi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Tt = /* @__PURE__ */ mi("deg"), yt = /* @__PURE__ */ mi("%"), W = /* @__PURE__ */ mi("px"), Vp = /* @__PURE__ */ mi("vh"), Fp = /* @__PURE__ */ mi("vw"), ka = {
  ...yt,
  parse: (e) => yt.parse(e) / 100,
  transform: (e) => yt.transform(e * 100)
}, kn = {
  test: /* @__PURE__ */ Co("hsl", "hue"),
  parse: /* @__PURE__ */ ku("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + yt.transform(An(t)) + ", " + yt.transform(An(n)) + ", " + An(ii.transform(i)) + ")"
}, Ee = {
  test: (e) => en.test(e) || ks.test(e) || kn.test(e),
  parse: (e) => en.test(e) ? en.parse(e) : kn.test(e) ? kn.parse(e) : ks.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? en.transform(e) : kn.transform(e),
  getAnimatableNone: (e) => {
    const t = Ee.parse(e);
    return t.alpha = 0, Ee.transform(t);
  }
}, Ip = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Nu = /* @__PURE__ */ new RegExp(So.source), Tu = /* @__PURE__ */ new RegExp(Ip.source, "i");
function $p(e) {
  return isNaN(e) && typeof e == "string" && (Nu.test(e) || Tu.test(e));
}
const Su = "number", Cu = "color", Op = "var", Bp = "var(", Na = "${}", zp = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function jp(e) {
  const t = e.toString();
  return Nu.test(t) || Tu.test(t);
}
function ri(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(zp, (l) => (Ee.test(l) ? (i.color.push(o), r.push(Cu), n.push(Ee.parse(l))) : l.startsWith(Bp) ? (i.var.push(o), r.push(Op), n.push(l)) : (i.number.push(o), r.push(Su), n.push(parseFloat(l))), ++o, Na)).split(Na);
  return { values: n, split: a, indexes: i, types: r };
}
function _p(e) {
  return ri(e).values;
}
function Mu({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Su ? r += An(i[o]) : s === Cu ? r += Ee.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Wp(e) {
  return Mu(ri(e));
}
const Up = (e) => typeof e == "number" ? 0 : Ee.test(e) ? Ee.getAnimatableNone(e) : e, Hp = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Up(e);
function Gp(e) {
  const t = ri(e);
  return Mu(t)(t.values.map((i, r) => Hp(i, t.split[r])));
}
const et = {
  test: $p,
  parse: _p,
  createTransformer: Wp,
  getAnimatableNone: Gp
};
function zr(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function qp({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = zr(l, a, e + 1 / 3), o = zr(l, a, e), s = zr(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function er(e, t) {
  return (n) => n > 0 ? t : e;
}
const fe = (e, t, n) => e + (t - e) * n, jr = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Kp = [ks, en, kn], Yp = (e) => Kp.find((t) => t.test(e));
function Ta(e) {
  const t = Yp(e);
  if (!t)
    return un(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === kn && (n = qp(n)), n;
}
const Sa = (e, t) => {
  const n = Ta(e), i = Ta(t);
  if (!n || !i)
    return er(e, t);
  const r = { ...n };
  return (o) => (r.red = jr(n.red, i.red, o), r.green = jr(n.green, i.green, o), r.blue = jr(n.blue, i.blue, o), r.alpha = fe(n.alpha, i.alpha, o), en.transform(r));
}, Ns = /* @__PURE__ */ new Set(["none", "hidden"]);
function Xp(e, t) {
  return Ns.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Qp(e, t) {
  return (n) => fe(e, t, n);
}
function Mo(e) {
  return typeof e == "number" ? Qp : typeof e == "string" ? To(e) ? er : Ee.test(e) ? Sa : em : Array.isArray(e) ? Au : typeof e == "object" ? Ee.test(e) ? Sa : Zp : er;
}
function Au(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Mo(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Zp(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Mo(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function Jp(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const em = (e, t) => {
  const n = et.createTransformer(t), i = ri(e), r = ri(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Ns.has(e) && !r.values.length || Ns.has(t) && !i.values.length ? Xp(e, t) : hi(Au(Jp(i, r), r.values), n) : (un(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), er(e, t));
}, Ca = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function tm(e, t) {
  const n = Ca.exec(e);
  if (!n)
    return;
  const i = Ca.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => An(fe(o, s, a)) + r;
}
function Ao(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return fe(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = tm(e, t);
    if (r)
      return r;
  }
  return Mo(e)(e, t);
}
const nm = (e) => {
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
}, Pu = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Po = 2e4;
function Eo(e, t = 50, n = Po, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Eu(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Eo(i), Po);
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
function Ts(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const im = 12;
function rm(e, t, n) {
  let i = n;
  for (let r = 1; r < im; r++)
    i = i - e(i) / t(i);
  return i;
}
const _r = 1e-3;
function sm({ duration: e = ve.duration, bounce: t = ve.bounce, velocity: n = ve.velocity, mass: i = ve.mass }) {
  let r, o;
  un(e <= /* @__PURE__ */ Ke(ve.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = ft(ve.minDamping, ve.maxDamping, s), e = ft(ve.minDuration, ve.maxDuration, /* @__PURE__ */ Je(e)), s < 1 ? (r = (u) => {
    const d = u * s, f = d * e, h = d - n, p = Ts(u, s), m = Math.exp(-f);
    return _r - h / p * m;
  }, o = (u) => {
    const f = u * s * e, h = f * n + n, p = s * s * u * u * e, m = Math.exp(-f), x = Ts(u * u, s);
    return (-r(u) + _r > 0 ? -1 : 1) * ((h - p) * m) / x;
  }) : (r = (u) => {
    const d = Math.exp(-u * e), f = (u - n) * e + 1;
    return -_r + d * f;
  }, o = (u) => {
    const d = Math.exp(-u * e), f = (n - u) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = rm(r, o, a);
  if (e = /* @__PURE__ */ Ke(e), isNaN(l))
    return {
      stiffness: ve.stiffness,
      damping: ve.damping,
      duration: e
    };
  {
    const u = l * l * i;
    return {
      stiffness: u,
      damping: s * 2 * Math.sqrt(i * u),
      duration: e
    };
  }
}
const Du = ["duration", "bounce"], Lu = ["stiffness", "damping", "mass"];
function tr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function om(e) {
  let t = {
    velocity: ve.velocity,
    stiffness: ve.stiffness,
    damping: ve.damping,
    mass: ve.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!tr(e, Lu) && tr(e, Du))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * ft(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ve.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = sm({ ...e, velocity: 0 });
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
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: u, velocity: d, isResolvedFromDuration: f } = om({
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
    const C = Ts(p, h), T = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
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
      const b = Math.exp(-m * L), O = Math.min(C * L, 300);
      return x.target - b * ((x.velocity + m * x.delta) * Math.sinh(O) + C * x.delta * Math.cosh(O)) / C;
    };
    const T = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      T.P = (x.velocity + m * x.delta) / C, T.sinh = m * T.P - x.delta * C, T.cosh = m * x.delta - T.P * C;
    }, N = (L) => {
      const b = Math.exp(-m * L), O = Math.min(C * L, 300);
      return b * (T.sinh * Math.sinh(O) + T.cosh * Math.cosh(O));
    };
  }
  k();
  const S = !tr(n, Lu) && tr(n, Du), M = f && u || null, E = {
    calculatedDuration: M,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, T) => {
      x.target = C[C.length - 1], x.delta = x.target - C[0], x.velocity = S ? 0 : -/* @__PURE__ */ Je(T), n.restSpeed && n.restDelta || v(), E.calculatedDuration = M, o.done = !1, k();
    },
    velocity: (C) => /* @__PURE__ */ Ke(N(C)),
    next: (C) => {
      const T = w(C);
      if (f)
        o.done = C >= u;
      else {
        const L = /* @__PURE__ */ Ke(N(C));
        o.done = Math.abs(L) <= x.restSpeed && Math.abs(x.target - T) <= x.restDelta;
      }
      return o.value = o.done ? x.target : T, o;
    },
    toString: () => {
      const C = Math.min(Eo(E), Po), T = Pu((L) => E.next(C * L).value, C, 30);
      return C + "ms " + T;
    },
    toTransition: () => {
    }
  };
  return E;
}
si.applyToOptions = (e) => {
  const t = Eu(e, 100, si);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ke(t.duration), e.type = "keyframes", e;
};
function Ss({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: u = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let x = n * t;
  const v = f + x, w = s === void 0 ? v : s(v);
  w !== v && (x = w - f);
  const N = (C) => -x * Math.exp(-C / i), k = (C) => {
    const T = N(C);
    h.done = Math.abs(T) <= u, h.value = h.done ? w : w + T;
  };
  let S, M;
  const E = (C) => {
    p(h.value) && (S = C, M = si({
      keyframes: [h.value, m(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -N(C) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: u,
      restSpeed: d
    }));
  };
  return E(0), {
    calculatedDuration: null,
    next: (C) => {
      let T = !1;
      return !M && S === void 0 && (T = !0, k(C), E(C)), S !== void 0 && C >= S ? M.next(C - S) : (!T && k(C), h);
    }
  };
}
function am(e, t, n) {
  const i = [], r = n || Pt.mix || Ao, o = e.length - 1;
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
function Ru(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (tt(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = am(t, i, r), l = a.length, u = (d) => {
    if (s && d < e[0])
      return t[0];
    let f = 0;
    if (l > 1)
      for (; f < e.length - 2 && !(d < e[f + 1]); f++)
        ;
    const h = /* @__PURE__ */ Ln(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => u(ft(e[0], e[o - 1], d)) : u;
}
function Vu(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Ln(0, t, i);
    e.push(fe(n, 1, r));
  }
}
function Fu(e) {
  const t = [0];
  return Vu(t, e.length - 1), t;
}
function lm(e, t) {
  return e.map((n) => n * t);
}
function cm(e, t) {
  return e.map(() => t || mu).splice(0, e.length - 1);
}
function Nn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ gu(i) ? i.map(va) : va(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, u] = t, d = l === u ? void 0 : (Pt.mix || Ao)(l, u);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? ft(0, 1, f / e) : 1)) : u, o.done = f >= e, o)
    };
  }
  const s = lm(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Fu(t),
    e
  ), a = Ru(s, t, {
    ease: Array.isArray(r) ? r : cm(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const um = 5;
function dm(e, t, n) {
  const i = Math.max(t - um, 0);
  return /* @__PURE__ */ au(n - e(i), t - i);
}
function fm(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : dm((i) => e.next(i).value, t, e.next(t).value);
}
const hm = (e) => e !== null;
function vr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(hm), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const pm = {
  decay: Ss,
  inertia: Ss,
  tween: Nn,
  keyframes: Nn,
  spring: si
};
function Iu(e) {
  typeof e.type == "string" && (e.type = pm[e.type]);
}
function $u(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: je.now(),
    frameTimestamp: Pe.timestamp,
    frameIsProcessing: Pe.isProcessing
  };
}
function Ou(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...$u("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function mm(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...$u("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Do {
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
const gm = (e) => e / 100;
class nr extends Do {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== je.now() && this.tick(je.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Ou(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Iu(t);
    const { type: n = Nn, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || Nn;
    process.env.NODE_ENV !== "production" && l !== Nn && tt(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== Nn && typeof a[0] != "number" && (this.mixKeyframes = hi(gm, Ao(a[0], a[1])), a = [0, 100]);
    const u = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), u.calculatedDuration === null && (u.calculatedDuration = Eo(u));
    const { calculatedDuration: d } = u;
    this.calculatedDuration = d, this.resolvedDuration = d + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = u;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: u = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: x, finalKeyframe: v } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const w = this.currentTime - u * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? w < 0 : w > r;
    this.currentTime = Math.max(w, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let k = this.currentTime, S = i;
    if (f) {
      const T = Math.min(this.currentTime, r) / a;
      let L = Math.floor(T), b = T % 1;
      !b && T >= 1 && (b = 1), b === 1 && L--, L = Math.min(L, f + 1), L % 2 && (h === "reverse" ? (b = 1 - b, p && (b -= p / a)) : h === "mirror" && (S = s)), k = ft(0, 1, b) * a;
    }
    let M;
    N ? (this.delayState.value = d[0], M = this.delayState) : M = S.next(k), o && !N && (M.value = o(M.value));
    let { done: E } = M;
    !N && l !== null && (E = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && E);
    return C && m !== Ss && (M.value = vr(d, this.options, v, this.speed)), x && x(M.value), C && this.finish(), M;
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
    return fm(this.generator, this.currentTime, this.options.velocity);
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
    const { driver: t = nm, startTime: n } = this.options;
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
const xm = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function ym(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(So) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = xm.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const bm = /\b([a-z-]*)\(.*?\)/gu, Cs = {
  ...et,
  getAnimatableNone: (e) => {
    const t = e.match(bm);
    return t ? t.map(ym).join(" ") : e;
  }
}, Ms = {
  ...et,
  getAnimatableNone: (e) => {
    const t = et.parse(e);
    return et.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Ma = {
  ...$n,
  transform: Math.round
}, As = {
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
  scale: Pi,
  scaleX: Pi,
  scaleY: Pi,
  scaleZ: Pi,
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
  originX: ka,
  originY: ka,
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
  ...As,
  zIndex: Ma,
  // SVG
  fillOpacity: ii,
  strokeOpacity: ii,
  numOctaves: Ma
}, vm = {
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
  filter: Cs,
  WebkitFilter: Cs,
  mask: Ms,
  WebkitMask: Ms
}, Bu = (e) => vm[e], wm = /* @__PURE__ */ new Set([Cs, Ms]);
function Lo(e, t) {
  let n = Bu(e);
  return wm.has(n) || (n = et), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function km(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const tn = (e) => e * 180 / Math.PI, Ps = (e) => {
  const t = tn(Math.atan2(e[1], e[0]));
  return Es(t);
}, Nm = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Ps,
  rotateZ: Ps,
  skewX: (e) => tn(Math.atan(e[1])),
  skewY: (e) => tn(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Es = (e) => (e = e % 360, e < 0 && (e += 360), e), Aa = Ps, Pa = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Ea = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Tm = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Pa,
  scaleY: Ea,
  scale: (e) => (Pa(e) + Ea(e)) / 2,
  rotateX: (e) => Es(tn(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Es(tn(Math.atan2(-e[2], e[0]))),
  rotateZ: Aa,
  rotate: Aa,
  skewX: (e) => tn(Math.atan(e[4])),
  skewY: (e) => tn(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function Ds(e) {
  return e.includes("scale") ? 1 : 0;
}
function Ls(e, t) {
  if (!e || e === "none")
    return Ds(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = Tm, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Nm, r = a;
  }
  if (!r)
    return Ds(t);
  const o = i[t], s = r[1].split(",").map(Sm);
  return typeof o == "function" ? o(s) : s[o];
}
const zu = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Ls(n, t);
};
function Sm(e) {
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
], Rt = /* @__PURE__ */ new Set([...Wt, "pathRotation"]), Da = (e) => e === $n || e === W, Cm = /* @__PURE__ */ new Set(["x", "y", "z"]), Mm = Wt.filter((e) => !Cm.has(e));
function Am(e) {
  const t = [];
  return Mm.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const Pm = /* @__PURE__ */ new Set(["bottom", "right"]);
function La(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], u = l - a;
  return o === "border-box" ? u : u - parseFloat(i) - parseFloat(r);
}
const nn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => La(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => La(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => Ls(e, "x"),
  y: ({ transform: e }) => Ls(e, "y")
};
nn.translateX = nn.x;
nn.translateY = nn.y;
const rn = /* @__PURE__ */ new Set();
let Rs = !1, Vs = !1, Fs = !1;
function ju() {
  if (Vs) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    rn.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), Pm.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = Am(r);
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
  Vs = !1, Rs = !1, rn.forEach((e) => e.complete(Fs)), rn.clear();
}
function _u() {
  rn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Vs = !0);
  });
}
function Em() {
  Fs = !0, _u(), ju(), Fs = !1;
}
function Dm(e, t, n) {
  if (typeof e == "string") {
    if (yo(e) || vo(e))
      return parseFloat(e);
    if (!et.test(e) && et.test(n))
      return Lo(t, n);
  }
  return e ?? void 0;
}
class Ro {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (rn.add(this), Rs || (Rs = !0, ae.read(_u), ae.resolveKeyframes(ju))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = Dm(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    km(t);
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
const Vo = (e) => e.startsWith("--");
function Wu(e, t, n) {
  Vo(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const Lm = {};
function Uu(e, t) {
  const n = /* @__PURE__ */ ou(e);
  return () => Lm[t] ?? n();
}
const Rm = /* @__PURE__ */ Uu(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Hu = /* @__PURE__ */ Uu(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), Kn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Ra = {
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
function Gu(e, t) {
  if (e)
    return typeof e == "function" ? Hu() ? Pu(e, t) : "ease-out" : /* @__PURE__ */ yu(e) ? Kn(e) : Array.isArray(e) ? e.map((n) => Gu(n, t) || Ra.easeOut) : Ra[e];
}
function Vm(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, u = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Gu(a, r);
  Array.isArray(f) && (d.easing = f);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(f) ? "linear" : f,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return u && (h.pseudoElement = u), e.animate(d, h);
}
function Fo(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function Fm({ type: e, ...t }) {
  return Fo(e) && Hu() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class qu extends Do {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, tt(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const u = Fm(t);
    this.animation = Vm(n, i, r, u, o), u.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = vr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Wu(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Ou(this, t, u);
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Rm() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), dt) : r(this);
  }
}
const Ku = {
  anticipate: fu,
  backInOut: du,
  circInOut: pu
};
function Im(e) {
  return e in Ku;
}
function $m(e) {
  typeof e.ease == "string" && Im(e.ease) && (e.ease = Ku[e.ease]);
}
const Wr = 10;
class Om extends qu {
  constructor(t) {
    $m(t), Iu(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new nr({
      ...s,
      autoplay: !1
    }), l = Math.max(Wr, je.now() - this.startTime), u = ft(0, Wr, l - Wr), d = a.sample(l).value, { name: f } = this.options;
    o && f && Wu(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - u)).value, d, u), a.stop();
  }
}
const Va = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(et.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function Bm(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function zm(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = Va(r, t), a = Va(o, t);
  return !s || !a ? (s !== a && un(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Bm(e) || (n === "spring" || Fo(n)) && i;
}
function Is(e) {
  e.duration = 0, e.type = "keyframes";
}
const $s = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), jm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function _m(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && jm.test(e[t]))
      return !0;
  return !1;
}
const Fa = /* @__PURE__ */ new Set([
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
]), Wm = /* @__PURE__ */ ou(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Um(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !($s.has(n) || Fa.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: u, transformTemplate: d } = t.owner.getProps();
  return Wm() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  ($s.has(n) || Fa.has(n) && _m(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !u && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Hm = 40;
class Gm extends Do {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = je.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Ro;
    this.keyframeResolver = new a(n, (l, u, d) => this.onKeyframesResolved(l, u, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: u, onUpdate: d } = i;
    this.resolvedAt = je.now();
    let f = !0;
    zm(t, o, s, a) || (f = !1, (Pt.instantAnimations || !l) && d?.(vr(t, i, n)), t[0] = t[t.length - 1], Is(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Hm ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !u && Um(i);
    let x;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        x = new Om(i);
      } catch {
        x = new nr(i);
      }
    } else
      x = new nr(i);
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
    return this._animation || (this.keyframeResolver?.resume(), Em()), this._animation;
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
class qm {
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
    return Ia(this.animations, "duration");
  }
  get iterationDuration() {
    return Ia(this.animations, "iterationDuration");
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
function Ia(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Km extends qm {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function Yu(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((u, d) => u.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const $a = 30, Ym = (e) => !isNaN(parseFloat(e)), Yn = {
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
    this.current = t, this.updatedAt = je.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Ym(this.current));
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
    return process.env.NODE_ENV !== "production" && br(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new Ji())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new Ji(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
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
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > $a)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, $a);
    return /* @__PURE__ */ au(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Xu(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function Io(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Xu(n, e) : n;
}
const Xm = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Qm = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Zm = {
  type: "keyframes",
  duration: 0.8
}, Jm = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, eg = (e, { keyframes: t }) => t.length > 2 ? Zm : Rt.has(e) ? e.startsWith("scale") ? Qm(t[1]) : Xm : Jm, tg = /* @__PURE__ */ new Set([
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
function ng(e) {
  for (const t in e)
    if (!tg.has(t))
      return !0;
  return !1;
}
const wr = (e, t, n, i = {}, r, o) => (s) => {
  const a = Io(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: u = 0 } = i;
  u = u - /* @__PURE__ */ Ke(l);
  const d = {
    keyframes: Array.isArray(n) ? n : [null, n],
    ease: "easeOut",
    velocity: t.getVelocity(),
    ...a,
    delay: -u,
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
  ng(a) || Object.assign(d, eg(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ke(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ke(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Is(d), d.delay === 0 && (f = !0)), (Pt.instantAnimations || Pt.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Is(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = vr(d.keyframes, a);
    if (h !== void 0) {
      ae.update(() => {
        d.onUpdate(h), d.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new nr(d) : new Gm(d);
}, ig = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function rg(e) {
  const t = ig.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const sg = 4;
function Qu(e, t, n = 1) {
  tt(n <= sg, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = rg(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return yo(s) ? parseFloat(s) : s;
  }
  return To(r) ? Qu(r, t, n + 1) : r;
}
function Oa(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function $o(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Oa(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Oa(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function sn(e, t, n) {
  const i = e.getProps();
  return $o(i, t, n !== void 0 ? n : i.custom, e);
}
const Oo = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Wt
]), Os = (e) => Array.isArray(e);
function og(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Dt(n));
}
function ag(e) {
  return Os(e) ? e[e.length - 1] || 0 : e;
}
function lg(e, t) {
  const n = sn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = ag(o[s]);
    og(e, s, a);
  }
}
const Le = (e) => !!(e && e.getVelocity);
function cg(e) {
  return !!(Le(e) && e.add);
}
function Bs(e, t) {
  const n = e.getValue("willChange");
  if (cg(n))
    return n.add(t);
  if (!n && Pt.WillChange) {
    const i = new Pt.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function gi(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const ug = "framerAppearId", Zu = "data-" + gi(ug);
function Ju(e) {
  return e.props[Zu];
}
const dg = typeof window < "u";
function fg({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function ed(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Xu(o, l) : l;
  const u = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const x = e.getValue(m, e.latestValues[m] ?? null), v = a[m];
    if (v === void 0 || h && fg(h, m))
      continue;
    const w = {
      delay: n,
      ...Io(o || {}, m)
    };
    d && (w.skipAnimations = !0);
    const N = x.get();
    if (N !== void 0 && !x.isAnimating() && !Array.isArray(v) && v === N && !w.velocity) {
      ae.update(() => x.set(v));
      continue;
    }
    let k = !1;
    if (dg && window.MotionHandoffAnimation) {
      const E = Ju(e);
      if (E) {
        const C = window.MotionHandoffAnimation(E, m, ae);
        C !== null && (w.startTime = C, k = !0);
      }
    }
    Bs(e, m);
    const S = u ?? e.shouldReduceMotion;
    x.start(wr(m, x, v, S && Oo.has(m) ? { type: !1 } : w, e, k));
    const M = x.animation;
    M && f.push(M);
  }
  if (s) {
    const m = () => ae.update(() => {
      s && lg(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function zs(e, t, n = {}) {
  const i = sn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(ed(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: u = 0, staggerChildren: d, staggerDirection: f } = r;
    return hg(e, t, l, u, d, f, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, u] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => u());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function hg(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(zs(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Yu(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function pg(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => zs(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = zs(e, t, n);
  else {
    const r = typeof t == "function" ? sn(e, t, n.custom) : t;
    i = Promise.all(ed(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const mg = {
  test: (e) => e === "auto",
  parse: (e) => e
}, gg = (e) => (t) => t.test(e), xg = [$n, W, yt, Tt, Fp, Vp, mg], Ba = (e) => xg.find(gg(e));
function yg(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || vo(e) : !0;
}
const bg = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function vg(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !bg.has(o) && jp(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Lo(n, r));
}
class td extends Ro {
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
      if (typeof f == "string" && (f = f.trim(), To(f))) {
        const h = Qu(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !Oo.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Ba(r), a = Ba(o), l = wa(r), u = wa(o);
    if (l !== u && nn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Da(s) && Da(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else nn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || yg(t[r])) && i.push(r);
    i.length && vg(t, i, n);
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
const Bo = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], zo = [];
function wg(e) {
  tt(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), nd(e), zo.unshift(e);
}
function nd(e) {
  an(zo, e);
}
function kg(e) {
  return zo.find((t) => t.test(e));
}
function id(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const u = t[l];
    if (u === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(u) && u === f && !o) {
      ae.update(() => d.set(u));
      continue;
    }
    d.start(wr(l, d, u, s && Oo.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ae.update(() => {
      for (const u in a)
        e(u).set(a[u]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function rd(e, t, n, i, r) {
  return id((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Ng(l) ?? e.read(t, o, l), tt(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = Dt(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Ng(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Pn(e) {
  return bo(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function On(e) {
  return bo(e) && "ownerSVGElement" in e;
}
const Lt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function jo(e, t, n) {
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
class Tg {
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
function _o(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Tg(t);
    i.set(o, a);
    const l = [];
    for (const u in s) {
      const d = s[u], f = e(o, a, u, d);
      l.push(f);
    }
    return () => {
      for (const u of l)
        u();
    };
  }, n, {
    get: (o, s) => i.get(o)?.get(s),
    flush: (o) => i.get(o)?.flush(),
    state: (o) => i.get(o)
  });
}
const Sg = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, za = {};
function Cg(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (za[s] || (za[s] = (Sg[s] || s) + "(")) + Lt(a, As[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Lt(r, As.pathRotation) + ")"), t || "none";
}
const Mg = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Ur = (e, t) => Lt(e.get(t)?.get(), bt[t]), Wo = (e, t, n, i) => {
  let r, o;
  if (Rt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => Wt.indexOf(a) - Wt.indexOf(l)));
    }
    t.get("transform") || (!Pn(e) && !t.get("transformBox") && Wo(e, t, "transformBox", new Xn("fill-box")), t.set("transform", new Xn("none"), () => {
      e.style.transform = Cg(t);
    })), o = t.get("transform");
  } else Mg.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Xn(""), () => {
    const s = Ur(t, "originX") ?? "50%", a = Ur(t, "originY") ?? "50%", l = Ur(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Vo(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Lt(i.get(), bt[n]);
  };
  return t.set(n, i, r, o);
}, Ag = (e) => Pn(e) || On(e), sd = (e, t) => {
  if (Rt.has(t))
    return zu(e, t);
  const n = getComputedStyle(e), i = Vo(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Pg = /* @__PURE__ */ _o(Wo, {
  test: Ag,
  read: sd
}), Eg = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Dg = Wt.length;
function Lg(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Dg; s++) {
    const a = Wt[s], l = e[a];
    if (l === void 0)
      continue;
    let u = !0;
    if (typeof l == "number")
      u = l === (a.startsWith("scale") ? 1 : 0);
    else {
      const d = parseFloat(l);
      u = a.startsWith("scale") ? d === 1 : d === 0;
    }
    if (!u || n) {
      const d = Lt(l, bt[a]);
      if (!u) {
        r = !1;
        const f = Eg[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Lt(o, bt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Uo(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const u = t[l];
    if (Rt.has(l)) {
      s = !0;
      continue;
    } else if (wu(l)) {
      r[l] = u;
      continue;
    } else {
      const d = Lt(u, bt[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = Lg(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: u = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${u} ${d}`;
  }
}
const Rg = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Vg = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function Fg(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Rg : Vg;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Ho = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function od(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, u, d) {
  if (Uo(e, a, u), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of Ho)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && Fg(f, r, o, s, !1);
}
function Ig(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const ja = (e, t, n, i, r = n) => {
  const o = Ig(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = gi(r));
  const s = bt[n] || bt[r], a = o ? () => {
    e[r] = Lt(i.get(), bt[n]);
  } : () => {
    const l = Lt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function $g(e, t, n, i) {
  return ae.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Xn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Og = (e, t, n, i) => n.startsWith("path") ? $g(e, t, n, i) : n.startsWith("attr") ? ja(e, t, n, i, ad(n)) : (n in e.style ? Wo : ja)(e, t, n, i), Bg = (e, t) => Rt.has(t) ? bt[t]?.default || 0 : Ho.includes(t) ? sd(e, t) : (t = ad(t), e.getAttribute(gi(t)) ?? e.getAttribute(t) ?? void 0), zg = /* @__PURE__ */ _o(Og, {
  test: On,
  read: Bg
});
function ad(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function ld({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function jg({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function _g(e, t) {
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
function Hr(e) {
  return e === void 0 || e === 1;
}
function js({ scale: e, scaleX: t, scaleY: n }) {
  return !Hr(e) || !Hr(t) || !Hr(n);
}
function Zt(e) {
  return js(e) || cd(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function cd(e) {
  return _a(e.x) || _a(e.y);
}
function _a(e) {
  return e && e !== "0%";
}
function ir(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Wa(e, t, n, i, r) {
  return r !== void 0 && (e = ir(e, r, i)), ir(e, n, i) + t;
}
function _s(e, t = 0, n = 1, i, r) {
  e.min = Wa(e.min, t, n, i, r), e.max = Wa(e.max, t, n, i, r);
}
function ud(e, { x: t, y: n }) {
  _s(e.x, t.translate, t.scale, t.originPoint), _s(e.y, n.translate, n.scale, n.originPoint);
}
const Ua = 0.999999999999, Ha = 1.0000000000001;
function Wg(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (xt(e.x, -o.scroll.offset.x), xt(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, ud(e, s)), i && Zt(o.latestValues) && Wi(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Ha && t.x > Ua && (t.x = 1), t.y < Ha && t.y > Ua && (t.y = 1);
}
function xt(e, t) {
  e.min += t, e.max += t;
}
function Ga(e, t, n, i, r = 0.5) {
  const o = fe(e.min, e.max, r);
  _s(e, t, n, o, i);
}
function qa(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Wi(e, t, n) {
  const i = n ?? e;
  Ga(e.x, qa(t.x, i.x), t.scaleX, t.scale, t.originX), Ga(e.y, qa(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function Go(e, t) {
  return ld(_g(e.getBoundingClientRect(), t));
}
function Ug(e, t, n) {
  const i = Go(e, n), { scroll: r } = t;
  return r && (xt(i.x, r.offset.x), xt(i.y, r.offset.y)), i;
}
const Hg = {}, Gg = (e) => On(e) ? zg : Pg;
class qg {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = td;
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
    return Go(this.current);
  }
  getProps() {
    return Hg;
  }
}
function Kg(e, t, n, i) {
  if (i)
    return id((o) => i.getValue(o, null), t, n, i);
  const r = Gg(e);
  return rd(r, e, t, n, new qg(r, e));
}
const Yg = /* @__PURE__ */ _o((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => bo(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: qo } = /* @__PURE__ */ bu(queueMicrotask, !1), ut = {
  x: !1,
  y: !1
};
function dd() {
  return ut.x || ut.y;
}
function Xg(e) {
  return e === "x" || e === "y" ? ut[e] ? null : (ut[e] = !0, () => {
    ut[e] = !1;
  }) : ut.x || ut.y ? null : (ut.x = ut.y = !0, () => {
    ut.x = ut.y = !1;
  });
}
function fd(e, t) {
  const n = jo(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Qg(e) {
  return !(e.pointerType === "touch" || dd());
}
function Zg(e, t, n = {}) {
  const [i, r, o] = fd(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, u;
    const d = () => {
      s.removeEventListener("pointerleave", m);
    }, f = (v) => {
      u && (u(v), u = void 0), d();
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
      if (!Qg(v))
        return;
      l = !1;
      const w = t(s, v);
      typeof w == "function" && (u = w, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", x, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const hd = (e, t) => t ? e === t ? !0 : hd(e, t.parentElement) : !1, Ko = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Jg = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function e0(e) {
  return Jg.has(e.tagName) || e.isContentEditable === !0;
}
const t0 = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function n0(e) {
  return t0.has(e.tagName) || e.isContentEditable === !0;
}
const Ui = /* @__PURE__ */ new WeakSet();
function Ka(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Gr(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const i0 = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = Ka(() => {
    if (Ui.has(n))
      return;
    Gr(n, "down");
    const r = Ka(() => {
      Gr(n, "up");
    }), o = () => Gr(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function Ya(e) {
  return Ko(e) && !dd();
}
const Xa = /* @__PURE__ */ new WeakSet();
function r0(e, t, n = {}) {
  const [i, r, o] = fd(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!Ya(a) || Xa.has(a))
      return;
    Ui.add(l), n.stopPropagation && Xa.add(a);
    const u = t(l, a), d = { ...r, capture: !0 }, f = (m, x) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), Ui.has(l) && Ui.delete(l), Ya(m) && typeof u == "function" && u(m, { success: x });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || hd(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Pn(a) && (a.addEventListener("focus", (u) => i0(u, r)), !e0(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Hi = /* @__PURE__ */ new WeakMap();
let Gi;
const pd = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : On(i) && "getBBox" in i ? i.getBBox()[t] : i[n], s0 = /* @__PURE__ */ pd("inline", "width", "offsetWidth"), o0 = /* @__PURE__ */ pd("block", "height", "offsetHeight");
function a0({ target: e, borderBoxSize: t }) {
  Hi.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return s0(e, t);
      },
      get height() {
        return o0(e, t);
      }
    });
  });
}
function l0(e) {
  e.forEach(a0);
}
function c0() {
  typeof ResizeObserver > "u" || (Gi = new ResizeObserver(l0));
}
function u0(e, t) {
  Gi || c0();
  const n = jo(e);
  return n.forEach((i) => {
    let r = Hi.get(i);
    r || (r = /* @__PURE__ */ new Set(), Hi.set(i, r)), r.add(t), Gi?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Hi.get(i);
      r?.delete(t), r?.size || Gi?.unobserve(i);
    });
  };
}
const qi = /* @__PURE__ */ new Set();
let Tn;
function d0() {
  Tn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    qi.forEach((t) => t(e));
  }, window.addEventListener("resize", Tn);
}
function f0(e) {
  return qi.add(e), Tn || d0(), () => {
    qi.delete(e), !qi.size && typeof Tn == "function" && (window.removeEventListener("resize", Tn), Tn = void 0);
  };
}
function Qa(e, t) {
  return typeof e == "function" ? f0(e) : u0(e, t);
}
function h0(e) {
  return On(e) && e.tagName === "svg";
}
function p0(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Ru(r, o, s);
  return t ? a(i) : a;
}
const Za = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Sn = () => ({
  x: Za(),
  y: Za()
}), Ja = () => ({ min: 0, max: 0 }), Ae = () => ({
  x: Ja(),
  y: Ja()
}), md = /* @__PURE__ */ new WeakMap();
function kr(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function oi(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Yo = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], rr = ["initial", ...Yo];
function Nr(e) {
  if (kr(e.animate))
    return !0;
  for (let t = 0; t < rr.length; t++)
    if (oi(e[rr[t]]))
      return !0;
  return !1;
}
function gd(e) {
  return !!(Nr(e) || e.variants);
}
function m0(e, t, n) {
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
const sr = { current: null }, Xo = { current: !1 }, g0 = typeof window < "u";
function xd() {
  if (Xo.current = !0, !!g0)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => sr.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      sr.current = !1;
}
const el = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let or = {};
function yd(e) {
  or = e;
}
function x0() {
  return or;
}
class y0 {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Ro, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = je.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ae.render(this.render, !1, !0));
    };
    const { latestValues: u, renderState: d } = a;
    this.latestValues = u, this.baseTarget = { ...u }, this.initialValues = n.initial ? { ...u } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Nr(n), this.isVariantNode = gd(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      u[p] !== void 0 && Le(m) && m.set(u[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, md.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Xo.current || xd(), this.shouldReduceMotion = sr.current), process.env.NODE_ENV !== "production" && br(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && $s.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: u, duration: d } = n.accelerate, f = new qu({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: u,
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
    for (t in or) {
      const n = or[t];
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
    for (let i = 0; i < el.length; i++) {
      const r = el[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = m0(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i != null && (typeof i == "string" && (yo(i) || vo(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !et.test(i) && et.test(n) && (i = Lo(t, n))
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
      const o = $o(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Le(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new Ji()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    qo.render(this.render);
  }
}
class bd extends y0 {
  constructor() {
    super(...arguments), this.KeyframeResolver = td;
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
function vd(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function tl(e, t) {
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
    const n = tl(e, t.target.x), i = tl(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, b0 = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = et.parse(e);
    if (r.length > 5)
      return i;
    const o = et.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const u = fe(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= u), typeof r[3 + s] == "number" && (r[3 + s] /= u), o(r);
  }
}, Ws = {
  borderRadius: {
    ..._n,
    applyTo: [...Bo]
  },
  borderTopLeftRadius: _n,
  borderTopRightRadius: _n,
  borderBottomLeftRadius: _n,
  borderBottomRightRadius: _n,
  boxShadow: b0
};
function wd(e, { layout: t, layoutId: n }) {
  return Rt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ws[e] || e === "opacity");
}
function Qo(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (Le(i[s]) || r && Le(r[s]) || wd(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function v0(e) {
  return window.getComputedStyle(e);
}
class w0 extends bd {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = vd;
  }
  mount(t) {
    tt(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Rt.has(n))
      return this.projection?.isProjecting ? Ds(n) : zu(t, n);
    {
      const i = v0(t), r = (wu(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return Go(t, n);
  }
  build(t, n, i) {
    Uo(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Qo(t, n, i);
  }
}
const kd = /* @__PURE__ */ new Set([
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
]), Nd = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function k0(e, t, n, i) {
  vd(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(kd.has(r) ? r : gi(r), t.attrs[r]);
}
function Td(e, t, n) {
  const i = Qo(e, t, n);
  for (const r in e)
    if (Le(e[r]) || Le(t[r])) {
      const o = Wt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class N0 extends bd {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Ae;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Rt.has(n)) {
      const i = Bu(n);
      return i && i.default || 0;
    }
    if (Ho.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = kd.has(n) ? n : gi(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Td(t, n, i);
  }
  build(t, n, i) {
    od(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    k0(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Nd(t.tagName), super.mount(t);
  }
}
const T0 = rr.length;
function Sd(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Sd(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < T0; n++) {
    const i = rr[n], r = e.props[i];
    (oi(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Cd(e, t) {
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
const S0 = [...Yo].reverse(), C0 = Yo.length;
function M0(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => pg(e, n, i)));
}
function A0(e) {
  let t = M0(e), n = nl(), i = !0, r = !1;
  const o = (u) => (d, f) => {
    const h = sn(e, f, u === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...x } = h;
      d = { ...d, ...x, ...m };
    }
    return d;
  };
  function s(u) {
    t = u(e);
  }
  function a(u) {
    const { props: d } = e, f = Sd(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, x = 1 / 0;
    for (let w = 0; w < C0; w++) {
      const N = S0[w], k = n[N], S = d[N] !== void 0 ? d[N] : f[N], M = oi(S), E = N === u ? k.isActive : null;
      E === !1 && (x = w);
      let C = S === f[N] && S !== d[N] && M;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && E === null || // If we didn't and don't have any defined prop for this animation type
      !S && !k.prevProp || // Or if the prop doesn't define an animation
      kr(S) || typeof S == "boolean")
        continue;
      if (N === "exit" && k.isActive && E !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const T = P0(k.prevProp, S);
      let L = T || // If we're making this variant active, we want to always make it active
      N === u && k.isActive && !C && M || // If we removed a higher-priority variant (i is in reverse order)
      w > x && M, b = !1;
      const O = Array.isArray(S) ? S : [S];
      let G = O.reduce(o(N), {});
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
        Os(I) && Os(q) ? re = !Cd(I, q) || T : re = I !== q, re ? I != null ? U(Q) : p.add(Q) : I !== void 0 && p.has(Q) ? U(Q) : k.protectedKeys[Q] = !0;
      }
      k.prevProp = S, k.prevResolvedValues = G, k.isActive && (m = { ...m, ...G }), (i || r) && e.blockInitialAnimation && (L = !1);
      const ie = C && T;
      L && (!ie || b) && h.push(...O.map((Q) => {
        const I = { type: N };
        if (typeof Q == "string" && (i || r) && !ie && e.manuallyAnimateOnMount && e.parent) {
          const { parent: q } = e, re = sn(q, Q);
          if (q.enteringChildren && re) {
            const { delayChildren: we } = re.transition || {};
            I.delay = Yu(q.enteringChildren, e, we);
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
  function l(u, d) {
    if (n[u].isActive === d)
      return Promise.resolve();
    e.variantChildren?.forEach((h) => h.animationState?.setActive(u, d)), n[u].isActive = d;
    const f = a(u);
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
      n = nl(), r = !0;
    }
  };
}
function P0(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Cd(t, e) : !1;
}
function qt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function nl() {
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
function Us(e, t) {
  e.min = t.min, e.max = t.max;
}
function ct(e, t) {
  Us(e.x, t.x), Us(e.y, t.y);
}
function il(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Md = 1e-4, E0 = 1 - Md, D0 = 1 + Md, Ad = 0.01, L0 = 0 - Ad, R0 = 0 + Ad;
function He(e) {
  return e.max - e.min;
}
function V0(e, t, n) {
  return Math.abs(e - t) <= n;
}
function rl(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = fe(t.min, t.max, e.origin), e.scale = He(n) / He(t), e.translate = fe(n.min, n.max, e.origin) - e.originPoint, (e.scale >= E0 && e.scale <= D0 || isNaN(e.scale)) && (e.scale = 1), (e.translate >= L0 && e.translate <= R0 || isNaN(e.translate)) && (e.translate = 0);
}
function Qn(e, t, n, i) {
  rl(e.x, t.x, n.x, i ? i.originX : void 0), rl(e.y, t.y, n.y, i ? i.originY : void 0);
}
function sl(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + He(t);
}
function F0(e, t, n, i) {
  sl(e.x, t.x, n.x, i?.x), sl(e.y, t.y, n.y, i?.y);
}
function ol(e, t, n, i = 0) {
  const r = i ? fe(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + He(t);
}
function ar(e, t, n, i) {
  ol(e.x, t.x, n.x, i?.x), ol(e.y, t.y, n.y, i?.y);
}
function al(e, t, n, i, r) {
  return e -= t, e = ir(e, 1 / n, i), r !== void 0 && (e = ir(e, 1 / r, i)), e;
}
function I0(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (yt.test(t) && (t = parseFloat(t), t = fe(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = fe(o.min, o.max, i);
  e === o && (a -= t), e.min = al(e.min, t, n, a, r), e.max = al(e.max, t, n, a, r);
}
function ll(e, t, [n, i, r], o, s) {
  I0(e, t[n], t[i], t[r], t.scale, o, s);
}
const $0 = ["x", "scaleX", "originX"], O0 = ["y", "scaleY", "originY"];
function cl(e, t, n, i) {
  ll(e.x, t, $0, n ? n.x : void 0, i ? i.x : void 0), ll(e.y, t, O0, n ? n.y : void 0, i ? i.y : void 0);
}
function ul(e) {
  return e.translate === 0 && e.scale === 1;
}
function Pd(e) {
  return ul(e.x) && ul(e.y);
}
function dl(e, t) {
  return e.min === t.min && e.max === t.max;
}
function B0(e, t) {
  return dl(e.x, t.x) && dl(e.y, t.y);
}
function fl(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Ed(e, t) {
  return fl(e.x, t.x) && fl(e.y, t.y);
}
function hl(e) {
  return He(e.x) / He(e.y);
}
function pl(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function gt(e) {
  return [e("x"), e("y")];
}
function z0(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: u, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: x } = n;
    u && (i = `perspective(${u}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), x && (i += `skewY(${x}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const j0 = Bo.length, ml = (e) => typeof e == "string" ? parseFloat(e) : e, gl = (e) => typeof e == "number" || W.test(e);
function _0(e, t, n, i, r, o) {
  r ? (e.opacity = fe(0, n.opacity ?? 1, W0(i)), e.opacityExit = fe(t.opacity ?? 1, 0, U0(i))) : o && (e.opacity = fe(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < j0; s++) {
    const a = Bo[s];
    let l = xl(t, a), u = xl(n, a);
    if (l === void 0 && u === void 0)
      continue;
    l || (l = 0), u || (u = 0), l === 0 || u === 0 || gl(l) === gl(u) ? (e[a] = Math.max(fe(ml(l), ml(u), i), 0), (yt.test(u) || yt.test(l)) && (e[a] += "%")) : e[a] = u;
  }
  (t.rotate || n.rotate) && (e.rotate = fe(t.rotate || 0, n.rotate || 0, i));
}
function xl(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const W0 = /* @__PURE__ */ Dd(0, 0.5, hu), U0 = /* @__PURE__ */ Dd(0.5, 0.95, dt);
function Dd(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Ln(e, t, i));
}
function Ld(e, t, n) {
  const i = Le(e) ? e : Dt(e);
  return i.start(wr("", i, t, n)), i.animation;
}
function ai(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const H0 = (e, t) => e.depth - t.depth;
class G0 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    xo(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    an(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(H0), this.isDirty = !1, this.children.forEach(t);
  }
}
function q0(e, t) {
  const n = je.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (Et(i), e(o - t));
  };
  return ae.setup(i, !0), () => Et(i);
}
function Ki(e) {
  return Le(e) ? e.get() : e;
}
class K0 {
  constructor() {
    this.members = [];
  }
  add(t) {
    xo(this.members, t);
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
const Yi = {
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
}, qr = ["", "X", "Y", "Z"], Y0 = 1e3;
let X0 = 0;
function Kr(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Rd(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Ju(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ae, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Rd(i);
}
function Vd({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = X0++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(J0), this.nodes.forEach(sx), this.nodes.forEach(ox), this.nodes.forEach(ex);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new G0());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new Ji()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = On(s) && !h0(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: u } = this.options;
      if (u && !u.current && u.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let d, f = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        ae.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = q0(h, 250), Yi.hasAnimatedSinceResize && (Yi.hasAnimatedSinceResize = !1, this.nodes.forEach(vl)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && u && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || u.getDefaultTransition() || dx, { onLayoutAnimationStart: x, onLayoutAnimationComplete: v } = u.getProps(), w = !this.targetLayout || !Ed(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (w || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...Io(m, "layout"),
            onPlay: x,
            onComplete: v
          };
          (u.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(d, N, k.path);
        } else
          f || vl(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(ax), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Rd(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      this.isLayoutDirty = !0;
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        f.shouldResetTransform = !0, (typeof f.latestValues.x == "string" || typeof f.latestValues.y == "string") && (f.isLayoutDirty = !0), f.updateScroll("snapshot"), f.options.layoutRoot && f.willUpdate(!1);
      }
      const { layoutId: a, layout: l } = this.options;
      if (a === void 0 && !l)
        return;
      const u = this.getTransformTemplate();
      this.prevTransformTemplateValue = u ? u(this.latestValues, "") : void 0, this.updateSnapshot(), s && this.notifyListeners("willUpdate");
    }
    update() {
      if (this.updateScheduled = !1, this.isUpdateBlocked()) {
        const l = this.updateBlockedByResize;
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(nx), this.nodes.forEach(yl);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(bl);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(ix), this.nodes.forEach(rx), this.nodes.forEach(Q0), this.nodes.forEach(Z0)) : this.nodes.forEach(bl), this.clearAllSnapshots();
      const a = je.now();
      Pe.delta = ft(0, 1e3 / 60, a - Pe.timestamp), Pe.timestamp = a, Pe.isProcessing = !0, Or.update.process(Pe), Or.preRender.process(Pe), Or.render.process(Pe), Pe.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, qo.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(tx), this.sharedNodes.forEach(lx);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Pd(this.projectionDelta), l = this.getTransformTemplate(), u = l ? l(this.latestValues, "") : void 0, d = u !== this.prevTransformTemplateValue;
      s && this.instance && (a || Zt(this.latestValues) || d) && (r(this.instance, u), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), fx(l), {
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
      if (!(this.scroll?.wasRoot || this.path.some(hx))) {
        const { scroll: u } = this.root;
        u && (xt(a.x, u.offset.x), xt(a.y, u.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = Ae();
      if (ct(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const u = this.path[l], { scroll: d, options: f } = u;
        u !== this.root && d && f.layoutScroll && (d.wasRoot && ct(a, s), xt(a.x, d.offset.x), xt(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const u = l || Ae();
      ct(u, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (xt(u.x, -f.scroll.offset.x), xt(u.y, -f.scroll.offset.y)), Zt(f.latestValues) && Wi(u, f.latestValues, f.layout?.layoutBox);
      }
      return Zt(this.latestValues) && Wi(u, this.latestValues, this.layout?.layoutBox), u;
    }
    removeTransform(s) {
      const a = Ae();
      ct(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const u = this.path[l];
        if (!Zt(u.latestValues))
          continue;
        let d;
        u.instance && (js(u.latestValues) && u.updateSnapshot(), d = Ae(), ct(d, u.measurePageBox())), cl(a, u.latestValues, u.snapshot?.layoutBox, d);
      }
      return Zt(this.latestValues) && cl(a, this.latestValues), a;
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
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Ae(), this.targetWithTransforms = Ae()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), F0(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : ct(this.target, this.layout.layoutBox), ud(this.target, this.targetDelta)) : ct(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || js(this.parent.latestValues) || cd(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Ae(), this.relativeTargetOrigin = Ae(), ar(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), ct(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Pe.timestamp && (l = !1), l)
        return;
      const { layout: u, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(u || d))
        return;
      ct(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Wg(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = Ae());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (il(this.prevProjectionDelta.x, this.projectionDelta.x), il(this.prevProjectionDelta.y, this.projectionDelta.y)), Qn(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !pl(this.projectionDelta.x, this.prevProjectionDelta.x) || !pl(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      const u = this.snapshot, d = u ? u.latestValues : {}, f = { ...this.latestValues }, h = Sn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Ae(), m = u ? u.source : void 0, x = this.layout ? this.layout.source : void 0, v = m !== x, w = this.getStack(), N = !w || w.members.length <= 1, k = !!(v && !N && this.options.crossfade === !0 && !this.path.some(ux));
      this.animationProgress = 0;
      let S;
      const M = l?.interpolateProjection(s);
      this.mixTargetDelta = (E) => {
        const C = E / 1e3, T = M?.(C);
        T ? (h.x.translate = T.x, h.x.scale = fe(s.x.scale, 1, C), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = T.y, h.y.scale = fe(s.y.scale, 1, C), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (wl(h.x, s.x, C), wl(h.y, s.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (ar(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), cx(this.relativeTarget, this.relativeTargetOrigin, p, C), S && B0(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = Ae()), ct(S, this.relativeTarget)), v && (this.animationValues = f, _0(f, d, this.latestValues, C, k, N)), T && T.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = T.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Et(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ae.update(() => {
        Yi.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Dt(0)), this.motionValue.jump(0, !1), this.currentAnimation = Ld(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), mm(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Y0), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: u } = s;
      let { target: d } = s;
      if (!(!a || !d || !l)) {
        if (this !== s && this.layout && l && Fd(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          d = this.target || Ae();
          const f = He(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = He(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        ct(a, d), Wi(a, u), Qn(this.projectionDeltaWithTransform, this.layoutCorrected, a, u);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new K0()), this.sharedNodes.get(s).add(a);
      const u = a.options.initialPromotionConfig;
      a.promote({
        transition: u ? u.transition : void 0,
        preserveFollowOpacity: u && u.shouldPreserveFollowOpacity ? u.shouldPreserveFollowOpacity(a) : void 0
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
      const u = this.getStack();
      u && u.promote(this, l), s && (this.projectionDelta = void 0, this.needsReset = !0), a && this.setOptions({ transition: a });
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
      const u = {};
      l.z && Kr("z", s, u, this.animationValues);
      for (let d = 0; d < qr.length; d++)
        Kr(`rotate${qr[d]}`, s, u, this.animationValues), Kr(`skew${qr[d]}`, s, u, this.animationValues);
      s.render();
      for (const d in u)
        s.setStaticValue(d, u[d]), this.animationValues && (this.animationValues[d] = u[d]);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = Ki(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const u = this.getLead();
      if (!this.projectionDelta || !this.layout || !u.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Ki(a?.pointerEvents) || ""), this.hasProjected && !Zt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = u.animationValues || u.latestValues;
      this.applyTransformsToTarget();
      let f = z0(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, u.animationValues ? s.opacity = u === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = u === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Ws) {
        if (d[m] === void 0)
          continue;
        const { correct: x, applyTo: v, isCSSVariable: w } = Ws[m], N = f === "none" ? d[m] : x(d[m], u);
        if (v) {
          const k = v.length;
          for (let S = 0; S < k; S++)
            s[v[S]] = N;
        } else
          w ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = u === this ? Ki(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(yl), this.root.sharedNodes.clear();
    }
  };
}
function Q0(e) {
  e.updateLayout();
}
function Z0(e) {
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
      Us(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else Fd(r, t.layoutBox, n) && gt((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = He(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Sn();
    Qn(s, n, t.layoutBox);
    const a = Sn();
    o ? Qn(a, e.applyTransform(i, !0), t.measuredBox) : Qn(a, n, t.layoutBox);
    const l = !Pd(s);
    let u = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = Ae();
          ar(m, t.layoutBox, f.layoutBox, p);
          const x = Ae();
          ar(x, n, h.layoutBox, p), Ed(m, x) || (u = !0), d.options.layoutRoot && (e.relativeTarget = x, e.relativeTargetOrigin = m, e.relativeParent = d);
        }
      }
    }
    e.notifyListeners("didUpdate", {
      layout: n,
      snapshot: t,
      delta: a,
      layoutDelta: s,
      hasLayoutChanged: l,
      hasRelativeLayoutChanged: u
    });
  } else if (e.isLead()) {
    const { onExitComplete: n } = e.options;
    n && n();
  }
  e.options.transition = void 0;
}
function J0(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function ex(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function tx(e) {
  e.clearSnapshot();
}
function yl(e) {
  e.clearMeasurements();
}
function nx(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function bl(e) {
  e.isLayoutDirty = !1;
}
function ix(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function rx(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function vl(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function sx(e) {
  e.resolveTargetDelta();
}
function ox(e) {
  e.calcProjection();
}
function ax(e) {
  e.resetSkewAndRotation();
}
function lx(e) {
  e.removeLeadSnapshot();
}
function wl(e, t, n) {
  e.translate = fe(t.translate, 0, n), e.scale = fe(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function kl(e, t, n, i) {
  e.min = fe(t.min, n.min, i), e.max = fe(t.max, n.max, i);
}
function cx(e, t, n, i) {
  kl(e.x, t.x, n.x, i), kl(e.y, t.y, n.y, i);
}
function ux(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const dx = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Nl = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Tl = Nl("applewebkit/") && !Nl("chrome/") ? Math.round : dt;
function Sl(e) {
  e.min = Tl(e.min), e.max = Tl(e.max);
}
function fx(e) {
  Sl(e.x), Sl(e.y);
}
function Fd(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !V0(hl(t), hl(n), 0.2);
}
function hx(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const px = Vd({
  attachResizeListener: (e, t) => ai(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Yr = {
  current: void 0
}, Id = Vd({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Yr.current) {
      const e = new px({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Yr.current = e;
    }
    return Yr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Tr = cn({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Cl(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function mx(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Cl(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Cl(e[r], null);
        }
      };
  };
}
function gx(...e) {
  return mr.useCallback(mx(...e), e);
}
class xx extends mr.Component {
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
function yx({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = nt(), a = R(null), l = R({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: u } = De(Tr), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = gx(a, d);
  return ao(() => {
    const { width: h, height: p, top: m, left: x, right: v, bottom: w, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", S = n === "left" ? k ? `right: ${v}` : `left: ${x}` : k ? `left: ${x}` : `right: ${v}`, M = i === "bottom" ? `bottom: ${w}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const E = document.createElement("style");
    u && (E.nonce = u);
    const C = r ?? document.head;
    return C.appendChild(E), E.sheet && E.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${S}px !important;
            ${M}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(E) && C.removeChild(E);
    };
  }, [t]), c(xx, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : mr.cloneElement(e, { ref: f }) });
}
const bx = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: u }) => {
  const d = di(vx), f = nt(), h = R(n), p = R(i);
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
  }, [n]), mr.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = c(yx, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: u, children: e }), c(fi.Provider, { value: x, children: e });
};
function vx() {
  return /* @__PURE__ */ new Map();
}
function $d(e = !0) {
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
function wx() {
  return kx(De(fi));
}
function kx(e) {
  return e === null ? !0 : e.isPresent;
}
const Ei = (e) => e.key || "";
function Ml(e) {
  const t = [];
  return Nh.forEach(e, (n) => {
    Th(n) && t.push(n);
  }), t;
}
const $e = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: u }) => {
  const [d, f] = $d(s), h = Ce(() => Ml(e), [e]), p = s && !d ? [] : h.map(Ei), m = R(!0), x = R(h), v = di(() => /* @__PURE__ */ new Map()), w = R(/* @__PURE__ */ new Set()), [N, k] = V(h), [S, M] = V(h);
  ni(() => {
    s && !d && !S.length && f?.();
  }, [d, s, S.length, f]), ni(() => {
    m.current = !1, x.current = h;
    for (let T = 0; T < S.length; T++) {
      const L = Ei(S[T]);
      p.includes(L) ? (v.delete(L), w.current.delete(L)) : v.get(L) !== !0 && v.set(L, !1);
    }
  }, [S, p.length, p.join("-")]);
  const E = [];
  if (h !== N) {
    let T = [...h], L = 0;
    for (const b of S) {
      const O = p.indexOf(Ei(b));
      O === -1 ? (T.splice(L++, 0, b), E.push(b)) : L = O + E.length + 1;
    }
    return o === "wait" && E.length && (T = E), M(Ml(T)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = De(go);
  return c(K, { children: S.map((T) => {
    const L = Ei(T), b = s && !d ? !1 : h === S || p.includes(L), O = () => {
      if (w.current.has(L))
        return;
      if (v.has(L))
        w.current.add(L), v.set(L, !0);
      else
        return;
      let G = !0;
      v.forEach((B) => {
        B || (G = !1);
      }), G && (C?.(), M(x.current), s && f?.(), i && i());
    };
    return c(bx, { isPresent: b, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: u, onExitComplete: b ? void 0 : O, anchorX: a, anchorY: l, children: T }, L);
  }) });
}, Od = cn({ strict: !1 }), Al = {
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
let Pl = !1;
function Nx() {
  if (Pl)
    return;
  const e = {};
  for (const t in Al)
    e[t] = {
      isEnabled: (n) => Al[t].some((i) => !!n[i])
    };
  yd(e), Pl = !0;
}
function Bd() {
  return Nx(), x0();
}
function Tx(e) {
  const t = Bd();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  yd(t);
}
const Sr = /* @__PURE__ */ cn({});
function Sx(e, t) {
  if (Nr(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || oi(n) ? n : void 0,
      animate: oi(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Cx(e) {
  const { initial: t, animate: n } = Sx(e, De(Sr));
  return Ce(() => ({ initial: t, animate: n }), [El(t), El(n)]);
}
function El(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Zo = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function zd(e, t, n) {
  for (const i in t)
    !Le(t[i]) && !wd(i, n) && (e[i] = t[i]);
}
function Mx({ transformTemplate: e }, t) {
  return Ce(() => {
    const n = Zo();
    return Uo(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Ax(e, t) {
  const n = e.style || {}, i = {};
  return zd(i, n, e), Object.assign(i, Mx(e, t)), i;
}
function Px(e, t) {
  const n = {}, i = Ax(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const jd = () => ({
  ...Zo(),
  attrs: {}
});
function Ex(e, t, n, i) {
  const r = Ce(() => {
    const o = jd();
    return od(o, t, Nd(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    zd(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const Dx = /* @__PURE__ */ new Set([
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
function lr(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || Dx.has(e);
}
function Lx(e, t) {
  return e.startsWith("on") ? !lr(e) : t?.(e) ?? !lr(e);
}
function Rx(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || Le(e[o]) || (Lx(o, i) || n === !0 && lr(o) || !t && !lr(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const Vx = [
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
function Jo(e) {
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
      !!(Vx.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function Fx(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const u = (s ?? Jo(e) ? Ex : Px)(t, i, r, e), d = Rx(t, typeof e == "string", o, a), f = e !== lo ? { ...d, ...u, ref: n } : {}, { children: h } = t, p = Ce(() => Le(h) ? h.get() : h, [h]);
  return Sh(e, {
    ...f,
    children: p
  });
}
function Ix({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: $x(n, i, r, e),
    renderState: t()
  };
}
function $x(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Ki(o[h]);
  let { initial: s, animate: a } = e;
  const l = Nr(e), u = gd(e);
  t && u && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !kr(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = $o(e, h[p]);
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
const _d = (e) => (t, n) => {
  const i = De(Sr), r = De(fi), o = () => Ix(e, t, i, r);
  return n ? o() : di(o);
}, Ox = /* @__PURE__ */ _d({
  scrapeMotionValuesFromProps: Qo,
  createRenderState: Zo
}), Bx = /* @__PURE__ */ _d({
  scrapeMotionValuesFromProps: Td,
  createRenderState: jd
}), zx = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function jx(e, t, n) {
  const i = R(n);
  ao(() => {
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
const Wd = cn({});
function bn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function _x(e, t, n, i, r, o) {
  const { visualElement: s } = De(Sr), a = De(Od), l = De(fi), u = De(Tr), d = u.reducedMotion, f = u.skipAnimations, h = R(null), p = R(!1);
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
  const m = h.current, x = De(Wd);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Wx(h.current, n, r, x);
  const v = R(!1);
  ao(() => {
    m && v.current && m.update(n, l);
  });
  const w = n[Zu], N = R(!!w && typeof window < "u" && !window.MotionHandoffIsComplete?.(w) && window.MotionHasOptimisedAnimation?.(w));
  return ni(() => {
    p.current = !0, m && (v.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), z(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(w);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Wx(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: u, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Ud(e.parent)), e.projection.setOptions({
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
    layoutRoot: u,
    layoutAnchor: d
  });
}
function Ud(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Ud(e.parent);
}
function Xr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Tx(i);
  const o = n ? n === "svg" : Jo(e), s = o ? Bx : Ox;
  function a(u, d) {
    let f;
    const h = {
      ...De(Tr),
      ...u,
      layoutId: Ux(u)
    }, { isStatic: p, isValidProp: m } = h, x = Cx(u), v = s(u, p);
    if (!p && typeof window < "u") {
      Hx(h, i);
      const w = Gx(h);
      f = w.MeasureLayout, x.visualElement = _x(e, v, h, r, w.ProjectionNode, o);
    }
    return g(Sr.Provider, { value: x, children: [f && x.visualElement ? c(f, { visualElement: x.visualElement, ...h }) : null, Fx(e, u, jx(v, x.visualElement, d), v, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = co(a);
  return l[zx] = e, l;
}
function Ux({ layoutId: e }) {
  const t = De(go).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Hx(e, t) {
  const n = De(Od).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? un(!1, i, "lazy-strict-mode") : tt(!1, i, "lazy-strict-mode");
  }
}
function Gx(e) {
  const t = Bd(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function qx(e, t) {
  if (typeof Proxy > "u")
    return Xr;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Xr(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && br(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Xr(s, void 0, e, t)), n.get(s))
  });
}
const Kx = (e, t) => t.isSVG ?? Jo(e) ? new N0(t) : new w0(t, {
  allowProjection: e !== lo
});
class Yx extends Ut {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = A0(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    kr(t) && (this.unmountControls = t.subscribe(this.node));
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
let Xx = 0;
class Qx extends Ut {
  constructor() {
    super(...arguments), this.id = Xx++, this.isExitComplete = !1;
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
            const { transition: l, transitionEnd: u, ...d } = a;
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
const Zx = {
  animation: {
    Feature: Yx
  },
  exit: {
    Feature: Qx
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
const Jx = (e) => (t) => Ko(t) && e(t, xi(t));
function Zn(e, t, n, i) {
  return ai(e, t, Jx(n), i);
}
const Hd = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Dl = (e, t) => Math.abs(e - t);
function e1(e, t) {
  const n = Dl(e.x, t.x), i = Dl(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Ll = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Gd {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Di(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Qr(this.lastMoveEventInfo, this.history), x = this.startEvent !== null, v = e1(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!x && !v)
        return;
      const { point: w } = m, { timestamp: N } = Pe;
      this.history.push({ ...w, timestamp: N });
      const { onStart: k, onMove: S } = this.handlers;
      x || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, x) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = x, this.lastMoveEventInfo = Di(x, this.transformPagePoint), ae.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, x) => {
      this.end();
      const { onEnd: v, onSessionEnd: w, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = Qr(m.type === "pointercancel" ? this.lastMoveEventInfo : Di(x, this.transformPagePoint), this.history);
      this.startEvent && v && v(m, k), w && w(m, k);
    }, !Ko(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = xi(t), u = Di(l, this.transformPagePoint), { point: d } = u, { timestamp: f } = Pe;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Qr(u, this.history));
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
      (Ll.has(i.overflowX) || Ll.has(i.overflowY)) && this.scrollPositions.set(n, {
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
function Di(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Rl(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Qr({ point: e }, t) {
  return {
    point: e,
    delta: Rl(e, qd(t)),
    offset: Rl(e, t1(t)),
    velocity: n1(t, 0.1)
  };
}
function t1(e) {
  return e[0];
}
function qd(e) {
  return e[e.length - 1];
}
function n1(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = qd(e);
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
function i1(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? fe(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? fe(n, e, i.max) : Math.min(e, n)), e;
}
function Vl(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function r1(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: Vl(e.x, n, r),
    y: Vl(e.y, t, i)
  };
}
function Fl(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function s1(e, t) {
  return {
    x: Fl(e.x, t.x),
    y: Fl(e.y, t.y)
  };
}
function o1(e, t) {
  let n = 0.5;
  const i = He(e), r = He(t);
  return r > i ? n = /* @__PURE__ */ Ln(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Ln(e.min, e.max - r, t.min)), ft(0, 1, n);
}
function a1(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Hs = 0.35;
function l1(e = Hs) {
  return e === !1 ? e = 0 : e === !0 && (e = Hs), {
    x: Il(e, "left", "right"),
    y: Il(e, "top", "bottom")
  };
}
function Il(e, t, n) {
  return {
    min: $l(e, t),
    max: $l(e, n)
  };
}
function $l(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const c1 = /* @__PURE__ */ new WeakMap();
class u1 {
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
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = Xg(p), !this.openDragLock))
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
      }), x && ae.update(() => x(f, h), !1, !0), Bs(this.visualElement, "transform");
      const { animationState: v } = this.visualElement;
      v && v.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: x, onDrag: v } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: w } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = f1(w), this.currentDirection !== null && x && x(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, w), this.updateAxis("y", h.point, w), this.visualElement.render(), v && ae.update(() => v(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, u = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Gd(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: u
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: Hd(this.visualElement),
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
    if (!i || !Li(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = i1(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && bn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = r1(i.layoutBox, t) : this.constraints = !1, this.elastic = l1(n), r !== this.constraints && !bn(t) && i && this.constraints && !this.hasMutatedConstraints && gt((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = a1(i.layoutBox[o], this.constraints[o]));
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
    const o = Ug(i, r.root, this.visualElement.getTransformPagePoint());
    let s = s1(r.layout.layoutBox, o);
    if (n) {
      const a = n(jg(s));
      this.hasMutatedConstraints = !!a, a && (s = ld(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, u = gt((d) => {
      if (!Li(d, n, this.currentDirection))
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
    return Promise.all(u).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return Bs(this.visualElement, t), i.start(wr(t, i, 0, n, this.visualElement, !1));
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
      if (!Li(n, i, this.currentDirection))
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
        r[s] = o1({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), gt((s) => {
      if (!Li(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: u } = this.constraints[s];
      a.set(fe(l, u, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    c1.set(this.visualElement, this);
    const t = this.visualElement.current, n = Zn(t, "pointerdown", (u) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = u.target, p = h !== t && n0(h);
      d && f && !p && this.start(u);
    });
    let i;
    const r = () => {
      const { dragConstraints: u } = this.getProps();
      bn(u) && u.current && (this.constraints = this.resolveRefConstraints(), i || (i = d1(t, u.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ae.read(r);
    const a = ai(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: u, hasLayoutChanged: d }) => {
      this.isDragging && d && (gt((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += u[f].translate, h.set(h.get() + u[f].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = Hs, dragMomentum: a = !0 } = t;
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
function Ol(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function d1(e, t, n) {
  const i = Qa(e, Ol(n)), r = Qa(t, Ol(n));
  return () => {
    i(), r();
  };
}
function Li(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function f1(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class h1 extends Ut {
  constructor(t) {
    super(t), this.removeGroupControls = dt, this.removeListeners = dt, this.controls = new u1(t);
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
const Zr = (e) => (t, n) => {
  e && ae.update(() => e(t, n), !1, !0);
};
class p1 extends Ut {
  constructor() {
    super(...arguments), this.removePointerDownListener = dt;
  }
  onPointerDown(t) {
    this.session = new Gd(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Hd(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Zr(t),
      onStart: Zr(n),
      onMove: Zr(i),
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
let Jr = !1;
class m1 extends Ch {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Jr && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), Yi.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Jr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ae.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), qo.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Jr = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Kd(e) {
  const [t, n] = $d(), i = De(go);
  return c(m1, { ...e, layoutGroup: i, switchLayoutGroup: De(Wd), isPresent: t, safeToRemove: n });
}
const g1 = {
  pan: {
    Feature: p1
  },
  drag: {
    Feature: h1,
    ProjectionNode: Id,
    MeasureLayout: Kd
  }
};
function Bl(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ae.postRender(() => o(t, xi(t)));
}
class x1 extends Ut {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Zg(t, (n, i) => (Bl(this.node, i, "Start"), (r) => Bl(this.node, r, "End"))));
  }
  unmount() {
  }
}
class y1 extends Ut {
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
function zl(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ae.postRender(() => o(t, xi(t)));
}
class b1 extends Ut {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = r0(t, (r, o) => (zl(this.node, o, "Start"), (s, { success: a }) => zl(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Gs = /* @__PURE__ */ new WeakMap(), es = /* @__PURE__ */ new WeakMap(), v1 = (e) => {
  const t = Gs.get(e.target);
  t && t(e);
}, w1 = (e) => {
  e.forEach(v1);
};
function k1({ root: e, ...t }) {
  const n = e || document;
  es.has(n) || es.set(n, {});
  const i = es.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(w1, { root: e, ...t })), i[r];
}
function N1(e, t, n) {
  const i = k1(t);
  return Gs.set(e, n), i.observe(e), () => {
    Gs.delete(e), i.unobserve(e);
  };
}
const T1 = {
  some: 0,
  all: 1
};
class S1 extends Ut {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : T1[r]
    }, a = (l) => {
      const { isIntersecting: u } = l;
      if (this.isInView === u || (this.isInView = u, o && !u && this.hasEnteredView))
        return;
      u && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", u);
      const { onViewportEnter: d, onViewportLeave: f } = this.node.getProps(), h = u ? d : f;
      h && h(l);
    };
    this.stopObserver = N1(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(C1(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function C1({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const M1 = {
  inView: {
    Feature: S1
  },
  tap: {
    Feature: b1
  },
  focus: {
    Feature: y1
  },
  hover: {
    Feature: x1
  }
}, A1 = {
  layout: {
    ProjectionNode: Id,
    MeasureLayout: Kd
  }
}, P1 = {
  ...Zx,
  ...M1,
  ...g1,
  ...A1
}, E1 = /* @__PURE__ */ qx(P1, Kx);
function Yd(e) {
  const t = di(() => Dt(e)), { isStatic: n } = De(Tr);
  if (n) {
    const [, i] = V(e);
    z(() => t.on("change", i), []);
  }
  return t;
}
function Xd(e, t) {
  const n = Yd(t()), i = () => n.set(t());
  return i(), ni(() => {
    const r = () => ae.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), Et(i);
    };
  }), n;
}
function D1(e) {
  Yn.current = [], e();
  const t = Xd(Yn.current, e);
  return Yn.current = void 0, t;
}
function L1(e, t, n, i) {
  if (typeof e == "function")
    return D1(e);
  const o = typeof t == "function" ? t : p0(t, n, i), s = Array.isArray(e) ? jl(e, o) : jl([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function jl(e, t) {
  const n = di(() => []);
  return Xd(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ye() {
  !Xo.current && xd();
  const [e] = V(sr.current);
  return process.env.NODE_ENV !== "production" && br(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function ea(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Qd(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && ea(t) ? jo(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function R1(e, t, n) {
  return e * (t + 1) + n * t;
}
function _l(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function V1(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (an(e, r), i--);
  }
}
function F1(e, t, n, i, r, o) {
  V1(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: fe(r, o, i[s]),
      easing: /* @__PURE__ */ xu(n, s)
    });
}
function I1(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function $1(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const O1 = "easeInOut", ts = 20;
function B1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, u = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      u.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      u.set(m.name, _l(f, m.at, d, u));
      continue;
    }
    let [x, v, w = {}] = m;
    w.at !== void 0 && (f = _l(f, w.at, d, u));
    let N = 0;
    const k = (S, M, E, C = 0, T = 0) => {
      const L = z1(S), { delay: b = 0, times: O = Fu(L), type: G = t.type || "keyframes", repeat: B, repeatType: Z, repeatDelay: U = 0, ...ie } = M;
      let { ease: te = t.ease || "easeOut", duration: Q } = M;
      const I = typeof b == "function" ? b(C, T) : b, q = L.length, re = Fo(G) ? G : r?.[G || "keyframes"];
      if (q <= 2 && re) {
        let Te = 100;
        if (q === 2 && W1(L)) {
          const ne = L[1] - L[0];
          Te = Math.abs(ne);
        }
        const me = {
          ...t,
          ...ie
        };
        Q !== void 0 && (me.duration = /* @__PURE__ */ Ke(Q));
        const j = Eu(me, Te, re);
        te = j.ease, Q = j.duration;
      }
      Q ?? (Q = o);
      const we = f + I;
      O.length === 1 && O[0] === 0 && (O[1] = 1);
      const it = O.length - L.length;
      if (it > 0 && Vu(O, it), L.length === 1 && L.unshift(null), B && un(B < ts, `Sequence segments can't repeat ${B} times — ignoring repeat option. Use a value below ${ts} or apply repeat at the sequence level instead.`), B && B < ts) {
        const Te = Q > 0 ? U / Q : 0;
        Q = R1(Q, B, U);
        const me = [...L], j = [...O];
        te = Array.isArray(te) ? [...te] : [te];
        const ne = [...te], ke = Z === "reverse" || Z === "mirror";
        let P = me, ee = ne;
        ke && (P = [...me].reverse(), Z === "reverse" && (ee = [...ne].reverse().map((le) => typeof le == "function" ? /* @__PURE__ */ wo(le) : le)));
        for (let le = 0; le < B; le++) {
          const _e = ke && le % 2 === 0, Ne = _e ? P : me, Ft = _e ? ee : ne, ot = (le + 1) * (1 + Te);
          Te > 0 && (L.push(L[L.length - 1]), O.push(ot), te.push("linear")), L.push(...Ne);
          for (let y = 0; y < Ne.length; y++)
            O.push(j[y] + ot), te.push(y === 0 ? "linear" : /* @__PURE__ */ xu(Ft, y - 1));
        }
        I1(O, B, Te);
      }
      const Re = we + Q;
      F1(E, L, te, O, we, Re), N = Math.max(I + Q, N), h = Math.max(Re, h);
    };
    if (Le(x)) {
      const S = Wl(x, a);
      k(v, w, Ul("default", S));
    } else {
      const S = Qd(x, v, i, l), M = S.length;
      for (let E = 0; E < M; E++) {
        v = v, w = w;
        const C = S[E], T = Wl(C, a);
        for (const L in v)
          k(v[L], j1(w, L), Ul(L, T), E, M);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const x in p) {
      const v = p[x];
      v.sort($1);
      const w = [], N = [], k = [];
      for (let C = 0; C < v.length; C++) {
        const { at: T, value: L, easing: b } = v[C];
        w.push(L), N.push(/* @__PURE__ */ Ln(0, h, T)), k.push(b || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), w.unshift(w[0]), k.unshift(O1)), N[N.length - 1] !== 1 && (N.push(1), w.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(m);
      S.keyframes[x] = w;
      const { type: M, ...E } = t;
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
function Wl(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Ul(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function z1(e) {
  return Array.isArray(e) ? e : [e];
}
function j1(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const _1 = (e) => typeof e == "number", W1 = (e) => e.every(_1);
function U1(e, t) {
  return Le(e) || typeof e == "number" || typeof e == "string" && !ea(t);
}
function Zd(e, t, n, i) {
  const r = [];
  if (U1(e, t))
    r.push(Ld(e, ea(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Qd(e, t, i), s = o.length;
    tt(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], u = { ...n };
      "delay" in u && typeof u.delay == "function" && (u.delay = u.delay(a, s)), l instanceof Element ? r.push(...Kg(l, t, u, md.get(l))) : r.push(...rd(kg(l) ?? Yg, l, t, u));
    }
  }
  return r;
}
function H1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = Dt(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return B1(r, t, n, { spring: si }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Zd(l, s, a));
  }), i;
}
function G1(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function q1(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], u;
    const d = {};
    if (n !== void 0 && (d.reduceMotion = n), i !== void 0 && (d.skipAnimations = i), G1(o)) {
      const { onComplete: h, ...p } = s || {};
      typeof h == "function" && (u = h), l = H1(o, { ...d, ...p }, t);
    } else {
      const { onComplete: h, ...p } = a || {};
      typeof h == "function" && (u = h), l = Zd(o, s, { ...d, ...p }, t);
    }
    const f = new Km(l);
    return u && f.finished.then(u), t && (t.animations.push(f), f.finished.then(() => {
      an(t.animations, f);
    })), f;
  }
  return r;
}
const ns = Object.assign(q1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: wg,
  removeEffect: nd
}), Y = E1;
function li(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function B5(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Jd(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function yi(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Jd(t);
}
function ef(e, t = Date.now()) {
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
function K1(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function z5(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function oe(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Y1 = typeof window > "u" ? z : st, X1 = he.out;
function ta(e) {
  const t = R(null), [n, i] = V(0), [r, o] = V(!1), [s, a] = V(e), l = R(e);
  l.current !== e && (l.current = e, s && a(!1)), Y1(() => {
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
  const u = ye();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: u ? 0 : X.settle, ease: X1 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const Q1 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function cr(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function Z1({ startedAt: e, className: t }) {
  const [n, i] = V(() => Date.now());
  z(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ c("span", { "aria-hidden": "true", className: t, children: yi(r) });
}
function tf({ open: e }) {
  const t = ye() === !0;
  return /* @__PURE__ */ c(
    Y.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : X.tick, ease: he.out },
      children: /* @__PURE__ */ c(H, { name: "chevron-down" })
    }
  );
}
function nf({ open: e, id: t, className: n, children: i }) {
  const r = ta(e);
  return /* @__PURE__ */ c(Y.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ c("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function J1(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(cr(e, Date.now()))} seconds`;
  const n = cr(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function rf({ step: e, defaultOpen: t }) {
  const [n, i] = V(t ?? e.status === "failed");
  z(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = nt(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, u = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: u ? () => i((d) => !d) : void 0,
        "aria-expanded": u ? n : void 0,
        "aria-controls": u ? r : void 0,
        className: $(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          u && !s && !o && "hover:bg-raised",
          !u && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: $("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ c(H, { name: Q1[e.status] }) }),
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: $("text-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ c(Z1, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: yi(cr(e, Date.now())) }),
          u ? /* @__PURE__ */ c(tf, { open: n }) : null,
          /* @__PURE__ */ c("span", { className: "sr-only", children: J1(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(nf, { open: n && u, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ c("span", { className: "text-label text-muted", children: "Input" }),
        /* @__PURE__ */ c("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ c("span", { className: "text-label text-muted", children: "Output" }),
        /* @__PURE__ */ c("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function ey(e) {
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
function ty({ steps: e, defaultCollapsed: t }) {
  const [n, i] = V(!t), r = nt();
  z(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + cr(a, Date.now()), 0);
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
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ c(H, { name: "dots" }) }),
          /* @__PURE__ */ g("span", { className: "text-label text-muted", children: [
            e.length,
            " steps"
          ] }),
          /* @__PURE__ */ g("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ c("span", { "aria-hidden": "true", children: "· " }),
            yi(o)
          ] }),
          /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ c(tf, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ c(nf, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ c(rf, { step: s }, s.id)) })
  ] });
}
function ny({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ c("div", { className: "flex flex-col gap-[2px]", children: ey(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ c(ty, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ c(rf, { step: n.step }, n.step.id)
  ) });
}
function iy({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ g("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ c("span", { className: "text-pass", children: /* @__PURE__ */ c(H, { name: "check" }) }),
      /* @__PURE__ */ c("span", { className: "text-caption text-ink-soft", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ c("span", { className: "text-fail", children: /* @__PURE__ */ c(H, { name: "xmark" }) }),
      /* @__PURE__ */ g("span", { className: "text-caption text-ink-soft", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ g("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ c("span", { className: $("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ c(H, { name: "warning" }) }),
      /* @__PURE__ */ c("span", { className: "text-caption shrink-0 text-ink-soft", children: o.label || o.rule }),
      /* @__PURE__ */ c("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function ry({ startedAt: e }) {
  const [t, n] = V(() => Date.now());
  return z(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ c(K, { children: yi(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function j5({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error || "Something broke on my end." : null, s = [
    e.revision != null ? li(e.revision) : null,
    n ? /* @__PURE__ */ c(ry, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Jd(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ c("span", { className: "text-pass", children: /* @__PURE__ */ c(H, { name: "check" }) }) : n ? null : /* @__PURE__ */ c("span", { className: "text-fail", children: /* @__PURE__ */ c(H, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ c("span", { className: "text-caption text-muted", children: s.map((a, l) => /* @__PURE__ */ g("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ c(ny, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ c(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ c(iy, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ c("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function Hl(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const ci = Mr(/[A-Za-z]/), na = Mr(/[\dA-Za-z]/);
function sy(e) {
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
const Cr = Mr(new RegExp("\\p{P}|\\p{S}", "u")), ln = Mr(/\s/);
function Mr(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function oy(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const Ar = (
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
      return uy;
    if (typeof e == "function")
      return Pr(e);
    if (typeof e == "object")
      return Array.isArray(e) ? ay(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        ly(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return cy(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function ay(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = Ar(e[n]);
  return Pr(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function ly(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return Pr(n);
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
function cy(e) {
  return Pr(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Pr(e) {
  return t;
  function t(n, i, r) {
    return !!(dy(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function uy() {
  return !0;
}
function dy(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const sf = [], fy = !0, Jn = !1, qs = "skip";
function of(e, t, n, i) {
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
  const u = Ar(o), d = r ? 1 : -1;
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
      const w = !o || u(h, p, m[m.length - 1] || void 0);
      let N = sf;
      if (a && w && (N = Gl(a(h, m, p)), N[0] === Jn))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== qs) {
          let S = (r ? -1 : k.children.length) + d;
          const M = [...m, k];
          for (; S > -1 && S < k.children.length; ) {
            const E = k.children[S], C = f(E, S, M)();
            if (C[0] === Jn)
              return C;
            S = typeof C[1] == "number" ? C[1] : S + d;
          }
        }
      }
      if (l && w) {
        const k = Gl(l(h, m, p));
        if (k[0] === qs)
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
function Gl(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [fy, e] : e == null ? sf : [e];
}
function hy(e, t, n) {
  const r = Ar((n || {}).ignore || []), o = py(t);
  let s = -1;
  for (; ++s < o.length; )
    of(e, a);
  function a(u, d, f) {
    if (u.type === "text" && typeof f == "number")
      return l(u, d, f);
    if (r(u, f, d[d.length - 1])) return qs;
  }
  function l(u, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let x = 0, v = !1, w = [];
    p.lastIndex = 0;
    let N = p.exec(u.value);
    for (; N; ) {
      const S = N.index, M = {
        index: N.index,
        input: N.input,
        stack: [...d, u]
      };
      let E = m(...N, M);
      if (typeof E == "string" && (E = E.length > 0 ? { type: "text", value: E } : void 0), E === !1)
        p.lastIndex = S + 1;
      else {
        if (x !== S && k({ type: "text", value: u.value.slice(x, S) }), Array.isArray(E))
          for (const C of E) k(C);
        else E && k(E);
        x = S + N[0].length, v = !0;
      }
      if (!p.global)
        break;
      N = p.exec(u.value);
    }
    return v ? (x < u.value.length && k({ type: "text", value: u.value.slice(x) }), h.children.splice(f, 1, ...w)) : w = [u], f + w.length;
    function k(S) {
      const M = w[w.length - 1];
      M && M.type === "text" && S.type === "text" ? M.value += S.value : w.push(S);
    }
  }
}
function py(e) {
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
    t.push([my(r[0]), gy(r[1])]);
  }
  return t;
}
function my(e) {
  return typeof e == "string" ? new RegExp(oy(e), "g") : e;
}
function gy(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const is = "phrasing", rs = ["autolink", "link", "image", "label"];
function xy() {
  return {
    transforms: [Ty],
    enter: {
      literalAutolink: by,
      literalAutolinkEmail: ss,
      literalAutolinkHttp: ss,
      literalAutolinkWww: ss
    },
    exit: {
      literalAutolink: Ny,
      literalAutolinkEmail: ky,
      literalAutolinkHttp: vy,
      literalAutolinkWww: wy
    }
  };
}
function yy() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: is,
        notInConstruct: rs
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: is,
        notInConstruct: rs
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: is,
        notInConstruct: rs
      }
    ]
  };
}
function by(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function ss(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function vy(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function wy(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function ky(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function Ny(e) {
  this.exit(e);
}
function Ty(e) {
  hy(
    e,
    [
      [/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, Sy],
      [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, Cy]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function Sy(e, t, n, i, r) {
  let o = "";
  if (!af(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !My(n)))
    return !1;
  const s = Ay(n + i);
  if (!s[0]) return !1;
  const a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0] }]
  };
  return s[1] ? [a, { type: "text", value: s[1] }] : a;
}
function Cy(e, t, n, i) {
  return (
    // Not an expected previous character.
    !af(i, !0) || // Label ends in not allowed character.
    /[-\d_]$/.test(n) ? !1 : {
      type: "link",
      title: null,
      url: "mailto:" + t + "@" + n,
      children: [{ type: "text", value: t + "@" + n }]
    }
  );
}
function My(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
}
function Ay(e) {
  const t = /[!"&'),.:;<>?\]}]+$/.exec(e);
  if (!t)
    return [e, void 0];
  e = e.slice(0, t.index);
  let n = t[0], i = n.indexOf(")");
  const r = Hl(e, "(");
  let o = Hl(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function af(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || ln(n) || Cr(n)) && (!t || n !== 47);
}
function bi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
lf.peek = $y;
function Py() {
  this.buffer();
}
function Ey(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Dy() {
  this.buffer();
}
function Ly(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Ry(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = bi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Vy(e) {
  this.exit(e);
}
function Fy(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = bi(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function Iy(e) {
  this.exit(e);
}
function $y() {
  return "[";
}
function lf(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function Oy() {
  return {
    enter: {
      gfmFootnoteCallString: Py,
      gfmFootnoteCall: Ey,
      gfmFootnoteDefinitionLabelString: Dy,
      gfmFootnoteDefinition: Ly
    },
    exit: {
      gfmFootnoteCallString: Ry,
      gfmFootnoteCall: Vy,
      gfmFootnoteDefinitionLabelString: Fy,
      gfmFootnoteDefinition: Iy
    }
  };
}
function By(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: lf },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const u = o.enter("footnoteDefinition"), d = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), d(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? cf : zy
      )
    )), u(), l;
  }
}
function zy(e, t, n) {
  return t === 0 ? e : cf(e, t, n);
}
function cf(e, t, n) {
  return (n ? "" : "    ") + e;
}
const jy = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
ia.attention = Gy;
ia.peek = qy;
function _y() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Uy },
    exit: { strikethrough: Hy }
  };
}
function Wy() {
  return {
    handlers: { delete: ia },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: jy
      }
    ]
  };
}
function Uy(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function Hy(e) {
  this.exit(e);
}
function ia(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function Gy() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function qy() {
  return "~";
}
function Ky(e) {
  return e.length;
}
function Yy(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || Ky, o = [], s = [], a = [], l = [];
  let u = 0, d = -1;
  for (; ++d < e.length; ) {
    const x = [], v = [];
    let w = -1;
    for (e[d].length > u && (u = e[d].length); ++w < e[d].length; ) {
      const N = Xy(e[d][w]);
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
    for (; ++f < u; )
      o[f] = ql(i[f]);
  else {
    const x = ql(i);
    for (; ++f < u; )
      o[f] = x;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < u; ) {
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
    const x = s[d], v = a[d], w = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : u;
    f = -1;
    const N = [];
    for (; ++f < w; ) {
      const k = x[f] || "";
      let S = "", M = "";
      if (n.alignDelimiters !== !1) {
        const E = l[f] - (v[f] || 0), C = o[f];
        if (C === 114)
          S = " ".repeat(E);
        else if (C === 99) {
          const T = E / 2;
          E % 2 ? (S = " ".repeat(T + 0.5), M = " ".repeat(T - 0.5)) : (S = " ".repeat(T), M = S);
        } else
          M = " ".repeat(E);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(S), N.push(k), n.alignDelimiters !== !1 && N.push(M), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== w - 1) && N.push("|");
    }
    m.push(
      n.delimiterEnd === !1 ? N.join("").replace(/ +$/, "") : N.join("")
    );
  }
  return m.join(`
`);
}
function Xy(e) {
  return e == null ? "" : String(e);
}
function ql(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function Qy(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    Zy
  );
  return r(), s;
}
function Zy(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function Jy(e, t) {
  return Kl(e, t.inConstruct, !0) && !Kl(e, t.notInConstruct, !1);
}
function Kl(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function Yl(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && Jy(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function eb(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function tb(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function nb(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function ib(e, t, n, i) {
  const r = nb(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (tb(e, n)) {
    const f = n.enter("codeIndented"), h = n.indentLines(o, rb);
    return f(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(eb(o, r) + 1, 3)), u = n.enter("codeFenced");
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
`)), d += a.move(l), u(), d;
}
function rb(e, t, n) {
  return (n ? "" : "    ") + e;
}
function ra(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function sb(e, t, n, i) {
  const r = ra(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
  let a = n.enter("label");
  const l = n.createTracker(i);
  let u = l.move("[");
  return u += l.move(
    n.safe(n.associationId(e), {
      before: u,
      after: "]",
      ...l.current()
    })
  ), u += l.move("]: "), a(), // If there’s no url, or…
  !e.url || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (a = n.enter("destinationLiteral"), u += l.move("<"), u += l.move(
    n.safe(e.url, { before: u, after: ">", ...l.current() })
  ), u += l.move(">")) : (a = n.enter("destinationRaw"), u += l.move(
    n.safe(e.url, {
      before: u,
      after: e.title ? " " : `
`,
      ...l.current()
    })
  )), a(), e.title && (a = n.enter(`title${o}`), u += l.move(" " + r), u += l.move(
    n.safe(e.title, {
      before: u,
      after: r,
      ...l.current()
    })
  ), u += l.move(r), a()), s(), u;
}
function ob(e) {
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
function ur(e) {
  if (e === null || Xe(e) || ln(e))
    return 1;
  if (Cr(e))
    return 2;
}
function dr(e, t, n) {
  const i = ur(e), r = ur(t);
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
uf.peek = ab;
function uf(e, t, n, i) {
  const r = ob(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const u = l.charCodeAt(0), d = dr(
    i.before.charCodeAt(i.before.length - 1),
    u,
    r
  );
  d.inside && (l = ui(u) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = dr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ui(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function ab(e, t, n) {
  return n.options.emphasis || "*";
}
function df(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), of(e, o, a, r);
  function a(l, u) {
    const d = u[u.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const lb = {};
function sa(e, t) {
  const n = lb, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return ff(e, i, r);
}
function ff(e, t, n) {
  if (cb(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return Xl(e.children, t, n);
  }
  return Array.isArray(e) ? Xl(e, t, n) : "";
}
function Xl(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = ff(e[r], t, n);
  return i.join("");
}
function cb(e) {
  return !!(e && typeof e == "object");
}
function ub(e, t) {
  let n = !1;
  return df(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Jn;
  }), !!((!e.depth || e.depth < 3) && sa(e) && (t.options.setext || n));
}
function db(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (ub(e, n)) {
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
  let u = n.containerPhrasing(e, {
    before: "# ",
    after: `
`,
    ...o.current()
  });
  return /^[\t ]/.test(u) && (u = ui(u.charCodeAt(0)) + u.slice(1)), u = u ? s + " " + u : s, n.options.closeAtx && (u += " " + s), l(), a(), u;
}
hf.peek = fb;
function hf(e) {
  return e.value || "";
}
function fb() {
  return "<";
}
pf.peek = hb;
function pf(e, t, n, i) {
  const r = ra(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
  let a = n.enter("label");
  const l = n.createTracker(i);
  let u = l.move("![");
  return u += l.move(
    n.safe(e.alt, { before: u, after: "]", ...l.current() })
  ), u += l.move("]("), a(), // If there’s no url but there is a title…
  !e.url && e.title || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (a = n.enter("destinationLiteral"), u += l.move("<"), u += l.move(
    n.safe(e.url, { before: u, after: ">", ...l.current() })
  ), u += l.move(">")) : (a = n.enter("destinationRaw"), u += l.move(
    n.safe(e.url, {
      before: u,
      after: e.title ? " " : ")",
      ...l.current()
    })
  )), a(), e.title && (a = n.enter(`title${o}`), u += l.move(" " + r), u += l.move(
    n.safe(e.title, {
      before: u,
      after: r,
      ...l.current()
    })
  ), u += l.move(r), a()), u += l.move(")"), s(), u;
}
function hb() {
  return "!";
}
mf.peek = pb;
function mf(e, t, n, i) {
  const r = e.referenceType, o = n.enter("imageReference");
  let s = n.enter("label");
  const a = n.createTracker(i);
  let l = a.move("![");
  const u = n.safe(e.alt, {
    before: l,
    after: "]",
    ...a.current()
  });
  l += a.move(u + "]["), s();
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !u || u !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function pb() {
  return "!";
}
gf.peek = mb;
function gf(e, t, n) {
  let i = e.value || "", r = "`", o = -1;
  for (; new RegExp("(^|[^`])" + r + "([^`]|$)").test(i); )
    r += "`";
  for (/[^ \r\n]/.test(i) && (/^[ \r\n]/.test(i) && /[ \r\n]$/.test(i) || /^`|`$/.test(i)) && (i = " " + i + " "); ++o < n.unsafe.length; ) {
    const s = n.unsafe[o], a = n.compilePattern(s);
    let l;
    if (s.atBreak)
      for (; l = a.exec(i); ) {
        let u = l.index;
        i.charCodeAt(u) === 10 && i.charCodeAt(u - 1) === 13 && u--, i = i.slice(0, u) + " " + i.slice(l.index + 1);
      }
  }
  return r + i + r;
}
function mb() {
  return "`";
}
function xf(e, t) {
  const n = sa(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
yf.peek = gb;
function yf(e, t, n, i) {
  const r = ra(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (xf(e, n)) {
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
  let u = s.move("[");
  return u += s.move(
    n.containerPhrasing(e, {
      before: u,
      after: "](",
      ...s.current()
    })
  ), u += s.move("]("), l(), // If there’s no url but there is a title…
  !e.url && e.title || // If there are control characters or whitespace.
  /[\0- \u007F]/.test(e.url) ? (l = n.enter("destinationLiteral"), u += s.move("<"), u += s.move(
    n.safe(e.url, { before: u, after: ">", ...s.current() })
  ), u += s.move(">")) : (l = n.enter("destinationRaw"), u += s.move(
    n.safe(e.url, {
      before: u,
      after: e.title ? " " : ")",
      ...s.current()
    })
  )), l(), e.title && (l = n.enter(`title${o}`), u += s.move(" " + r), u += s.move(
    n.safe(e.title, {
      before: u,
      after: r,
      ...s.current()
    })
  ), u += s.move(r), l()), u += s.move(")"), a(), u;
}
function gb(e, t, n) {
  return xf(e, n) ? "<" : "[";
}
bf.peek = xb;
function bf(e, t, n, i) {
  const r = e.referenceType, o = n.enter("linkReference");
  let s = n.enter("label");
  const a = n.createTracker(i);
  let l = a.move("[");
  const u = n.containerPhrasing(e, {
    before: l,
    after: "]",
    ...a.current()
  });
  l += a.move(u + "]["), s();
  const d = n.stack;
  n.stack = [], s = n.enter("reference");
  const f = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = d, o(), r === "full" || !u || u !== f ? l += a.move(f + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function xb() {
  return "[";
}
function oa(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function yb(e) {
  const t = oa(e), n = e.options.bulletOther;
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
function bb(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function vf(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function vb(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? bb(n) : oa(n);
  const a = e.ordered ? s === "." ? ")" : "." : yb(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), vf(n) === s && d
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
  const u = n.containerFlow(e, i);
  return n.bulletLastUsed = s, n.bulletCurrent = o, r(), u;
}
function wb(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function kb(e, t, n, i) {
  const r = wb(n);
  let o = n.bulletCurrent || oa(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), u = n.indentLines(
    n.containerFlow(e, a.current()),
    d
  );
  return l(), u;
  function d(f, h, p) {
    return h ? (p ? "" : " ".repeat(s)) + f : (p ? o : o + " ".repeat(s - o.length)) + f;
  }
}
function Nb(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const Tb = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  Ar([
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
function Sb(e, t, n, i) {
  return (e.children.some(function(s) {
    return Tb(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function Cb(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
wf.peek = Mb;
function wf(e, t, n, i) {
  const r = Cb(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const u = l.charCodeAt(0), d = dr(
    i.before.charCodeAt(i.before.length - 1),
    u,
    r
  );
  d.inside && (l = ui(u) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = dr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ui(f));
  const p = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function Mb(e, t, n) {
  return n.options.strong || "*";
}
function Ab(e, t, n, i) {
  return n.safe(e.value, i);
}
function Pb(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function Eb(e, t, n) {
  const i = (vf(n) + (n.options.ruleSpaces ? " " : "")).repeat(Pb(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ks = {
  blockquote: Qy,
  break: Yl,
  code: ib,
  definition: sb,
  emphasis: uf,
  hardBreak: Yl,
  heading: db,
  html: hf,
  image: pf,
  imageReference: mf,
  inlineCode: gf,
  link: yf,
  linkReference: bf,
  list: vb,
  listItem: kb,
  paragraph: Nb,
  root: Sb,
  strong: wf,
  text: Ab,
  thematicBreak: Eb
};
function Db() {
  return {
    enter: {
      table: Lb,
      tableData: Ql,
      tableHeader: Ql,
      tableRow: Vb
    },
    exit: {
      codeText: Fb,
      table: Rb,
      tableData: os,
      tableHeader: os,
      tableRow: os
    }
  };
}
function Lb(e) {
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
function Rb(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Vb(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function os(e) {
  this.exit(e);
}
function Ql(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function Fb(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, Ib));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function Ib(e, t) {
  return t === "|" ? t : e;
}
function $b(e) {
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
    join: [Ob],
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
    return u(w, p.align);
  }
  function a(p, m, x, v) {
    const w = f(p, x, v), N = u([w]);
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
  function u(p, m) {
    return Yy(p, {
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
    const v = Ks.inlineCode(p, m, x);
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
function Ob(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Bb(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Bb(e, t) {
  let n = !1;
  return df(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Jn;
  }), !!((!e.depth || e.depth < 3) && sa(e) && (t.options.setext || n));
}
function zb() {
  return {
    exit: {
      taskListCheckValueChecked: Zl,
      taskListCheckValueUnchecked: Zl,
      paragraph: _b
    }
  };
}
function jb() {
  return {
    handlers: { paragraph: Wb },
    join: [Ub]
  };
}
function Zl(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function _b(e) {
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
function Wb(e, t, n, i) {
  if (!t || t.type !== "listItem" || kf(t) !== e)
    return Ks.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = Ks.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function Ub(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = kf(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function kf(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Hb() {
  return [
    xy(),
    Oy(),
    _y(),
    Db(),
    zb()
  ];
}
function Gb(e) {
  return {
    extensions: [
      yy(),
      By(e),
      Wy(),
      $b(e),
      jb()
    ]
  };
}
function Xi(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const Jl = {}.hasOwnProperty;
function qb(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Kb(t, e[n]);
  return t;
}
function Kb(e, t) {
  let n;
  for (n in t) {
    const r = (Jl.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        Jl.call(r, s) || (r[s] = []);
        const a = o[s];
        Yb(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Yb(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  Xi(e, 0, 0, i);
}
const Xb = {
  tokenize: nv,
  partial: !0
}, Nf = {
  tokenize: iv,
  partial: !0
}, Tf = {
  tokenize: rv,
  partial: !0
}, Sf = {
  tokenize: sv,
  partial: !0
}, Qb = {
  tokenize: ov,
  partial: !0
}, Cf = {
  name: "wwwAutolink",
  tokenize: ev,
  previous: Af
}, Mf = {
  name: "protocolAutolink",
  tokenize: tv,
  previous: Pf
}, Vt = {
  name: "emailAutolink",
  tokenize: Jb,
  previous: Ef
}, vt = {};
function Zb() {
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
vt[72] = [Vt, Mf];
vt[104] = [Vt, Mf];
vt[87] = [Vt, Cf];
vt[119] = [Vt, Cf];
function Jb(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Ys(f) || !Ef.call(i, i.previous) || aa(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Ys(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(Qb, d, u)(f) : f === 45 || f === 95 || na(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function u(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && ci(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function ev(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Af.call(i, i.previous) || aa(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Xb, e.attempt(Nf, e.attempt(Tf, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function tv(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(f) {
    return (f === 72 || f === 104) && Pf.call(i, i.previous) && !aa(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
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
    return f === 47 ? (e.consume(f), o ? u : (o = !0, l)) : n(f);
  }
  function u(f) {
    return f === null || sy(f) || Xe(f) || ln(f) || Cr(f) ? n(f) : e.attempt(Nf, e.attempt(Tf, d), n)(f);
  }
  function d(f) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(f);
  }
}
function nv(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function iv(e, t, n) {
  let i, r, o;
  return s;
  function s(u) {
    return u === 46 || u === 95 ? e.check(Sf, l, a)(u) : u === null || Xe(u) || ln(u) || u !== 45 && Cr(u) ? l(u) : (o = !0, e.consume(u), s);
  }
  function a(u) {
    return u === 95 ? i = !0 : (r = i, i = void 0), e.consume(u), s;
  }
  function l(u) {
    return r || i || !o ? n(u) : t(u);
  }
}
function rv(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Sf, t, o)(s) : s === null || Xe(s) || ln(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function sv(e, t, n) {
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
function ov(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return na(o) ? n(o) : t(o);
  }
}
function Af(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Xe(e);
}
function Pf(e) {
  return !ci(e);
}
function Ef(e) {
  return !(e === 47 || Ys(e));
}
function Ys(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || na(e);
}
function aa(e) {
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
function av(e, t, n) {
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
const lv = {
  partial: !0,
  tokenize: cv
};
function cv(e, t, n) {
  return i;
  function i(o) {
    return St(o) ? Ct(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Cn(o) ? t(o) : n(o);
  }
}
const uv = {
  tokenize: yv,
  partial: !0
};
function dv() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: mv,
        continuation: {
          tokenize: gv
        },
        exit: xv
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: pv
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: fv,
        resolveTo: hv
      }
    }
  };
}
function fv(e, t, n) {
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
    const u = bi(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return u.codePointAt(0) !== 94 || !o.includes(u.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function hv(e, t) {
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
function pv(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o = 0, s;
  return a;
  function a(f) {
    return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), l;
  }
  function l(f) {
    return f !== 94 ? n(f) : (e.enter("gfmFootnoteCallMarker"), e.consume(f), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", u);
  }
  function u(f) {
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
    return Xe(f) || (s = !0), o++, e.consume(f), f === 92 ? d : u;
  }
  function d(f) {
    return f === 91 || f === 92 || f === 93 ? (e.consume(f), o++, u) : u(f);
  }
}
function mv(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
  return l;
  function l(m) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), u;
  }
  function u(m) {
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
function gv(e, t, n) {
  return e.check(lv, t, e.attempt(uv, t, n));
}
function xv(e) {
  e.exit("gfmFootnoteDefinition");
}
function yv(e, t, n) {
  const i = this;
  return Ct(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function bv(e) {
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
        let u = l;
        for (; u--; )
          if (s[u][0] === "exit" && s[u][1].type === "strikethroughSequenceTemporary" && s[u][1]._open && // If the sizes are the same:
          s[l][1].end.offset - s[l][1].start.offset === s[u][1].end.offset - s[u][1].start.offset) {
            s[l][1].type = "strikethroughSequence", s[u][1].type = "strikethroughSequence";
            const d = {
              type: "strikethrough",
              start: Object.assign({}, s[u][1].start),
              end: Object.assign({}, s[l][1].end)
            }, f = {
              type: "strikethroughText",
              start: Object.assign({}, s[u][1].end),
              end: Object.assign({}, s[l][1].start)
            }, h = [["enter", d, a], ["enter", s[u][1], a], ["exit", s[u][1], a], ["enter", f, a]], p = a.parser.constructs.insideSpan.null;
            p && Xi(h, h.length, 0, av(p, s.slice(u + 1, l), a)), Xi(h, h.length, 0, [["exit", f, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", d, a]]), Xi(s, u - 1, l - u + 3, h), l = u + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const u = this.previous, d = this.events;
    let f = 0;
    return h;
    function h(m) {
      return u === 126 && d[d.length - 1][1].type !== "characterEscape" ? l(m) : (s.enter("strikethroughSequenceTemporary"), p(m));
    }
    function p(m) {
      const x = ur(u);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const v = s.exit("strikethroughSequenceTemporary"), w = ur(m);
      return v._open = !w || w === 2 && !!x, v._close = !x || x === 2 && !!w, a(m);
    }
  }
}
class vv {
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
    wv(this, t, n, i);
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
function wv(e, t, n, i) {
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
function kv(e, t) {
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
function Nv() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: Tv,
        resolveAll: Sv
      }
    }
  };
}
function Tv(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(b) {
    let O = i.events.length - 1;
    for (; O > -1; ) {
      const {
        type: Z
      } = i.events[O][1];
      if (Z === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      Z === "linePrefix")
        O--;
      else
        break;
    }
    const G = O > -1 ? i.events[O][1].type : null, B = G === "tableHead" || G === "tableRow" ? E : l;
    return B === E && i.parser.lazy[i.now().line] ? n(b) : B(b);
  }
  function l(b) {
    return e.enter("tableHead"), e.enter("tableRow"), u(b);
  }
  function u(b) {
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
    return b === 45 || b === 58 ? v(b) : b === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(b), e.exit("tableCellDivider"), x) : M(b);
  }
  function x(b) {
    return St(b) ? Ct(e, v, "whitespace")(b) : v(b);
  }
  function v(b) {
    return b === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(b), e.exit("tableDelimiterMarker"), w) : b === 45 ? (o += 1, w(b)) : b === null || Cn(b) ? S(b) : M(b);
  }
  function w(b) {
    return b === 45 ? (e.enter("tableDelimiterFiller"), N(b)) : M(b);
  }
  function N(b) {
    return b === 45 ? (e.consume(b), N) : b === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(b), e.exit("tableDelimiterMarker"), k) : (e.exit("tableDelimiterFiller"), k(b));
  }
  function k(b) {
    return St(b) ? Ct(e, S, "whitespace")(b) : S(b);
  }
  function S(b) {
    return b === 124 ? m(b) : b === null || Cn(b) ? !s || r !== o ? M(b) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(b)) : M(b);
  }
  function M(b) {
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
function Sv(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, u, d, f;
  const h = new vv();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (ec(h, t, l, u, d), d = void 0, l = 0), u = {
      type: "table",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", u, t]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (i = !0, f = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, d = {
      type: "tableBody",
      start: Object.assign({}, m.start),
      // Note: correct end is set later.
      end: Object.assign({}, m.end)
    }, h.add(n, 0, [["enter", d, t]])), r = m.type === "tableDelimiterRow" ? 2 : d ? 3 : 1) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], f = Ri(h, t, o, r, void 0, f), o = [0, 0, 0, 0]), s[2] = n)) : m.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], f = Ri(h, t, o, r, void 0, f)), o = s, s = [o[1], n, 0, 0])) : m.type === "tableHead" ? (a = !0, l = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], f = Ri(h, t, o, r, n, f)) : s[1] !== 0 && (f = Ri(h, t, s, r, n, f)), r = 0) : r && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && ec(h, t, l, u, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = kv(t.events, n));
  }
  return e;
}
function Ri(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, vn(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = vn(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const u = vn(t.events, n[2]), d = vn(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, u),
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
function ec(e, t, n, i, r) {
  const o = [], s = vn(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function vn(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const Cv = {
  name: "tasklistCheck",
  tokenize: Av
};
function Mv() {
  return {
    text: {
      91: Cv
    }
  };
}
function Av(e, t, n) {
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
      tokenize: Pv
    }, t, n)(l) : n(l);
  }
}
function Pv(e, t, n) {
  return Ct(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function Ev(e) {
  return qb([
    Zb(),
    dv(),
    bv(e),
    Nv(),
    Mv()
  ]);
}
const Dv = {};
function Lv(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Dv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Ev(n)), o.push(Hb()), s.push(Gb(n));
}
const Rv = ["img"], Vv = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ c("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ c("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ c("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ c("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ c("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ c("code", { className: $("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ c("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ c("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ c("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ c("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ c("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, Fv = [Lv];
function _5({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ c("div", { className: $(t && "md-streaming"), children: /* @__PURE__ */ c(
    Ah,
    {
      skipHtml: !0,
      remarkPlugins: Fv,
      disallowedElements: Rv,
      components: Vv,
      children: e
    }
  ) });
}
const Iv = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function $v(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(calipers?|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function tc({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ c("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ c("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function W5({ spec: e }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ c("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ c(H, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ c("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ c("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = t.drawing;
        if (n) return /* @__PURE__ */ g("div", { children: [
          /* @__PURE__ */ g("dt", { className: "sr-only", children: [
            oe(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ c("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 break-words", children: oe(t.name) }),
              /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ g("span", { className: "text-caption flex w-24 shrink-0 items-center justify-end gap-1 text-accent-ink", children: [
                "Page ",
                n.page,
                /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "-rotate-90 group-open:rotate-0", children: /* @__PURE__ */ c(H, { name: "chevron-down" }) })
              ] })
            ] }),
            /* @__PURE__ */ g("figure", { className: "flex flex-col gap-1.5 py-1", children: [
              n.preview && /* @__PURE__ */ c(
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
        const i = $v(t);
        return /* @__PURE__ */ g(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ c("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: oe(t.name) }),
              /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ c("dd", { className: i === "measured" ? "text-caption w-24 shrink-0 text-right text-accent-ink" : "text-caption w-24 shrink-0 text-right text-muted", children: Iv[i] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ c(tc, { children: "Done when" }),
        /* @__PURE__ */ c("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ c("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ c(tc, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ c("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ c("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: oe(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Ov(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function U5({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((d) => t.includes(d)) : s, l = Ov(e), u = e.provisional && n;
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ g("span", { className: "text-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ c(H, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ c("span", { className: "text-caption text-warn", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ g("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: oe(e.name) }),
        l ? /* @__PURE__ */ g("span", { className: "mono-value text-muted line-through", children: [
          e.previous_value_mm,
          " mm"
        ] }) : null,
        /* @__PURE__ */ g("span", { className: "mono-value text-ink", children: [
          e.value_mm,
          " mm"
        ] })
      ] }),
      /* @__PURE__ */ c("p", { className: "text-xs leading-4 text-muted", children: e.how }),
      u || i ? /* @__PURE__ */ g("div", { className: "mt-0.5 flex items-center gap-1.5", children: [
        u ? /* @__PURE__ */ c(
          "button",
          {
            type: "button",
            onClick: () => n(e.name),
            className: "btn-label chrome rounded-control focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent bg-ink px-2 py-1 text-ground transition-colors hover:bg-ink-soft",
            children: "Accept"
          }
        ) : null,
        i ? /* @__PURE__ */ c(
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
        /* @__PURE__ */ c("span", { className: "size-1.5 shrink-0 rounded-full bg-warn" }),
        /* @__PURE__ */ c("span", { className: "text-caption min-w-0 flex-1 truncate text-warn", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
        r ? /* @__PURE__ */ c(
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
function H5(e) {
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
function G5({ designs: e, onChoose: t }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ c("div", { className: "chrome flex h-[30px] items-center border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ c("span", { className: "text-label text-ink", children: t ? "Choose a design" : "Two designs" }) }),
    /* @__PURE__ */ c("div", { className: "grid grid-cols-2 divide-x divide-line-soft", children: e.map((n, i) => /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-col gap-1.5 px-3 pt-2.5 pb-3", children: [
      /* @__PURE__ */ c(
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
      /* @__PURE__ */ c("p", { className: "flex-1 text-xs leading-4 text-muted", children: n.tradeoff }),
      t ? /* @__PURE__ */ c(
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
const Bv = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, zv = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, xe = co(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, u) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: u,
      type: a,
      className: $(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        Bv[t],
        zv[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ c(H, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ c(H, { name: r }) : null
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
      className: $(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ c(H, { name: e }),
        /* @__PURE__ */ c("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const jv = he.out;
function Xs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = nt(), s = ye(), a = R([]), [l, u] = V(null), d = e.findIndex((x) => x.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (x) => {
    const v = (x + e.length) % e.length;
    a.current[v]?.focus();
  }, m = (x) => {
    x !== n && (_t("toggle"), i(x));
  };
  return /* @__PURE__ */ c(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (x) => {
        x.currentTarget.contains(x.relatedTarget) || u(null);
      },
      className: $(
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
          onFocus: () => u(v),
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
          className: $(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            v === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            v === f ? /* @__PURE__ */ c(
              Y.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : X.settle, ease: jv },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ c("span", { className: "relative", children: x.label })
          ]
        },
        x.value
      ))
    }
  );
}
const _v = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], Wv = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function q5(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function K5({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = V(""), [s, a] = V(null), [l, u] = V(""), [d, f] = V(null), [h, p] = V(null), m = e.filter((E) => E.state !== "open"), x = e.find((E) => E.state === "open"), [v, w] = V(x?.id);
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
  }, M = (E) => {
    E.preventDefault(), r.trim() && S({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${oe(x.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ c("dl", { className: "flex flex-col gap-1.5", children: m.map((E) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ c("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: oe(E.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        E.state === "guessed" ? "~" : "",
        E.value_mm,
        " mm"
      ] })
    ] }, E.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: M, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ c("span", { className: "text-label truncate text-ink", children: oe(x.name) }),
        /* @__PURE__ */ g("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ g("span", { className: "text-caption text-muted", children: [
            m.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ c(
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
          x.diagram ? /* @__PURE__ */ c("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${x.diagram}`, alt: `Where to measure ${oe(x.name)}` }) : null,
          /* @__PURE__ */ c("p", { className: "text-chat text-ink", children: x.measure }),
          /* @__PURE__ */ c("p", { className: "text-xs leading-[17px] text-muted", children: x.why })
        ] }),
        t ? /* @__PURE__ */ g(K, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ c(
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
                  className: $(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ c(Xs, { label: "Unit", options: _v, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ c("p", { id: `${x.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ c(Xs, { label: "Measured with", options: Wv, value: l, onValueChange: u }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ c(xe, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(xe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                x.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ c(xe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(x), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ c("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ c("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, x.id)
  ] });
}
function Uv(e, t) {
  const n = new Qi();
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
function Df(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function Y5(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Df) ? "mm" : "°";
}
function Hv(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Df(a)) {
    const l = a[0], u = a[a.length - 1], d = new _(u[3] - l[3], u[7] - l[7], u[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new zt((f.x - h.x) * o / 2, (h.y - f.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new zt(Math.min(260, o * 0.45), 0);
}
function nc(e, t) {
  return {
    x: (e.clientX + t.clientX) / 2,
    y: (e.clientY + t.clientY) / 2,
    span: Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY)
  };
}
function Gv(e, t, n) {
  const i = new AbortController(), r = { passive: !1, signal: i.signal };
  let o = null, s = null, a = null;
  function l(h, p) {
    (h.x !== p.x || h.y !== p.y) && t.pan(p.x - h.x, p.y - h.y);
    const m = p.span / h.span;
    m > 0 && Number.isFinite(m) && m !== 1 && t.pinchAt(p.x, p.y, m);
  }
  function u(h) {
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
    const w = nc(x, v);
    a && !p && l(a, w), a = w;
  }
  window.addEventListener("nurb-touch", u, r);
  function d(h) {
    if (!t.enabled || t.hasTouchPair()) return;
    const p = h.targetTouches;
    if (p.length !== 2) {
      o = null;
      return;
    }
    h.preventDefault(), n();
    const m = nc(p[0], p[1]);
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
class qv extends Xh {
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
const Kv = he.out;
function Er({
  label: e,
  items: t,
  align: n = "right",
  above: i,
  className: r,
  menuClassName: o,
  trigger: s,
  footer: a,
  portal: l,
  disabled: u,
  triggerClassName: d,
  onOpenChange: f,
  filter: h
}) {
  const [p, m] = V(!1), [x, v] = V(""), [w, N] = V(), k = R(null), S = R(null), M = R(null), E = nt(), C = R(f);
  C.current = f, z(() => {
    C.current?.(p), p || v("");
  }, [p]);
  const T = x.trim().toLowerCase(), L = T ? t.filter((b) => typeof b.label == "string" && b.label.toLowerCase().includes(T)) : t;
  return st(() => {
    if (!p || !l) return;
    const b = M.current?.getBoundingClientRect();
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
    }, O = (G) => {
      G.key === "Escape" && (m(!1), M.current?.focus());
    };
    return document.addEventListener("pointerdown", b), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", b), document.removeEventListener("keydown", O);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: k, className: $("relative", r), children: [
    /* @__PURE__ */ c(
      "button",
      {
        ref: M,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": E,
        disabled: u,
        onClick: (b) => {
          b.preventDefault(), b.stopPropagation(), m((O) => !O);
        },
        onKeyDown: (b) => {
          b.stopPropagation(), b.key === "Escape" && m(!1);
        },
        className: $(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ c(H, { name: "dots" })
      }
    ),
    Ff(
      l,
      /* @__PURE__ */ c($e, { children: p ? /* @__PURE__ */ g(
        Vf,
        {
          id: E,
          ref: S,
          style: l ? w ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: $(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ g("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ c(H, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ c(
                "input",
                {
                  ref: Yv,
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
            h && L.length === 0 ? /* @__PURE__ */ c("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ c(
              Rf,
              {
                items: L,
                onPick: (b) => {
                  b.onSelect(), b.keepOpen || m(!1);
                }
              }
            ),
            a ? /* @__PURE__ */ c("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 text-caption text-muted", children: a }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function Lf() {
  const [e, t] = V(null), [n, i] = V(), r = R(null), o = nt();
  st(() => {
    if (!e || !r.current) return;
    const { width: l, height: u } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - u - 8))
    });
  }, [e]), z(() => {
    if (!e) return;
    const l = (f) => {
      r.current?.contains(f.target) || t(null);
    }, u = (f) => f.key === "Escape" && t(null), d = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", u), window.addEventListener("blur", d), window.addEventListener("scroll", d, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", u), window.removeEventListener("blur", d), window.removeEventListener("scroll", d, !0);
    };
  }, [e]);
  const s = (l, u) => {
    u?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: u }));
  }, a = Ff(
    !0,
    /* @__PURE__ */ c($e, { children: e ? /* @__PURE__ */ c(
      Vf,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ c(
          Rf,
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
function Rf({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ c(K, { children: e.map((i, r) => /* @__PURE__ */ g(lo, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ g(K, { children: [
      r > 0 ? /* @__PURE__ */ c("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ c("div", { className: "flex h-6 items-center px-3 text-caption font-medium text-faint", children: i.section })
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
        className: $(
          "chrome text-label flex h-[30px] w-full items-center gap-2 px-3 text-left font-normal transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ c("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ c(H, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ c(H, { name: i.icon }) : null,
          /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate", style: i.depth ? { paddingLeft: i.depth * 14 } : void 0, children: i.label }),
          i.trailing ? /* @__PURE__ */ c("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Vf({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = wx();
  return /* @__PURE__ */ c(
    Y.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: X.tick, ease: Kv },
      style: n,
      className: i,
      children: r
    }
  );
}
function Yv(e) {
  e?.focus({ preventScroll: !0 });
}
function Ff(e, t) {
  return e && typeof document < "u" ? tu(t, document.body) : t;
}
const ze = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, If = Object.keys(ze);
function mn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), u = ze[e].map((f, h) => f + a * n[h] + l * i[h]), d = If.filter((f) => ze[f].some((h, p) => h && h === u[p])).join(" ");
    return { direction: u, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const Xv = [
  mn("Front", "rotateY(0deg)", ze.Right, ze.Top),
  mn("Right", "rotateY(90deg)", ze.Back, ze.Top),
  mn("Back", "rotateY(180deg)", ze.Left, ze.Top),
  mn("Left", "rotateY(-90deg)", ze.Front, ze.Top),
  mn("Top", "rotateX(90deg)", ze.Right, ze.Back),
  mn("Bottom", "rotateX(-90deg)", ze.Right, ze.Front)
];
function Qv(e, t) {
  const n = t.matrixWorldInverse.elements;
  e.style.transform = `matrix3d(${n[0]},${-n[1]},${n[2]},0,${-n[8]},${n[9]},${-n[10]},0,${-n[4]},${n[5]},${-n[6]},0,0,0,0,1)`;
}
function Zv({ onSave: e, onClose: t }) {
  const [n, i] = V(""), [r, o] = V(!1), [s, a] = V(null);
  return /* @__PURE__ */ g(
    "form",
    {
      onSubmit: async (u) => {
        if (u.preventDefault(), !!n.trim()) {
          o(!0);
          try {
            await e(n.trim()), t();
          } catch (d) {
            a(d instanceof Error ? d.message : "The view did not save."), o(!1);
          }
        }
      },
      onKeyDown: (u) => u.key === "Escape" && t(),
      className: "absolute bottom-full left-0 z-30 mb-1 flex w-64 flex-col gap-2.5 rounded-[6px] border border-panel-edge bg-ground p-3 shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ c("label", { htmlFor: "view-name", className: "text-caption text-muted", children: "Name this view" }),
        /* @__PURE__ */ c(
          "input",
          {
            id: "view-name",
            ref: Jv,
            maxLength: 100,
            value: n,
            placeholder: "Latch, hinge, back side…",
            onChange: (u) => i(u.target.value),
            className: "h-[34px] rounded-[4px] border border-ink bg-ground px-2.5 text-[15px] text-ink outline-none placeholder:text-faint"
          }
        ),
        s ? /* @__PURE__ */ c("p", { role: "alert", className: "text-[13px] leading-[18px] text-fail", children: s }) : null,
        /* @__PURE__ */ g("div", { className: "flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ c(xe, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ c(xe, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
        ] })
      ]
    }
  );
}
const Jv = (e) => e?.focus({ preventScroll: !0 });
function ew({ cube: e, snap: t, views: n = [], at: i, onView: r, onSave: o, onRemove: s }) {
  const [a, l] = V(""), [u, d] = V(!1), f = n.find((h) => h.name === i);
  return /* @__PURE__ */ g(
    "div",
    {
      className: "pointer-events-auto relative flex w-24 flex-col items-center text-ink-soft",
      onPointerDown: (h) => h.stopPropagation(),
      onPointerUp: (h) => h.stopPropagation(),
      onPointerMove: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ c("div", { className: "group grid size-24 place-items-center", children: /* @__PURE__ */ c("div", { ref: e, className: "pointer-events-none relative size-[56px]", style: { transformStyle: "preserve-3d" }, children: Xv.map(({ name: h, rotation: p, cells: m }) => /* @__PURE__ */ c(
          "div",
          {
            className: "absolute inset-0 grid grid-cols-[12px_1fr_12px] grid-rows-[12px_1fr_12px] bg-ground ring-1 ring-inset ring-panel-edge",
            style: { transform: `${p} translateZ(28px)`, backfaceVisibility: "hidden" },
            children: m.map(({ label: x, direction: v, center: w }) => /* @__PURE__ */ c(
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
                children: w && /* @__PURE__ */ c("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              x
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ c("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ c(
            Er,
            {
              label: "Camera views",
              align: "left",
              above: !0,
              trigger: () => /* @__PURE__ */ c(H, { name: "chevron-up" }),
              triggerClassName: "size-6 border-l border-line",
              menuClassName: "max-h-[min(420px,60vh)] max-w-64 overflow-y-auto!",
              items: [
                ...n.map((h) => ({ label: h.name, section: "Saved views", checked: h === f, onSelect: () => r?.(h) })),
                ...o ? [{ label: "Save this view…", separated: n.length > 0, onSelect: () => d(!0) }] : [],
                ...f && s ? [{ label: `Remove ${f.name}`, onSelect: () => {
                  s(f.name);
                } }] : [],
                ...If.map((h, p) => ({ label: h, separated: p === 0 && (n.length > 0 || !!o), onSelect: () => t(ze[h]) }))
              ]
            }
          )
        ] }),
        u && o ? /* @__PURE__ */ c(Zv, { onSave: o, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const $f = (e, t) => Math.min(e / 5, t / 110);
function tw(e, t, n) {
  const i = e.diameter / 2, r = $f(i, n);
  return [-1, 1].map((o) => {
    const s = new _().setComponent(e.axis, o), a = new Ie(
      new Ph(i - r / 2, i + r / 2, 96),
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
function nw(e, t, n, i) {
  const r = e.filter(({ axis: o, center: s, depth: a, diameter: l }) => {
    const u = t.clone().sub(new _(...s)), d = Math.abs(u.getComponent(o)), f = u.setComponent(o, 0), h = l / 2, p = $f(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const iw = 5088255, Qs = () => Dn() ? 7189503 : 2847945, Zs = 9226495, ic = 1.5, Yt = Math.PI / 180, rw = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function sw({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new xr(t / 2, 24, 16);
  if (e === "cylinder") return new Eh(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [o, s, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[o, -a], [s, -a], [s, a], [o, a], [o, -a]].map(([u, d]) => new zt(u, d));
    return new Dh(l, 40).rotateX(Math.PI / 2);
  }
  return new Qc(t, n, i);
}
function Of(e) {
  let t = [new _()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (o, s) => r.clone().addScaledVector(new _(...i), s)));
  return t;
}
function Js(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new Ue(), r = new Ue(), o = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, s = new Ye({ color: iw, opacity: n, ...o }), a = new En({ color: t ? Zs : Qs(), linewidth: ic, ...o }), l = new En({ color: t ? Zs : Qs(), linewidth: ic, ...o, opacity: 0.4 }), { motion: u } = e, d = new Ue();
  if (u?.kind === "hinge") {
    const f = new ms().setFromAxisAngle(new _(...rw[u.axis]), u.angle * Yt), h = new _(...u.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else u && d.position.set(...u.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], p = new Qi().makeRotationFromEuler(new pa(f.rotate[0] * Yt, f.rotate[1] * Yt, f.rotate[2] * Yt, "XYZ")).multiply(new Qi().makeRotationFromEuler(new pa(h[0] * Yt, h[1] * Yt, h[2] * Yt))).setPosition(...f.at), m = sw(f).applyMatrix4(p), x = new ti().fromEdgesGeometry(new gr(m, 25));
    for (const v of Of(f)) {
      const w = new Ie(m, s), N = new Mt(x, a);
      if (w.position.copy(v), N.position.copy(v), w.renderOrder = 3, N.renderOrder = 4, r.add(w, N), u?.moves.includes(f.label)) {
        const k = new Mt(x, l);
        k.position.copy(v), k.renderOrder = 4, d.add(k);
      }
    }
  }
  return i.add(r, d), i;
}
function eo(e) {
  return e.updateWorldMatrix(!0, !0), new At().setFromObject(e.children[0]);
}
function ow(e) {
  e.traverse((t) => {
    t instanceof Mt && t.material.color.getHex() !== Zs && t.material.color.setHex(Qs());
  });
}
function aw(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((s) => Of(s).map((a) => a.add(new _(...s.at)))), o = i.length === 1 ? r.length : 1;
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
}, to = [qe.part, 15131096, 5212803, 9202334, 5991296, 12159594], fr = () => Dn() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: qe.stage, gridMinor: qe.gridMinor, gridMajor: qe.gridMajor, gridBorder: qe.gridBorder }, lw = { fail: 0.4, warn: 0.38 }, cw = 0.62, uw = 25, Bf = (e, t) => e === "fail" ? t.fail : t.warn, Vi = (e, t) => {
  const n = new Fn();
  return n.setAttribute("position", new In(new Float32Array(e), 3)), new ei(n, t);
};
function dw([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let p = o; p < i; p += o)
    (p % s === 0 ? l : a).push(p, -r, 0, p, r, 0, -p, -r, 0, -p, r, 0);
  for (let p = o; p < r; p += o)
    (p % s === 0 ? l : a).push(-i, p, 0, i, p, 0, -i, -p, 0, i, -p, 0);
  const u = [0, -r, 0, 0, r, 0, -i, 0, 0, i, 0, 0], d = [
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
  ], f = fr(), h = new Ue();
  return h.add(
    Vi(a, new Bt({ color: f.gridMinor, toneMapped: !1 })),
    Vi(l, new Bt({ color: f.gridMajor, toneMapped: !1 })),
    Vi(d, new Bt({ color: f.gridBorder, toneMapped: !1 })),
    Vi(u, new Bt({ color: qe.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function fw(e) {
  const t = new Ue(), n = new Ye({ color: fr().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, o, s] of e) {
    const a = new Ie(new yr(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
const Fi = 1.2;
function hw(e) {
  const t = new Ie(
    new Qc(1, Fi, Fi),
    new Ye({ color: qe.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Fi * 2, Fi / 2), t;
}
const zf = (e) => {
  const t = e.getSize(new _());
  return Math.max(t.x, t.y, t.z) || 10;
}, rc = [0.8, 0.64];
function Dr(e, t, n) {
  const i = n.getCenter(new _()), r = zf(n);
  e.up.set(0, 0, 1), e.position.copy(i).add(new _(0.7, -0.75, 0.6)), e.lookAt(i), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), s = new _().setFromMatrixColumn(e.matrixWorld, 0), a = new _().setFromMatrixColumn(e.matrixWorld, 1), l = new _().setFromMatrixColumn(e.matrixWorld, 2);
  let u = r / 2;
  const d = new _();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(i);
    const h = d.dot(l);
    u = Math.max(
      u,
      h + Math.abs(d.dot(s)) / (o * e.aspect * rc[0]),
      h + Math.abs(d.dot(a)) / (o * rc[1])
    );
  }
  e.position.copy(i).addScaledVector(l, u), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function pw(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function jf(e, t, n) {
  const i = zf(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function _f(e, t) {
  return e.updateMatrixWorld(), new Ih().setFromProjectionMatrix(
    new Qi().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const mw = /^color-([0-9a-f]{6})-/, gw = /^piece-\d+-1$/, xw = /^hardware-(brass|steel|rubber|bulb)$/, la = (e) => xw.test(e), jt = (e) => e === "context" || la(e);
function Wf(e) {
  const t = mw.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const yw = /^body-\d+-(\d+)$/, no = (e) => e.userData.color;
function bw(e) {
  const t = e.filter(({ paint: s }) => !jt(s)), n = /* @__PURE__ */ new Map(), i = ({ part: s, index: a }) => s || `#${a}`, r = t.flatMap(({ piece: s }) => s ?? []).sort((s, a) => s.index - a.index);
  for (const s of r) n.has(i(s)) || n.set(i(s), n.size);
  const o = t.some(({ paint: s }) => Wf(s) !== null);
  return e.map(({ paint: s, piece: a }) => {
    if (o || s === "text" || jt(s)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % to.length : a.index % 2;
    const l = yw.exec(s);
    return l ? Number(l[1]) % to.length : null;
  });
}
const vw = 1.15, ww = (e) => new ti().fromEdgesGeometry(new gr(e, uw)), kw = 0.42;
function io(e, t = kw) {
  const n = new on(e);
  return n.getHSL({ h: 0, s: 0, l: 0 }).l < 0.12 ? n.lerp(new on(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function Nw(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [u, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: u, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), o = bw(r), s = new Ue(), a = /* @__PURE__ */ new Map();
  for (const [l, u] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = u.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const p = new Zc({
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
    for (const v of [].concat(u.material)) v.dispose();
    m.name = d, u.updateWorldMatrix(!0, !1), m.applyMatrix4(u.matrixWorld), f && (m.userData.piece = f), s.add(m);
    const x = (v) => {
      a.has(h) || a.set(h, ww(h)), m.add(new Mt(a.get(h), new En({ color: v, linewidth: vw, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (la(d)) {
      const v = d === "hardware-bulb", w = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : v ? n.bulb : n.steel;
      p.color.setHex(w), p.roughness = d === "hardware-rubber" ? 0.8 : 0.45, v ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, x(io(w));
      const N = new Ie(
        h,
        new Ye({ color: w, transparent: !0, opacity: 0.35, depthFunc: Lh, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      N.renderOrder = 2, m.add(N);
    } else if (d === "context")
      p.color.setHex(n.context), p.transparent = !0, p.opacity = Tw, p.side = Vn;
    else {
      const v = o[l], w = Wf(d) ?? (d === "text" ? n.text : gw.test(d) ? n.pieceAlt : v !== null ? to[v] : n.part);
      m.userData.color = w, p.color.setHex(w), m.castShadow = m.receiveShadow = !0, u.userData.sculpted || x(io(w));
    }
  }
  return s;
}
const Tw = 0.9, Sw = 0.16;
function sc(e, t) {
  for (const n of ki(e)) {
    const { material: i } = n;
    i.transparent !== t && (i.transparent = t, i.opacity = t ? Sw : 1, i.depthWrite = !t, n.receiveShadow = !t, i.needsUpdate = !0);
  }
}
const wi = (e) => e.children.filter((t) => t.isMesh && t.userData.piece);
function Cw(e) {
  const t = /* @__PURE__ */ new Map();
  for (const { userData: n } of wi(e)) t.set(n.piece.index, { part: n.piece.part, index: n.piece.index });
  return [...t.values()].sort((n, i) => n.index - i.index);
}
function Mw(e, t) {
  for (const n of wi(e)) n.visible = !t.includes(n.userData.piece.index);
}
const Uf = (e, t) => wi(e).filter((n) => n.visible && n.userData.piece.index === t), Aw = 0.06, Pw = 0.25, Ii = 1e-3;
function Ew(e, t) {
  const n = /* @__PURE__ */ new Map(), i = new _();
  for (const r of e) {
    r.geometry.boundingBox || r.geometry.computeBoundingBox();
    const { min: o, max: s } = r.geometry.boundingBox, a = r.userData.piece.index, l = n.get(a) ?? { lo: [1 / 0, 1 / 0, 1 / 0], hi: [-1 / 0, -1 / 0, -1 / 0] };
    for (let u = 0; u < 8; u++)
      i.set(u & 1 ? s.x : o.x, u & 2 ? s.y : o.y, u & 4 ? s.z : o.z), t.forEach((d, f) => {
        const h = i.dot(d);
        l.lo[f] = Math.min(l.lo[f], h), l.hi[f] = Math.max(l.hi[f], h);
      });
    n.set(a, l);
  }
  return n;
}
const Dw = (e, t) => e.lo[0] < t.hi[0] - Ii && t.lo[0] < e.hi[0] - Ii && e.lo[1] < t.hi[1] - Ii && t.lo[1] < e.hi[1] - Ii, oc = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Hf(e, t, n = [0, 0, 1]) {
  const i = wi(e), r = new _(...n).normalize(), o = new _().crossVectors(r, Math.abs(r.z) < 0.9 ? new _(0, 0, 1) : new _(1, 0, 0)).normalize(), s = [o, new _().crossVectors(r, o), r], a = Ew(i, s), l = [...a.values()], u = [0, 1, 2].map((x) => Math.min(...l.map((v) => v.lo[x]))), d = [0, 1, 2].map((x) => Math.max(...l.map((v) => v.hi[x]))), f = Aw * Math.hypot(d[0] - u[0], d[1] - u[1], d[2] - u[2]), h = [...a].sort(
    ([x, v], [w, N]) => v.lo[2] - N.lo[2] || oc(N) - oc(v) || x - w
  ), p = /* @__PURE__ */ new Map();
  for (const [x, v] of h) {
    let w = 0;
    for (const [N, k] of p) {
      const S = a.get(N);
      Dw(v, S) && (w = Math.max(w, S.hi[2] + k + f - v.lo[2]));
    }
    p.set(x, w);
  }
  const m = [(u[0] + d[0]) / 2, (u[1] + d[1]) / 2];
  for (const x of i) {
    const v = x.userData.piece.index, w = a.get(v), N = [0, 1].map((k) => ((w.lo[k] + w.hi[k]) / 2 - m[k]) * Pw);
    x.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(v)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function ac(e, t, n, i) {
  const o = t.intersectObjects(ki(e).filter((s) => s.visible), !1).find((s) => !i || n.distanceToPoint(s.point) >= 0)?.object.userData.piece;
  return o?.part ? o : null;
}
const Lw = 5592405, Rw = 0.75;
function Vw(e, t) {
  for (const n of wi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? Lw : 0);
    for (const r of n.children) r instanceof Mt && r.material.color.copy(io(no(n), i ? Rw : void 0));
  }
}
const ki = (e) => e.children.filter((t) => t.isMesh && !jt(t.name) && t.name !== "target");
function Fw(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new At();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new At();
  for (const a of ki(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new _()), o = new _(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new ms()) : new ms();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function Gf(e) {
  const t = new At();
  for (const n of ki(e)) t.expandByObject(n);
  return t;
}
const lc = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Vh
};
function Iw(e, t) {
  const n = new Ye({
    ...lc,
    clippingPlanes: [t],
    side: Rh,
    stencilFail: Vr,
    stencilZFail: Vr,
    stencilZPass: Vr
  }), i = new Ye({
    ...lc,
    clippingPlanes: [t],
    side: Fh,
    stencilFail: Fr,
    stencilZFail: Fr,
    stencilZPass: Fr
  });
  return [n, i].map((r) => new Ie(e.geometry, r));
}
function $w(e, t, n, i) {
  const r = new Fn();
  r.setAttribute("position", new In(new Float32Array(e), 3));
  const o = new Ye({
    color: Bf(t, i),
    transparent: !0,
    opacity: lw[t],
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
function Ow(e, t, n) {
  const i = new Fn();
  i.setAttribute("position", new In(new Float32Array(e), 3));
  const r = new ei(
    new gr(i, 1),
    new Bt({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Bw(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new Fn();
  s.setAttribute("position", new In(new Float32Array(o), 3));
  const a = new Ue(), l = new ei(s, new Bt({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), u = new ei(
    s,
    new Bt({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  u.renderOrder = 997;
  const d = new Ie(new xr(1, 12, 8), new Ye({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, u, d), a;
}
function zw(e, t, n, i) {
  const r = new Ue();
  if (e.length === 0) return r;
  const o = new xr(1, 12, 8), s = new Ye({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Ie(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, u = new Fn();
    u.setAttribute("position", new In(new Float32Array([...a, ...l]), 3));
    const d = new ei(
      u,
      new Bt({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function jw(e, t, n, i) {
  const r = new Ye({ color: Bf(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), o = new Ie(new xr(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const _w = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Fe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), _w(n.material));
  });
}
const Ww = ["x", "y", "z"], Uw = 0.25;
function qf(e, t) {
  const n = e.clone();
  if (!t) return n;
  const i = e.getCenter(new _());
  for (const r of ["x", "y"]) {
    const o = t[r];
    o !== void 0 && (n.min[r] = i[r] - o / 2, n.max[r] = i[r] + o / 2);
  }
  return t.z !== void 0 && (n.max.z = n.min.z + t.z), n;
}
function Hw(e, t) {
  const n = [], i = new $h(), r = new _();
  for (const o of e.children) {
    if (!o.isMesh || jt(o.name) || o.name === "target") continue;
    const { attributes: s, index: a } = o.geometry, l = a?.count ?? s.position.count;
    for (let u = 0; u < l; u += 3) {
      const d = (h) => a ? a.getX(u + h) : u + h;
      i.setFromAttributeAndIndices(s.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new Fn().setAttribute("position", new In(new Float32Array(n), 3)) : null;
}
function Gw(e, t, n) {
  const i = [], r = [], o = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = qf(n, e.outline);
    i.push({
      ...o,
      kind: "box",
      axis: "z",
      size: l.getSize(new _()).toArray(),
      at: l.getCenter(new _()).toArray()
    });
  }
  for (const { hole: l, diameter: u } of e.holes ?? [])
    r.push({ ...o, kind: "cylinder", axis: Ww[l.axis], size: [u, u, l.depth], at: l.center });
  const s = new Ue().add(
    Js({ shapes: i, motion: null }, !1, Uw),
    Js({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: u } of e.sides ?? []) {
    const d = Hw(t, l);
    if (!d) continue;
    const f = new Ie(d, new Ye({ color: 5088255, opacity: 0.45, side: Vn, ...a })), h = new Mt(
      new ti().fromEdgesGeometry(new gr(d)),
      new En({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const p of [f, h]) p.position.setComponent(l.axis, u * l.travel);
    s.add(f, h);
  }
  return s;
}
const cc = 2.25;
class qw {
  constructor() {
    this.mask = new Oh(1, 1, { samples: 4 }), this.flat = new Ye({ color: 16777215 }), this.pieces = new gs(), this.screen = new gs(), this.eye = new Bh(-1, 1, 1, -1, 0, 1), this.ink = new Jc({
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
    }), this.screen.add(new Ie(new yr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const o = t.getDrawingBufferSize(new zt());
    this.mask.setSize(o.x, o.y), this.ink.uniforms.reach.value.set(cc * t.getPixelRatio() / o.x, cc * t.getPixelRatio() / o.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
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
const Kw = 0.42, Yw = 1.75, Xw = new _(0.4, -0.9, 2.9).normalize();
class Qw {
  constructor(t) {
    this.scene = t, this.lamp = new zh(16777215, Yw), this.ground = new Ie(new yr(1, 1), new jh({ depthWrite: !1, toneMapped: !1 })), this.room = null, this.lamp.castShadow = !0, this.lamp.shadow.mapSize.set(1024, 1024), this.lamp.shadow.radius = 5, this.ground.receiveShadow = !0, this.ground.visible = !1, t.environmentRotation.set(Math.PI / 2, 0, 0), t.environmentIntensity = Kw, t.add(this.lamp, this.lamp.target, this.ground), this.tint();
  }
  /** Light the room, on a new renderer or on one whose context came back empty. */
  furnish(t) {
    t.toneMapping = _h, t.shadowMap.enabled = !0, t.shadowMap.type = Wh, t.shadowMap.autoUpdate = !1;
    const n = new Uh(t), i = new Qh();
    this.room?.dispose(), this.room = n.fromScene(i, 0.04), this.scene.environment = this.room.texture, i.dispose(), n.dispose();
  }
  /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
  cast(t, n) {
    if (this.ground.visible = !n.isEmpty(), t.shadowMap.needsUpdate = !0, !this.ground.visible) return;
    const i = n.getCenter(new _()), r = n.getSize(new _()).length() / 2 || 1;
    this.lamp.target.position.copy(i), this.lamp.position.copy(i).addScaledVector(Xw, r * 3);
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
const uc = { x: new _(1, 0, 0), y: new _(0, 1, 0), z: new _(0, 0, 1) }, Zw = 0.07, Jw = 0.32, dc = 2e-3;
function e2(e, t, n) {
  const i = new on(e), r = i.getHSL({ h: 0, s: 0, l: 0 }).l < 0.12, o = new Ie(
    new yr(1, 1),
    new Jc({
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
      stencilFunc: Hh,
      stencilFail: Ir,
      stencilZFail: Ir,
      stencilZPass: Ir
    })
  );
  return o.renderOrder = t, o.onAfterRender = (s) => s.clearStencil(), o;
}
class t2 {
  constructor(t) {
    this.plane = t, this.group = new Ue(), this.on = !1, this.away = new eu(), this.caps = [], this.drawn = [], this.frame = new Mt(new ti(), new En({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const s of t) n.set(no(s), [...n.get(no(s)) ?? [], s]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, o = 1;
    for (const [s, a] of n) {
      for (const u of a) {
        for (const f of Iw(u, this.plane)) this.follow(f, u, r);
        this.follow(new Ie(u.geometry, new Ye({ color: s, opacity: Zw, ...i })), u, 3);
        const d = u.children.find((f) => f instanceof Mt);
        d && this.follow(new Mt(d.geometry, new En({ color: d.material.color, linewidth: 1, opacity: Jw, ...i })), u, 3);
      }
      const l = e2(s, r + 5e-3, o);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= o + s / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = o + s * Math.min(1 - dc, Math.max(dc, t.t));
    const a = t.flip ? -this.side : this.side;
    this.plane.normal.copy(uc[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new _()).length(), u = n.getCenter(new _());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(u, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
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
    const l = o(a.p.clone().addScaledVector(uc[this.axis], r / 100)), [u, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(u, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [u / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function n2({ ref: e, section: t, onSection: n, spot: i }) {
  const r = R(null), o = () => {
    r.current = null;
  };
  return /* @__PURE__ */ c(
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
      children: /* @__PURE__ */ c("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ c("path", { d: "M3 10H17M6.5 6.5L3 10L6.5 13.5M13.5 6.5L17 10L13.5 13.5" }) })
    }
  );
}
const Kf = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function i2(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), o = t.worldToLocal(n.position.clone()).sub(r), s = o.length() * Kf(n);
  return { name: e, at: r.toArray(), from: o.normalize().toArray(), across: s };
}
function r2(e, t, n) {
  const i = new _(...e.at), r = new _(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Kf(n))), target: t.localToWorld(i) };
}
const Yf = 1e6, fc = 10, s2 = 42, o2 = 4e3, a2 = Math.PI / 12, hc = 1.8, l2 = 2, pc = 0.9, c2 = 320, Ni = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Lr(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, u, d) => 3 * (1 - l) ** 2 * l * u + 3 * (1 - l) * l ** 2 * d + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const u = s(a, n, r) - e;
    if (Math.abs(u) < 1e-4) break;
    const d = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(d) < 1e-6) break;
    a -= u / d;
  }
  return s(a, i, o);
}
const mc = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, gc = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function u2(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? mc(t) : [], a = e ? mc(e) : [];
  for (const p of s)
    p.material.transparent = !0, p.material.opacity = 0;
  for (const p of a)
    p.material.transparent = !0, p.material.depthWrite = !1;
  const l = i(), u = Math.max(1, n.seconds * 1e3);
  let d = 0, f = !0;
  const h = () => {
    if (d = 0, !f) return;
    const p = Math.min(1, (i() - l) / u);
    for (const m of s) m.material.opacity = m.opacity * p;
    for (const m of a) m.material.opacity = m.opacity * (1 - p);
    if (n.render(), p < 1) {
      d = r(h);
      return;
    }
    f = !1, gc(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), gc(s));
  };
}
const d2 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), f2 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function ca(e, t, n) {
  if (!e.controls) return !1;
  const i = new _().fromArray(t.position), r = new _().fromArray(t.target);
  if (!jf(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new _()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), _f(e.camera, n);
}
function Xf(e, t) {
  return !e.controls || !jf(e.camera.position, e.controls.target, t) ? !1 : _f(e.camera, t);
}
function Xt(e, t) {
  e.plate && (e.scene.remove(e.plate), Fe(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? h2(e) : null;
  e.plateSize = n, n && (e.plate = dw(n, e.pitch), e.keptClear && e.plate.add(fw(e.keptClear)), e.scene.add(e.plate));
}
function h2(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new At().setFromObject(e.part) : eo(e.sketch)).getSize(new _()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function as(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Hf(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, Bn(e), Qf(e);
}
function xc(e, t) {
  !e.part || e.explode || !t && !e.previewing || (Uv(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding, Bn(e), e.render());
}
const p2 = 1.1;
function hr(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new _(), added: 0 };
}
function Qf(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, hr(e), e.explode) {
    const t = Gf(e.part), n = t.getCenter(new _()).sub(e.box.getCenter(new _())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (u) => u.getBoundingSphere(new Yh()).radius / Math.sin(r) * p2, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function Zf(e) {
  e.controls && (e.keptClear && e.plateSize ? pw(e.camera, e.controls, e.plateSize) : Dr(e.camera, e.controls, e.box));
}
function yc(e, t) {
  if (!e.part) return;
  hr(e), e.explode && Hf(e.part, 0), e.box = Fw(e.part, !!e.keptClear), e.size = e.box.getSize(new _()).length(), e.quiet = !0, (e.framed ? Xf(e, e.box) : t && ca(e, t, e.box)) || Zf(e), e.quiet = !1, e.framed = !0;
}
function bc(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Dr(e.camera, e.controls, new At(new _(-50, -50, 0), new _(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function m2(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), Bn(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = eo(e.sketch), i = n.getCenter(new _());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = eo(e.sketch), e.size = e.box.getSize(new _()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, o = !e.framed;
  e.quiet = !0;
  const s = e.framed ? Xf(e, e.box) : t ? ca(e, t, e.box) : !1;
  s || Dr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, o && !s && Jf(e, r);
}
function ls(e, t, n) {
  e.sketch = t ? Js(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), m2(e, n);
}
function Wn(e, t) {
  e.change && (e.root.remove(e.change), Fe(e.change)), e.change = t && e.part ? Gw(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? qf(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), Bn(e));
}
function g2(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function x2(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, o = (l) => {
    const u = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: u("left"), top: u("top"), width: u("width"), height: u("height") }, g2(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, Zf(e), e.quiet = !1), e.render();
  };
  if (i || Ni()) return o(1);
  const s = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / (X.settle * 1e3));
    o(Lr(l, he.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
function Jf(e, t, n) {
  const i = e.controls;
  if (!i || Ni()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, o = performance.now();
  e.quiet = !0;
  const s = () => {
    e.nudgeRaf = 0;
    const a = Math.min(1, (performance.now() - o) / (X.arrive * 1e3)), l = Lr(a, he.out);
    e.camera.position.lerpVectors(t.position, r.position, l), i.target.lerpVectors(t.target, r.target, l), i.update(), a >= 1 && (e.quiet = !1), e.render(!0), a < 1 ? e.nudgeRaf = requestAnimationFrame(s) : n?.();
  };
  s();
}
function cs(e, t, n, i) {
  if (i || Ni()) {
    if (!t) return;
    e.root.remove(t), Fe(t);
    return;
  }
  const r = t ?? new Ue();
  e.fading = {
    group: r,
    cancel: u2(t, n, {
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
function y2(e) {
  const t = e.controls;
  if (!t || Ni()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new _(0, 0, 1), o = performance.now(), s = X.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, a2 * Lr(l, he.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function ro(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Fe(e.purge), e.purge = null);
}
function b2(e) {
  if (!e.plate || !e.plateSize || Ni()) return !1;
  const [t, n] = e.plateSize, i = hw(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Lr(a / hc, he.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const u = a - hc - l2;
    if (r.opacity = u <= 0 ? pc : pc * (1 - Math.min(1, u / X.settle)), e.render(), u < X.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    ro(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function vc(e, t, n) {
  !t || n.current || (n.current = b2(e));
}
function gn(e, t) {
  t && e.part ? (e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(ki(e.part))), e.cut.apply(t, Gf(e.part), e.camera)) : e.cut.park(Yf), e.render();
}
function us(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Fe(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...tw(r, e.plane, e.size));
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
      const d = $w(a.face, a.severity, e.plane, qe);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = cw, d.add(Ow(a.face, e.plane, qe))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const u = jw(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      qe
    );
    e.marks.add(u);
  });
  for (const a of i ?? []) {
    const l = Bw(a.line, a.at, s, e.plane, qe);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = zw(r, s, e.plane, qe);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function wc(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function kc(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function Bn(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) la(n.name) && (n.visible = t);
}
function Nc(e, t, n) {
  Mw(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, Bn(e);
}
function v2(e) {
  const t = new At();
  for (const n of e.children) {
    if (!n.isMesh || jt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const w2 = 10;
function ua(e, t, n, i, r) {
  if (!e) return [t, n];
  const o = t + i + 8 - e[0], s = n + r + 8 - e[1];
  return o <= 0 || s <= 0 ? [t, n] : o < s ? [t - o, n] : [t, n - s];
}
function k2(e, t, n, i, r) {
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
function N2(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((S) => S !== s), l = t.min.toArray(), u = t.max.toArray(), d = (S) => {
    const M = e.localToWorld(new _(S[0], S[1], S[2])).project(i);
    return { x: (M.x + 1) / 2 * r, y: (1 - M.y) / 2 * o, z: M.z, world: e.localToWorld(new _(S[0], S[1], S[2])) };
  }, f = d([(l[0] + u[0]) / 2, (l[1] + u[1]) / 2, (l[2] + u[2]) / 2]);
  let h = null;
  for (const S of [l, u])
    for (const M of [l, u]) {
      const E = (O) => {
        const G = [0, 0, 0];
        return G[s] = O[s], G[a[0]] = S[a[0]], G[a[1]] = M[a[1]], G;
      }, C = d(E(l)), T = d(E(u)), L = d(E(l.map((O, G) => (O + u[G]) / 2)));
      if (L.z > 1) continue;
      const b = n === "z" ? L.x : M === l ? -L.world.distanceTo(i.position) : -1 / 0;
      (!h || b > h.score) && (h = { a: C, b: T, mid: L, score: b });
    }
  if (!h) return null;
  const p = u[s] - l[s];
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
const Oi = 14, T2 = 800;
function Tc(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, o, s] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new _();
  for (const m of Uf(e.part, t)) {
    const x = m.geometry.getAttribute("position");
    for (let v = 0; v < x.count; v += Math.ceil(x.count / T2))
      m.localToWorld(a.fromBufferAttribute(x, v)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), o = Math.min(o, (1 - a.y) / 2 * e.lastH), s = Math.max(s, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, u = (m, x, v) => Math.max(x, Math.min(m, v)), d = l.left + l.width - n.offsetWidth, f = r + Oi <= d ? r + Oi : i - Oi - n.offsetWidth >= l.left ? i - Oi - n.offsetWidth : d, h = u((o + s - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = ua(e.corner, u(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function S2(e) {
  const t = new At();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function C2(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: o, height: s } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], u = ua(e.corner, Math.max(i, Math.min(n.x - a / 2, i + o - a)), Math.max(r, Math.min(n.y - l / 2, r + s - l)), a, l);
  t.style.transform = `translate(${u[0]}px, ${u[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
function X5(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: u, section: d, camera: f, settleKey: h, purge: p, explode: m, className: x } = e, [v, w] = V(!1), N = v || !!e.gridfinity, k = R(null), S = R(null), M = R(null), E = R(!1), C = R(null), T = R(null), L = R(null), b = R(e);
  b.current = e;
  const O = R(!1), G = R([]), B = R([]), Z = R(null), U = R(null), ie = R(null), [te, Q] = V(null), I = R([]), q = Ce(() => aw(e.sketch), [e.sketch?.id]), re = R(q);
  re.current = q;
  const we = e.anchors ?? [], it = e.sizes ?? [], Re = [...we.map((y) => `${y.key}@${y.point.join(",")}`), ...it.map((y) => `${y.key}@${y.axis}:${y.feature?.center}`)].join("|");
  st(() => {
    e.anchors?.length && M.current?.place();
  }, [e.anchors]), z(() => {
    M.current?.render();
  }, [Re]), z(() => {
    const y = S.current;
    if (!y) return;
    const D = new gs();
    D.background = new on(fr().stage);
    const F = new Gh(45, 1, 0.1, 1e4);
    F.up.set(0, 0, 1);
    const J = new Ue(), ce = new Ue();
    J.add(ce), D.add(J);
    const ue = new eu(new _(0, 0, -1), Yf), se = new t2(ue);
    D.add(se.group);
    const Se = new Qw(D), A = {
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
      pitch: fc,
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
    M.current = A, y.__nurbViewer = A;
    const Be = document.createElement("canvas");
    Be.addEventListener("webglcontextrestored", (ge) => {
      A.renderer?.getContext().isContextLost() ? ge.stopImmediatePropagation() : A.render();
    });
    try {
      A.renderer = new qh({ canvas: Be, antialias: !0, stencil: !0 });
    } catch {
      y.setAttribute("data-nogl", "");
    }
    const Oe = A.renderer?.domElement ?? null;
    let Ht;
    if (A.renderer && Oe) {
      A.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), A.renderer.localClippingEnabled = !0, Oe.className = "block h-full w-full";
      const { renderer: ge } = A;
      Se.furnish(ge), Oe.addEventListener("webglcontextrestored", () => {
        Se.furnish(ge), A.render();
      }), y.appendChild(Oe), A.controls = new qv(F, Oe), Ht = Gv(Oe, A.controls, () => {
        C.current = T.current = null;
      });
    }
    const It = () => {
      if (A.raf = 0, !A.renderer || !A.controls) return;
      const ge = A.controls.update();
      ge || A.controls.stopMotion(), A.shade && (A.shade = !1, Se.cast(A.renderer, S2(A))), A.renderer.render(D, F);
      const Me = b.current.piece;
      Me && A.part && A.loaded === A.generation && (A.outline ??= new qw(), A.outline.draw(A.renderer, F, Uf(A.part, Me.index), Dn() ? 15593974 : 1185825)), k.current && Qv(k.current, F), A.place(), ge && A.render(!0);
    };
    A.place = () => {
      const ge = b.current.corner?.current?.getBoundingClientRect(), Me = ge?.width ? y.getBoundingClientRect() : null;
      A.corner = ge && Me ? [ge.left - Me.left, ge.top - Me.top] : null;
      const Ze = A.part?.children.find(($t) => $t.isMesh && !jt($t.name));
      for (const [$t, kt] of (b.current.anchors ?? []).entries()) {
        const de = G.current[$t];
        if (!de) continue;
        const be = Ze ? Ze.localToWorld(new _(...kt.point)).project(F) : null;
        if (!be || be.z > 1 || A.explode || A.loaded !== A.generation) {
          de.style.visibility = "hidden";
          continue;
        }
        const lt = (be.x + 1) / 2 * A.lastW, pt = A.free.left + A.free.width, Ge = lt > pt - c2;
        de.toggleAttribute("data-flip", Ge), de.style.visibility = "visible";
        const We = (1 - be.y) / 2 * A.lastH;
        if (kt.keepVisible) {
          const Nt = lt - (Ge ? de.offsetWidth : 0), Gt = Math.max(A.free.left + 10, Math.min(Nt, pt - de.offsetWidth - 10)), fn = A.free.top + A.free.height, hn = We + de.offsetHeight + 24 < fn, pn = Nt === Gt ? 0 : hn ? 20 : -de.offsetHeight - 10, Ci = Math.max(A.free.top + 12, Math.min(We + pn, fn - de.offsetHeight - 10));
          de.style.setProperty("--pin-x", `${Nt - Gt}px`), de.style.setProperty("--pin-y", `${We - Ci}px`), de.style.transform = `translate(${Gt}px, ${Ci}px)`;
        } else
          de.style.transform = `translate(${lt}px, ${We}px)${Ge ? " translateX(-100%)" : ""}`;
      }
      for (const [$t, kt] of (b.current.sizes ?? []).entries()) {
        const de = B.current[$t];
        if (!de) continue;
        const be = !Ze || !A.localBox || A.explode ? null : kt.feature ? k2(Ze, kt.feature, F, A.lastW, A.lastH) : N2(Ze, A.changeBox ?? A.localBox, kt.axis, F, A.lastW, A.lastH);
        if (!be || !kt.feature && (be.edge[0] < 0 || be.edge[0] > A.lastW || be.edge[1] < 0 || be.edge[1] > A.lastH)) {
          de.style.visibility = "hidden";
          continue;
        }
        de.style.visibility = "visible", de.dataset.dx = String(be.dir[0]), de.dataset.dy = String(be.dir[1]), de.dataset.pxMm = String(be.pxPerMm);
        const [lt, pt] = be.out, Ge = de.offsetWidth / 2, We = de.offsetHeight / 2, Nt = w2 + Math.min(lt ? Ge / Math.abs(lt) : 1 / 0, pt ? We / Math.abs(pt) : 1 / 0), Gt = be.edge[0] + lt * Nt - Ge, fn = be.edge[1] + pt * Nt - We, { left: hn, top: pn, width: Ci, height: wh } = A.free, ha = ua(A.corner, Math.max(hn + 4, Math.min(Gt, hn + Ci - 2 * Ge - 4)), Math.max(pn + 4, Math.min(fn, pn + wh - 2 * We - 4)), 2 * Ge, 2 * We);
        de.style.transform = `translate(${ha[0]}px, ${ha[1]}px)`;
      }
      Tc(A, b.current.piece?.index, U.current), C2(A, ie.current);
      const rt = [];
      for (const [$t, kt] of re.current.entries()) {
        const de = I.current[$t];
        if (!de) continue;
        const be = A.sketch?.visible ? A.sketch.localToWorld(kt.point.clone()).project(F) : null, [lt, pt] = [de.offsetWidth, de.offsetHeight], Ge = be ? (be.x + 1) / 2 * A.lastW - lt / 2 : 0, We = be ? (1 - be.y) / 2 * A.lastH - pt / 2 : 0, Nt = !!be && be.z <= 1 && rt.every(([Gt, fn, hn, pn]) => Ge > hn || Ge + lt < Gt || We > pn || We + pt < fn);
        de.style.visibility = Nt ? "visible" : "hidden", Nt && (de.style.transform = `translate(${Ge}px, ${We}px)`, rt.push([Ge - 4, We - 4, Ge + lt + 4, We + pt + 4]));
      }
    }, A.render = (ge) => {
      ge || (A.shade = !0), !(!A.renderer || A.raf) && (A.raf = requestAnimationFrame(It));
    };
    const at = (ge, Me) => {
      const Ze = Math.floor(ge), rt = Math.floor(Me);
      !Ze || !rt || Ze === A.lastW && rt === A.lastH || (A.lastW = Ze, A.lastH = rt, A.renderer?.setSize(Ze, rt, !1), Qe(!0));
    }, Qe = (ge) => {
      const Me = b.current.free?.current?.getBoundingClientRect(), Ze = y.getBoundingClientRect(), rt = Me?.width && Me.height ? { left: Me.left - Ze.left, top: Me.top - Ze.top, width: Me.width, height: Me.height } : { left: 0, top: 0, width: A.lastW, height: A.lastH };
      Me && (y.style.setProperty("--free-left", `${rt.left}px`), y.style.setProperty("--free-bottom", `${A.lastH - rt.top - rt.height}px`)), x2(A, rt, !!b.current.camera || A.touched || !!A.nudgeRaf, ge || !A.free.width);
    }, ht = new ResizeObserver((ge) => {
      const Me = ge[ge.length - 1].contentRect;
      at(Me.width, Me.height);
    });
    ht.observe(y), at(y.clientWidth, y.clientHeight);
    const Ve = b.current.free?.current, wt = Ve ? new ResizeObserver(() => {
      y.clientWidth === A.lastW && y.clientHeight === A.lastH && Qe(!1);
    }) : null;
    Ve && wt?.observe(Ve);
    const jn = A.report = () => {
      A.camTimer = null, A.controls && b.current.onCamera?.({
        position: A.camera.position.toArray(),
        target: A.controls.target.toArray()
      });
    }, dn = () => {
      A.render(!0), !(A.quiet || !A.part && !A.sketch) && (A.touched = !0, Q(null), A.camTimer && clearTimeout(A.camTimer), A.camTimer = setTimeout(jn, 250));
    };
    A.controls?.addEventListener("change", dn);
    const Si = new MutationObserver(() => {
      D.background = new on(fr().stage), A.plateSize && Xt(A, A.plateSize), A.sketch && ow(A.sketch), Se.tint(), A.render();
    });
    return Si.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Si.disconnect(), ht.disconnect(), wt?.disconnect(), A.freeRaf && cancelAnimationFrame(A.freeRaf), A.outline?.dispose(), A.raf && cancelAnimationFrame(A.raf), A.nudgeRaf && cancelAnimationFrame(A.nudgeRaf), A.camTimer && (clearTimeout(A.camTimer), jn()), A.generation++, A.targetGeneration++, Fe(A.rims), A.controls?.removeEventListener("change", dn), Ht?.(), A.controls?.dispose(), se.dispose(), Se.dispose(), ro(A);
      for (const ge of ce.children) Fe(ge);
      $i(A), A.part && Fe(A.part), A.sketch && Fe(A.sketch), A.change && Fe(A.change), A.ghost && (A.ghost.geometry.dispose(), A.ghost.material.dispose()), A.plate && Fe(A.plate), A.renderer?.setAnimationLoop(null), A.renderer?.forceContextLoss(), A.renderer?.dispose(), Oe?.remove(), delete y.__nurbViewer, M.current = null;
    };
  }, []), z(() => {
    const y = M.current;
    if (!y || !y.controls) return;
    const D = ++y.generation;
    $i(y);
    const F = () => {
      y.part && (y.root.remove(y.part), y.ghost && y.part.remove(y.ghost), Fe(y.part), y.part = null, y.localBox = null);
    };
    if (!t && !e.comparison) {
      F(), Wn(y, null), ot(y, null), y.pieces = 0, b.current.onPieces?.([]), Xt(y, b.current.bed), bc(y), y.cut.detach(), Un(y, [], null, null), gn(y, b.current.section);
      return;
    }
    const J = new ma();
    (e.comparison ? J.parseAsync(Uint8Array.from(atob(e.comparison.glb), (ue) => ue.charCodeAt(0)).buffer, "") : J.loadAsync(t)).then((ue) => {
      if (D !== y.generation) {
        Fe(ue.scene);
        return;
      }
      const se = Nw(ue.scene, y.plane, qe);
      if (y.loaded = D, y.loadedUrl = t ?? void 0, !se.children.length) {
        F(), Fe(se), y.cut.detach(), Un(y, [], null, null), gn(y, b.current.section);
        return;
      }
      const Se = y.part;
      Se && y.ghost && Se.remove(y.ghost), y.ghost && se.add(y.ghost), kc(se, b.current.scenery ?? !0), b.current.comparison && wc(se, b.current.comparison.layer), y.hardware = b.current.hardware ?? !0, b.current.seeThrough && sc(se, !0), y.root.add(se, y.rims), y.part = se, y.localBox = v2(se), Wn(y, null), ot(y, null);
      const A = Cw(se);
      y.pieces = A.length, Nc(y, se, b.current.hiddenPieces ?? []), yc(y, b.current.camera), as(y, b.current.explode ?? 0, b.current.up), xc(y, b.current.playback), b.current.onPieces?.(A), Xt(y, b.current.bed), vc(y, b.current.purge, O), L.current = b.current.camera ?? null, Wn(y, b.current.change), y.cut.detach(), gn(y, b.current.section), us(y, b.current), Un(y, b.current.findings ?? [], b.current.highlight, b.current.sharpEdges, b.current.measure);
      const Be = y.sketch;
      ls(y, b.current.sketch, null);
      const Oe = Se && Be ? new Ue().add(Se, Be) : Se ?? Be;
      Oe && (y.root.add(Oe), cs(y, Oe, se, !!b.current.instantSwap)), y.render();
    }).catch((ue) => {
      if (D !== y.generation) return;
      Wn(y, b.current.change), b.current.comparison?.failed();
      const se = y.sketch;
      ls(y, b.current.sketch, null), cs(y, se, y.sketch, !0), y.render(), console.warn(`ViewerIsland: could not load ${t}`, ue);
    });
  }, [t, e.comparison?.glb]), z(() => {
    const y = M.current;
    !y || !e.comparison || (wc(y.part, e.comparison.layer), y.render());
  }, [e.comparison?.layer]), z(() => {
    const y = M.current;
    if (!y) return;
    const { sketch: D } = b.current;
    if (t && y.loaded !== y.generation || !D && !y.sketch) return;
    $i(y);
    const F = y.sketch;
    ls(y, D, b.current.camera), y.part || Xt(y, b.current.bed), cs(y, F, y.sketch, !1), y.render();
  }, [e.sketch?.id]);
  const Te = JSON.stringify(e.change ?? null);
  z(() => {
    const y = M.current;
    !y || t && y.loaded !== y.generation || !e.change && !y.change || (Wn(y, e.change), y.render());
  }, [Te]);
  const me = (i ?? [0, 0, 0]).join(",");
  z(() => {
    const y = M.current;
    if (!y || !y.controls) return;
    const D = ++y.targetGeneration;
    if (y.ghost && (y.ghost.parent?.remove(y.ghost), y.ghost.geometry.dispose(), y.ghost.material.dispose(), y.ghost = null), !n) {
      y.render();
      return;
    }
    new ma().loadAsync(n).then((F) => {
      if (D !== y.targetGeneration) {
        Fe(F.scene);
        return;
      }
      const J = f2(F.scene);
      if (!J) return;
      J.attributes.normal || J.computeVertexNormals();
      const ce = new Ie(
        J,
        new Zc({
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
    const y = M.current;
    y && us(y, b.current);
  }, [t, e.holes, e.activeSize]), st(() => {
    C.current = T.current = null, S.current && (S.current.style.cursor = "");
  }, [t, !!e.playback]), st(() => {
    const y = M.current;
    y && xc(y, y.loadedUrl === t ? e.playback : void 0);
  }, [e.playback, t]), z(() => {
    const y = M.current;
    !y || y.loaded !== y.generation || Un(y, r ?? [], o, s, a);
  }, [r, o, s, a]), z(() => {
    const y = M.current;
    y && (kc(y.part, e.scenery ?? !0), y.render());
  }, [e.scenery]), z(() => {
    const y = M.current;
    y && (y.hardware = e.hardware ?? !0, Bn(y), y.render());
  }, [e.hardware]), z(() => {
    const y = M.current;
    y && (y.floorGrid = e.floorGrid ?? !0, y.keptClear = e.keptClear, y.floorGrid || ro(y), Xt(y, l), bc(y), y.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid, JSON.stringify(e.keptClear)]);
  const j = !!e.seeThrough;
  z(() => {
    const y = M.current;
    y?.part && ($i(y), sc(y.part, j), y.render());
  }, [j]);
  const ne = R(h);
  z(() => {
    const y = M.current, D = ne.current;
    ne.current = h, !(!y || h === void 0 || h === D) && y2(y);
  }, [h]), z(() => {
    const y = M.current;
    y && vc(y, p, O);
  }, [p, l?.[0], l?.[1]]), z(() => {
    let y = null;
    const D = () => {
      w(!0), y && clearTimeout(y), y = setTimeout(() => w(!1), o2);
    };
    return window.addEventListener("nurb:gridfinity", D), () => {
      window.removeEventListener("nurb:gridfinity", D), y && clearTimeout(y);
    };
  }, []), z(() => {
    const y = M.current;
    y && (y.pitch = N ? s2 : fc, Xt(y, b.current.bed), y.render());
  }, [N]);
  const ke = (u ?? [0, 0, 1]).join(",");
  z(() => {
    const y = M.current;
    if (!y) return;
    const D = new _(...ke.split(",").map(Number)).normalize();
    y.root.quaternion.setFromUnitVectors(D, new _(0, 0, 1)), y.root.updateMatrixWorld(!0), y.part && (yc(y, b.current.camera), as(y, y.explode, b.current.up), Xt(y, b.current.bed), gn(y, b.current.section), us(y, b.current), Un(y, b.current.findings ?? [], b.current.highlight, b.current.sharpEdges, b.current.measure)), y.render();
  }, [ke]), z(() => {
    const y = M.current;
    y && gn(y, d);
  }, [d]), z(() => {
    const y = M.current;
    y && as(y, m ?? 0, b.current.up);
  }, [m]);
  const P = (e.hiddenPieces ?? []).join(",");
  z(() => {
    const y = M.current;
    y?.part && (Nc(y, y.part, b.current.hiddenPieces ?? []), gn(y, b.current.section));
  }, [P]), st(() => {
    const y = M.current;
    y && (Tc(y, e.piece?.index, U.current), y.render());
  }, [e.piece]);
  const ee = !!e.onPick;
  z(() => {
    const y = M.current;
    y && ee && ot(y, null);
  }, [ee]), z(() => {
    const y = M.current;
    if (!y || !(y.part || y.sketch) || !f || d2(f, L.current)) return;
    L.current = f, y.nudgeRaf && cancelAnimationFrame(y.nudgeRaf), y.nudgeRaf = 0, y.quiet = !0;
    const D = ca(y, f, y.box);
    y.quiet = !1, D && y.render();
  }, [f]);
  function le(y) {
    const D = M.current;
    if (!(!D?.controls || !(D.part || D.sketch))) {
      if (D.nudgeRaf && cancelAnimationFrame(D.nudgeRaf), D.nudgeRaf = 0, D.quiet = !1, D.controls.stopMotion(), hr(D), y === "home")
        Dr(D.camera, D.controls, D.box);
      else {
        const F = D.camera.position.distanceTo(D.controls.target);
        D.box.getCenter(D.controls.target), D.camera.position.fromArray(y), y[0] === 0 && y[1] === 0 && (D.camera.position.y = -1e-6), D.camera.position.setLength(F).add(D.controls.target), D.controls.update();
      }
      Qf(D);
    }
  }
  function _e(y) {
    const D = M.current;
    if (!D?.controls || !D.part) return;
    const F = { position: D.camera.position.clone(), target: D.controls.target.clone() };
    D.controls.stopMotion(), hr(D);
    const { position: J, target: ce } = r2(y, D.part, D.camera);
    D.quiet = !0, D.camera.position.copy(J), D.controls.target.copy(ce), D.controls.update(), D.quiet = !1, D.touched = !0, Jf(D, F, () => {
      Q(y.name), D.report();
    }), D.render(!0);
  }
  const Ne = (y, D) => {
    const F = S.current?.getBoundingClientRect();
    if (!F?.width || !F.height) return null;
    const J = new Kh();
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
    J && ce && D && F ? (J.textContent = oe(D), J.style.transform = `translate(${F.clientX - ce.left + 14}px, ${F.clientY - ce.top + 14}px)`, J.style.visibility = "visible") : J && (J.style.visibility = "hidden"), S.current && (S.current.style.cursor = D ? "pointer" : ""), !(D === y.lit || !y.part) && (y.lit = D, Vw(y.part, D), y.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: S,
      className: $("relative block h-full w-full", e.onPick && "cursor-crosshair", x),
      onMouseDown: (y) => {
        E.current && y.preventDefault();
      },
      onPointerDown: (y) => {
        E.current = !1;
        const D = M.current, F = b.current.playback;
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
          path: Hv(ce, J.piece.index, J.point, D.part, D.camera, ue, se)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = T.current = null;
      },
      onPointerMove: (y) => {
        const D = M.current, F = C.current, { onPiece: J, onPick: ce, playback: ue } = b.current;
        if (F && ue && F.id === y.pointerId) {
          const A = new zt(y.clientX, y.clientY).sub(F.origin);
          if (!F.active) {
            if (A.length() <= 5) return y.stopPropagation();
            if (T.current = null, D && ot(D, null), Math.abs(A.cross(F.path)) > Math.abs(A.dot(F.path))) {
              C.current = null;
              return;
            }
            F.active = !0, y.currentTarget.style.cursor = "grabbing";
          }
          y.stopPropagation();
          const Be = ue.tracks[F.index], Oe = Be.positions.length - 1, Ht = Math.round(A.dot(F.path) / F.path.lengthSq() * Oe);
          ue.seek(Be, Math.max(0, Math.min(Oe, F.start + Ht)), !0);
          return;
        }
        if (!D?.part || !D.pieces || !J && !ue || ce || y.buttons) return;
        const se = Ne(y, D), Se = Ft(D, se);
        Se ? (ot(D, Se.piece.part || null, y), y.currentTarget.style.cursor = "grab", Z.current && Se.piece.part && (Z.current.textContent = `${oe(Se.piece.part)} · Drag to move`)) : ot(D, se && J && ac(D.part, se, D.plane, D.cut.on)?.part || null, y);
      },
      onPointerLeave: () => {
        const y = M.current;
        y && ot(y, null);
      },
      onPointerUp: (y) => {
        C.current && (y.currentTarget.style.cursor = ""), C.current = null;
        const D = T.current;
        T.current = null;
        const F = M.current, { onHighlight: J, onPick: ce, onPiece: ue, holes: se, faces: Se, onFeature: A } = b.current;
        if (!D || !F || !J && !ce && !ue && !A || Math.hypot(y.clientX - D[0], y.clientY - D[1]) > 5) return;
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
        const Oe = F.marks.visible ? Be.intersectObjects(F.glows, !1).find((It) => !F.cut.on || F.plane.distanceToPoint(It.point) >= 0) : void 0;
        if (Oe) {
          J?.(Oe.object.userData.finding);
          return;
        }
        const Ht = ue && F.part ? ac(F.part, Be, F.plane, F.cut.on) : null;
        if (Ht && ue) {
          ot(F, null), ue(Ht);
          return;
        }
        if (ue?.(null), A && (se?.length || Se?.length) && F.part && F.loadedUrl === t && F.loaded === F.generation && !F.explode && y.button === 0) {
          const It = F.part.children.filter((Qe) => Qe.isMesh && Qe.visible), at = Be.intersectObjects(It, !1).find((Qe) => !F.cut.on || F.plane.distanceToPoint(Qe.point) >= 0);
          if (at?.face && !jt(at.object.name)) {
            const Qe = at.object.worldToLocal(at.point.clone()), ht = at.face.normal, Ve = nw(se ?? [], Qe, ht, F.size), wt = Se?.filter(({ axis: dn, center: Si, sign: ge }) => ge * ht.getComponent(dn) > 0.999 && Math.abs(Qe.getComponent(dn) - Si[dn]) < 1e-3), jn = Ve ?? (wt?.length === 1 ? wt[0] : null);
            if (jn) {
              E.current = y.pointerType === "touch", A(jn);
              return;
            }
          }
        }
        A?.(null), J?.(null);
      },
      children: [
        we.map((y, D) => /* @__PURE__ */ c(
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
        it.map((y, D) => /* @__PURE__ */ c(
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
        e.piece ? /* @__PURE__ */ c(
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
        q.map(({ text: y }, D) => /* @__PURE__ */ c(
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
        d && e.onSection ? /* @__PURE__ */ c(
          n2,
          {
            ref: ie,
            section: d,
            onSection: e.onSection,
            spot: () => {
              const y = M.current;
              return y ? y.cut.handle(y.camera, y.lastW, y.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ c(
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
            className: $("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
            children: [
              N && e.floorGrid !== !1 && /* @__PURE__ */ c("div", { className: "text-caption text-faint", children: "Grid 42 mm" }),
              e.viewCube && /* @__PURE__ */ g("div", { className: "hidden rounded-[3px] bg-stage/90 px-1 text-center text-[12px] leading-4 text-on-stage-muted [@media(any-pointer:coarse)]:block", children: [
                "Two-finger pan",
                /* @__PURE__ */ c("br", {}),
                "Pinch to zoom"
              ] }),
              e.viewCube && /* @__PURE__ */ c(
                ew,
                {
                  cube: k,
                  snap: le,
                  views: e.views,
                  at: te,
                  onView: _e,
                  onSave: e.onSaveView && t ? async (y) => {
                    const D = M.current;
                    !D?.controls || !D.part || (await e.onSaveView?.(i2(y, D.part, D.camera, D.controls.target)), Q(y));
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
const M2 = he.out, A2 = { duration: X.settle, ease: M2 }, P2 = { duration: 0 };
function E2({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = V("idle"), r = R("idle"), o = R(0), s = R(null), a = R(!0), l = R(e);
  l.current = e;
  const u = pe(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = pe(() => {
    if (r.current === "pending") return;
    u();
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
  }, [u, t]);
  return z(() => (a.current = !0, () => {
    a.current = !1, u();
  }), [u]), { status: n, run: d, pending: n === "pending" };
}
function D2({ still: e }) {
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
        /* @__PURE__ */ c("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ c("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Sc({ d: e, extra: t }) {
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
        /* @__PURE__ */ c("path", { d: e }),
        t ? /* @__PURE__ */ c("path", { d: t }) : null
      ]
    }
  );
}
function L2({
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
  const u = ye(), { status: d, run: f, pending: h } = E2({ action: r, resetAfter: o }), p = u ? P2 : A2, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ c(D2, { still: u === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ c(Sc, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ c(Sc, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], x = m.find((v) => v.key === d) ?? m[0];
  return /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c(
      xe,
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
        children: /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((v) => /* @__PURE__ */ g(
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
    /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: d === "success" ? n : d === "error" ? i : "" })
  ] });
}
function Hn(e) {
  return Math.round(e * 1e6) / 1e6;
}
function R2({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = Ce(() => o.map((v) => typeof v == "number" ? { value: v } : v), [o]), l = s ?? (i - n) * 0.045, u = R(t);
  u.current = t;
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
      const k = Hn(Math.min(i, Math.max(n, N ? w : p(w)))), S = a.findIndex((M) => Hn(M.value) === k);
      S >= 0 && S !== f.current && _t("tick"), k !== Hn(e) && u.current(k);
    },
    [a, i, n, p, e]
  ), x = pe((v) => {
    (v.key.startsWith("Arrow") || v.key === "PageUp" || v.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: x, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function V2({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ c("div", { "aria-hidden": !0, className: $("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ c(
      "span",
      {
        title: s.label,
        className: $(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const F2 = 9, ds = /* @__PURE__ */ new Set();
function eh(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function th(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: eh(e) };
}
function I2({ name: e, font: t, className: n, children: i }) {
  const r = R(null), [o, s] = V(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return z(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((u) => u.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ c("span", { ref: r, className: n, style: o ? th(e, t) : void 0, children: i });
}
function $2(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || ds.has(t.name) || (ds.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(eh(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => ds.delete(t.name)));
}
function O2({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, u] = V(null), [d, f] = V(""), h = R(null), p = R(null), m = Ce(() => n.filter((T) => t.includes(T.name) || T.kind === "installed"), [n, t]), x = Ce(() => [...new Set(m.map((T) => T.kind))], [m]), v = m.length >= F2 && x.length > 1, w = d.trim().toLowerCase(), N = m.filter((T) => (!v || !l || T.kind === l) && (!w || T.name.toLowerCase().includes(w))), k = n.find((T) => T.name === i), S = n.length > 0 && !k;
  z(() => $2(m), [m]), z(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const T = (L) => {
      h.current?.contains(L.target) || a(!1);
    };
    return document.addEventListener("pointerdown", T), () => document.removeEventListener("pointerdown", T);
  }, [s]);
  const M = (T) => r.trim() || T, E = (T) => {
    T.error || (o(T.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (T) => {
    const L = [...p.current?.querySelectorAll('[role="option"]') ?? []], b = L.indexOf(document.activeElement);
    if (T.key === "ArrowDown" || T.key === "ArrowUp") {
      T.preventDefault();
      const O = T.key === "ArrowDown" ? Math.min(b + 1, L.length - 1) : Math.max(b - 1, 0);
      L[O]?.focus();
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
        className: $(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: th(S ? "Standard" : i, k), children: M(i) }),
          /* @__PURE__ */ c("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: S ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ c(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
      v ? /* @__PURE__ */ c(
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
      v ? /* @__PURE__ */ c("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...x].map((T) => /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          "aria-pressed": l === T,
          onClick: () => u(T),
          className: $(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === T ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: T ? T[0].toUpperCase() + T.slice(1) : "All"
        },
        T ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ c("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((T, L) => {
          const b = T.name === i, O = T.kind === "installed" && N[L - 1]?.kind !== "installed" && L > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            O ? /* @__PURE__ */ c("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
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
                className: $(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  T.error ? "cursor-default" : "cursor-pointer",
                  b ? "bg-raised" : !T.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ c(I2, { name: T.name, font: T, className: $("truncate text-xl leading-8", T.error ? "text-muted" : "text-ink"), children: M(T.name) }),
                    /* @__PURE__ */ c("span", { className: $("text-xs leading-4", b ? "font-medium text-ink-soft" : "text-muted"), children: T.error ? `${T.name} · can't be used: ${T.error}` : T.name })
                  ] }),
                  /* @__PURE__ */ c("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: b ? /* @__PURE__ */ c(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, T.name);
        })
      ] })
    ] }) : null
  ] });
}
const nh = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", da = 12;
function B2(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !nh.includes(i)) ? null : Ti(n).every((i) => j2(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const z2 = (e) => e.map((t) => t.join("")).join("/");
function Ti(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function j2(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function ih(e, t) {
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
function _2(e, t) {
  return Ti(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function W2(e, t) {
  const n = ih(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function fa(e, t) {
  const n = new Set(e.flat()), i = [...nh].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function U2(e, t) {
  const n = Ti(e).find((o) => o.name === t);
  if (!n) return e;
  const i = fa(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function H2(e, t) {
  const n = e[0].length;
  if (t < 1 || t > da) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = fa(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function G2(e, t) {
  const n = e.length;
  if (t < 1 || t > da) return null;
  if (t <= n) return e.slice(0, t);
  const i = fa(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const q2 = 256, K2 = 220, mt = 4;
function Y2({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = Ce(() => B2(t), [t]), [l, u] = V(null), d = R(null), f = R(null);
  if (z(() => u(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ c("span", { className: "text-caption text-muted", children: oe(e.name) }),
      /* @__PURE__ */ c("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, x] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], v = Math.min(q2 / m, K2 / x), w = Math.round(m * v), N = Math.round(x * v), k = (w - mt) / h, S = (N - mt) / p, M = Ti(a), E = l ? ih(a, l) : null, C = E ? _2(a, E) : [], T = C.length > 1, L = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, b = (I) => C.some((q) => q.name === I), O = (I) => {
    const q = o?.[I];
    return q ? `${Math.round(q[0])} × ${Math.round(q[1])}` : null;
  }, G = C.length === 1 ? O(C[0].name) : null, B = (I) => {
    if (!I) return;
    u(null);
    const q = z2(I);
    q !== t && s(q);
  }, Z = (I) => {
    const q = f.current.getBoundingClientRect(), re = Math.min(h - 1, Math.max(0, Math.floor((I.clientX - q.left - mt / 2) / k))), we = Math.min(p - 1, Math.max(0, Math.floor((I.clientY - q.top - mt / 2) / S)));
    return { col: re, row: we };
  }, U = (I) => {
    if (I.button !== 0) return;
    const q = Z(I), re = I.shiftKey && l ? { col: l.c0, row: l.r0 } : q;
    d.current = re, u({ c0: re.col, r0: re.row, c1: q.col, r1: q.row }), I.currentTarget.setPointerCapture?.(I.pointerId);
  }, ie = (I) => {
    if (!d.current || !I.buttons) return;
    const q = Z(I);
    u({ c0: d.current.col, r0: d.current.row, c1: q.col, r1: q.row });
  }, te = () => {
    d.current = null;
  }, Q = (I, q, re) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ c(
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
    /* @__PURE__ */ c(
      "button",
      {
        type: "button",
        "aria-label": `More ${I}`,
        disabled: q >= da,
        onClick: () => B(re(q + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${oe(e.name)}: ${M.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ c("span", { title: e.description, className: $("text-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: oe(e.name) }),
        i
      ] }),
      /* @__PURE__ */ g("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        M.length,
        " ",
        M.length === 1 ? "compartment" : "compartments"
      ] })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-1", children: [
      /* @__PURE__ */ c("span", { className: "text-[11px] leading-3 text-faint", children: "Back" }),
      /* @__PURE__ */ c(
        "div",
        {
          ref: f,
          "data-testid": "layout-plan",
          onPointerDown: U,
          onPointerMove: ie,
          onPointerUp: te,
          onPointerCancel: te,
          onKeyDown: (I) => {
            I.key === "Escape" && u(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: w + 3, height: N + 3 },
          children: M.map((I) => {
            const q = I.cols * k - mt, re = I.rows * S - mt, we = O(I.name), it = we && q >= we.length * 6 + 8 && re >= 18;
            return /* @__PURE__ */ c(
              "button",
              {
                type: "button",
                "aria-pressed": b(I.name),
                "aria-label": we ? `Compartment ${we} mm` : `Compartment ${I.cols} by ${I.rows} ${I.cols * I.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (Re) => {
                  if (Re.key !== "Enter" && Re.key !== " ") return;
                  Re.preventDefault();
                  const Te = { c0: I.col, r0: I.row, c1: I.col + I.cols - 1, r1: I.row + I.rows - 1 };
                  u(Re.shiftKey && l ? { c0: Math.min(l.c0, Te.c0), r0: Math.min(l.r0, Te.r0), c1: Math.max(l.c1, Te.c1), r1: Math.max(l.r1, Te.r1) } : Te);
                },
                className: $(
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
      /* @__PURE__ */ c("span", { className: "text-[11px] leading-3 text-faint", children: "Front" })
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          disabled: !T,
          onClick: () => E && B(W2(a, E)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm font-medium transition-colors",
            T ? "bg-ink text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: T ? `Join ${C.length}` : "Join"
        }
      ),
      /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          disabled: !L,
          onClick: () => L && B(U2(a, L.name)),
          className: $(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            L ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      Q("across", h, (I) => H2(a, I)),
      Q("deep", p, (I) => G2(a, I))
    ] }),
    G ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      G,
      " mm inside"
    ] }) : null,
    E ? null : /* @__PURE__ */ c("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const rh = he.out, sh = 2.5, Bi = 20, X2 = 10;
function Q2({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = V(0), [o, s] = V("idle"), a = R("idle"), l = R(!1), u = R(0), d = R(0), f = R(0), h = R(null), p = R(e);
  p.current = e;
  const m = pe((k) => {
    a.current = k, s(k);
  }, []), x = pe(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, u.current = 0, h.current = null, r(0), m("idle");
  }, [m]), v = pe(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), _t("press"), f.current)) return;
      d.current = performance.now();
      const S = (M) => {
        const E = Math.max(0, Math.min(64, M - d.current));
        if (d.current = M, u.current += l.current ? E : -E * sh, u.current >= t) {
          f.current = 0, u.current = t, l.current = !1, h.current = null, r(Bi), m("committed"), p.current();
          return;
        }
        if (u.current <= 0 && !l.current) {
          f.current = 0, u.current = 0, h.current = null, r(0), m("idle");
          return;
        }
        const C = Math.min(Bi, Math.floor(u.current / t * Bi));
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
      a.current !== "holding" || !S || Math.hypot(k.clientX - S.x, k.clientY - S.y) > X2 && w();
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
  }, phase: o, progress: i / Bi, reset: x };
}
function Z2({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: u } = Q2({ onConfirm: i, holdMs: n, disabled: o }), d = ye(), f = nt(), h = l === "committed", p = Math.round(n / 100) / 10, m = Yd(0), x = L1(m, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  return z(() => {
    if (!h) return;
    const v = setTimeout(u, 1600);
    return () => clearTimeout(v);
  }, [h, u]), z(() => {
    if (d) {
      m.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const N = ns(m, 1, { duration: X.tick, ease: "linear" });
      return () => N.stop();
    }
    const v = m.get();
    if (l === "holding") {
      const N = ns(m, 1, { duration: n * (1 - v) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const w = ns(m, 0, { duration: n * v / sh / 1e3, ease: rh });
    return () => w.stop();
  }, [l, n, d, m]), /* @__PURE__ */ g(
    xe,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ c(Cc, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ c(
          Y.span,
          {
            "aria-hidden": "true",
            style: { clipPath: x },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ c(Cc, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ g("span", { id: f, className: "sr-only", children: [
          "Press and hold for ",
          p,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function Cc({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: X.settle, ease: rh };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ c(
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
          /* @__PURE__ */ c(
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
              children: /* @__PURE__ */ c("path", { d: "M2.5 6.4 4.7 8.6 9.5 3.5" })
            }
          ),
          n
        ]
      }
    )
  ] });
}
const J2 = he.out;
function ek({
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
      transition: { duration: X.settle, ease: J2 },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ c("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ c("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ g("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ c(xe, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ c(Z2, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ c(xe, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function Q5({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
  const [o, s] = V(null);
  if (e.length === 0) return null;
  const a = t?.name ?? (n ? "Not saved" : "Defaults"), l = [
    { label: "Defaults", checked: !t && !n, onSelect: () => i(null) },
    ...e.map((u) => ({
      label: u.name,
      checked: t?.name === u.name,
      title: u.dropped.length ? `Saved with ${u.dropped.join(", ")}, which this part no longer has` : void 0,
      onSelect: () => i(u)
    })),
    ...t ? [{ label: `Delete ${t.name}`, tone: "danger", separated: !0, onSelect: () => s(t.name) }] : []
  ];
  return /* @__PURE__ */ g(K, { children: [
    o ? /* @__PURE__ */ c(
      ek,
      {
        title: `Delete ${o}?`,
        onCancel: () => s(null),
        onConfirm: () => {
          r(o), s(null);
        },
        children: "Its saved values are gone for good. The part and its other variants stay as they are."
      }
    ) : null,
    /* @__PURE__ */ c(
      Er,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (u) => /* @__PURE__ */ g(K, { children: [
          /* @__PURE__ */ c("span", { className: $("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ c(H, { name: u ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function tk({ variants: e, onSave: t, onDone: n }) {
  const i = R(null), [r, o] = V(""), [s, a] = V(!1), [l, u] = V(null), d = r.trim(), f = e.some((p) => p.name === d);
  z(() => {
    l && i.current?.scrollIntoView?.({ block: "nearest" });
  }, [l]);
  const h = async (p) => {
    if (p.preventDefault(), !(!d || s)) {
      a(!0), u(null);
      try {
        await t(d), n();
      } catch (m) {
        u(m instanceof Error ? m.message : "That variant did not save."), a(!1);
      }
    }
  };
  return /* @__PURE__ */ g("form", { ref: i, className: "flex flex-col gap-1.5", onSubmit: (p) => {
    h(p);
  }, children: [
    /* @__PURE__ */ c("label", { htmlFor: "variant-name", className: "text-caption text-accent-ink", children: "Save these values as" }),
    /* @__PURE__ */ g("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ c(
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
      /* @__PURE__ */ c(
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
      /* @__PURE__ */ c("p", { role: "status", className: $("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ c("button", { type: "button", onClick: n, className: "text-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function nk(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -ah(e));
  return { lo: Rn(Math.floor(n / r) * r, r), hi: Rn(Math.ceil(i / r) * r, r), step: r };
}
function oh(e, t) {
  const n = nk(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function ah(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Rn(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const ik = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function pr(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : ik.has(e.kind);
}
const fs = 200;
function rk(e, t) {
  const n = {};
  for (const i of e) {
    if (!pr(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function Z5(e, t, n, i) {
  const r = e.filter(pr), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const sk = /wall|thickness|lip|rim|shell/;
function ok(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = oh(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (sk.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = Rn(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const u = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Rn(d.value, s);
    u.has(f) || u.set(f, d);
  }
  return [...u.values()].sort((d, f) => d.value - f.value);
}
const Mc = "More";
function ak(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Mc, [...t.get(Mc) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const so = he.out, Ac = "mm", Pc = 4, lk = 60, Ec = 6;
function ck(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function xn(e, t, n) {
  return String(t ? Math.round(e) : Rn(e, n));
}
function uk(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function dk({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ c("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function fk({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = ye(), s = nt();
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
          /* @__PURE__ */ c("span", { className: "text-caption min-w-0 truncate text-ink-soft", children: e.name }),
          n && !t ? /* @__PURE__ */ c("span", { className: "size-1.5 shrink-0 rounded-full bg-accent", children: /* @__PURE__ */ c("span", { className: "sr-only", children: ", has changes" }) }) : null,
          /* @__PURE__ */ c("span", { className: "flex-1" }),
          /* @__PURE__ */ c("span", { className: "text-caption text-faint tabular-nums", children: e.params.length }),
          /* @__PURE__ */ c("span", { className: $("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ c(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ c($e, { initial: !1, children: t ? /* @__PURE__ */ c(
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
        transition: { duration: o ? 0 : X.settle, ease: so },
        className: "overflow-hidden",
        children: /* @__PURE__ */ c("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function zn({ param: e, onReset: t }) {
  return /* @__PURE__ */ c(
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
function hk({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  unit: a,
  invalid: l,
  holeCount: u,
  onSizeHighlight: d,
  onValue: f
}) {
  const h = t.kind === "int", p = oh(t, h), m = Math.min(p.lo, n), x = Math.max(p.hi, n), v = h ? 1 : Math.min(p.step, 10 ** -ah(n)), [w, N] = V(() => xn(n, h, v)), k = R(!1);
  if (!k.current) {
    const j = xn(n, h, v);
    j !== w && N(j);
  }
  const S = ye(), M = Ce(
    () => ok(t, r, o, s),
    [t, r, o, s]
  ), E = R2({
    value: n,
    onValueChange: f,
    min: m,
    max: x,
    step: v,
    detents: M,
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
  const O = (j) => T({ end: j }), G = (j) => {
    if (h) {
      f(Math.round(Number(j.target.value)));
      return;
    }
    E.onChange(j);
  }, B = R(!1), Z = R(!1), U = (j) => {
    j.button === 0 && (B.current = !0, Z.current = !1);
  }, ie = (j) => {
    if (!B.current) return;
    const ne = j.currentTarget.getBoundingClientRect(), ke = j.clientX > ne.right + Ec ? "max" : j.clientX < ne.left - Ec ? "min" : null;
    if (!ke) {
      Z.current = !1;
      return;
    }
    Z.current || (ke === "max" && n >= x ? (Z.current = !0, O("max")) : ke === "min" && n <= m && (Z.current = !0, O("min")));
  }, te = () => {
    B.current = !1, Z.current = !1;
  }, Q = (j) => {
    const ne = j.key === "ArrowRight" || j.key === "ArrowUp" || j.key === "PageUp", ke = j.key === "ArrowLeft" || j.key === "ArrowDown" || j.key === "PageDown";
    ne && n >= x ? O("max") : ke && n <= m && O("min"), E.onKeyDown(j);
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
      if (Math.abs(ke) < Pc) return;
      ne.scrubbing = !0, j.currentTarget.setPointerCapture?.(j.pointerId);
    }
    const P = n;
    if (q(ne.from, Math.round(ke / Pc), ne.step) === P) return;
    const le = Date.now();
    le - we.current >= lk && (we.current = le, _t("tick"));
  }, Te = (j) => {
    const ne = re.current;
    re.current = null, ne?.scrubbing && j.currentTarget.hasPointerCapture?.(j.pointerId) && j.currentTarget.releasePointerCapture(j.pointerId);
  }, me = u ? `${e}-holes` : void 0;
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
          u === 1 ? "one through hole" : `${u} through holes`,
          "."
        ] }),
        /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
          /* @__PURE__ */ c(
            "label",
            {
              htmlFor: e,
              title: t.description,
              className: $("text-label min-w-0 truncate", l ? "text-fail" : i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
              children: oe(t.name)
            }
          ),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            E.activeLabel && n !== t.default ? /* @__PURE__ */ c("span", { className: "text-caption text-muted", children: E.activeLabel }) : null,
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
            /* @__PURE__ */ c(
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
                className: $(
                  "mono-value w-12 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
                  l ? "text-fail" : "text-ink",
                  i && "font-bold"
                )
              }
            ),
            a && /* @__PURE__ */ c("span", { id: `${e}-unit`, className: "text-caption text-muted", children: a })
          ] })
        ] }),
        /* @__PURE__ */ g(
          Y.div,
          {
            className: "relative",
            animate: { x: L },
            transition: { duration: S ? 0 : X.tick, ease: so },
            children: [
              /* @__PURE__ */ c(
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
              /* @__PURE__ */ c(V2, { detents: E.detents, min: m, max: x, activeDetent: E.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ c($e, { children: C ? /* @__PURE__ */ c(
          Y.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: S ? 0 : X.settle, ease: so },
            className: "text-caption text-accent-ink",
            children: C.end === "max" ? `${xn(x, h, v)} ${a ?? Ac} · widest this will go` : `${xn(m, h, v)} ${a ?? Ac} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function Dc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2 px-3.5 py-1", children: [
    /* @__PURE__ */ c(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
        children: oe(t.name)
      }
    ),
    i ? /* @__PURE__ */ c(zn, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ c("span", { className: "flex-1" }),
    /* @__PURE__ */ c(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": oe(t.name),
        onClick: () => r(!n),
        className: $(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ c(
          "span",
          {
            className: $(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function Lc({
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
        /* @__PURE__ */ c(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ c(zn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > fs * 0.8 ? /* @__PURE__ */ g("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        fs
      ] }) : null
    ] }),
    /* @__PURE__ */ c(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: fs,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: $(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Rc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r,
  fonts: o,
  sample: s = ""
}) {
  const a = t.options ?? [], l = !!(t.font && o?.length), u = a.length <= 3 && a.every((d) => d.length <= 10);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ c(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
          children: oe(t.name)
        }
      ),
      i ? /* @__PURE__ */ c(zn, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ c(O2, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : u ? /* @__PURE__ */ c(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${a.length}, minmax(0, 1fr))` },
        children: a.map((d, f) => /* @__PURE__ */ c(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": d === n,
            onClick: () => r(d),
            className: $(
              "truncate px-2 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              f > 0 && "border-l border-line",
              d === n ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink"
            ),
            children: d
          },
          d
        ))
      }
    ) : /* @__PURE__ */ c(
      "select",
      {
        id: e,
        value: n,
        onChange: (d) => r(d.target.value),
        className: "w-full rounded-control border border-line bg-raised px-2 py-1.5 text-sm text-ink outline-none focus:border-accent",
        children: a.map((d) => /* @__PURE__ */ c("option", { value: d, children: d }, d))
      }
    )
  ] });
}
const Vc = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Fc({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = Vc.some((a) => a.hex === o);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ c(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ c(zn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ c("span", { className: $("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      Vc.map((a) => /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: $(
            "size-5 shrink-0 rounded-control border border-line transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            a.hex === o && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          style: { background: a.hex }
        },
        a.hex
      )),
      /* @__PURE__ */ c(
        "label",
        {
          title: "Any other color",
          className: $(
            "relative size-5 shrink-0 cursor-pointer overflow-hidden rounded-control border border-line focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            !s && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          style: {
            background: s ? "conic-gradient(#e53935, #fdd835, #43a047, #1e88e5, #8e24aa, #e53935)" : o
          },
          children: /* @__PURE__ */ c(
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
function Ic({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, u] = V(null), d = r?.kept ?? [], f = R(o);
  f.current = o;
  const h = R(!0);
  z(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (x) => {
    const v = x.target.files?.[0];
    if (x.target.value = "", !(!v || !r)) {
      a(!0), u(null);
      try {
        const w = await r.onAdd(v);
        h.current && f.current(w);
      } catch (w) {
        h.current && u(`${v.name} was not added: ${w instanceof Error ? w.message : String(w)}`);
      } finally {
        h.current && a(!1);
      }
    }
  }, m = "flex size-12 shrink-0 items-center justify-center rounded-control border transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ c(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: oe(t.name)
          }
        ),
        i ? /* @__PURE__ */ c(zn, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ c("span", { className: $("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "text-ink"), children: oe(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((x) => /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": x.name === n,
          "aria-label": oe(x.name),
          title: oe(x.name),
          onClick: () => {
            u(null), o(x.name);
          },
          className: $(
            m,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            x.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ c("img", { src: x.picture, alt: "", className: "size-full object-contain", draggable: !1 })
        },
        x.name
      )),
      r ? /* @__PURE__ */ g(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: $(
            m,
            "cursor-pointer border-dashed border-panel-edge text-muted hover:border-accent hover:text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent",
            s && "animate-pulse cursor-progress"
          ),
          children: [
            /* @__PURE__ */ c(H, { name: "plus" }),
            /* @__PURE__ */ c(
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
    l ? /* @__PURE__ */ c("p", { role: "alert", className: "text-xs leading-4 text-fail", children: l }) : null
  ] });
}
const pk = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function J5({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  measurements: r,
  nozzle: o,
  values: s,
  onChange: a,
  onHold: l,
  onApply: u,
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
  const k = Ce(() => i.filter(pr), [i]), S = Ce(() => i.filter((P) => !pr(P)), [i]), { lead: M, folds: E } = Ce(() => ak(k), [k]), C = M.filter((P) => P.kind === "bool"), T = M.filter((P) => P.kind === "int" || P.kind === "float"), L = [
    ...M.filter((P) => P.kind === "layout"),
    ...M.filter((P) => P.kind === "artwork"),
    ...M.filter((P) => P.kind === "str"),
    ...M.filter((P) => P.kind === "choice")
  ], b = M.filter((P) => P.kind === "color"), [O, G] = V({}), B = (P) => O[P] ?? M.length === 0, Z = k.find((P) => P.kind === "str" && P.name === "text") ?? k.find((P) => P.kind === "str"), U = Z ? String(s[Z.name] ?? Z.default) : "", ie = Ce(() => rk(i, s), [i, s]), te = Object.keys(ie).length, Q = i.every((P) => !(P.name in ie) || P.kind === "int" || P.kind === "float"), [I, q] = V(!1), re = I ? null : h, we = R(null), it = pe((P) => {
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
  }, [t, E, O, Re]);
  const me = (P, ee) => {
    a({ ...s, [P]: ee });
  }, j = d?.size_mm ? [d.size_mm[0], d.size_mm[1]] : null, ne = (P, ee) => {
    const le = String(s[P.name] ?? P.default);
    return /* @__PURE__ */ c(
      Y2,
      {
        param: P,
        value: le,
        dirty: ee,
        footprint: j,
        sizes: d?.compartments?.find((_e) => _e.layout === le)?.cells ?? null,
        reset: ee ? /* @__PURE__ */ c(zn, { param: P, onReset: () => me(P.name, P.default) }) : null,
        onValue: (_e) => me(P.name, _e)
      },
      P.name
    );
  }, ke = (P) => {
    const ee = { id: `${Re}${P.name}`, param: P, dirty: P.name in ie }, le = s[P.name] ?? P.default;
    if (P.kind === "bool") return /* @__PURE__ */ c(Dc, { ...ee, value: le, onValue: (Ne) => me(P.name, Ne) }, P.name);
    if (P.kind === "int" || P.kind === "float") {
      const Ne = e?.filter((Ft) => Ft.param === P.name).length;
      return /* @__PURE__ */ c(
        hk,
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
      return /* @__PURE__ */ c(Rc, { ...ee, value: String(le), onValue: (Ne) => me(P.name, Ne), fonts: w, sample: U }, P.name);
    if (P.kind === "artwork")
      return /* @__PURE__ */ c(Ic, { ...ee, value: String(le), source: p, onValue: (Ne) => me(P.name, Ne) }, P.name);
    if (P.kind === "layout") return ne(P, ee.dirty);
    const _e = P.kind === "str" ? Lc : Fc;
    return /* @__PURE__ */ c(_e, { ...ee, value: String(le), onValue: (Ne) => me(P.name, Ne) }, P.name);
  };
  return k.length === 0 && !m ? null : /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    f ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
      /* @__PURE__ */ g("p", { className: "text-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ c(H, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ c("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: f }),
      /* @__PURE__ */ c("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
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
            /* @__PURE__ */ c(dk, { children: "Set by the plan" }),
            /* @__PURE__ */ c("dl", { className: "flex flex-col", children: S.map((P) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: P.description, children: [
              /* @__PURE__ */ c("span", { className: "text-muted", children: /* @__PURE__ */ c(H, { name: "lock" }) }),
              /* @__PURE__ */ c("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: oe(P.name) }),
              /* @__PURE__ */ c("dd", { className: "mono-value text-muted", children: String(s[P.name] ?? P.default) })
            ] }, P.name)) })
          ] }) : null,
          L.length > 0 ? /* @__PURE__ */ c("div", { className: "flex flex-col gap-3 pb-1", children: L.map((P) => {
            const ee = {
              id: `${Re}${P.name}`,
              param: P,
              value: String(s[P.name] ?? P.default),
              dirty: P.name in ie,
              onValue: (le) => me(P.name, le)
            };
            return P.kind === "artwork" ? /* @__PURE__ */ c(Ic, { ...ee, source: p }, P.name) : P.kind === "layout" ? ne(P, ee.dirty) : P.kind === "str" ? /* @__PURE__ */ c(Lc, { ...ee }, P.name) : /* @__PURE__ */ c(Rc, { ...ee, fonts: w, sample: U }, P.name);
          }) }) : null,
          b.length > 0 ? /* @__PURE__ */ c("div", { className: "flex flex-col gap-3 pb-1", children: b.map((P) => /* @__PURE__ */ c(
            Fc,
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
            C.map((P) => /* @__PURE__ */ c(
              Dc,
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
          E.length > 0 ? /* @__PURE__ */ c("div", { className: $("-mb-2.5", M.length > 0 || S.length > 0 ? "mt-1" : "-mt-2.5"), children: E.map((P) => /* @__PURE__ */ c(
            fk,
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
    /* @__PURE__ */ c(
      "p",
      {
        ref: we,
        tabIndex: -1,
        role: "status",
        className: re ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: re
      }
    ),
    te > 0 && I && v ? /* @__PURE__ */ c("div", { ref: it, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ c(
      tk,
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
        /* @__PURE__ */ c(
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
        /* @__PURE__ */ c("span", { className: "flex min-w-0 flex-1 [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ c(
          L2,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => u(ie)
          }
        ) }),
        v ? /* @__PURE__ */ c(
          xe,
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
          /* @__PURE__ */ c(H, { name: "chat" }),
          i.some((P) => P.kind === "color") ? "Suggest other colors" : "Suggest colors"
        ]
      }
    ) : null
  ] });
}
function e3({ stats: e, building: t, onChooseJoint: n }) {
  if (!e?.size_mm) return null;
  const i = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ g("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ c($c, { label: "Finished", size: e.finished_bbox }) : null,
    /* @__PURE__ */ c($c, { label: e.finished_bbox ? "With fins" : void 0, size: e.size_mm, fading: t }),
    i ? /* @__PURE__ */ g("span", { className: "text-caption", children: [
      "Prints in ",
      i,
      " pieces",
      e.joint ? `, ${pk[e.joint]}` : null
    ] }) : null,
    i && e.joint && n ? /* @__PURE__ */ c(xe, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: n, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ g("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        uk(e.meshes)
      ] })
    ) : null
  ] });
}
function $c({ label: e, size: t, fading: n }) {
  return /* @__PURE__ */ g("span", { className: $("text-caption transition-opacity", n && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ c("span", { className: "mono-value font-normal", children: ck(t) })
  ] });
}
const lh = co(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [u, d] = V(null), f = pe(() => {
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
  }), [f]), typeof document > "u" ? null : tu(
    /* @__PURE__ */ c(
      "div",
      {
        ref: l,
        style: { position: "fixed", left: u?.left ?? 0, bottom: u?.bottom ?? 0, width: n },
        className: o,
        ...a,
        children: s
      }
    ),
    document.body
  );
}), ch = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function mk(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const uh = "nurb.exportFormat";
function gk() {
  try {
    const e = localStorage.getItem(uh);
    if (ch.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function t3({ ref: e, partId: t, export: n, status: i, revision: r, runId: o, openIn: s }) {
  const [a, l] = V(gk), [u, d] = V(!1), [f, h] = V(null), [p, m] = V(null), x = R(null), v = R(null), w = R(null), N = R(null), k = R(0);
  Mh(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => w.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const S = R({ partId: t, revision: r, runId: o });
  z(() => {
    const T = S.current;
    T.partId === t && Object.is(T.revision, r) && Object.is(T.runId, o) || (S.current = { partId: t, revision: r, runId: o }, k.current += 1, h(null), m(null));
  }, [t, r, o]), z(() => {
    if (!u) return;
    const T = (b) => {
      const O = b.target;
      x.current?.contains(O) || N.current?.contains(O) || d(!1);
    }, L = (b) => {
      if (b.key === "Escape") {
        d(!1), v.current?.focus();
        return;
      }
      if (b.key !== "ArrowDown" && b.key !== "ArrowUp") return;
      const O = Array.from(w.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (O.length === 0) return;
      b.preventDefault();
      const G = b.key === "ArrowDown" ? 1 : -1, B = O.indexOf(document.activeElement), Z = B === -1 ? G === 1 ? 0 : O.length - 1 : (B + G + O.length) % O.length;
      O[Z].focus();
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", L), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", L);
    };
  }, [u]);
  const M = async (T, L) => {
    const b = ++k.current;
    h(T), m(null);
    try {
      await L(), b === k.current && d(!1);
    } catch (O) {
      if (b !== k.current) return;
      m(O instanceof Error ? O.message : "The export did not finish."), d(!0);
    } finally {
      b === k.current && h(null);
    }
  }, E = (T) => M(T, () => n(T)), C = (T) => {
    l(T);
    try {
      localStorage.setItem(uh, T);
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
            /* @__PURE__ */ c(H, { name: "download" }),
            f ? "Preparing…" : `Download ${a.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ c(
        "button",
        {
          ref: v,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": u,
          "aria-label": "More download options",
          title: "More download options",
          onClick: () => d((T) => !T),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ c(H, { name: "chevron-down" })
        }
      )
    ] }),
    u ? /* @__PURE__ */ g(
      lh,
      {
        ref: N,
        anchor: v,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ c("span", { className: "text-label text-muted", children: "File type" }),
            r != null ? /* @__PURE__ */ c("span", { className: "text-caption text-muted", children: li(r) }) : null
          ] }),
          p ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ c("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ c("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: w,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                ch.map((T) => {
                  const L = f === T.format, b = a === T.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": b || void 0,
                      onClick: () => C(T.format),
                      className: $(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        b && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ c("span", { className: "text-label text-ink", children: T.format.toUpperCase() }),
                          b ? /* @__PURE__ */ c(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          L ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ c("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "Preparing"
                          ] }) : T.recommended ? /* @__PURE__ */ c("span", { className: "text-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ c("span", { className: "text-xs leading-4 text-ink-soft", children: T.caption })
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
                      M("slicer", s.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ g("span", { className: "text-label text-ink", children: [
                          "Open in ",
                          s.name
                        ] }),
                        f === "slicer" ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ c("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ c("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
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
                        /* @__PURE__ */ c("span", { className: "text-label text-ink", children: "Turntable GIF" }),
                        f === "gif" ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ c("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "Preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ c("span", { className: "text-xs leading-4 text-ink-soft", children: "The part turning on a loop, to post with your print." })
                    ]
                  }
                )
              ]
            }
          ),
          i ? /* @__PURE__ */ c("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ c("span", { className: "text-caption text-muted", children: mk(i) }) }) : null
        ]
      }
    ) : null
  ] });
}
function n3({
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
  const u = R(null);
  return z(() => {
    const d = (h) => {
      const p = h.target;
      u.current?.contains(p) || a.current?.contains(p) || l();
    }, f = (h) => {
      h.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", d), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", d), document.removeEventListener("keydown", f);
    };
  }, [l, a]), /* @__PURE__ */ g(
    lh,
    {
      ref: u,
      anchor: a,
      width: 254,
      align: "right",
      gap: 6,
      role: "menu",
      "aria-label": "Print on",
      className: "z-30 overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ g("div", { className: "flex h-6 items-center justify-between px-3 text-caption font-medium text-faint", children: [
          /* @__PURE__ */ c("span", { children: "Print on" }),
          /* @__PURE__ */ c("span", { children: e ? "Whole project" : "This part" })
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
              className: $(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                f ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ c("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ c(H, { name: "check" }) : null }),
                /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate", children: d.label }),
                d.name === i ? /* @__PURE__ */ c("span", { className: "shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted", children: "Default" }) : null
              ]
            },
            d.name
          );
        }),
        /* @__PURE__ */ c("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: o,
            className: "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 text-accent-ink transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
            children: [
              /* @__PURE__ */ c("span", { className: "size-3 shrink-0" }),
              /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate", children: "+ Add a printer" })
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
              /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ c("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ c(H, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Rr({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: `chrome flex h-10 shrink-0 items-center justify-between border-b border-line-soft ${n === 14 ? "px-3.5" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ c("div", { className: "text-label shrink-0 font-semibold text-ink", children: e }),
        t ? /* @__PURE__ */ c("div", { className: "text-caption min-w-0 text-muted tabular-nums", children: t }) : null
      ]
    }
  );
}
const oo = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", yn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", zi = "text-caption text-muted";
function i3({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = V("catalog"), [u, d] = V(""), [f, h] = V(null), [p, m] = V(""), [x, v] = V("256"), [w, N] = V("256"), [k, S] = V("256"), [M, E] = V(""), [C, T] = V(""), [L, b] = V(null);
  z(() => {
    const U = (ie) => {
      ie.key === "Escape" && s();
    };
    return window.addEventListener("keydown", U), () => window.removeEventListener("keydown", U);
  }, [s]);
  const O = Ce(() => {
    const U = u.trim().toLowerCase(), ie = U ? e.filter(
      (I) => I.label.toLowerCase().includes(U) || I.brand.toLowerCase().includes(U) || oo(I.bed).toLowerCase().includes(U)
    ) : e, te = [], Q = /* @__PURE__ */ new Map();
    for (const I of ie)
      Q.has(I.brand) || (Q.set(I.brand, []), te.push(I.brand)), Q.get(I.brand).push(I);
    return te.map((I) => ({ brand: I, rows: Q.get(I) }));
  }, [e, u]), G = (U) => {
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
      ...M.trim() ? { slicer: M.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, Z = L || i;
  return /* @__PURE__ */ c(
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
            /* @__PURE__ */ c(
              Rr,
              {
                label: "Add a printer",
                inset: 14,
                trailing: /* @__PURE__ */ c(vi, { icon: "xmark", label: "Close", onClick: s, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-3", children: [
                /* @__PURE__ */ c("p", { className: "min-w-0 flex-1 text-[13.5px] leading-[18px] text-ink-soft", children: a === "catalog" ? "Choose a model. You can add the same model more than once." : "Define your machine's build volume in millimetres. Checks and print plates use it immediately." }),
                o ? /* @__PURE__ */ c(
                  Xs,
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
                /* @__PURE__ */ c("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ c(H, { name: "search" }) }),
                /* @__PURE__ */ c(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "Search printers or bed size",
                    value: u,
                    onChange: (U) => d(U.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(K, { children: [
              /* @__PURE__ */ c("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: O.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ c("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => G(u),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      u.trim() ? `"${u.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : O.map((U) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ c("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: U.brand }),
                U.rows.map((ie) => {
                  const te = f === ie.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": te,
                      onClick: () => h(ie.name),
                      className: $(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        te ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ c("span", { className: "flex size-3 shrink-0 items-center justify-center", children: te ? /* @__PURE__ */ c(H, { name: "check" }) : null }),
                        /* @__PURE__ */ c("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ie.label }),
                        /* @__PURE__ */ c("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: oo(ie.bed) })
                      ]
                    },
                    ie.name
                  );
                })
              ] }, U.brand)) }),
              Z ? /* @__PURE__ */ c("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: Z }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ c(
                    "button",
                    {
                      type: "button",
                      onClick: () => G(u),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ c("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ c(xe, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ c(
                  xe,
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
                      /* @__PURE__ */ c("span", { className: zi, children: "Printer name" }),
                      /* @__PURE__ */ c(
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
                      /* @__PURE__ */ c("span", { className: zi, children: "Build volume (mm)" }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ c(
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
                          /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ c(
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
                          /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ c(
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
                      /* @__PURE__ */ c("span", { className: zi, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "slicer-app",
                          className: yn,
                          value: C,
                          onChange: (U) => T(U.target.value),
                          children: [
                            /* @__PURE__ */ c("option", { value: "", children: "Automatic" }),
                            t.map((U) => /* @__PURE__ */ c("option", { value: U.name, children: U.label }, U.name))
                          ]
                        }
                      )
                    ] }) : null,
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ c("span", { className: zi, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ c(
                        "input",
                        {
                          name: "slicer-profile",
                          className: yn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: M,
                          onChange: (U) => E(U.target.value)
                        }
                      ),
                      /* @__PURE__ */ c("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  Z ? /* @__PURE__ */ c("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: Z }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ c(xe, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ c(xe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
function r3({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [u, d] = V(l), [f, h] = V(e.nozzle), [p, m] = V(String(e.bed[0] ?? 256)), [x, v] = V(String(e.bed[1] ?? 256)), [w, N] = V(String(e.bed[2] ?? 256)), [k, S] = V(e.slicer ?? ""), [M, E] = V(e.slicer_app ?? ""), [C, T] = V(null), [L, b] = V(l);
  z(() => {
    const B = (Z) => {
      Z.key === "Escape" && a();
    };
    return window.addEventListener("keydown", B), () => window.removeEventListener("keydown", B);
  }, [a]);
  const O = () => {
    const B = u.trim();
    if (!B) {
      T("Give this printer a name.");
      return;
    }
    const Z = [Number(p), Number(x), Number(w)];
    if (Z.some((U) => !Number.isFinite(U) || U < 10 || U > 2e3)) {
      T("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    T(null), b(u), o({
      ...e.id ? { name: B, nozzle: f } : { label: B },
      bed: [Z[0], Z[1], Z[2]],
      slicer: k.trim(),
      slicer_app: M
    });
  }, G = C || (L === u ? r : null);
  return /* @__PURE__ */ c(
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
            /* @__PURE__ */ c(
              Rr,
              {
                label: "Edit printer",
                inset: 14,
                trailing: /* @__PURE__ */ c(vi, { icon: "xmark", label: "Close", onClick: a, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ g(
              "form",
              {
                className: "flex min-h-0 flex-col",
                onSubmit: (B) => {
                  B.preventDefault(), O();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ c("span", { className: Gn, children: "Printer name" }),
                        /* @__PURE__ */ c(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: Qt,
                            value: u,
                            maxLength: 80,
                            onChange: (B) => {
                              d(B.target.value), T(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ c("span", { className: Gn, children: "Nozzle" }),
                        /* @__PURE__ */ c("select", { name: "edit-nozzle", className: Qt, value: f, onChange: (B) => h(B.target.value), children: e.nozzles.map((B) => /* @__PURE__ */ g("option", { value: B, children: [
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
                        /* @__PURE__ */ c("span", { className: Gn, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          oo(e.default_bed),
                          " mm"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ g("div", { className: "grid grid-cols-3 gap-2.5", children: [
                        /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                          /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: "Width (X)" }),
                          /* @__PURE__ */ c(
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
                          /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: "Depth (Y)" }),
                          /* @__PURE__ */ c(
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
                          /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: "Height (Z)" }),
                          /* @__PURE__ */ c(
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
                      /* @__PURE__ */ c("span", { className: Gn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: Qt,
                          value: M,
                          onChange: (B) => E(B.target.value),
                          children: [
                            /* @__PURE__ */ c("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((B) => /* @__PURE__ */ c("option", { value: B.name, children: B.label }, B.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ c("span", { className: Gn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ c(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: Qt,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: k,
                          onChange: (B) => S(B.target.value)
                        }
                      ),
                      /* @__PURE__ */ c("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  G ? /* @__PURE__ */ c("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: G }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-3 border-t border-line-soft px-5 py-4", children: [
                    !e.custom && e.customized && s ? /* @__PURE__ */ c(
                      "button",
                      {
                        type: "button",
                        disabled: i,
                        onClick: s,
                        className: "chrome text-label text-muted transition-colors hover:text-ink disabled:opacity-50",
                        children: "Reset model settings"
                      }
                    ) : null,
                    /* @__PURE__ */ c("div", { className: "flex-1" }),
                    /* @__PURE__ */ c(xe, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ c(xe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const xk = "" + new URL("nurb-lockup.svg", import.meta.url).href, yk = "" + new URL("nurb-mark-16.svg", import.meta.url).href, bk = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, vk = "" + new URL("nurb-mark-small.svg", import.meta.url).href, wk = "" + new URL("favicon.svg", import.meta.url).href, kk = "" + new URL("auth-plane.svg", import.meta.url).href, Nk = "" + new URL("ghost-bracket.svg", import.meta.url).href, Tk = "" + new URL("404-squiggle.svg", import.meta.url).href, dh = { lockup: xk, mark: yk, markOutline: bk, markSmall: vk, favicon: wk, authPlane: kk, ghostBracket: Nk, squiggle: Tk }, fh = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), qn = 240, ji = 148;
function Ot(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function hh({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((b) => b > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((b) => b / o), u = [
    Ot(0, 0, 0),
    Ot(s, 0, 0),
    Ot(s, a, 0),
    Ot(0, a, 0),
    Ot(0, 0, l),
    Ot(s, 0, l),
    Ot(s, a, l),
    Ot(0, a, l)
  ], d = u.map((b) => b[0]), f = u.map((b) => b[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), x = Math.max(...f), v = Math.min((qn - 60) / (p - h), (ji - 40) / (x - m)), w = qn / 2 - (h + p) / 2 * v, N = ji / 2 - (m + x) / 2 * v, k = (b) => `${(u[b][0] * v + w).toFixed(1)},${(u[b][1] * v + N).toFixed(1)}`, S = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, M = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, E = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, C = qn / 2, T = Math.max(...u.map((b) => b[1])) * v + N + 6, L = (p - h) * v / 2 + 8;
  return t || !i ? /* @__PURE__ */ c("svg", { viewBox: `0 0 ${qn} ${ji}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ c("polygon", { points: S }),
    /* @__PURE__ */ c("polygon", { points: M }),
    /* @__PURE__ */ c("polygon", { points: E })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${qn} ${ji}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ c("ellipse", { cx: C, cy: T, rx: L, ry: L * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ c("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ c("polygon", { points: M, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ c("polygon", { points: E, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Sk = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Ck = Sk.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function s3({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ c(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Ck }
    }
  );
  return t ? /* @__PURE__ */ c(
    "button",
    {
      type: "button",
      onClick: t,
      className: "inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
      children: i
    }
  ) : /* @__PURE__ */ c("div", { className: "inline-flex", children: i });
}
const Mk = he.out, Ak = { duration: 0 }, Pk = typeof window > "u" ? z : st;
function Ek({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = R(null), [r, o] = V({ status: "loading", instant: !1 }), s = R(t);
  s.current = t;
  const a = R(n);
  return a.current = n, Pk(() => {
    const l = i.current, u = (m, x) => o((v) => v.status === m && v.instant === x ? v : { status: m, instant: x });
    if (!l || !e) {
      u("loading", !1);
      return;
    }
    let d = !0;
    const f = l.complete && l.naturalWidth > 0, h = () => {
      d && (u("ready", f), s.current?.());
    }, p = () => {
      d && (u("error", f), a.current?.());
    };
    return l.complete ? (f ? h() : p(), () => {
      d = !1;
    }) : (u("loading", !1), l.addEventListener("load", h), l.addEventListener("error", p), () => {
      d = !1, l.removeEventListener("load", h), l.removeEventListener("error", p);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function Dk({
  src: e,
  alt: t,
  width: n,
  height: i,
  placeholder: r = "var(--color-accent-wash)",
  blur: o = 14,
  sizes: s,
  loading: a = "lazy",
  onReady: l,
  onError: u,
  className: d
}) {
  const f = ye() === !0, { ref: h, status: p, instant: m } = Ek({ src: e, onReady: l, onError: u }), x = p === "ready", v = f || m, w = v ? Ak : { duration: X.arrive, ease: Mk };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: $("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ c(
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
        p === "error" ? /* @__PURE__ */ c("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ c(H, { name: "image" }) }) : null
      ]
    }
  );
}
const Oc = 3e4;
function Lk(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = V(() => Date.now());
  return z(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + Oc - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < Oc : !1;
}
function o3({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = K1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = ef(e.builtAt), l = e.status === "failed", u = e.status === "building", d = e.status === "draft", f = Lk(u, e.buildingSince), h = Lf(), p = su(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      onContextMenu: (x) => h.open(x, i ? void 0 : n),
      className: "group relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]",
      children: [
        h.menu,
        /* @__PURE__ */ c(
          "button",
          {
            type: "button",
            onClick: t,
            "aria-label": `Open ${e.name}`,
            className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ),
        /* @__PURE__ */ c(
          "div",
          {
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${d ? "bg-raised/60" : "bg-ground"}`,
            children: d ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ c(
                Dk,
                {
                  src: m,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ c(hh, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ c("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ c(
          Er,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ c(Rk, { name: e.name, onDone: (x) => r?.(x) }) : /* @__PURE__ */ c("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ c("span", { className: "text-warn", children: /* @__PURE__ */ c(H, { name: "warning" }) }) : u ? /* @__PURE__ */ c(
              "span",
              {
                "data-build": f ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${f ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "fix" ? /* @__PURE__ */ c("span", { className: "text-fail", role: "img", "aria-label": "Needs a fix before printing", children: /* @__PURE__ */ c(H, { name: "warning" }) }) : e.status === "built" ? /* @__PURE__ */ c("span", { className: "text-pass", children: /* @__PURE__ */ c(H, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ c("p", { className: "text-caption truncate text-muted normal-case", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ g("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
          d ? /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ c("span", { className: "shrink-0", children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ c("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : li(e.revision)) })
        ] })
      ]
    }
  );
}
function Rk({ name: e, onDone: t }) {
  const [n, i] = V(e), r = R(!1), o = (s) => {
    r.current || (r.current = !0, t(s && s.trim() && s.trim() !== e ? s.trim() : null));
  };
  return /* @__PURE__ */ c(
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
function a3({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Lf(), r = su(), o = ef(e.builtAt), s = e.pictures.slice(0, 4);
  return /* @__PURE__ */ g("div", { onContextMenu: (a) => i.open(a, n), className: "group relative", children: [
    i.menu,
    /* @__PURE__ */ c("div", { "aria-hidden": "true", className: "absolute inset-x-4 -top-2 h-6 rounded-t-[6px] border border-line bg-raised" }),
    /* @__PURE__ */ c("div", { "aria-hidden": "true", className: "absolute inset-x-2 -top-1 h-6 rounded-t-[6px] border border-panel-edge bg-ground" }),
    /* @__PURE__ */ g("div", { className: "relative flex flex-col rounded-[6px] border border-panel-edge bg-ground transition-shadow focus-within:shadow-[var(--shadow-panel)] hover:shadow-[var(--shadow-panel)]", children: [
      /* @__PURE__ */ c(
        "button",
        {
          type: "button",
          onClick: t,
          "aria-label": `Open ${e.name}`,
          className: "absolute inset-0 z-10 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        }
      ),
      /* @__PURE__ */ c(
        "div",
        {
          className: $(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ c("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ c(H, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ c("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ c(
              "img",
              {
                loading: "lazy",
                decoding: "async",
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ c(hh, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ c("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ c(
        Er,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ c("span", { className: "text-muted", children: /* @__PURE__ */ c(H, { name: "folder" }) }),
          /* @__PURE__ */ c("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ g("p", { className: "text-caption truncate text-muted normal-case", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ g("div", { className: "text-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted", children: [
        /* @__PURE__ */ g("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ c("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ c("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function l3({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i,
  children: r
}) {
  return /* @__PURE__ */ g("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    r ? null : /* @__PURE__ */ c("span", { "aria-hidden": "true", style: fh(dh.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ c("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ c("p", { className: "text-caption text-on-stage-muted", children: e }),
      t ? /* @__PURE__ */ c("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ c(xe, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ c(xe, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function c3({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set.",
  compact: n = !1
}) {
  return /* @__PURE__ */ g("div", { className: `relative flex flex-col items-center justify-center gap-5 text-center ${n ? "" : "min-h-[320px] flex-1"}`, children: [
    /* @__PURE__ */ c("span", { "aria-hidden": "true", style: fh(dh.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ g("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ c("p", { className: "text-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ c("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function u3({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: $("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ c("div", { className: "relative flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Vk({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ c(
    "div",
    {
      onContextMenu: n,
      className: $("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function d3({ children: e, className: t }) {
  return /* @__PURE__ */ c(Vk, { className: $("items-center justify-center", t), children: e });
}
const Bc = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, Fk = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function Ik(e, t) {
  return Fk.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function f3({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ c("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !Ik(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ c("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ c(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${Bc.oring}` } : { backgroundColor: Bc[i.kind] ?? "#5A5E66" }
          }
        ) }),
        /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col gap-0.5", children: [
          /* @__PURE__ */ c("span", { className: "text-[13px] leading-[18px] text-ink-soft", children: i.name }),
          i.note ? /* @__PURE__ */ c("span", { className: "text-[12px] leading-4 text-muted", children: i.note }) : null,
          r ? /* @__PURE__ */ c("span", { className: "text-caption text-warn", children: "Not in your hardware" }) : null
        ] }),
        /* @__PURE__ */ g("span", { className: "w-8 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink", children: [
          "×",
          i.count
        ] })
      ] }, i.name);
    }) }),
    n ? /* @__PURE__ */ c(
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
function h3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function p3({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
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
          /* @__PURE__ */ c("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function m3() {
  return /* @__PURE__ */ c("div", { className: "h-full w-px bg-line" });
}
function $k({ children: e, className: t }) {
  return /* @__PURE__ */ c("div", { className: $("flex h-full items-center px-4", t), children: e });
}
function g3({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ c($k, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ c("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function x3({ children: e, className: t }) {
  return /* @__PURE__ */ c("div", { className: $("flex h-full items-center gap-1 px-3", t), children: e });
}
const Ok = cn(null);
function y3({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  const s = De(Ok);
  return /* @__PURE__ */ g("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ c("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ c(
      Rr,
      {
        label: e.label,
        inset: 14,
        trailing: t || e.trailing || s ? /* @__PURE__ */ g("span", { className: "flex min-w-0 items-center gap-2", children: [
          e.trailing,
          t,
          s ? /* @__PURE__ */ c(vi, { icon: "sidebar", label: `Fold the chat (${s.keys})`, className: "-mr-2", onClick: s.fold }) : null
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ c("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ c("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function Bk({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ c("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ c("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function b3({
  count: e,
  unsaved: t = 0,
  variantPicker: n,
  pinned: i,
  params: r,
  notes: o,
  problem: s,
  print: a,
  actions: l,
  printRef: u,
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
              /* @__PURE__ */ c("span", { className: "text-label font-semibold", children: "Sizes" }),
              /* @__PURE__ */ c("span", { className: `text-label ${t ? "text-accent-ink" : "font-normal text-muted"}`, children: t ? `${t} unsaved` : e }),
              /* @__PURE__ */ c(H, { name: "chevron-down", className: "text-ink-soft" })
            ]
          }
        ) : null,
        /* @__PURE__ */ g("section", { "aria-label": "Sizes", hidden: d, className: d ? void 0 : "panel flex min-h-0 w-full flex-col overflow-hidden", children: [
          /* @__PURE__ */ c(
            Rr,
            {
              label: "Sizes",
              inset: 14,
              trailing: /* @__PURE__ */ g("span", { className: "flex min-w-0 items-center gap-1", children: [
                n,
                f ? /* @__PURE__ */ c(
                  "button",
                  {
                    type: "button",
                    "aria-expanded": !0,
                    "aria-label": "Fold the sizes",
                    title: "Fold the sizes",
                    onClick: () => f(!0),
                    className: "-mr-2 flex size-7 shrink-0 items-center justify-center rounded-[4px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                    children: /* @__PURE__ */ c(H, { name: "chevron-up" })
                  }
                ) : null
              ] })
            }
          ),
          /* @__PURE__ */ g("div", { className: "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto", children: [
            i && i.length > 0 ? /* @__PURE__ */ g(K, { children: [
              /* @__PURE__ */ c(Bk, { children: "Set by the plan" }),
              /* @__PURE__ */ c("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-1", children: i.map((h) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ c("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ c(H, { name: "lock" }) }),
                /* @__PURE__ */ c("span", { className: "text-label truncate font-normal text-muted", children: oe(h.name) }),
                /* @__PURE__ */ c("span", { className: "flex-1" }),
                /* @__PURE__ */ c("span", { className: "mono-value text-right text-ink", children: h.value })
              ] }, h.name)) })
            ] }) : null,
            r,
            o
          ] })
        ] }),
        /* @__PURE__ */ g("section", { ref: u, "aria-label": "Print", className: "panel flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden", children: [
          /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto", children: [
            d && s ? /* @__PURE__ */ g("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
              /* @__PURE__ */ c(H, { name: "warning", className: "text-fail" }),
              /* @__PURE__ */ c("span", { className: "text-label min-w-0 flex-1 truncate font-semibold text-ink", children: s.text }),
              /* @__PURE__ */ c(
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
          /* @__PURE__ */ c("div", { className: "flex shrink-0 gap-2 px-3 pt-1.5 pb-3", children: l })
        ] })
      ]
    }
  );
}
const zk = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, jk = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function v3({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = zk[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ c("span", { className: $("shrink-0", jk[n]), children: /* @__PURE__ */ c(H, { name: s }) }) : null,
          /* @__PURE__ */ c("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ c("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ c("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ c("span", { className: $("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ c(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ c("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
function w3({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ c(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: $(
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
          /* @__PURE__ */ c("span", { className: "flex-1" }),
          /* @__PURE__ */ c("span", { className: "text-label text-accent-ink", children: i ? "Hide" : "Show" })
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
const ph = he.out, hs = 3;
function zc(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function _k({ from: e, to: t }) {
  const [n, i] = [zc(e), zc(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function k3({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: o,
  onAsk: s
}) {
  const a = ye();
  return /* @__PURE__ */ c($e, { children: e ? /* @__PURE__ */ g(
    Y.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : X.settle, ease: ph },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ c("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ c(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ c("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${li(t)} did not build` }),
          i ? /* @__PURE__ */ c("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            li(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ g("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, hs).map((l) => /* @__PURE__ */ g("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ c("dt", { className: "min-w-0 truncate text-ink-soft", children: oe(l.name) }),
              /* @__PURE__ */ c("dd", { className: "shrink-0 text-ink", children: _k(l) })
            ] }, l.name)),
            r.length > hs ? /* @__PURE__ */ g("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - hs,
              " more"
            ] }) : null
          ] }) : null,
          r.length && o || s ? /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && o ? /* @__PURE__ */ c(xe, { variant: "ink", onClick: o, children: "Undo" }) : null,
            s ? /* @__PURE__ */ c(xe, { title: "Writes the request in the chat for you to send", onClick: s, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function N3({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = ye(), o = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ c($e, { children: e.length > 0 ? /* @__PURE__ */ g(
    Y.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : X.settle, ease: ph },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ c("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ c(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ c("span", { className: "text-label text-fail", children: "Fix before printing" }),
          /* @__PURE__ */ c("ul", { className: "-mx-1.5 flex flex-col", children: e.map((s, a) => (
            // Two regions can fail in the same words. One line says it, and both keep their marker.
            e.findIndex((l) => l.message === s.message) !== a ? null : /* @__PURE__ */ c("li", { children: /* @__PURE__ */ c(
              "button",
              {
                type: "button",
                "aria-pressed": s.message === o,
                disabled: !n,
                onClick: () => n?.(s.message === o ? null : a),
                className: $(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  s.message === o && "bg-fail/8"
                ),
                children: s.message.charAt(0).toUpperCase() + s.message.slice(1)
              }
            ) }, `${s.rule}:${s.message}`)
          )) }),
          i ? /* @__PURE__ */ c("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ c(xe, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function T3({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ c("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ c("span", { className: "text-label text-ink", children: e })
  ] });
}
const jc = he.out;
function S3({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ c($e, { children: e ? /* @__PURE__ */ c(Wk, { expected: t ?? null, label: n }, "building") : null });
}
function C3({ children: e, hint: t }) {
  return /* @__PURE__ */ g(
    "div",
    {
      role: "status",
      className: "panel chrome pointer-events-none flex h-8 max-w-full shrink-0 items-center gap-2.5 rounded-[8px] px-3.5 text-[13px] leading-[18px] whitespace-nowrap",
      children: [
        /* @__PURE__ */ c("span", { className: "font-semibold text-ink tabular-nums", children: e }),
        t ? /* @__PURE__ */ c("span", { className: "truncate text-muted", children: t }) : null
      ]
    }
  );
}
function Wk({ expected: e, label: t }) {
  const n = ye(), [i] = V(() => performance.now()), [r, o] = V(0), [s, a] = V(!1);
  return z(() => {
    const l = setInterval(() => o((performance.now() - i) / 1e3), 100), u = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(u);
    };
  }, [i]), /* @__PURE__ */ g(
    Y.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: X.settle, ease: jc, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: X.settle, ease: jc },
      className: "panel chrome pointer-events-none relative flex h-8 shrink-0 items-center gap-2.5 overflow-hidden rounded-[8px] pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ c(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ c("span", { className: "text-label whitespace-nowrap text-ink", children: t }),
        /* @__PURE__ */ c("span", { className: "text-label min-w-9 text-right font-normal whitespace-nowrap text-muted tabular-nums", children: yi(r) }),
        e ? /* @__PURE__ */ c("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ c(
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
const mh = he.out, Uk = 3e3;
function M3({ on: e }) {
  const t = ye();
  return /* @__PURE__ */ c($e, { children: e ? /* @__PURE__ */ c(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : X.settle, ease: mh },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function A3({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = ye(), o = R(e), [s, a] = V(!1), [l, u] = V(!1);
  z(() => {
    const h = o.current;
    if (o.current = e, u(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), Uk);
    return () => clearTimeout(p);
  }, [e]);
  const d = e ? "working" : s ? "finished" : null, f = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : X.settle, ease: mh }
  };
  return /* @__PURE__ */ c("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ c($e, { mode: "popLayout", initial: !1, children: d ? /* @__PURE__ */ c(
    Y.div,
    {
      ...f,
      className: "panel chrome pointer-events-auto flex h-10 max-w-full items-center gap-2.5 rounded-[8px] pr-[5px] pl-3.5 text-[13px] leading-[18px]",
      children: d === "working" ? /* @__PURE__ */ g(K, { children: [
        /* @__PURE__ */ c(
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
        t ? /* @__PURE__ */ c("span", { className: "truncate text-muted max-sm:hidden", children: t }) : null,
        i ? /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            disabled: l,
            onClick: () => {
              u(!0), i();
            },
            className: "ml-1 flex h-7 shrink-0 items-center gap-[7px] rounded-[3px] border border-line px-2.5 font-medium text-ink transition-colors hover:border-panel-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:text-muted",
            children: [
              /* @__PURE__ */ c("span", { "aria-hidden": !0, className: "size-2 rounded-[1px] bg-current" }),
              l ? "Stopping" : "Stop"
            ]
          }
        ) : /* @__PURE__ */ c("span", { className: "w-1.5" })
      ] }) : /* @__PURE__ */ g(K, { children: [
        /* @__PURE__ */ c("svg", { "aria-hidden": !0, width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", className: "text-pass", children: /* @__PURE__ */ c("path", { d: "M2 7.5L5.5 11L12 3.5", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round" }) }),
        /* @__PURE__ */ c("span", { className: "pr-2 font-semibold text-ink", children: "Finished" })
      ] })
    },
    d
  ) : null }) });
}
const Hk = he.out;
function P3({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = ye() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    Y.div,
    {
      ...s,
      transition: { duration: o ? 0 : X.settle, ease: Hk },
      className: $("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ c("span", { className: "text-caption text-muted", children: "Update" }),
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ g("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ c("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ g("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ c(xe, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ c(xe, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const _c = he.out;
function Gk(e, t = 900) {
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
function E3({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = Gk(e, i), l = ye(), u = t ? t(e) : String(e), [d, f] = V(u);
  z(() => {
    const m = setTimeout(() => f(u), 700);
    return () => clearTimeout(m);
  }, [u]);
  const h = { duration: l ? 0 : X.settle, ease: _c }, p = { duration: l ? 0 : X.tick * 2, ease: _c };
  return /* @__PURE__ */ g(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: $(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ c(
          Y.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: $(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ c("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ c($e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ c(
          Y.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: o === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: o === "down" ? "0.7em" : "-0.7em", transition: p },
            transition: p,
            className: "col-start-1 row-start-1",
            children: u
          },
          a
        ) }) }),
        /* @__PURE__ */ c("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ c($e, { initial: !1, children: s && o ? /* @__PURE__ */ c(
          Y.svg,
          {
            viewBox: "0 0 256 256",
            fill: "currentColor",
            initial: l ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, transition: h },
            transition: h,
            className: "col-start-1 row-start-1 block size-[0.68em]",
            children: o === "up" ? /* @__PURE__ */ c("path", { d: "M128 68 L210 180 H46 Z" }) : /* @__PURE__ */ c("path", { d: "M128 188 L46 76 H210 Z" })
          },
          `${a}-${o}`
        ) : null }) }),
        /* @__PURE__ */ c("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${d}` : d })
      ]
    }
  );
}
const qk = he.out, Wc = [100, 93, 97, 88, 95, 91];
function Kk(e, t) {
  return t > 1 && e === t - 1 ? 62 : Wc[(e * 7 + 3) % Wc.length];
}
function Yk({ loading: e, delay: t = 120, minVisible: n = 380 }) {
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
function D3({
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
  const { showSkeleton: u } = Yk({ loading: e, delay: o, minVisible: s }), d = ye(), f = R(null), h = R(null), [p, m] = V(!1), x = r ?? n * i, v = { duration: d ? 0 : X.settle, ease: qk };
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
      className: $("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ c(
          Y.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: u ? 0 : 1 },
            transition: v,
            style: { pointerEvents: u ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ c($e, { initial: !1, children: u ? /* @__PURE__ */ c(
          Y.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: v,
            children: Array.from({ length: n }, (w, N) => /* @__PURE__ */ c("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ c("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${Kk(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ c("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Uc = he.out, Hc = 0.35, Xk = 2200;
function L3({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = ye(), l = nt(), [u, d] = V(0), f = e === null;
  z(() => {
    if (!f || a) return;
    const k = performance.now();
    let S = requestAnimationFrame(function M() {
      const E = Hc * (1 - Math.exp(-(performance.now() - k) / Xk));
      d((C) => Math.max(C, E)), Hc - E > 2e-3 && (S = requestAnimationFrame(M));
    });
    return () => cancelAnimationFrame(S);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? u : 0, h), m = n ? Math.round(p * n) / n : p, x = Math.round(m * 100), v = !f && m >= 1, w = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${x}%` }, N = { duration: a ? 0 : X.settle, ease: Uc };
  return /* @__PURE__ */ g("div", { className: $("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ c("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ c(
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
    /* @__PURE__ */ c(
      "div",
      {
        role: "progressbar",
        "aria-labelledby": l,
        "aria-valuemin": 0,
        "aria-valuemax": t,
        ...w,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ c("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (k, S) => /* @__PURE__ */ c(
          Y.span,
          {
            "data-lit": S < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : X.tick, ease: Uc }
          },
          S
        )) }) : /* @__PURE__ */ c(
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
    /* @__PURE__ */ c("span", { "aria-live": "polite", className: "sr-only", children: v ? o : f ? r : "" })
  ] });
}
const ps = he.out, Gc = { duration: 0 }, qc = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function Qk({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = V(t), s = e ?? r, a = R(n);
  a.current = n;
  const l = R(i);
  l.current = i;
  const u = pe((m) => {
    o(m), a.current?.(m);
  }, []), d = pe(() => u("folded"), [u]), f = pe(() => u("open"), [u]), h = pe(() => u(s === "open" ? "folded" : "open"), [u, s]), p = pe(() => {
    u("dismissed"), l.current?.();
  }, [u]);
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
function R3({
  title: e,
  description: t,
  children: n,
  action: i,
  tone: r = "neutral",
  dismissible: o = !0,
  state: s,
  defaultState: a = "open",
  onStateChange: l,
  onDismiss: u,
  dismissLabel: d = "Dismiss notice",
  className: f
}) {
  const h = ye() === !0, p = nt(), m = `${p}-body`, x = `${p}-title`, { state: v, open: w, dismissed: N, toggle: k, fold: S, dismiss: M } = Qk({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: u
  }), E = !!(t || n || i), C = { duration: h ? 0 : X.settle, ease: ps };
  return /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ c(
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
            className: $("rounded-[12px] border", qc[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ c("span", { "aria-hidden": "true", className: $("flex shrink-0", qc[r].mark), children: /* @__PURE__ */ c(H, { name: r === "neutral" ? "box" : "warning" }) }),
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
                      /* @__PURE__ */ c("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ c(
                        Y.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: w ? 180 : 0 },
                          transition: h ? Gc : { duration: X.tick, ease: ps },
                          children: /* @__PURE__ */ c(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ c("span", { id: x, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ c(vi, { icon: "xmark", label: d, onClick: M }) : null
              ] }),
              E ? /* @__PURE__ */ c(
                Y.div,
                {
                  id: m,
                  inert: !w,
                  initial: !1,
                  animate: { height: w ? "auto" : 0, opacity: w ? 1 : 0 },
                  transition: h ? Gc : { height: C, opacity: { duration: X.tick, ease: ps, delay: w ? 0.05 : 0 } },
                  style: { overflow: "hidden" },
                  children: /* @__PURE__ */ g("div", { className: "pr-2.5 pb-2.5 pl-[30px]", children: [
                    t ? /* @__PURE__ */ c("p", { className: "text-[12.5px] leading-relaxed text-muted", children: t }) : null,
                    n,
                    i ? /* @__PURE__ */ c("div", { className: "mt-2", children: i }) : null
                  ] })
                }
              ) : null
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: v === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const Zk = he.out, gh = { duration: 0 }, Jk = { duration: X.coast, ease: "linear", repeat: 1 / 0 };
function V3({ linger: e = 2e3 } = {}) {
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
  }, [o]), u = pe(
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
  return z(() => o, [o]), { activity: t, start: s, update: a, succeed: u, fail: d, dismiss: l };
}
function F3({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ye() === !0, o = e5(e, r ? 0 : X.settle * 1e3), s = !e && o !== null, [a, l] = V(""), u = R(/* @__PURE__ */ new Set()), d = o?.tone ?? "working";
  return z(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    u.current.has(f) || (u.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: $("pointer-events-none flex justify-center", i), children: [
    o ? /* @__PURE__ */ g(
      Y.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: s ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? gh : { duration: X.settle, ease: Zk },
        style: { transformOrigin: "50% 0%" },
        className: $(
          s ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ c(t5, { tone: d, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ c("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: o.title }),
            o.detail ? /* @__PURE__ */ c(
              "span",
              {
                className: $(
                  "block",
                  d === "fail" ? "text-[12px] leading-4 break-words text-ink-soft select-text" : "text-caption truncate text-muted"
                ),
                children: o.detail
              }
            ) : null
          ] }),
          t && d !== "working" ? /* @__PURE__ */ c(vi, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      o.id
    ) : null,
    /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: a })
  ] });
}
function e5(e, t) {
  const [n, i] = V(e);
  return e && e !== n && i(e), z(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function t5({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ c("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ c(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ c("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ c(H, { name: "warning" }) }) : /* @__PURE__ */ c(
    Y.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? gh : Jk,
      children: /* @__PURE__ */ c(H, { name: "loader" })
    }
  );
}
const n5 = he.out, Kc = { duration: 0 }, i5 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function I3({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = i5,
  className: r
}) {
  const o = ye() === !0, [s, a] = V(0);
  z(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const d = setTimeout(() => a(e), 700);
    return () => clearTimeout(d);
  }, [e]);
  const l = i(e), u = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ g(
    "div",
    {
      className: $(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ c($e, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          Y.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: u },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Kc } : { opacity: 0, scale: 0.96, y: u * 0.5 },
            transition: o ? Kc : { duration: X.settle, ease: n5 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ c("span", { "aria-hidden": "true", className: $("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ c(H, { name: "arrow-up" }) }),
              /* @__PURE__ */ c("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ c("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const xh = he.out, wn = { duration: 0 };
function r5({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function s5({ reduced: e }) {
  return /* @__PURE__ */ c("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ c(
    Y.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : X.settle, ease: xh }
    }
  ) });
}
function o5() {
  return /* @__PURE__ */ c("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ c("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function a5({ reduced: e }) {
  return /* @__PURE__ */ g(
    Y.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? wn : { duration: X.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ c("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ c("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const l5 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function $3({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = r5({ steps: e, current: t, failed: n }), l = ye() === !0, [u, d] = V("");
  z(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : X.settle, ease: xh };
  return /* @__PURE__ */ g("div", { className: $("w-full", r), children: [
    /* @__PURE__ */ c("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ c("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ c($e, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ c(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: wn },
              transition: f,
              children: /* @__PURE__ */ c(s5, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ c(
            Y.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: wn },
              transition: f,
              children: /* @__PURE__ */ c(o5, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ c(
            Y.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: wn },
              transition: f,
              children: /* @__PURE__ */ c(a5, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ c(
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
          /* @__PURE__ */ c("span", { className: $("text-caption min-w-0 flex-1 truncate transition-colors", l5[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ c(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: $(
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
    /* @__PURE__ */ c("span", { role: "status", className: "sr-only", children: u }),
    /* @__PURE__ */ c("span", { className: "sr-only", "aria-live": s || n ? "polite" : "off", children: s ? "Run complete" : n ? "Run failed" : "" })
  ] });
}
const c5 = he.out, yh = /-?\d*\.?\d+/g, u5 = "12", d5 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function f5(e) {
  const t = e.match(yh);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function h5(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((u) => u[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(yh, u5);
    return { key: o, d: l, visible: !f5(l) };
  });
}
function O3({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = d5[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = Ce(() => h5(s, a), [s, a]), d = ye() ? { duration: 0 } : { duration: X.settle, ease: c5 };
  return /* @__PURE__ */ c(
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
      children: l.map((f) => /* @__PURE__ */ c(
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
const bh = he.out;
function p5({ value: e }) {
  const t = ye() === !0;
  return /* @__PURE__ */ c("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ c($e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ c(
    Y.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : X.tick, ease: bh },
      children: e
    },
    e
  ) }) });
}
function B3({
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
  const a = ta(!0), l = e[0];
  if (!l) return null;
  const u = i + s, d = Math.min(i + 1, u), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: $("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    u > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ c(p5, { value: d }),
        "of ",
        u
      ] }),
      /* @__PURE__ */ g("span", { className: "sr-only", children: [
        "Question ",
        d,
        " of ",
        u
      ] })
    ] }) : null,
    /* @__PURE__ */ c(Y.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ c("div", { ref: a.ref, children: /* @__PURE__ */ c($e, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      Y.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: X.settle, ease: bh },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ c("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ c("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ c("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ c(xe, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const m5 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function g5(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Yc(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(m5);
  if (!n) return t;
  for (const i of g5(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function x5(e, t) {
  const n = Yc(e), i = Yc(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function y5(e, t) {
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
function b5(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Xc = 12;
function z3({ input: e, className: t }) {
  const [n, i] = V(null), [r, o] = V(!1), s = ta(n !== null), a = b5(e), l = a?.before !== void 0 ? x5(a.before, a.after) : [];
  if (!a) return null;
  const u = l.length > 0 ? l : [`edited ${a.name}`], d = y5(a.before ?? "", a.after), f = r ? d : d.slice(0, Xc);
  return /* @__PURE__ */ g("div", { className: $("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ c("div", { className: "flex flex-wrap gap-1", children: u.map((h) => /* @__PURE__ */ c(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: $(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ c(Y.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ c("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ g(
        "span",
        {
          className: $(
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
      !r && d.length > Xc ? /* @__PURE__ */ c(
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
const vh = he.out;
function j3({ active: e, label: t = "Drop the photo here" }) {
  const n = ye() === !0;
  return /* @__PURE__ */ c($e, { initial: !1, children: e ? /* @__PURE__ */ c(
    Y.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : X.tick, ease: vh },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ c("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function _3({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = V(0), s = ye() === !0;
  return z(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ c("span", { "aria-hidden": "true", className: $("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ c($e, { initial: !1, children: /* @__PURE__ */ c(
    Y.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : X.settle, ease: vh },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function W3(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Rv as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  i3 as AddPrinterDialog,
  B3 as ApprovalCard,
  _5 as AssistantMarkdown,
  Dk as BlurUpImage,
  j5 as BuildCard,
  k3 as BuildFailedBanner,
  xe as Button,
  y3 as ChatPanel,
  R3 as CollapsibleBanner,
  ek as ConfirmDialog,
  _3 as CyclingPlaceholder,
  G5 as DesignsCard,
  V2 as DetentMarks,
  j3 as DropHint,
  z3 as EditChips,
  r3 as EditPrinterDialog,
  c3 as EmptyProject,
  l3 as EmptyShelf,
  t3 as ExportMenu,
  lh as Floating,
  p3 as FloatingHeader,
  Ok as FoldChatContext,
  f3 as HardwareList,
  $k as HeaderCell,
  m3 as HeaderDivider,
  x3 as HeaderIcons,
  g3 as HeaderStack,
  Z2 as HoldToConfirm,
  H as Icon,
  vi as IconButton,
  O3 as IconMorph,
  hh as IsoBox,
  F3 as LiveActivity,
  L2 as LoadingButton,
  s3 as Lockup,
  U5 as MeasurementCard,
  Er as Menu,
  I3 as NewItemsPill,
  Rr as PanelStrip,
  b3 as ParamRail,
  hk as ParamSlider,
  J5 as ParamsPanel,
  o3 as PartCard,
  e3 as PartSize,
  n3 as PrinterMenu,
  N3 as ProblemsBanner,
  L3 as ProgressBar,
  a3 as ProjectCard,
  v3 as RailDisclosure,
  Xs as SegmentedControl,
  w3 as SharpEdges,
  K5 as SizeCard,
  D3 as SkeletonSwap,
  W5 as SpecCard,
  u3 as Stage,
  S3 as StageBuilding,
  Vk as StageColumn,
  d3 as StageEmpty,
  T3 as StageNotice,
  C3 as StageSize,
  A3 as StageWorking,
  $3 as TaskSteps,
  rf as ToolStepCard,
  ny as ToolStepGroup,
  P3 as UpdateCard,
  E3 as ValueFlash,
  Q5 as VariantPicker,
  X5 as ViewerIsland,
  M3 as WorkingFrame,
  pr as adjustable,
  q5 as askedSizes,
  oo as bedLine,
  dh as brand,
  y5 as changedLines,
  Ov as changedSize,
  Jd as clock,
  _t as cue,
  Z5 as currentVariant,
  ah as decimals,
  x5 as diffDefaults,
  $v as dimensionSource,
  rk as dirtyValues,
  X as duration,
  he as ease,
  yi as elapsedLabel,
  K1 as formatBbox,
  z5 as initials,
  Dn as isDark,
  Yc as keywordDefaults,
  Y5 as motionUnit,
  W3 as photoDescription,
  oh as rangeFor,
  L5 as readSoundPrefs,
  hp as readThemeChoice,
  ef as relativeTime,
  li as rev,
  R5 as setSoundEnabled,
  V5 as setSoundVolume,
  F5 as setThemeChoice,
  H5 as settledDesigns,
  nk as sliderRange,
  b5 as sourceEdit,
  B5 as stackLabel,
  I5 as startTheme,
  Rn as tidy,
  h3 as totalHardware,
  E2 as useAsyncAction,
  ta as useAutoHeight,
  Ek as useBlurUpImage,
  Qk as useCollapsibleBanner,
  Lf as useContextMenu,
  $5 as useCopyToClipboard,
  Q2 as useHoldToConfirm,
  su as useIsDark,
  V3 as useLiveActivity,
  Yk as useSkeletonSwap,
  R2 as useSliderDetents,
  r5 as useTaskSteps,
  Gk as useValueFlash,
  oe as words
};
