import * as mr from "react";
import { useSyncExternalStore as Ch, useState as V, useRef as L, useEffect as j, useCallback as fe, createContext as ln, useLayoutEffect as tt, useId as Qe, useContext as Me, useInsertionEffect as lo, useMemo as be, Children as Mh, isValidElement as Ah, Fragment as co, createElement as Ph, forwardRef as uo, Component as Eh, useImperativeHandle as Dh } from "react";
import { jsx as u, jsxs as g, Fragment as K } from "react/jsx-runtime";
import I from "clsx";
import Lh from "react-markdown";
import { Vector3 as _, Vector2 as Ot, Matrix4 as Zi, Mesh as Re, RingGeometry as Rh, MeshBasicMaterial as He, DoubleSide as Rn, Group as ze, Quaternion as ms, Euler as va, EdgesGeometry as gr, Box3 as Mt, SphereGeometry as xr, CylinderGeometry as Vh, LatheGeometry as Fh, BoxGeometry as Jc, MeshStandardMaterial as eu, GreaterDepth as Ih, IncrementWrapStencilOp as Rr, BackSide as $h, AlwaysStencilFunc as Oh, DecrementWrapStencilOp as Vr, FrontSide as Bh, LineBasicMaterial as $t, PlaneGeometry as yr, BufferGeometry as Vn, BufferAttribute as Fn, LineSegments as Jn, Color as sn, Frustum as zh, SRGBColorSpace as jh, Triangle as _h, WebGLRenderTarget as Wh, Scene as gs, OrthographicCamera as Uh, ShaderMaterial as tu, DirectionalLight as Hh, ShadowMaterial as Gh, NeutralToneMapping as qh, PCFShadowMap as Kh, PMREMGenerator as Yh, Plane as nu, ReplaceStencilOp as Fr, NotEqualStencilFunc as Xh, PerspectiveCamera as Qh, WebGLRenderer as Zh, Raycaster as Jh, MathUtils as Ir, Sphere as ep } from "three";
import { OrbitControls as tp } from "three/addons/controls/OrbitControls.js";
import { createPortal as iu } from "react-dom";
import { GLTFLoader as wa } from "three/addons/loaders/GLTFLoader.js";
import { LineMaterial as Pn } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 as Ct } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry as ei } from "three/addons/lines/LineSegmentsGeometry.js";
import { RoomEnvironment as np } from "three/addons/environments/RoomEnvironment.js";
const ru = {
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
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(ru, e);
}
const fo = 0.05, rp = 0.05, sp = 1e-3, op = 4;
function ap(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + fo);
}
function lp(e, t, n, i) {
  const r = n.attack + n.decay + fo, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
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
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + fo));
}
function dp(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(sp) / Math.log(e.feedback)));
}
let $r = null;
function fp(e) {
  if ($r)
    return $r;
  const t = e.createGain();
  t.gain.value = op;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), $r = t, t;
}
function ka(e, t, n) {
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
let Ai = null, xs = !0, ys = 1;
function su(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function hp(e) {
  typeof e == "boolean" && (xs = e);
}
function pp(e) {
  ys = su(e, ys);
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
  if (!xs || !ip(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = ys * su(t?.volume, 1);
  if (n === 0)
    return;
  const i = mp();
  if (!i)
    return;
  const r = ru[e];
  if (i.state === "running")
    ka(i, r, n);
  else
    try {
      i.resume().then(() => {
        xs && i.state === "running" && ka(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const Cn = "nurb-sound-enabled", ho = "nurb-sound-volume", Na = "nurb-completion-sound", po = 0.6;
function Zt(e) {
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
function mo(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : po;
}
function Z5() {
  const e = Zt(Na);
  e !== null && (e === "off" && Zt(Cn) === null && Ji(Cn, "off"), Ji(Na, null));
  const t = Zt(Cn) !== "off", n = Zt(ho), i = n === null ? po : mo(Number(n));
  return go(t, i), { enabled: t, volume: i };
}
function J5(e) {
  Ji(Cn, e ? null : "off"), go(e, xp());
}
function e3(e) {
  const t = mo(e);
  Ji(ho, String(t)), go(Zt(Cn) !== "off", t);
}
function xp() {
  const e = Zt(ho);
  return e === null ? po : mo(Number(e));
}
function go(e, t) {
  try {
    hp(e), pp(t);
  } catch {
  }
}
function zt(e, t) {
  if (!(typeof window > "u") && Zt(Cn) !== "off")
    try {
      gp(e, t);
    } catch {
    }
}
const bs = "nurb-theme", ou = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function yp() {
  let e = null;
  try {
    e = localStorage.getItem(bs);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function vs() {
  const e = yp(), t = e === "dark" || e === "system" && !!ou?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function t3(e) {
  try {
    e === "system" ? localStorage.removeItem(bs) : localStorage.setItem(bs, e);
  } catch {
  }
  vs();
}
function n3() {
  vs(), ou?.addEventListener("change", vs);
}
const En = () => document.documentElement.dataset.theme === "dark", bp = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, au = () => Ch(bp, En, () => !1), Q = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, de = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function i3({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = V("idle"), o = L(null);
  j(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = fe(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = fe(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!vp(l)) throw new Error("clipboard unavailable");
        zt("success"), t?.(l), s("copied");
      } catch (c) {
        zt("error"), n?.(c), s("error");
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
const xo = ln({});
function di(e) {
  const t = L(null);
  return t.current === null && (t.current = e()), t.current;
}
const kp = typeof window < "u", ti = kp ? tt : j, fi = /* @__PURE__ */ ln(null);
function yo(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function on(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const ct = (e, t, n) => n > t ? t : n < e ? e : n;
function ws(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let cn = () => {
}, Xe = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (cn = (e, t, n) => {
  !e && typeof console < "u" && console.warn(ws(t, n));
}, Xe = (e, t, n) => {
  if (!e)
    throw new Error(ws(t, n));
});
const At = {}, bo = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), vo = (e) => typeof e == "object" && e !== null, wo = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function lu(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const lt = /* @__NO_SIDE_EFFECTS__ */ (e) => e, hi = (...e) => e.reduce((t, n) => (i) => n(t(i))), Dn = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class er {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return yo(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    on(this.subscriptions, t);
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
const Ue = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Ke = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, cu = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Ta = /* @__PURE__ */ new Set();
function br(e, t, n) {
  e || Ta.has(t) || (console.warn(ws(t, n)), Ta.add(t));
}
const Np = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, uu = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, Tp = 1e-7, Sp = 12;
function Cp(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = uu(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > Tp && ++a < Sp);
  return s;
}
// @__NO_SIDE_EFFECTS__
function pi(e, t, n, i) {
  if (e === t && n === i)
    return lt;
  const r = (o) => Cp(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : uu(r(o), t, i);
}
const du = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, ko = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), fu = /* @__PURE__ */ pi(0.33, 1.53, 0.69, 0.99), No = /* @__PURE__ */ ko(fu), hu = /* @__PURE__ */ du(No), pu = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * No(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), To = (e) => 1 - Math.sin(Math.acos(e)), mu = /* @__PURE__ */ ko(To), gu = /* @__PURE__ */ du(To), Mp = /* @__PURE__ */ pi(0.42, 0, 1, 1), Ap = /* @__PURE__ */ pi(0, 0, 0.58, 1), xu = /* @__PURE__ */ pi(0.42, 0, 0.58, 1), yu = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function bu(e, t) {
  return /* @__PURE__ */ yu(e) ? e[Np(0, e.length, t)] : e;
}
const vu = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", Sa = {
  linear: lt,
  easeIn: Mp,
  easeInOut: xu,
  easeOut: Ap,
  circIn: To,
  circInOut: gu,
  circOut: mu,
  backIn: No,
  backInOut: hu,
  backOut: fu,
  anticipate: pu
}, Pp = (e) => typeof e == "string", Ca = (e) => {
  if (/* @__PURE__ */ vu(e)) {
    Xe(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ pi(t, n, i, r);
  } else if (Pp(e))
    return Xe(Sa[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), Sa[e];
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
function wu(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = Pi.reduce((k, S) => (k[S] = Ep(o), k), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: d, update: f, preRender: h, render: p, postRender: m } = s, y = () => {
    const k = At.useManualTiming, S = k ? r.timestamp : performance.now();
    n = !1, k || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(S - r.timestamp, Dp), 1)), r.timestamp = S, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), d.process(r), f.process(r), h.process(r), p.process(r), m.process(r), r.isProcessing = !1, n && t && (i = !1, e(y));
  }, w = () => {
    n = !0, i = !0, r.isProcessing || e(y);
  };
  return { schedule: Pi.reduce((k, S) => {
    const A = s[S];
    return k[S] = (P, C = !1, T = !1) => (n || w(), A.schedule(P, C, T)), k;
  }, {}), cancel: (k) => {
    for (let S = 0; S < Pi.length; S++)
      s[Pi[S]].cancel(k);
  }, state: r, steps: s };
}
const { schedule: ie, cancel: Pt, state: Se, steps: Or } = /* @__PURE__ */ wu(typeof requestAnimationFrame < "u" ? requestAnimationFrame : lt, !0);
let Wi;
function Lp() {
  Wi = void 0;
}
const Oe = {
  now: () => (Wi === void 0 && Oe.set(Se.isProcessing || At.useManualTiming ? Se.timestamp : performance.now()), Wi),
  set: (e) => {
    Wi = e, queueMicrotask(Lp);
  }
}, Mn = (e) => Math.round(e * 1e5) / 1e5, ku = (e) => (t) => typeof t == "string" && t.startsWith(e), Nu = /* @__PURE__ */ ku("--"), Rp = /* @__PURE__ */ ku("var(--"), So = (e) => Rp(e) ? Vp.test(e.split("/*")[0].trim()) : !1, Vp = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function Ma(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const In = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, ni = {
  ...In,
  transform: (e) => ct(0, 1, e)
}, Ei = {
  ...In,
  default: 1
}, Co = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function Fp(e) {
  return e == null;
}
const Ip = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Mo = (e, t) => (n) => !!(typeof n == "string" && Ip.test(n) && n.startsWith(e) || t && !Fp(n) && Object.prototype.hasOwnProperty.call(n, t)), Tu = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Co);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, $p = (e) => ct(0, 255, e), Br = {
  ...In,
  transform: (e) => Math.round($p(e))
}, Jt = {
  test: /* @__PURE__ */ Mo("rgb", "red"),
  parse: /* @__PURE__ */ Tu("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + Br.transform(e) + ", " + Br.transform(t) + ", " + Br.transform(n) + ", " + Mn(ni.transform(i)) + ")"
};
function Op(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const ks = {
  test: /* @__PURE__ */ Mo("#"),
  parse: Op,
  transform: Jt.transform
}, mi = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Nt = /* @__PURE__ */ mi("deg"), xt = /* @__PURE__ */ mi("%"), U = /* @__PURE__ */ mi("px"), Bp = /* @__PURE__ */ mi("vh"), zp = /* @__PURE__ */ mi("vw"), Aa = {
  ...xt,
  parse: (e) => xt.parse(e) / 100,
  transform: (e) => xt.transform(e * 100)
}, vn = {
  test: /* @__PURE__ */ Mo("hsl", "hue"),
  parse: /* @__PURE__ */ Tu("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + xt.transform(Mn(t)) + ", " + xt.transform(Mn(n)) + ", " + Mn(ni.transform(i)) + ")"
}, Ce = {
  test: (e) => Jt.test(e) || ks.test(e) || vn.test(e),
  parse: (e) => Jt.test(e) ? Jt.parse(e) : vn.test(e) ? vn.parse(e) : ks.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? Jt.transform(e) : vn.transform(e),
  getAnimatableNone: (e) => {
    const t = Ce.parse(e);
    return t.alpha = 0, Ce.transform(t);
  }
}, jp = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, Su = /* @__PURE__ */ new RegExp(Co.source), Cu = /* @__PURE__ */ new RegExp(jp.source, "i");
function _p(e) {
  return isNaN(e) && typeof e == "string" && (Su.test(e) || Cu.test(e));
}
const Mu = "number", Au = "color", Wp = "var", Up = "var(", Pa = "${}", Hp = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function Gp(e) {
  const t = e.toString();
  return Su.test(t) || Cu.test(t);
}
function ii(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(Hp, (l) => (Ce.test(l) ? (i.color.push(o), r.push(Au), n.push(Ce.parse(l))) : l.startsWith(Up) ? (i.var.push(o), r.push(Wp), n.push(l)) : (i.number.push(o), r.push(Mu), n.push(parseFloat(l))), ++o, Pa)).split(Pa);
  return { values: n, split: a, indexes: i, types: r };
}
function qp(e) {
  return ii(e).values;
}
function Pu({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Mu ? r += Mn(i[o]) : s === Au ? r += Ce.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function Kp(e) {
  return Pu(ii(e));
}
const Yp = (e) => typeof e == "number" ? 0 : Ce.test(e) ? Ce.getAnimatableNone(e) : e, Xp = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : Yp(e);
function Qp(e) {
  const t = ii(e);
  return Pu(t)(t.values.map((i, r) => Xp(i, t.split[r])));
}
const Ye = {
  test: _p,
  parse: qp,
  createTransformer: Kp,
  getAnimatableNone: Qp
};
function zr(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function Zp({ hue: e, saturation: t, lightness: n, alpha: i }) {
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
function tr(e, t) {
  return (n) => n > 0 ? t : e;
}
const le = (e, t, n) => e + (t - e) * n, jr = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Jp = [ks, Jt, vn], em = (e) => Jp.find((t) => t.test(e));
function Ea(e) {
  const t = em(e);
  if (!t)
    return cn(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === vn && (n = Zp(n)), n;
}
const Da = (e, t) => {
  const n = Ea(e), i = Ea(t);
  if (!n || !i)
    return tr(e, t);
  const r = { ...n };
  return (o) => (r.red = jr(n.red, i.red, o), r.green = jr(n.green, i.green, o), r.blue = jr(n.blue, i.blue, o), r.alpha = le(n.alpha, i.alpha, o), Jt.transform(r));
}, Ns = /* @__PURE__ */ new Set(["none", "hidden"]);
function tm(e, t) {
  return Ns.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function nm(e, t) {
  return (n) => le(e, t, n);
}
function Ao(e) {
  return typeof e == "number" ? nm : typeof e == "string" ? So(e) ? tr : Ce.test(e) ? Da : sm : Array.isArray(e) ? Eu : typeof e == "object" ? Ce.test(e) ? Da : im : tr;
}
function Eu(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Ao(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function im(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Ao(e[r])(e[r], t[r]));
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
  const n = Ye.createTransformer(t), i = ii(e), r = ii(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? Ns.has(e) && !r.values.length || Ns.has(t) && !i.values.length ? tm(e, t) : hi(Eu(rm(i, r), r.values), n) : (cn(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), tr(e, t));
}, La = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function om(e, t) {
  const n = La.exec(e);
  if (!n)
    return;
  const i = La.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => Mn(le(o, s, a)) + r;
}
function Po(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return le(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = om(e, t);
    if (r)
      return r;
  }
  return Ao(e)(e, t);
}
const am = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => ie.update(t, n),
    stop: () => Pt(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => Se.isProcessing ? Se.timestamp : Oe.now()
  };
}, Du = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, Eo = 2e4;
function Do(e, t = 50, n = Eo, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Lu(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Do(i), Eo);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Ke(r)
  };
}
const xe = {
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
const lm = 12;
function cm(e, t, n) {
  let i = n;
  for (let r = 1; r < lm; r++)
    i = i - e(i) / t(i);
  return i;
}
const _r = 1e-3;
function um({ duration: e = xe.duration, bounce: t = xe.bounce, velocity: n = xe.velocity, mass: i = xe.mass }) {
  let r, o;
  cn(e <= /* @__PURE__ */ Ue(xe.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = ct(xe.minDamping, xe.maxDamping, s), e = ct(xe.minDuration, xe.maxDuration, /* @__PURE__ */ Ke(e)), s < 1 ? (r = (c) => {
    const d = c * s, f = d * e, h = d - n, p = Ts(c, s), m = Math.exp(-f);
    return _r - h / p * m;
  }, o = (c) => {
    const f = c * s * e, h = f * n + n, p = s * s * c * c * e, m = Math.exp(-f), y = Ts(c * c, s);
    return (-r(c) + _r > 0 ? -1 : 1) * ((h - p) * m) / y;
  }) : (r = (c) => {
    const d = Math.exp(-c * e), f = (c - n) * e + 1;
    return -_r + d * f;
  }, o = (c) => {
    const d = Math.exp(-c * e), f = (n - c) * (e * e);
    return d * f;
  });
  const a = 5 / e, l = cm(r, o, a);
  if (e = /* @__PURE__ */ Ue(e), isNaN(l))
    return {
      stiffness: xe.stiffness,
      damping: xe.damping,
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
const Ru = ["duration", "bounce"], Vu = ["stiffness", "damping", "mass"];
function nr(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function dm(e) {
  let t = {
    velocity: xe.velocity,
    stiffness: xe.stiffness,
    damping: xe.damping,
    mass: xe.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!nr(e, Vu) && nr(e, Ru))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * ct(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: xe.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = um({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: xe.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function ri(e = xe.visualDuration, t = xe.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: d, isResolvedFromDuration: f } = dm({
    ...n,
    velocity: -/* @__PURE__ */ Ke(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), p = /* @__PURE__ */ Ke(Math.sqrt(s / l)), m = h * p, y = {
    target: r,
    delta: r - i,
    velocity: d || 0,
    restSpeed: 0,
    restDelta: 0
  }, w = () => {
    const C = Math.abs(y.delta) < 5;
    y.restSpeed = n.restSpeed || (C ? xe.restSpeed.granular : xe.restSpeed.default), y.restDelta = n.restDelta || (C ? xe.restDelta.granular : xe.restDelta.default);
  };
  w();
  let b, N, k;
  if (h < 1) {
    const C = Ts(p, h), T = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    k = () => {
      T.A = (y.velocity + m * y.delta) / C, T.sinC = m * T.A + y.delta * C, T.cosC = m * y.delta - T.A * C;
    };
    const D = (v) => {
      v !== T.t && (T.t = v, T.env = Math.exp(-m * v), T.sin = Math.sin(C * v), T.cos = Math.cos(C * v));
    };
    b = (v) => (D(v), y.target - T.env * (T.A * T.sin + y.delta * T.cos)), N = (v) => (D(v), T.env * (T.sinC * T.sin + T.cosC * T.cos));
  } else if (h === 1) {
    b = (T) => y.target - Math.exp(-p * T) * (y.delta + (y.velocity + p * y.delta) * T);
    const C = { C: 0 };
    k = () => {
      C.C = y.velocity + p * y.delta;
    }, N = (T) => Math.exp(-p * T) * (p * C.C * T - y.velocity);
  } else {
    const C = p * Math.sqrt(h * h - 1);
    b = (D) => {
      const v = Math.exp(-m * D), O = Math.min(C * D, 300);
      return y.target - v * ((y.velocity + m * y.delta) * Math.sinh(O) + C * y.delta * Math.cosh(O)) / C;
    };
    const T = { P: 0, sinh: 0, cosh: 0 };
    k = () => {
      T.P = (y.velocity + m * y.delta) / C, T.sinh = m * T.P - y.delta * C, T.cosh = m * y.delta - T.P * C;
    }, N = (D) => {
      const v = Math.exp(-m * D), O = Math.min(C * D, 300);
      return v * (T.sinh * Math.sinh(O) + T.cosh * Math.cosh(O));
    };
  }
  k();
  const S = !nr(n, Vu) && nr(n, Ru), A = f && c || null, P = {
    calculatedDuration: A,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (C, T) => {
      y.target = C[C.length - 1], y.delta = y.target - C[0], y.velocity = S ? 0 : -/* @__PURE__ */ Ke(T), n.restSpeed && n.restDelta || w(), P.calculatedDuration = A, o.done = !1, k();
    },
    velocity: (C) => /* @__PURE__ */ Ue(N(C)),
    next: (C) => {
      const T = b(C);
      if (f)
        o.done = C >= c;
      else {
        const D = /* @__PURE__ */ Ue(N(C));
        o.done = Math.abs(D) <= y.restSpeed && Math.abs(y.target - T) <= y.restDelta;
      }
      return o.value = o.done ? y.target : T, o;
    },
    toString: () => {
      const C = Math.min(Do(P), Eo), T = Du((D) => P.next(C * D).value, C, 30);
      return C + "ms " + T;
    },
    toTransition: () => {
    }
  };
  return P;
}
ri.applyToOptions = (e) => {
  const t = Lu(e, 100, ri);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ Ue(t.duration), e.type = "keyframes", e;
};
function Ss({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: d }) {
  const f = e[0], h = {
    done: !1,
    value: f
  }, p = (C) => C < a || C > l, m = (C) => a === void 0 ? l : l === void 0 || Math.abs(a - C) < Math.abs(l - C) ? a : l;
  let y = n * t;
  const w = f + y, b = s === void 0 ? w : s(w);
  b !== w && (y = b - f);
  const N = (C) => -y * Math.exp(-C / i), k = (C) => {
    const T = N(C);
    h.done = Math.abs(T) <= c, h.value = h.done ? b : b + T;
  };
  let S, A;
  const P = (C) => {
    p(h.value) && (S = C, A = ri({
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
  return P(0), {
    calculatedDuration: null,
    next: (C) => {
      let T = !1;
      return !A && S === void 0 && (T = !0, k(C), P(C)), S !== void 0 && C >= S ? A.next(C - S) : (!T && k(C), h);
    }
  };
}
function fm(e, t, n) {
  const i = [], r = n || At.mix || Po, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || lt : t;
      a = hi(l, a);
    }
    i.push(a);
  }
  return i;
}
function Fu(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Xe(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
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
    const h = /* @__PURE__ */ Dn(e[f], e[f + 1], d);
    return a[f](h);
  };
  return n ? (d) => c(ct(e[0], e[o - 1], d)) : c;
}
function Iu(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Dn(0, t, i);
    e.push(le(n, 1, r));
  }
}
function $u(e) {
  const t = [0];
  return Iu(t, e.length - 1), t;
}
function hm(e, t) {
  return e.map((n) => n * t);
}
function pm(e, t) {
  return e.map(() => t || xu).splice(0, e.length - 1);
}
function wn({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ yu(i) ? i.map(Ca) : Ca(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, d = l === c ? void 0 : (At.mix || Po)(l, c);
    return {
      calculatedDuration: e,
      next: (f) => (o.value = d ? d(r(e > 0 ? ct(0, 1, f / e) : 1)) : c, o.done = f >= e, o)
    };
  }
  const s = hm(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : $u(t),
    e
  ), a = Fu(s, t, {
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
  return /* @__PURE__ */ cu(n - e(i), t - i);
}
function xm(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : gm((i) => e.next(i).value, t, e.next(t).value);
}
const ym = (e) => e !== null;
function vr(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(ym), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const bm = {
  decay: Ss,
  inertia: Ss,
  tween: wn,
  keyframes: wn,
  spring: ri
};
function Ou(e) {
  typeof e.type == "string" && (e.type = bm[e.type]);
}
function Bu(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: Oe.now(),
    frameTimestamp: Se.timestamp,
    frameIsProcessing: Se.isProcessing
  };
}
function zu(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Bu("animation-start", e),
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
        ...Bu("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Lo {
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
class ir extends Lo {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== Oe.now() && this.tick(Oe.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), zu(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Ou(t);
    const { type: n = wn, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || wn;
    process.env.NODE_ENV !== "production" && l !== wn && Xe(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== wn && typeof a[0] != "number" && (this.mixKeyframes = hi(wm, Po(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Do(c));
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
    const { delay: c = 0, keyframes: d, repeat: f, repeatType: h, repeatDelay: p, type: m, onUpdate: y, finalKeyframe: w } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const b = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), N = this.playbackSpeed >= 0 ? b < 0 : b > r;
    this.currentTime = Math.max(b, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let k = this.currentTime, S = i;
    if (f) {
      const T = Math.min(this.currentTime, r) / a;
      let D = Math.floor(T), v = T % 1;
      !v && T >= 1 && (v = 1), v === 1 && D--, D = Math.min(D, f + 1), D % 2 && (h === "reverse" ? (v = 1 - v, p && (v -= p / a)) : h === "mirror" && (S = s)), k = ct(0, 1, v) * a;
    }
    let A;
    N ? (this.delayState.value = d[0], A = this.delayState) : A = S.next(k), o && !N && (A.value = o(A.value));
    let { done: P } = A;
    !N && l !== null && (P = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const C = this.holdTime === null && (this.state === "finished" || this.state === "running" && P);
    return C && m !== Ss && (A.value = vr(d, this.options, w, this.speed)), y && y(A.value), C && this.finish(), A;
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
    return /* @__PURE__ */ Ke(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ke(t);
  }
  get time() {
    return /* @__PURE__ */ Ke(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ Ue(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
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
    n && this.driver && this.updateTime(Oe.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Ke(this.currentTime));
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
    this.state = "paused", this.updateTime(Oe.now()), this.holdTime = this.currentTime;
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
  const [i] = n.match(Co) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = km.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const Tm = /\b([a-z-]*)\(.*?\)/gu, Cs = {
  ...Ye,
  getAnimatableNone: (e) => {
    const t = e.match(Tm);
    return t ? t.map(Nm).join(" ") : e;
  }
}, Ms = {
  ...Ye,
  getAnimatableNone: (e) => {
    const t = Ye.parse(e);
    return Ye.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Ra = {
  ...In,
  transform: Math.round
}, As = {
  rotate: Nt,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Nt,
  rotateX: Nt,
  rotateY: Nt,
  rotateZ: Nt,
  scale: Ei,
  scaleX: Ei,
  scaleY: Ei,
  scaleZ: Ei,
  skew: Nt,
  skewX: Nt,
  skewY: Nt,
  distance: U,
  translateX: U,
  translateY: U,
  translateZ: U,
  x: U,
  y: U,
  z: U,
  perspective: U,
  transformPerspective: U,
  opacity: ni,
  originX: Aa,
  originY: Aa,
  originZ: U
}, yt = {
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
  ...As,
  zIndex: Ra,
  // SVG
  fillOpacity: ni,
  strokeOpacity: ni,
  numOctaves: Ra
}, Sm = {
  ...yt,
  // Color props
  color: Ce,
  backgroundColor: Ce,
  outlineColor: Ce,
  fill: Ce,
  stroke: Ce,
  // Border props
  borderColor: Ce,
  borderTopColor: Ce,
  borderRightColor: Ce,
  borderBottomColor: Ce,
  borderLeftColor: Ce,
  filter: Cs,
  WebkitFilter: Cs,
  mask: Ms,
  WebkitMask: Ms
}, ju = (e) => Sm[e], Cm = /* @__PURE__ */ new Set([Cs, Ms]);
function Ro(e, t) {
  let n = ju(e);
  return Cm.has(n) || (n = Ye), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Mm(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const en = (e) => e * 180 / Math.PI, Ps = (e) => {
  const t = en(Math.atan2(e[1], e[0]));
  return Es(t);
}, Am = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: Ps,
  rotateZ: Ps,
  skewX: (e) => en(Math.atan(e[1])),
  skewY: (e) => en(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, Es = (e) => (e = e % 360, e < 0 && (e += 360), e), Va = Ps, Fa = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Ia = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Pm = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Fa,
  scaleY: Ia,
  scale: (e) => (Fa(e) + Ia(e)) / 2,
  rotateX: (e) => Es(en(Math.atan2(e[6], e[5]))),
  rotateY: (e) => Es(en(Math.atan2(-e[2], e[0]))),
  rotateZ: Va,
  rotate: Va,
  skewX: (e) => en(Math.atan(e[4])),
  skewY: (e) => en(Math.atan(e[1])),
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
    i = Pm, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Am, r = a;
  }
  if (!r)
    return Ds(t);
  const o = i[t], s = r[1].split(",").map(Em);
  return typeof o == "function" ? o(s) : s[o];
}
const _u = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return Ls(n, t);
};
function Em(e) {
  return parseFloat(e.trim());
}
const jt = [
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
], Lt = /* @__PURE__ */ new Set([...jt, "pathRotation"]), $a = (e) => e === In || e === U, Dm = /* @__PURE__ */ new Set(["x", "y", "z"]), Lm = jt.filter((e) => !Dm.has(e));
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
function Oa(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const tn = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Oa(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Oa(e, r, "y", t, n, i),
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
tn.translateX = tn.x;
tn.translateY = tn.y;
const nn = /* @__PURE__ */ new Set();
let Rs = !1, Vs = !1, Fs = !1;
function Wu() {
  if (Vs) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    nn.forEach((r) => {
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
  Vs = !1, Rs = !1, nn.forEach((e) => e.complete(Fs)), nn.clear();
}
function Uu() {
  nn.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (Vs = !0);
  });
}
function Fm() {
  Fs = !0, Uu(), Wu(), Fs = !1;
}
function Im(e, t, n) {
  if (typeof e == "string") {
    if (bo(e) || wo(e))
      return parseFloat(e);
    if (!Ye.test(e) && Ye.test(n))
      return Ro(t, n);
  }
  return e ?? void 0;
}
class Vo {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (nn.add(this), Rs || (Rs = !0, ie.read(Uu), ie.resolveKeyframes(Wu))) : (this.readKeyframes(), this.complete());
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), nn.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (nn.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Fo = (e) => e.startsWith("--");
function Hu(e, t, n) {
  Fo(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const $m = {};
function Gu(e, t) {
  const n = /* @__PURE__ */ lu(e);
  return () => $m[t] ?? n();
}
const Om = /* @__PURE__ */ Gu(() => window.ScrollTimeline !== void 0, "scrollTimeline"), qu = /* @__PURE__ */ Gu(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), qn = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Ba = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ qn([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ qn([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ qn([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ qn([0.33, 1.53, 0.69, 0.99])
};
function Ku(e, t) {
  if (e)
    return typeof e == "function" ? qu() ? Du(e, t) : "ease-out" : /* @__PURE__ */ vu(e) ? qn(e) : Array.isArray(e) ? e.map((n) => Ku(n, t) || Ba.easeOut) : Ba[e];
}
function Bm(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const d = {
    [t]: n
  };
  l && (d.offset = l);
  const f = Ku(a, r);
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
function Io(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function zm({ type: e, ...t }) {
  return Io(e) && qu() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Yu extends Lo {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Xe(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = zm(t);
    this.animation = Bm(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const d = vr(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(d), Hu(n, i, d), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, zu(this, t, c);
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
    return /* @__PURE__ */ Ke(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Ke(t);
  }
  get time() {
    return /* @__PURE__ */ Ke(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ Ue(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && Om() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), lt) : r(this);
  }
}
const Xu = {
  anticipate: pu,
  backInOut: hu,
  circInOut: gu
};
function jm(e) {
  return e in Xu;
}
function _m(e) {
  typeof e.ease == "string" && jm(e.ease) && (e.ease = Xu[e.ease]);
}
const Wr = 10;
class Wm extends Yu {
  constructor(t) {
    _m(t), Ou(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    }), l = Math.max(Wr, Oe.now() - this.startTime), c = ct(0, Wr, l - Wr), d = a.sample(l).value, { name: f } = this.options;
    o && f && Hu(o, f, d), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, d, c), a.stop();
  }
}
const za = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ye.test(e) || e === "0") && // And it contains numbers and/or colors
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
  const o = e[e.length - 1], s = za(r, t), a = za(o, t);
  return !s || !a ? (s !== a && cn(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : Um(e) || (n === "spring" || Io(n)) && i;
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
]), Gm = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function qm(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && Gm.test(e[t]))
      return !0;
  return !1;
}
const ja = /* @__PURE__ */ new Set([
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
]), Km = /* @__PURE__ */ lu(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function Ym(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !($s.has(n) || ja.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: d } = t.owner.getProps();
  return Km() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  ($s.has(n) || ja.has(n) && qm(a)) && (n !== "transform" || !d) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const Xm = 40;
class Qm extends Lo {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = Oe.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Vo;
    this.keyframeResolver = new a(n, (l, c, d) => this.onKeyframesResolved(l, c, s, !d), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: d } = i;
    this.resolvedAt = Oe.now();
    let f = !0;
    Hm(t, o, s, a) || (f = !1, (At.instantAnimations || !l) && d?.(vr(t, i, n)), t[0] = t[t.length - 1], Is(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > Xm ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: p } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      p?.(), this.notifyFinished();
    };
    const m = f && !c && Ym(i);
    let y;
    if (m) {
      i.element = i.motionValue?.owner?.current;
      try {
        y = new Wm(i);
      } catch {
        y = new ir(i);
      }
    } else
      y = new ir(i);
    this.pendingTimeline && (this.stopTimeline = y.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = y;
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
    return _a(this.animations, "duration");
  }
  get iterationDuration() {
    return _a(this.animations, "iterationDuration");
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
function _a(e, t) {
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
function Qu(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, d) => c.sortNodePosition(d)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const Wa = 30, eg = (e) => !isNaN(parseFloat(e)), Kn = {
  current: void 0
};
class Yn {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = Oe.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = Oe.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = eg(this.current));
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
    ie.read(() => {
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
    return Kn.current && Kn.current.push(this), this.current;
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
    const t = Oe.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > Wa)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, Wa);
    return /* @__PURE__ */ cu(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function Et(e, t) {
  return new Yn(e, t);
}
function Zu(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function $o(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Zu(n, e) : n;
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
}, sg = (e, { keyframes: t }) => t.length > 2 ? ig : Lt.has(e) ? e.startsWith("scale") ? ng(t[1]) : tg : rg, og = /* @__PURE__ */ new Set([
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
const wr = (e, t, n, i = {}, r, o) => (s) => {
  const a = $o(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ Ue(l);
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
  ag(a) || Object.assign(d, sg(e, d)), d.duration && (d.duration = /* @__PURE__ */ Ue(d.duration)), d.repeatDelay && (d.repeatDelay = /* @__PURE__ */ Ue(d.repeatDelay)), d.from !== void 0 && (d.keyframes[0] = d.from);
  let f = !1;
  if ((d.type === !1 || d.duration === 0 && !d.repeatDelay) && (Is(d), d.delay === 0 && (f = !0)), (At.instantAnimations || At.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (f = !0, Is(d), d.delay = 0), d.allowFlatten = !a.type && !a.ease, f && !o && t.get() !== void 0) {
    const h = vr(d.keyframes, a);
    if (h !== void 0) {
      ie.update(() => {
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
function Ju(e, t, n = 1) {
  Xe(n <= ug, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = cg(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return bo(s) ? parseFloat(s) : s;
  }
  return So(r) ? Ju(r, t, n + 1) : r;
}
function Ua(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function Oo(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = Ua(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = Ua(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function rn(e, t, n) {
  const i = e.getProps();
  return Oo(i, t, n !== void 0 ? n : i.custom, e);
}
const Bo = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...jt
]), Os = (e) => Array.isArray(e);
function dg(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, Et(n));
}
function fg(e) {
  return Os(e) ? e[e.length - 1] || 0 : e;
}
function hg(e, t) {
  const n = rn(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = fg(o[s]);
    dg(e, s, a);
  }
}
const Ae = (e) => !!(e && e.getVelocity);
function pg(e) {
  return !!(Ae(e) && e.add);
}
function Bs(e, t) {
  const n = e.getValue("willChange");
  if (pg(n))
    return n.add(t);
  if (!n && At.WillChange) {
    const i = new At.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function gi(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const mg = "framerAppearId", ed = "data-" + gi(mg);
function td(e) {
  return e.props[ed];
}
const gg = typeof window < "u";
function xg({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function nd(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Zu(o, l) : l;
  const c = o?.reduceMotion, d = o?.skipAnimations;
  i && (o = i);
  const f = [], h = r && e.animationState && e.animationState.getState()[r], p = o?.path;
  p && p.animateVisualElement(e, a, o, n, f);
  for (const m in a) {
    const y = e.getValue(m, e.latestValues[m] ?? null), w = a[m];
    if (w === void 0 || h && xg(h, m))
      continue;
    const b = {
      delay: n,
      ...$o(o || {}, m)
    };
    d && (b.skipAnimations = !0);
    const N = y.get();
    if (N !== void 0 && !y.isAnimating() && !Array.isArray(w) && w === N && !b.velocity) {
      ie.update(() => y.set(w));
      continue;
    }
    let k = !1;
    if (gg && window.MotionHandoffAnimation) {
      const P = td(e);
      if (P) {
        const C = window.MotionHandoffAnimation(P, m, ie);
        C !== null && (b.startTime = C, k = !0);
      }
    }
    Bs(e, m);
    const S = c ?? e.shouldReduceMotion;
    y.start(wr(m, y, w, S && Bo.has(m) ? { type: !1 } : b, e, k));
    const A = y.animation;
    A && f.push(A);
  }
  if (s) {
    const m = () => ie.update(() => {
      s && hg(e, s);
    });
    f.length ? Promise.all(f).then(m) : m();
  }
  return f;
}
function zs(e, t, n = {}) {
  const i = rn(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(nd(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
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
    l.notify("AnimationStart", t), a.push(zs(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + Qu(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function bg(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => zs(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = zs(e, t, n);
  else {
    const r = typeof t == "function" ? rn(e, t, n.custom) : t;
    i = Promise.all(nd(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const vg = {
  test: (e) => e === "auto",
  parse: (e) => e
}, wg = (e) => (t) => t.test(e), kg = [In, U, xt, Nt, zp, Bp, vg], Ha = (e) => kg.find(wg(e));
function Ng(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || wo(e) : !0;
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
      e[o] !== r && (e[o] = Ro(n, r));
}
class id extends Vo {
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
      if (typeof f == "string" && (f = f.trim(), So(f))) {
        const h = Ju(f, n.current);
        h !== void 0 && (t[d] = h), d === t.length - 1 && (this.finalKeyframe = f);
      }
    }
    if (this.resolveNoneKeyframes(), !Bo.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = Ha(r), a = Ha(o), l = Ma(r), c = Ma(o);
    if (l !== c && tn[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if ($a(s) && $a(a))
        for (let d = 0; d < t.length; d++) {
          const f = t[d];
          typeof f == "string" && (t[d] = parseFloat(f));
        }
      else tn[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Ng(t[r])) && i.push(r);
    i.length && Sg(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return tn[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const zo = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], jo = [];
function Cg(e) {
  Xe(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), rd(e), jo.unshift(e);
}
function rd(e) {
  on(jo, e);
}
function Mg(e) {
  return jo.find((t) => t.test(e));
}
function sd(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const d = e(l), f = d.get();
    if (f !== void 0 && !d.isAnimating() && !Array.isArray(c) && c === f && !o) {
      ie.update(() => d.set(c));
      continue;
    }
    d.start(wr(l, d, c, s && Bo.has(l) ? { type: !1 } : n, i)), d.animation && r.push(d.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => ie.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function od(e, t, n, i, r) {
  return sd((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Ag(l) ?? e.read(t, o, l), Xe(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = Et(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Ag(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function An(e) {
  return vo(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function $n(e) {
  return vo(e) && "ownerSVGElement" in e;
}
const Dt = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function _o(e, t, n) {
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
  constructor(t = ie.render) {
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
function Wo(e, { step: t, ...n } = {}) {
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
}, Ga = {};
function Dg(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (Ga[s] || (Ga[s] = (Eg[s] || s) + "(")) + Dt(a, As[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + Dt(r, As.pathRotation) + ")"), t || "none";
}
const Lg = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), Ur = (e, t) => Dt(e.get(t)?.get(), yt[t]), Uo = (e, t, n, i) => {
  let r, o;
  if (Lt.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => jt.indexOf(a) - jt.indexOf(l)));
    }
    t.get("transform") || (!An(e) && !t.get("transformBox") && Uo(e, t, "transformBox", new Yn("fill-box")), t.set("transform", new Yn("none"), () => {
      e.style.transform = Dg(t);
    })), o = t.get("transform");
  } else Lg.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Yn(""), () => {
    const s = Ur(t, "originX") ?? "50%", a = Ur(t, "originY") ?? "50%", l = Ur(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Fo(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = Dt(i.get(), yt[n]);
  };
  return t.set(n, i, r, o);
}, Rg = (e) => An(e) || $n(e), ad = (e, t) => {
  if (Lt.has(t))
    return _u(e, t);
  const n = getComputedStyle(e), i = Fo(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, Vg = /* @__PURE__ */ Wo(Uo, {
  test: Rg,
  read: ad
}), Fg = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, Ig = jt.length;
function $g(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < Ig; s++) {
    const a = jt[s], l = e[a];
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
      const d = Dt(l, yt[a]);
      if (!c) {
        r = !1;
        const f = Fg[a] || a;
        i += `${f}(${d}) `;
      }
      n && (t[a] = d);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${Dt(o, yt.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function Ho(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Lt.has(l)) {
      s = !0;
      continue;
    } else if (Nu(l)) {
      r[l] = c;
      continue;
    } else {
      const d = Dt(c, yt[l]);
      l.startsWith("origin") ? (a = !0, o[l] = d) : i[l] = d;
    }
  }
  if (t.transform || (s || n ? i.transform = $g(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: d = 0 } = o;
    i.transformOrigin = `${l} ${c} ${d}`;
  }
}
const Og = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, Bg = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function zg(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? Og : Bg;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const Go = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function ld(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, d) {
  if (Ho(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: f, style: h } = e;
  for (const p of Go)
    f[p] !== void 0 && (h[p] = f[p], delete f[p]);
  (h.transform || f.transformOrigin) && (h.transformOrigin = f.transformOrigin ?? "50% 50%", delete f.transformOrigin), h.transform && (h.transformBox = d?.transformBox ?? "fill-box", delete f.transformBox), t !== void 0 && (f.x = t), n !== void 0 && (f.y = n), i !== void 0 && (f.scale = i), r !== void 0 && zg(f, r, o, s, !1);
}
function jg(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const qa = (e, t, n, i, r = n) => {
  const o = jg(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = gi(r));
  const s = yt[n] || yt[r], a = o ? () => {
    e[r] = Dt(i.get(), yt[n]);
  } : () => {
    const l = Dt(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function _g(e, t, n, i) {
  return ie.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Yn("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const Wg = (e, t, n, i) => n.startsWith("path") ? _g(e, t, n, i) : n.startsWith("attr") ? qa(e, t, n, i, cd(n)) : (n in e.style ? Uo : qa)(e, t, n, i), Ug = (e, t) => Lt.has(t) ? yt[t]?.default || 0 : Go.includes(t) ? ad(e, t) : (t = cd(t), e.getAttribute(gi(t)) ?? e.getAttribute(t) ?? void 0), Hg = /* @__PURE__ */ Wo(Wg, {
  test: $n,
  read: Ug
});
function cd(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function ud({ top: e, left: t, right: n, bottom: i }) {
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
function Hr(e) {
  return e === void 0 || e === 1;
}
function js({ scale: e, scaleX: t, scaleY: n }) {
  return !Hr(e) || !Hr(t) || !Hr(n);
}
function Qt(e) {
  return js(e) || dd(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function dd(e) {
  return Ka(e.x) || Ka(e.y);
}
function Ka(e) {
  return e && e !== "0%";
}
function rr(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function Ya(e, t, n, i, r) {
  return r !== void 0 && (e = rr(e, r, i)), rr(e, n, i) + t;
}
function _s(e, t = 0, n = 1, i, r) {
  e.min = Ya(e.min, t, n, i, r), e.max = Ya(e.max, t, n, i, r);
}
function fd(e, { x: t, y: n }) {
  _s(e.x, t.translate, t.scale, t.originPoint), _s(e.y, n.translate, n.scale, n.originPoint);
}
const Xa = 0.999999999999, Qa = 1.0000000000001;
function Kg(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (gt(e.x, -o.scroll.offset.x), gt(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, fd(e, s)), i && Qt(o.latestValues) && Ui(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < Qa && t.x > Xa && (t.x = 1), t.y < Qa && t.y > Xa && (t.y = 1);
}
function gt(e, t) {
  e.min += t, e.max += t;
}
function Za(e, t, n, i, r = 0.5) {
  const o = le(e.min, e.max, r);
  _s(e, t, n, o, i);
}
function Ja(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function Ui(e, t, n) {
  const i = n ?? e;
  Za(e.x, Ja(t.x, i.x), t.scaleX, t.scale, t.originX), Za(e.y, Ja(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function qo(e, t) {
  return ud(qg(e.getBoundingClientRect(), t));
}
function Yg(e, t, n) {
  const i = qo(e, n), { scroll: r } = t;
  return r && (gt(i.x, r.offset.x), gt(i.y, r.offset.y)), i;
}
const Xg = {}, Qg = (e) => $n(e) ? Hg : Vg;
class Zg {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = id;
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
    return qo(this.current);
  }
  getProps() {
    return Xg;
  }
}
function Jg(e, t, n, i) {
  if (i)
    return sd((o) => i.getValue(o, null), t, n, i);
  const r = Qg(e);
  return od(r, e, t, n, new Zg(r, e));
}
const e0 = /* @__PURE__ */ Wo((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => vo(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: Ko } = /* @__PURE__ */ wu(queueMicrotask, !1), at = {
  x: !1,
  y: !1
};
function hd() {
  return at.x || at.y;
}
function t0(e) {
  return e === "x" || e === "y" ? at[e] ? null : (at[e] = !0, () => {
    at[e] = !1;
  }) : at.x || at.y ? null : (at.x = at.y = !0, () => {
    at.x = at.y = !1;
  });
}
function pd(e, t) {
  const n = _o(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function n0(e) {
  return !(e.pointerType === "touch" || hd());
}
function i0(e, t, n = {}) {
  const [i, r, o] = pd(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const d = () => {
      s.removeEventListener("pointerleave", m);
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
    }, y = (w) => {
      if (!n0(w))
        return;
      l = !1;
      const b = t(s, w);
      typeof b == "function" && (c = b, s.addEventListener("pointerleave", m, r));
    };
    s.addEventListener("pointerenter", y, r), s.addEventListener("pointerdown", p, r);
  }), o;
}
const md = (e, t) => t ? e === t ? !0 : md(e, t.parentElement) : !1, Yo = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, r0 = /* @__PURE__ */ new Set([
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
function el(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Gr(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const l0 = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = el(() => {
    if (Hi.has(n))
      return;
    Gr(n, "down");
    const r = el(() => {
      Gr(n, "up");
    }), o = () => Gr(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function tl(e) {
  return Yo(e) && !hd();
}
const nl = /* @__PURE__ */ new WeakSet();
function c0(e, t, n = {}) {
  const [i, r, o] = pd(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!tl(a) || nl.has(a))
      return;
    Hi.add(l), n.stopPropagation && nl.add(a);
    const c = t(l, a), d = { ...r, capture: !0 }, f = (m, y) => {
      window.removeEventListener("pointerup", h, d), window.removeEventListener("pointercancel", p, d), Hi.has(l) && Hi.delete(l), tl(m) && typeof c == "function" && c(m, { success: y });
    }, h = (m) => {
      f(m, l === window || l === document || n.useGlobalTarget || md(l, m.target));
    }, p = (m) => {
      f(m, !1);
    };
    window.addEventListener("pointerup", h, d), window.addEventListener("pointercancel", p, d);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), An(a) && (a.addEventListener("focus", (c) => l0(c, r)), !s0(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Gi = /* @__PURE__ */ new WeakMap();
let qi;
const gd = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : $n(i) && "getBBox" in i ? i.getBBox()[t] : i[n], u0 = /* @__PURE__ */ gd("inline", "width", "offsetWidth"), d0 = /* @__PURE__ */ gd("block", "height", "offsetHeight");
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
  const n = _o(e);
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
let kn;
function g0() {
  kn = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Ki.forEach((t) => t(e));
  }, window.addEventListener("resize", kn);
}
function x0(e) {
  return Ki.add(e), kn || g0(), () => {
    Ki.delete(e), !Ki.size && typeof kn == "function" && (window.removeEventListener("resize", kn), kn = void 0);
  };
}
function il(e, t) {
  return typeof e == "function" ? x0(e) : m0(e, t);
}
function y0(e) {
  return $n(e) && e.tagName === "svg";
}
function b0(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Fu(r, o, s);
  return t ? a(i) : a;
}
const rl = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), Nn = () => ({
  x: rl(),
  y: rl()
}), sl = () => ({ min: 0, max: 0 }), Te = () => ({
  x: sl(),
  y: sl()
}), xd = /* @__PURE__ */ new WeakMap();
function kr(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function si(e) {
  return typeof e == "string" || Array.isArray(e);
}
const Xo = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], sr = ["initial", ...Xo];
function Nr(e) {
  if (kr(e.animate))
    return !0;
  for (let t = 0; t < sr.length; t++)
    if (si(e[sr[t]]))
      return !0;
  return !1;
}
function yd(e) {
  return !!(Nr(e) || e.variants);
}
function v0(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (Ae(r))
      e.addValue(i, r);
    else if (Ae(o))
      e.addValue(i, Et(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, Et(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const or = { current: null }, Qo = { current: !1 }, w0 = typeof window < "u";
function bd() {
  if (Qo.current = !0, !!w0)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => or.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      or.current = !1;
}
const ol = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let ar = {};
function vd(e) {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Vo, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const p = Oe.now();
      this.renderScheduledAt < p && (this.renderScheduledAt = p, ie.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: d } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = d, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = Nr(n), this.isVariantNode = yd(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: f, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const p in h) {
      const m = h[p];
      c[p] !== void 0 && Ae(m) && m.set(c[p]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, xd.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (Qo.current || bd(), this.shouldReduceMotion = or.current), process.env.NODE_ENV !== "production" && br(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Pt(this.notifyUpdate), Pt(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
      const { factory: s, keyframes: a, times: l, ease: c, duration: d } = n.accelerate, f = new Yu({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ Ue(d)
      }), h = s(f);
      this.valueSubscriptions.set(t, () => {
        h(), f.cancel();
      });
      return;
    }
    const i = Lt.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && ie.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : Te();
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
    for (let i = 0; i < ol.length; i++) {
      const r = ol[i];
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
    return i === void 0 && n !== void 0 && (i = Et(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (bo(i) || wo(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ye.test(i) && Ye.test(n) && (i = Ro(t, n))
    ), this.setBaseTarget(t, Ae(i) ? i.get() : i)), Ae(i) ? i.get() : i;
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
      const o = Oo(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !Ae(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new er()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    Ko.render(this.render);
  }
}
class wd extends N0 {
  constructor() {
    super(...arguments), this.KeyframeResolver = id;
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
    Ae(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class _t {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function kd(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function al(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const jn = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (U.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = al(e, t.target.x), i = al(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, T0 = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ye.parse(e);
    if (r.length > 5)
      return i;
    const o = Ye.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = le(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, Ws = {
  borderRadius: {
    ...jn,
    applyTo: [...zo]
  },
  borderTopLeftRadius: jn,
  borderTopRightRadius: jn,
  borderBottomLeftRadius: jn,
  borderBottomRightRadius: jn,
  boxShadow: T0
};
function Nd(e, { layout: t, layoutId: n }) {
  return Lt.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!Ws[e] || e === "opacity");
}
function Zo(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (Ae(i[s]) || r && Ae(r[s]) || Nd(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function S0(e) {
  return window.getComputedStyle(e);
}
class C0 extends wd {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = kd;
  }
  mount(t) {
    Xe(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Lt.has(n))
      return this.projection?.isProjecting ? Ds(n) : _u(t, n);
    {
      const i = S0(t), r = (Nu(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return qo(t, n);
  }
  build(t, n, i) {
    Ho(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Zo(t, n, i);
  }
}
const Td = /* @__PURE__ */ new Set([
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
]), Sd = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function M0(e, t, n, i) {
  kd(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(Td.has(r) ? r : gi(r), t.attrs[r]);
}
function Cd(e, t, n) {
  const i = Zo(e, t, n);
  for (const r in e)
    if (Ae(e[r]) || Ae(t[r])) {
      const o = jt.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class A0 extends wd {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = Te;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Lt.has(n)) {
      const i = ju(n);
      return i && i.default || 0;
    }
    if (Go.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = Td.has(n) ? n : gi(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Cd(t, n, i);
  }
  build(t, n, i) {
    ld(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    M0(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = Sd(t.tagName), super.mount(t);
  }
}
const P0 = sr.length;
function Md(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Md(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < P0; n++) {
    const i = sr[n], r = e.props[i];
    (si(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Ad(e, t) {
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
const E0 = [...Xo].reverse(), D0 = Xo.length;
function L0(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => bg(e, n, i)));
}
function R0(e) {
  let t = L0(e), n = ll(), i = !0, r = !1;
  const o = (c) => (d, f) => {
    const h = rn(e, f, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: p, transitionEnd: m, ...y } = h;
      d = { ...d, ...y, ...m };
    }
    return d;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: d } = e, f = Md(e.parent) || {}, h = [], p = /* @__PURE__ */ new Set();
    let m = {}, y = 1 / 0;
    for (let b = 0; b < D0; b++) {
      const N = E0[b], k = n[N], S = d[N] !== void 0 ? d[N] : f[N], A = si(S), P = N === c ? k.isActive : null;
      P === !1 && (y = b);
      let C = S === f[N] && S !== d[N] && A;
      if (C && (i || r) && e.manuallyAnimateOnMount && (C = !1), k.protectedKeys = { ...m }, // If it isn't active and hasn't *just* been set as inactive
      !k.isActive && P === null || // If we didn't and don't have any defined prop for this animation type
      !S && !k.prevProp || // Or if the prop doesn't define an animation
      kr(S) || typeof S == "boolean")
        continue;
      if (N === "exit" && k.isActive && P !== !0) {
        k.prevResolvedValues && (m = {
          ...m,
          ...k.prevResolvedValues
        });
        continue;
      }
      const T = V0(k.prevProp, S);
      let D = T || // If we're making this variant active, we want to always make it active
      N === c && k.isActive && !C && A || // If we removed a higher-priority variant (i is in reverse order)
      b > y && A, v = !1;
      const O = Array.isArray(S) ? S : [S];
      let q = O.reduce(o(N), {});
      P === !1 && (q = {});
      const { prevResolvedValues: z = {} } = k, ee = {
        ...z,
        ...q
      }, W = (B) => {
        D = !0, p.has(B) && (v = !0, p.delete(B)), k.needsAnimating[B] = !0;
        const $ = e.getValue(B);
        $ && ($.liveStyle = !1);
      };
      for (const B in ee) {
        const $ = q[B], G = z[B];
        if (m.hasOwnProperty(B))
          continue;
        let ue = !1;
        Os($) && Os(G) ? ue = !Ad($, G) || T : ue = $ !== G, ue ? $ != null ? W(B) : p.add(B) : $ !== void 0 && p.has(B) ? W(B) : k.protectedKeys[B] = !0;
      }
      k.prevProp = S, k.prevResolvedValues = q, k.isActive && (m = { ...m, ...q }), (i || r) && e.blockInitialAnimation && (D = !1);
      const ce = C && T;
      D && (!ce || v) && h.push(...O.map((B) => {
        const $ = { type: N };
        if (typeof B == "string" && (i || r) && !ce && e.manuallyAnimateOnMount && e.parent) {
          const { parent: G } = e, ue = rn(G, B);
          if (G.enteringChildren && ue) {
            const { delayChildren: Pe } = ue.transition || {};
            $.delay = Qu(G.enteringChildren, e, Pe);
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
        const N = rn(e, Array.isArray(d.initial) ? d.initial[0] : d.initial);
        N && N.transition && (b.transition = N.transition);
      }
      p.forEach((N) => {
        const k = e.getBaseTarget(N), S = e.getValue(N);
        S && (S.liveStyle = !0), b[N] = k ?? null;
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
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = ll(), r = !0;
    }
  };
}
function V0(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Ad(t, e) : !1;
}
function Gt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function ll() {
  return {
    animate: Gt(!0),
    whileInView: Gt(),
    whileHover: Gt(),
    whileTap: Gt(),
    whileDrag: Gt(),
    whileFocus: Gt(),
    exit: Gt()
  };
}
function Us(e, t) {
  e.min = t.min, e.max = t.max;
}
function ot(e, t) {
  Us(e.x, t.x), Us(e.y, t.y);
}
function cl(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Pd = 1e-4, F0 = 1 - Pd, I0 = 1 + Pd, Ed = 0.01, $0 = 0 - Ed, O0 = 0 + Ed;
function je(e) {
  return e.max - e.min;
}
function B0(e, t, n) {
  return Math.abs(e - t) <= n;
}
function ul(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = le(t.min, t.max, e.origin), e.scale = je(n) / je(t), e.translate = le(n.min, n.max, e.origin) - e.originPoint, (e.scale >= F0 && e.scale <= I0 || isNaN(e.scale)) && (e.scale = 1), (e.translate >= $0 && e.translate <= O0 || isNaN(e.translate)) && (e.translate = 0);
}
function Xn(e, t, n, i) {
  ul(e.x, t.x, n.x, i ? i.originX : void 0), ul(e.y, t.y, n.y, i ? i.originY : void 0);
}
function dl(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + je(t);
}
function z0(e, t, n, i) {
  dl(e.x, t.x, n.x, i?.x), dl(e.y, t.y, n.y, i?.y);
}
function fl(e, t, n, i = 0) {
  const r = i ? le(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + je(t);
}
function lr(e, t, n, i) {
  fl(e.x, t.x, n.x, i?.x), fl(e.y, t.y, n.y, i?.y);
}
function hl(e, t, n, i, r) {
  return e -= t, e = rr(e, 1 / n, i), r !== void 0 && (e = rr(e, 1 / r, i)), e;
}
function j0(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (xt.test(t) && (t = parseFloat(t), t = le(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = le(o.min, o.max, i);
  e === o && (a -= t), e.min = hl(e.min, t, n, a, r), e.max = hl(e.max, t, n, a, r);
}
function pl(e, t, [n, i, r], o, s) {
  j0(e, t[n], t[i], t[r], t.scale, o, s);
}
const _0 = ["x", "scaleX", "originX"], W0 = ["y", "scaleY", "originY"];
function ml(e, t, n, i) {
  pl(e.x, t, _0, n ? n.x : void 0, i ? i.x : void 0), pl(e.y, t, W0, n ? n.y : void 0, i ? i.y : void 0);
}
function gl(e) {
  return e.translate === 0 && e.scale === 1;
}
function Dd(e) {
  return gl(e.x) && gl(e.y);
}
function xl(e, t) {
  return e.min === t.min && e.max === t.max;
}
function U0(e, t) {
  return xl(e.x, t.x) && xl(e.y, t.y);
}
function yl(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Ld(e, t) {
  return yl(e.x, t.x) && yl(e.y, t.y);
}
function bl(e) {
  return je(e.x) / je(e.y);
}
function vl(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function mt(e) {
  return [e("x"), e("y")];
}
function H0(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: d, pathRotation: f, rotateX: h, rotateY: p, skewX: m, skewY: y } = n;
    c && (i = `perspective(${c}px) ${i}`), d && (i += `rotate(${d}deg) `), f && (i += `rotate(${f}deg) `), h && (i += `rotateX(${h}deg) `), p && (i += `rotateY(${p}deg) `), m && (i += `skewX(${m}deg) `), y && (i += `skewY(${y}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const G0 = zo.length, wl = (e) => typeof e == "string" ? parseFloat(e) : e, kl = (e) => typeof e == "number" || U.test(e);
function q0(e, t, n, i, r, o) {
  r ? (e.opacity = le(0, n.opacity ?? 1, K0(i)), e.opacityExit = le(t.opacity ?? 1, 0, Y0(i))) : o && (e.opacity = le(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < G0; s++) {
    const a = zo[s];
    let l = Nl(t, a), c = Nl(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || kl(l) === kl(c) ? (e[a] = Math.max(le(wl(l), wl(c), i), 0), (xt.test(c) || xt.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = le(t.rotate || 0, n.rotate || 0, i));
}
function Nl(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const K0 = /* @__PURE__ */ Rd(0, 0.5, mu), Y0 = /* @__PURE__ */ Rd(0.5, 0.95, lt);
function Rd(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Dn(e, t, i));
}
function Vd(e, t, n) {
  const i = Ae(e) ? e : Et(e);
  return i.start(wr("", i, t, n)), i.animation;
}
function oi(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const X0 = (e, t) => e.depth - t.depth;
class Q0 {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    yo(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    on(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(X0), this.isDirty = !1, this.children.forEach(t);
  }
}
function Z0(e, t) {
  const n = Oe.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (Pt(i), e(o - t));
  };
  return ie.setup(i, !0), () => Pt(i);
}
function Yi(e) {
  return Ae(e) ? e.get() : e;
}
class J0 {
  constructor() {
    this.members = [];
  }
  add(t) {
    yo(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (on(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (on(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
}, qr = ["", "X", "Y", "Z"], ex = 1e3;
let tx = 0;
function Kr(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Fd(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = td(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", ie, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Fd(i);
}
function Id({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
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
        ie.read(() => {
          f = window.innerWidth;
        }), e(s, () => {
          const p = window.innerWidth;
          p !== f && (f = p, this.root.updateBlockedByResize = !0, d && d(), d = Z0(h, 250), Xi.hasAnimatedSinceResize && (Xi.hasAnimatedSinceResize = !1, this.nodes.forEach(Cl)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: d, hasLayoutChanged: f, hasRelativeLayoutChanged: h, layout: p }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const m = this.options.transition || c.getDefaultTransition() || gx, { onLayoutAnimationStart: y, onLayoutAnimationComplete: w } = c.getProps(), b = !this.targetLayout || !Ld(this.targetLayout, p), N = !f && h;
        if (this.options.layoutRoot || this.resumeFrom || N || f && (b || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const k = {
            ...$o(m, "layout"),
            onPlay: y,
            onComplete: w
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (k.delay = 0, k.type = !1), this.startAnimation(k), this.setAnimationOrigin(d, N, k.path);
        } else
          f || Cl(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = p;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Pt(this.updateProjection);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Fd(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(ax), this.nodes.forEach(Tl);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(Sl);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(lx), this.nodes.forEach(cx), this.nodes.forEach(nx), this.nodes.forEach(ix)) : this.nodes.forEach(Sl), this.clearAllSnapshots();
      const a = Oe.now();
      Se.delta = ct(0, 1e3 / 60, a - Se.timestamp), Se.timestamp = a, Se.isProcessing = !0, Or.update.process(Se), Or.preRender.process(Se), Or.render.process(Se), Se.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, Ko.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(ox), this.sharedNodes.forEach(hx);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, ie.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      ie.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !je(this.snapshot.measuredBox.x) && !je(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = Te()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Dd(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, d = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || Qt(this.latestValues) || d) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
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
        return Te();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(yx))) {
        const { scroll: c } = this.root;
        c && (gt(a.x, c.offset.x), gt(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = Te();
      if (ot(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: d, options: f } = c;
        c !== this.root && d && f.layoutScroll && (d.wasRoot && ot(a, s), gt(a.x, d.offset.x), gt(a.y, d.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || Te();
      ot(c, s);
      for (let d = 0; d < this.path.length; d++) {
        const f = this.path[d];
        !a && f.options.layoutScroll && f.scroll && f !== f.root && (gt(c.x, -f.scroll.offset.x), gt(c.y, -f.scroll.offset.y)), Qt(f.latestValues) && Ui(c, f.latestValues, f.layout?.layoutBox);
      }
      return Qt(this.latestValues) && Ui(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = Te();
      ot(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!Qt(c.latestValues))
          continue;
        let d;
        c.instance && (js(c.latestValues) && c.updateSnapshot(), d = Te(), ot(d, c.measurePageBox())), ml(a, c.latestValues, c.snapshot?.layoutBox, d);
      }
      return Qt(this.latestValues) && ml(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== Se.timestamp && this.relativeParent.resolveTargetDelta(!0);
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
      this.resolvedRelativeTargetAt = Se.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = Te(), this.targetWithTransforms = Te()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), z0(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : ot(this.target, this.layout.layoutBox), fd(this.target, this.targetDelta)) : ot(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || js(this.parent.latestValues) || dd(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = Te(), this.relativeTargetOrigin = Te(), lr(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), ot(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === Se.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: d } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || d))
        return;
      ot(this.layoutCorrected, this.layout.layoutBox);
      const f = this.treeScale.x, h = this.treeScale.y;
      Kg(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = Te());
      const { target: p } = s;
      if (!p) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (cl(this.prevProjectionDelta.x, this.projectionDelta.x), cl(this.prevProjectionDelta.y, this.projectionDelta.y)), Xn(this.projectionDelta, this.layoutCorrected, p, this.latestValues), (this.treeScale.x !== f || this.treeScale.y !== h || !vl(this.projectionDelta.x, this.prevProjectionDelta.x) || !vl(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", p));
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
      this.prevProjectionDelta = Nn(), this.projectionDelta = Nn(), this.projectionDeltaWithTransform = Nn();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, d = c ? c.latestValues : {}, f = { ...this.latestValues }, h = Nn();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const p = Te(), m = c ? c.source : void 0, y = this.layout ? this.layout.source : void 0, w = m !== y, b = this.getStack(), N = !b || b.members.length <= 1, k = !!(w && !N && this.options.crossfade === !0 && !this.path.some(mx));
      this.animationProgress = 0;
      let S;
      const A = l?.interpolateProjection(s);
      this.mixTargetDelta = (P) => {
        const C = P / 1e3, T = A?.(C);
        T ? (h.x.translate = T.x, h.x.scale = le(s.x.scale, 1, C), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = T.y, h.y.scale = le(s.y.scale, 1, C), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (Ml(h.x, s.x, C), Ml(h.y, s.y, C)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (lr(p, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), px(this.relativeTarget, this.relativeTargetOrigin, p, C), S && U0(this.relativeTarget, S) && (this.isProjectionDirty = !1), S || (S = Te()), ot(S, this.relativeTarget)), w && (this.animationValues = f, q0(f, d, this.latestValues, C, k, N)), T && T.rotate !== void 0 && (this.animationValues || (this.animationValues = f), this.animationValues.pathRotation = T.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = C;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Pt(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = ie.update(() => {
        Xi.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = Et(0)), this.motionValue.jump(0, !1), this.currentAnimation = Vd(this.motionValue, [0, 1e3], {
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
          d = this.target || Te();
          const f = je(this.layout.layoutBox.x);
          d.x.min = s.target.x.min, d.x.max = d.x.min + f;
          const h = je(this.layout.layoutBox.y);
          d.y.min = s.target.y.min, d.y.max = d.y.min + h;
        }
        ot(a, d), Ui(a, c), Xn(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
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
      l.z && Kr("z", s, c, this.animationValues);
      for (let d = 0; d < qr.length; d++)
        Kr(`rotate${qr[d]}`, s, c, this.animationValues), Kr(`skew${qr[d]}`, s, c, this.animationValues);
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
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Yi(a?.pointerEvents) || ""), this.hasProjected && !Qt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const d = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let f = H0(this.projectionDeltaWithTransform, this.treeScale, d);
      l && (f = l(d, f)), s.transform = f;
      const { x: h, y: p } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${p.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? d.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : d.opacityExit : s.opacity = c === this ? d.opacity !== void 0 ? d.opacity : "" : d.opacityExit !== void 0 ? d.opacityExit : 0;
      for (const m in Ws) {
        if (d[m] === void 0)
          continue;
        const { correct: y, applyTo: w, isCSSVariable: b } = Ws[m], N = f === "none" ? d[m] : y(d[m], c);
        if (w) {
          const k = w.length;
          for (let S = 0; S < k; S++)
            s[w[S]] = N;
        } else
          b ? this.options.visualElement.renderState.vars[m] = N : s[m] = N;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Yi(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach(Tl), this.root.sharedNodes.clear();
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
      mt((d) => {
        const f = o ? t.measuredBox[d] : t.layoutBox[d], h = je(f);
        f.min = n[d].min, f.max = f.min + h;
      });
    else if (r === "x" || r === "y") {
      const d = r === "x" ? "y" : "x";
      Us(o ? t.measuredBox[d] : t.layoutBox[d], n[d]);
    } else $d(r, t.layoutBox, n) && mt((d) => {
      const f = o ? t.measuredBox[d] : t.layoutBox[d], h = je(n[d]);
      f.max = f.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[d].max = e.relativeTarget[d].min + h);
    });
    const s = Nn();
    Xn(s, n, t.layoutBox);
    const a = Nn();
    o ? Xn(a, e.applyTransform(i, !0), t.measuredBox) : Xn(a, n, t.layoutBox);
    const l = !Dd(s);
    let c = !1;
    if (!e.resumeFrom) {
      const d = e.getClosestProjectingParent();
      if (d && !d.resumeFrom) {
        const { snapshot: f, layout: h } = d;
        if (f && h) {
          const p = e.options.layoutAnchor || void 0, m = Te();
          lr(m, t.layoutBox, f.layoutBox, p);
          const y = Te();
          lr(y, n, h.layoutBox, p), Ld(m, y) || (c = !0), d.options.layoutRoot && (e.relativeTarget = y, e.relativeTargetOrigin = m, e.relativeParent = d);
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
function Tl(e) {
  e.clearMeasurements();
}
function ax(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function Sl(e) {
  e.isLayoutDirty = !1;
}
function lx(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function cx(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function Cl(e) {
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
function Ml(e, t, n) {
  e.translate = le(t.translate, 0, n), e.scale = le(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Al(e, t, n, i) {
  e.min = le(t.min, n.min, i), e.max = le(t.max, n.max, i);
}
function px(e, t, n, i) {
  Al(e.x, t.x, n.x, i), Al(e.y, t.y, n.y, i);
}
function mx(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const gx = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Pl = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), El = Pl("applewebkit/") && !Pl("chrome/") ? Math.round : lt;
function Dl(e) {
  e.min = El(e.min), e.max = El(e.max);
}
function xx(e) {
  Dl(e.x), Dl(e.y);
}
function $d(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !B0(bl(t), bl(n), 0.2);
}
function yx(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const bx = Id({
  attachResizeListener: (e, t) => oi(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Yr = {
  current: void 0
}, Od = Id({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Yr.current) {
      const e = new bx({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Yr.current = e;
    }
    return Yr.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), Tr = ln({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Ll(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function vx(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Ll(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Ll(e[r], null);
        }
      };
  };
}
function wx(...e) {
  return mr.useCallback(vx(...e), e);
}
class kx extends mr.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (An(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = An(i) && i.offsetWidth || 0, o = An(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
  const s = Qe(), a = L(null), l = L({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = Me(Tr), d = o !== !1 ? e.props?.ref ?? e?.ref : void 0, f = wx(a, d);
  return lo(() => {
    const { width: h, height: p, top: m, left: y, right: w, bottom: b, direction: N } = l.current;
    if (t || o === !1 || !a.current || !h || !p)
      return;
    const k = N === "rtl", S = n === "left" ? k ? `right: ${w}` : `left: ${y}` : k ? `left: ${y}` : `right: ${w}`, A = i === "bottom" ? `bottom: ${b}` : `top: ${m}`;
    a.current.dataset.motionPopId = s;
    const P = document.createElement("style");
    c && (P.nonce = c);
    const C = r ?? document.head;
    return C.appendChild(P), P.sheet && P.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${p}px !important;
            ${S}px !important;
            ${A}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), C.contains(P) && C.removeChild(P);
    };
  }, [t]), u(kx, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : mr.cloneElement(e, { ref: f }) });
}
const Tx = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const d = di(Sx), f = Qe(), h = L(n), p = L(i);
  ti(() => {
    h.current = n, p.current = i;
  });
  let m = !0, y = be(() => (m = !1, {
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
  return o && m && (y = { ...y }), be(() => {
    d.forEach((w, b) => d.set(b, !1));
  }, [n]), mr.useEffect(() => {
    !n && !d.size && i && i();
  }, [n]), e = u(Nx, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(fi.Provider, { value: y, children: e });
};
function Sx() {
  return /* @__PURE__ */ new Map();
}
function Bd(e = !0) {
  const t = Me(fi);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Qe();
  j(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = fe(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function Cx() {
  return Mx(Me(fi));
}
function Mx(e) {
  return e === null ? !0 : e.isPresent;
}
const Di = (e) => e.key || "";
function Rl(e) {
  const t = [];
  return Mh.forEach(e, (n) => {
    Ah(n) && t.push(n);
  }), t;
}
const Ve = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [d, f] = Bd(s), h = be(() => Rl(e), [e]), p = s && !d ? [] : h.map(Di), m = L(!0), y = L(h), w = di(() => /* @__PURE__ */ new Map()), b = L(/* @__PURE__ */ new Set()), [N, k] = V(h), [S, A] = V(h);
  ti(() => {
    s && !d && !S.length && f?.();
  }, [d, s, S.length, f]), ti(() => {
    m.current = !1, y.current = h;
    for (let T = 0; T < S.length; T++) {
      const D = Di(S[T]);
      p.includes(D) ? (w.delete(D), b.current.delete(D)) : w.get(D) !== !0 && w.set(D, !1);
    }
  }, [S, p.length, p.join("-")]);
  const P = [];
  if (h !== N) {
    let T = [...h], D = 0;
    for (const v of S) {
      const O = p.indexOf(Di(v));
      O === -1 ? (T.splice(D++, 0, v), P.push(v)) : D = O + P.length + 1;
    }
    return o === "wait" && P.length && (T = P), A(Rl(T)), k(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && S.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: C } = Me(xo);
  return u(K, { children: S.map((T) => {
    const D = Di(T), v = s && !d ? !1 : h === S || p.includes(D), O = () => {
      if (b.current.has(D))
        return;
      if (w.has(D))
        b.current.add(D), w.set(D, !0);
      else
        return;
      let q = !0;
      w.forEach((z) => {
        z || (q = !1);
      }), q && (C?.(), A(y.current), s && f?.(), i && i());
    };
    return u(Tx, { isPresent: v, initial: !m.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: v ? void 0 : O, anchorX: a, anchorY: l, children: T }, D);
  }) });
}, zd = ln({ strict: !1 }), Vl = {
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
let Fl = !1;
function Ax() {
  if (Fl)
    return;
  const e = {};
  for (const t in Vl)
    e[t] = {
      isEnabled: (n) => Vl[t].some((i) => !!n[i])
    };
  vd(e), Fl = !0;
}
function jd() {
  return Ax(), k0();
}
function Px(e) {
  const t = jd();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  vd(t);
}
const Sr = /* @__PURE__ */ ln({});
function Ex(e, t) {
  if (Nr(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || si(n) ? n : void 0,
      animate: si(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function Dx(e) {
  const { initial: t, animate: n } = Ex(e, Me(Sr));
  return be(() => ({ initial: t, animate: n }), [Il(t), Il(n)]);
}
function Il(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const Jo = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function _d(e, t, n) {
  for (const i in t)
    !Ae(t[i]) && !Nd(i, n) && (e[i] = t[i]);
}
function Lx({ transformTemplate: e }, t) {
  return be(() => {
    const n = Jo();
    return Ho(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function Rx(e, t) {
  const n = e.style || {}, i = {};
  return _d(i, n, e), Object.assign(i, Lx(e, t)), i;
}
function Vx(e, t) {
  const n = {}, i = Rx(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const Wd = () => ({
  ...Jo(),
  attrs: {}
});
function Fx(e, t, n, i) {
  const r = be(() => {
    const o = Wd();
    return ld(o, t, Sd(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    _d(o, e.style, e), r.style = { ...o, ...r.style };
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
function $x(e, t) {
  return e.startsWith("on") ? !cr(e) : t?.(e) ?? !cr(e);
}
function Ox(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || Ae(e[o]) || ($x(o, i) || n === !0 && cr(o) || !t && !cr(o) || // If trying to use native HTML drag events, forward drag listeners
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
function ea(e) {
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
  const c = (s ?? ea(e) ? Fx : Vx)(t, i, r, e), d = Ox(t, typeof e == "string", o, a), f = e !== co ? { ...d, ...c, ref: n } : {}, { children: h } = t, p = be(() => Ae(h) ? h.get() : h, [h]);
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
  const l = Nr(e), c = yd(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let d = n ? n.initial === !1 : !1;
  d = d || s === !1;
  const f = d ? a : s;
  if (f && typeof f != "boolean" && !kr(f)) {
    const h = Array.isArray(f) ? f : [f];
    for (let p = 0; p < h.length; p++) {
      const m = Oo(e, h[p]);
      if (m) {
        const { transitionEnd: y, transition: w, ...b } = m;
        for (const N in b) {
          let k = b[N];
          if (Array.isArray(k)) {
            const S = d ? k.length - 1 : 0;
            k = k[S];
          }
          k !== null && (r[N] = k);
        }
        for (const N in y)
          r[N] = y[N];
      }
    }
  }
  return r;
}
const Ud = (e) => (t, n) => {
  const i = Me(Sr), r = Me(fi), o = () => jx(e, t, i, r);
  return n ? o() : di(o);
}, Wx = /* @__PURE__ */ Ud({
  scrapeMotionValuesFromProps: Zo,
  createRenderState: Jo
}), Ux = /* @__PURE__ */ Ud({
  scrapeMotionValuesFromProps: Cd,
  createRenderState: Wd
}), Hx = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function Gx(e, t, n) {
  const i = L(n);
  lo(() => {
    i.current = n;
  });
  const r = L(null);
  return fe((o) => {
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
const Hd = ln({});
function xn(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function qx(e, t, n, i, r, o) {
  const { visualElement: s } = Me(Sr), a = Me(zd), l = Me(fi), c = Me(Tr), d = c.reducedMotion, f = c.skipAnimations, h = L(null), p = L(!1);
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
  const m = h.current, y = Me(Hd);
  m && !m.projection && r && (m.type === "html" || m.type === "svg") && Kx(h.current, n, r, y);
  const w = L(!1);
  lo(() => {
    m && w.current && m.update(n, l);
  });
  const b = n[ed], N = L(!!b && typeof window < "u" && !window.MotionHandoffIsComplete?.(b) && window.MotionHasOptimisedAnimation?.(b));
  return ti(() => {
    p.current = !0, m && (w.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), N.current && m.animationState && m.animationState.animateChanges());
  }), j(() => {
    m && (!N.current && m.animationState && m.animationState.animateChanges(), N.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(b);
    }), N.current = !1), m.enteringChildren = void 0);
  }), m;
}
function Kx(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: d, layoutCrossfade: f } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Gd(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && xn(a),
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
function Gd(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Gd(e.parent);
}
function Xr(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Px(i);
  const o = n ? n === "svg" : ea(e), s = o ? Ux : Wx;
  function a(c, d) {
    let f;
    const h = {
      ...Me(Tr),
      ...c,
      layoutId: Yx(c)
    }, { isStatic: p, isValidProp: m } = h, y = Dx(c), w = s(c, p);
    if (!p && typeof window < "u") {
      Xx(h, i);
      const b = Qx(h);
      f = b.MeasureLayout, y.visualElement = qx(e, w, h, r, b.ProjectionNode, o);
    }
    return g(Sr.Provider, { value: y, children: [f && y.visualElement ? u(f, { visualElement: y.visualElement, ...h }) : null, zx(e, c, Gx(w, y.visualElement, d), w, p, t, o, m)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = uo(a);
  return l[Hx] = e, l;
}
function Yx({ layoutId: e }) {
  const t = Me(xo).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function Xx(e, t) {
  const n = Me(zd).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? cn(!1, i, "lazy-strict-mode") : Xe(!1, i, "lazy-strict-mode");
  }
}
function Qx(e) {
  const t = jd(), { drag: n, layout: i } = t;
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
const Jx = (e, t) => t.isSVG ?? ea(e) ? new A0(t) : new C0(t, {
  allowProjection: e !== co
});
class e1 extends _t {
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
let t1 = 0;
class n1 extends _t {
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
          const a = rn(this.node, o, s);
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
const r1 = (e) => (t) => Yo(t) && e(t, xi(t));
function Qn(e, t, n, i) {
  return oi(e, t, r1(n), i);
}
const qd = ({ current: e }) => e ? e.ownerDocument.defaultView : null, $l = (e, t) => Math.abs(e - t);
function s1(e, t) {
  const n = $l(e.x, t.x), i = $l(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Ol = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Kd {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (m) => {
      this.handleScroll(m.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = Li(this.lastRawMoveEventInfo, this.transformPagePoint));
      const m = Qr(this.lastMoveEventInfo, this.history), y = this.startEvent !== null, w = s1(m.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!y && !w)
        return;
      const { point: b } = m, { timestamp: N } = Se;
      this.history.push({ ...b, timestamp: N });
      const { onStart: k, onMove: S } = this.handlers;
      y || (k && k(this.lastMoveEvent, m), this.startEvent = this.lastMoveEvent), S && S(this.lastMoveEvent, m);
    }, this.handlePointerMove = (m, y) => {
      this.lastMoveEvent = m, this.lastRawMoveEventInfo = y, this.lastMoveEventInfo = Li(y, this.transformPagePoint), ie.update(this.updatePoint, !0);
    }, this.handlePointerUp = (m, y) => {
      this.end();
      const { onEnd: w, onSessionEnd: b, resumeAnimation: N } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && N && N(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const k = Qr(m.type === "pointercancel" ? this.lastMoveEventInfo : Li(y, this.transformPagePoint), this.history);
      this.startEvent && w && w(m, k), b && b(m, k);
    }, !Yo(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = xi(t), c = Li(l, this.transformPagePoint), { point: d } = c, { timestamp: f } = Se;
    this.history = [{ ...d, timestamp: f }];
    const { onSessionStart: h } = n;
    h && h(t, Qr(c, this.history));
    const p = { passive: !0, capture: !0 };
    this.removeListeners = hi(Qn(this.contextWindow, "pointermove", this.handlePointerMove, p), Qn(this.contextWindow, "pointerup", this.handlePointerUp, p), Qn(this.contextWindow, "pointercancel", this.handlePointerUp, p)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Ol.has(i.overflowX) || Ol.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), ie.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Pt(this.updatePoint);
  }
}
function Li(e, t) {
  return t ? { point: t(e.point) } : e;
}
function Bl(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Qr({ point: e }, t) {
  return {
    point: e,
    delta: Bl(e, Yd(t)),
    offset: Bl(e, o1(t)),
    velocity: a1(t, 0.1)
  };
}
function o1(e) {
  return e[0];
}
function Yd(e) {
  return e[e.length - 1];
}
function a1(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Yd(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ Ue(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ Ue(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Ke(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function l1(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? le(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? le(n, e, i.max) : Math.min(e, n)), e;
}
function zl(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function c1(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: zl(e.x, n, r),
    y: zl(e.y, t, i)
  };
}
function jl(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function u1(e, t) {
  return {
    x: jl(e.x, t.x),
    y: jl(e.y, t.y)
  };
}
function d1(e, t) {
  let n = 0.5;
  const i = je(e), r = je(t);
  return r > i ? n = /* @__PURE__ */ Dn(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Dn(e.min, e.max - r, t.min)), ct(0, 1, n);
}
function f1(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const Hs = 0.35;
function h1(e = Hs) {
  return e === !1 ? e = 0 : e === !0 && (e = Hs), {
    x: _l(e, "left", "right"),
    y: _l(e, "top", "bottom")
  };
}
function _l(e, t, n) {
  return {
    min: Wl(e, t),
    max: Wl(e, n)
  };
}
function Wl(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const p1 = /* @__PURE__ */ new WeakMap();
class m1 {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = Te(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (f) => {
      n && this.snapToCursor(xi(f).point), this.stopAnimation();
    }, s = (f, h) => {
      const { drag: p, dragPropagation: m, onDragStart: y } = this.getProps();
      if (p && !m && (this.openDragLock && this.openDragLock(), this.openDragLock = t0(p), !this.openDragLock))
        return;
      this.latestPointerEvent = f, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), mt((b) => {
        let N = this.getAxisMotionValue(b).get() || 0;
        if (xt.test(N)) {
          const { projection: k } = this.visualElement;
          if (k && k.layout) {
            const S = k.layout.layoutBox[b];
            S && (N = je(S) * (parseFloat(N) / 100));
          }
        }
        this.originPoint[b] = N;
      }), y && ie.update(() => y(f, h), !1, !0), Bs(this.visualElement, "transform");
      const { animationState: w } = this.visualElement;
      w && w.setActive("whileDrag", !0);
    }, a = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h;
      const { dragPropagation: p, dragDirectionLock: m, onDirectionLock: y, onDrag: w } = this.getProps();
      if (!p && !this.openDragLock)
        return;
      const { offset: b } = h;
      if (m && this.currentDirection === null) {
        this.currentDirection = x1(b), this.currentDirection !== null && y && y(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, b), this.updateAxis("y", h.point, b), this.visualElement.render(), w && ie.update(() => w(f, h), !1, !0);
    }, l = (f, h) => {
      this.latestPointerEvent = f, this.latestPanInfo = h, this.stop(f, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: f } = this.getProps();
      (f || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: d } = this.getProps();
    this.panSession = new Kd(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: d,
      distanceThreshold: i,
      contextWindow: qd(this.visualElement),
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
    a && ie.postRender(() => a(i, r));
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
    t && xn(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = c1(i.layoutBox, t) : this.constraints = !1, this.elastic = h1(n), r !== this.constraints && !xn(t) && i && this.constraints && !this.hasMutatedConstraints && mt((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = f1(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !xn(t))
      return !1;
    const i = t.current;
    Xe(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = Yg(i, r.root, this.visualElement.getTransformPagePoint());
    let s = u1(r.layout.layoutBox, o);
    if (n) {
      const a = n(Gg(s));
      this.hasMutatedConstraints = !!a, a && (s = ud(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = mt((d) => {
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
    return Bs(this.visualElement, t), i.start(wr(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    mt((t) => this.getAxisMotionValue(t).stop());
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
    mt((n) => {
      const { drag: i } = this.getProps();
      if (!Ri(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - le(s, a, 0.5) + l);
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
    if (!xn(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    mt((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = d1({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), mt((s) => {
      if (!Ri(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(le(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    p1.set(this.visualElement, this);
    const t = this.visualElement.current, n = Qn(t, "pointerdown", (c) => {
      const { drag: d, dragListener: f = !0 } = this.getProps(), h = c.target, p = h !== t && a0(h);
      d && f && !p && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      xn(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = g1(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), ie.read(r);
    const a = oi(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: d }) => {
      this.isDragging && d && (mt((f) => {
        const h = this.getAxisMotionValue(f);
        h && (this.originPoint[f] += c[f].translate, h.set(h.get() + c[f].translate));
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
function Ul(e) {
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
  const i = il(e, Ul(n)), r = il(t, Ul(n));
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
class y1 extends _t {
  constructor(t) {
    super(t), this.removeGroupControls = lt, this.removeListeners = lt, this.controls = new m1(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || lt;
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
  e && ie.update(() => e(t, n), !1, !0);
};
class b1 extends _t {
  constructor() {
    super(...arguments), this.removePointerDownListener = lt;
  }
  onPointerDown(t) {
    this.session = new Kd(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: qd(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Zr(t),
      onStart: Zr(n),
      onMove: Zr(i),
      onEnd: (o, s) => {
        delete this.session, r && ie.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Qn(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Jr = !1;
class v1 extends Eh {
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
    })), Xi.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Jr = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || ie.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), Ko.postRender(() => {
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
function Xd(e) {
  const [t, n] = Bd(), i = Me(xo);
  return u(v1, { ...e, layoutGroup: i, switchLayoutGroup: Me(Hd), isPresent: t, safeToRemove: n });
}
const w1 = {
  pan: {
    Feature: b1
  },
  drag: {
    Feature: y1,
    ProjectionNode: Od,
    MeasureLayout: Xd
  }
};
function Hl(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && ie.postRender(() => o(t, xi(t)));
}
class k1 extends _t {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = i0(t, (n, i) => (Hl(this.node, i, "Start"), (r) => Hl(this.node, r, "End"))));
  }
  unmount() {
  }
}
class N1 extends _t {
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
    this.unmount = hi(oi(this.node.current, "focus", () => this.onFocus()), oi(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function Gl(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && ie.postRender(() => o(t, xi(t)));
}
class T1 extends _t {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = c0(t, (r, o) => (Gl(this.node, o, "Start"), (s, { success: a }) => Gl(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const Gs = /* @__PURE__ */ new WeakMap(), es = /* @__PURE__ */ new WeakMap(), S1 = (e) => {
  const t = Gs.get(e.target);
  t && t(e);
}, C1 = (e) => {
  e.forEach(S1);
};
function M1({ root: e, ...t }) {
  const n = e || document;
  es.has(n) || es.set(n, {});
  const i = es.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(C1, { root: e, ...t })), i[r];
}
function A1(e, t, n) {
  const i = M1(t);
  return Gs.set(e, n), i.observe(e), () => {
    Gs.delete(e), i.unobserve(e);
  };
}
const P1 = {
  some: 0,
  all: 1
};
class E1 extends _t {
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
    ProjectionNode: Od,
    MeasureLayout: Xd
  }
}, V1 = {
  ...i1,
  ...L1,
  ...w1,
  ...R1
}, F1 = /* @__PURE__ */ Zx(V1, Jx);
function Qd(e) {
  const t = di(() => Et(e)), { isStatic: n } = Me(Tr);
  if (n) {
    const [, i] = V(e);
    j(() => t.on("change", i), []);
  }
  return t;
}
function Zd(e, t) {
  const n = Qd(t()), i = () => n.set(t());
  return i(), ti(() => {
    const r = () => ie.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), Pt(i);
    };
  }), n;
}
function I1(e) {
  Kn.current = [], e();
  const t = Zd(Kn.current, e);
  return Kn.current = void 0, t;
}
function $1(e, t, n, i) {
  if (typeof e == "function")
    return I1(e);
  const o = typeof t == "function" ? t : b0(t, n, i), s = Array.isArray(e) ? ql(e, o) : ql([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function ql(e, t) {
  const n = di(() => []);
  return Zd(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function me() {
  !Qo.current && bd();
  const [e] = V(or.current);
  return process.env.NODE_ENV !== "production" && br(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function ta(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Jd(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && ta(t) ? _o(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function O1(e, t, n) {
  return e * (t + 1) + n * t;
}
function Kl(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function B1(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (on(e, r), i--);
  }
}
function z1(e, t, n, i, r, o) {
  B1(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: le(r, o, i[s]),
      easing: /* @__PURE__ */ bu(n, s)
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
const W1 = "easeInOut", ts = 20;
function U1(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let d = 0, f = 0, h = 0;
  for (let p = 0; p < e.length; p++) {
    const m = e[p];
    if (typeof m == "string") {
      c.set(m, f);
      continue;
    } else if (!Array.isArray(m)) {
      c.set(m.name, Kl(f, m.at, d, c));
      continue;
    }
    let [y, w, b = {}] = m;
    b.at !== void 0 && (f = Kl(f, b.at, d, c));
    let N = 0;
    const k = (S, A, P, C = 0, T = 0) => {
      const D = H1(S), { delay: v = 0, times: O = $u(D), type: q = t.type || "keyframes", repeat: z, repeatType: ee, repeatDelay: W = 0, ...ce } = A;
      let { ease: Z = t.ease || "easeOut", duration: B } = A;
      const $ = typeof v == "function" ? v(C, T) : v, G = D.length, ue = Io(q) ? q : r?.[q || "keyframes"];
      if (G <= 2 && ue) {
        let ve = 100;
        if (G === 2 && K1(D)) {
          const ut = D[1] - D[0];
          ve = Math.abs(ut);
        }
        const Je = {
          ...t,
          ...ce
        };
        B !== void 0 && (Je.duration = /* @__PURE__ */ Ue(B));
        const Ee = Lu(Je, ve, ue);
        Z = Ee.ease, B = Ee.duration;
      }
      B ?? (B = o);
      const Pe = f + $;
      O.length === 1 && O[0] === 0 && (O[1] = 1);
      const nt = O.length - D.length;
      if (nt > 0 && Iu(O, nt), D.length === 1 && D.unshift(null), z && cn(z < ts, `Sequence segments can't repeat ${z} times — ignoring repeat option. Use a value below ${ts} or apply repeat at the sequence level instead.`), z && z < ts) {
        const ve = B > 0 ? W / B : 0;
        B = O1(B, z, W);
        const Je = [...D], Ee = [...O];
        Z = Array.isArray(Z) ? [...Z] : [Z];
        const ut = [...Z], Wt = ee === "reverse" || ee === "mirror";
        let Vt = Je, vt = ut;
        Wt && (Vt = [...Je].reverse(), ee === "reverse" && (vt = [...ut].reverse().map((et) => typeof et == "function" ? /* @__PURE__ */ ko(et) : et)));
        for (let et = 0; et < z; et++) {
          const R = Wt && et % 2 === 0, Y = R ? Vt : Je, re = R ? vt : ut, he = (et + 1) * (1 + ve);
          ve > 0 && (D.push(D[D.length - 1]), O.push(he), Z.push("linear")), D.push(...Y);
          for (let x = 0; x < Y.length; x++)
            O.push(Ee[x] + he), Z.push(x === 0 ? "linear" : /* @__PURE__ */ bu(re, x - 1));
        }
        j1(O, z, ve);
      }
      const Ze = Pe + B;
      z1(P, D, Z, O, Pe, Ze), N = Math.max($ + B, N), h = Math.max(Ze, h);
    };
    if (Ae(y)) {
      const S = Yl(y, a);
      k(w, b, Xl("default", S));
    } else {
      const S = Jd(y, w, i, l), A = S.length;
      for (let P = 0; P < A; P++) {
        w = w, b = b;
        const C = S[P], T = Yl(C, a);
        for (const D in w)
          k(w[D], G1(b, D), Xl(D, T), P, A);
      }
    }
    d = f, f += N;
  }
  return a.forEach((p, m) => {
    for (const y in p) {
      const w = p[y];
      w.sort(_1);
      const b = [], N = [], k = [];
      for (let C = 0; C < w.length; C++) {
        const { at: T, value: D, easing: v } = w[C];
        b.push(D), N.push(/* @__PURE__ */ Dn(0, h, T)), k.push(v || "easeOut");
      }
      N[0] !== 0 && (N.unshift(0), b.unshift(b[0]), k.unshift(W1)), N[N.length - 1] !== 1 && (N.push(1), b.push(null)), s.has(m) || s.set(m, {
        keyframes: {},
        transition: {}
      });
      const S = s.get(m);
      S.keyframes[y] = b;
      const { type: A, ...P } = t;
      S.transition[y] = {
        ...P,
        duration: h,
        ease: k,
        times: N,
        ...n
      };
    }
  }), s;
}
function Yl(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function Xl(e, t) {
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
  return Ae(e) || typeof e == "number" || typeof e == "string" && !ta(t);
}
function ef(e, t, n, i) {
  const r = [];
  if (Y1(e, t))
    r.push(Vd(e, ta(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Jd(e, t, i), s = o.length;
    Xe(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Jg(l, t, c, xd.get(l))) : r.push(...od(Mg(l) ?? e0, l, t, c));
    }
  }
  return r;
}
function X1(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = Et(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return U1(r, t, n, { spring: ri }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...ef(l, s, a));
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
      typeof h == "function" && (c = h), l = ef(o, s, { ...d, ...p }, t);
    }
    const f = new Jm(l);
    return c && f.finished.then(c), t && (t.animations.push(f), f.finished.then(() => {
      on(t.animations, f);
    })), f;
  }
  return r;
}
const ns = Object.assign(Z1(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Cg,
  removeEffect: rd
}), X = F1;
function ai(e) {
  return `Rev ${Math.max(0, e ?? 0)}`;
}
function s3(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function tf(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function yi(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : tf(t);
}
function nf(e, t = Date.now()) {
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
function o3(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function te(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const ey = typeof window > "u" ? j : tt, ty = de.out;
function na(e) {
  const t = L(null), [n, i] = V(0), [r, o] = V(!1), [s, a] = V(e), l = L(e);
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
  const c = me();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : Q.settle, ease: ty },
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
  j(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: yi(r) });
}
function rf({ open: e }) {
  const t = me() === !0;
  return /* @__PURE__ */ u(
    X.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : Q.tick, ease: de.out },
      children: /* @__PURE__ */ u(H, { name: "chevron-down" })
    }
  );
}
function sf({ open: e, id: t, className: n, children: i }) {
  const r = na(e);
  return /* @__PURE__ */ u(X.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function ry(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(ur(e, Date.now()))} seconds`;
  const n = ur(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function of({ step: e, defaultOpen: t }) {
  const [n, i] = V(t ?? e.status === "failed");
  j(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Qe(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: c ? () => i((d) => !d) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: I(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u(H, { name: ny[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("text-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(iy, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: yi(ur(e, Date.now())) }),
          c ? /* @__PURE__ */ u(rf, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: ry(e) })
        ]
      }
    ),
    /* @__PURE__ */ g(sf, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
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
  const [n, i] = V(!t), r = Qe();
  j(() => {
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
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(rf, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(sf, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(of, { step: s }, s.id)) })
  ] });
}
function ay({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: sy(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(oy, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(of, { step: n.step }, n.step.id)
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
      /* @__PURE__ */ u("span", { className: I("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u(H, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-ink-soft", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function cy({ startedAt: e }) {
  const [t, n] = V(() => Date.now());
  return j(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(K, { children: yi(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function a3({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error || "Something broke on my end." : null, s = [
    e.revision != null ? ai(e.revision) : null,
    n ? /* @__PURE__ */ u(cy, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? tf(e.elapsed_s) : null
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
function Ql(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const li = Mr(/[A-Za-z]/), ia = Mr(/[\dA-Za-z]/);
function uy(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Tn(e) {
  return e !== null && e < -2;
}
function Ge(e) {
  return e !== null && (e < 0 || e === 32);
}
function Tt(e) {
  return e === -2 || e === -1 || e === 32;
}
const Cr = Mr(new RegExp("\\p{P}|\\p{S}", "u")), an = Mr(/\s/);
function Mr(e) {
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
      return my;
    if (typeof e == "function")
      return Pr(e);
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
    t[n] = Ar(e[n]);
  return Pr(i);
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
function py(e) {
  return Pr(t);
  function t(n) {
    return n && n.type === e;
  }
}
function Pr(e) {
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
const af = [], xy = !0, Zn = !1, qs = "skip";
function lf(e, t, n, i) {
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
  const c = Ar(o), d = r ? 1 : -1;
  f(e, void 0, [])();
  function f(h, p, m) {
    const y = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof y.type == "string") {
      const b = (
        // `hast`
        typeof y.tagName == "string" ? y.tagName : (
          // `xast`
          typeof y.name == "string" ? y.name : void 0
        )
      );
      Object.defineProperty(w, "name", {
        value: "node (" + (h.type + (b ? "<" + b + ">" : "")) + ")"
      });
    }
    return w;
    function w() {
      const b = !o || c(h, p, m[m.length - 1] || void 0);
      let N = af;
      if (a && b && (N = Zl(a(h, m, p)), N[0] === Zn))
        return N;
      if ("children" in h && h.children) {
        const k = (
          /** @type {UnistParent} */
          h
        );
        if (k.children && N[0] !== qs) {
          let S = (r ? -1 : k.children.length) + d;
          const A = [...m, k];
          for (; S > -1 && S < k.children.length; ) {
            const P = k.children[S], C = f(P, S, A)();
            if (C[0] === Zn)
              return C;
            S = typeof C[1] == "number" ? C[1] : S + d;
          }
        }
      }
      if (l && b) {
        const k = Zl(l(h, m, p));
        if (k[0] === qs)
          throw new Error(
            "Unexpected value `" + k[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (k[0] === Zn || typeof k[1] == "number")
          return k;
      }
      return N;
    }
  }
}
function Zl(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [xy, e] : e == null ? af : [e];
}
function yy(e, t, n) {
  const r = Ar((n || {}).ignore || []), o = by(t);
  let s = -1;
  for (; ++s < o.length; )
    lf(e, a);
  function a(c, d, f) {
    if (c.type === "text" && typeof f == "number")
      return l(c, d, f);
    if (r(c, f, d[d.length - 1])) return qs;
  }
  function l(c, d, f) {
    const h = d[d.length - 1], p = o[s][0], m = o[s][1];
    let y = 0, w = !1, b = [];
    p.lastIndex = 0;
    let N = p.exec(c.value);
    for (; N; ) {
      const S = N.index, A = {
        index: N.index,
        input: N.input,
        stack: [...d, c]
      };
      let P = m(...N, A);
      if (typeof P == "string" && (P = P.length > 0 ? { type: "text", value: P } : void 0), P === !1)
        p.lastIndex = S + 1;
      else {
        if (y !== S && k({ type: "text", value: c.value.slice(y, S) }), Array.isArray(P))
          for (const C of P) k(C);
        else P && k(P);
        y = S + N[0].length, w = !0;
      }
      if (!p.global)
        break;
      N = p.exec(c.value);
    }
    return w ? (y < c.value.length && k({ type: "text", value: c.value.slice(y) }), h.children.splice(f, 1, ...b)) : b = [c], f + b.length;
    function k(S) {
      const A = b[b.length - 1];
      A && A.type === "text" && S.type === "text" ? A.value += S.value : b.push(S);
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
const is = "phrasing", rs = ["autolink", "link", "image", "label"];
function ky() {
  return {
    transforms: [Py],
    enter: {
      literalAutolink: Ty,
      literalAutolinkEmail: ss,
      literalAutolinkHttp: ss,
      literalAutolinkWww: ss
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
function Ty(e) {
  this.enter({ type: "link", title: null, url: "", children: [] }, e);
}
function ss(e) {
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
  if (!cf(r) || (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), !Ly(n)))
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
    !cf(i, !0) || // Label ends in not allowed character.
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
  const r = Ql(e, "(");
  let o = Ql(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function cf(e, t) {
  const n = e.input.charCodeAt(e.index - 1);
  return (e.index === 0 || an(n) || Cr(n)) && (!t || n !== 47);
}
function bi(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
uf.peek = _y;
function Vy() {
  this.buffer();
}
function Fy(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function Iy() {
  this.buffer();
}
function $y(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function Oy(e) {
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
function uf(e, t, n, i) {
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
      gfmFootnoteDefinition: $y
    },
    exit: {
      gfmFootnoteCallString: Oy,
      gfmFootnoteCall: By,
      gfmFootnoteDefinitionLabelString: zy,
      gfmFootnoteDefinition: jy
    }
  };
}
function Uy(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: uf },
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
        t ? df : Hy
      )
    )), c(), l;
  }
}
function Hy(e, t, n) {
  return t === 0 ? e : df(e, t, n);
}
function df(e, t, n) {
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
ra.attention = Qy;
ra.peek = Zy;
function qy() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: Yy },
    exit: { strikethrough: Xy }
  };
}
function Ky() {
  return {
    handlers: { delete: ra },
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
function ra(e, t, n, i) {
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
    const y = [], w = [];
    let b = -1;
    for (e[d].length > c && (c = e[d].length); ++b < e[d].length; ) {
      const N = tb(e[d][b]);
      if (n.alignDelimiters !== !1) {
        const k = r(N);
        w[b] = k, (l[b] === void 0 || k > l[b]) && (l[b] = k);
      }
      y.push(N);
    }
    s[d] = y, a[d] = w;
  }
  let f = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++f < c; )
      o[f] = Jl(i[f]);
  else {
    const y = Jl(i);
    for (; ++f < c; )
      o[f] = y;
  }
  f = -1;
  const h = [], p = [];
  for (; ++f < c; ) {
    const y = o[f];
    let w = "", b = "";
    y === 99 ? (w = ":", b = ":") : y === 108 ? w = ":" : y === 114 && (b = ":");
    let N = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[f] - w.length - b.length
    );
    const k = w + "-".repeat(N) + b;
    n.alignDelimiters !== !1 && (N = w.length + N + b.length, N > l[f] && (l[f] = N), p[f] = N), h[f] = k;
  }
  s.splice(1, 0, h), a.splice(1, 0, p), d = -1;
  const m = [];
  for (; ++d < s.length; ) {
    const y = s[d], w = a[d], b = n.fillRows === !1 ? Math.max(1, s[d === 1 ? 0 : d].length) : c;
    f = -1;
    const N = [];
    for (; ++f < b; ) {
      const k = y[f] || "";
      let S = "", A = "";
      if (n.alignDelimiters !== !1) {
        const P = l[f] - (w[f] || 0), C = o[f];
        if (C === 114)
          S = " ".repeat(P);
        else if (C === 99) {
          const T = P / 2;
          P % 2 ? (S = " ".repeat(T + 0.5), A = " ".repeat(T - 0.5)) : (S = " ".repeat(T), A = S);
        } else
          A = " ".repeat(P);
      }
      n.delimiterStart !== !1 && !f && N.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && k === "") && (n.delimiterStart !== !1 || f) && N.push(" "), n.alignDelimiters !== !1 && N.push(S), N.push(k), n.alignDelimiters !== !1 && N.push(A), n.padding !== !1 && N.push(" "), (n.delimiterEnd !== !1 || f !== b - 1) && N.push("|");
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
function Jl(e) {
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
  return ec(e, t.inConstruct, !0) && !ec(e, t.notInConstruct, !1);
}
function ec(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function tc(e, t, n, i) {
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
function sa(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function ub(e, t, n, i) {
  const r = sa(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function ci(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function dr(e) {
  if (e === null || Ge(e) || an(e))
    return 1;
  if (Cr(e))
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
ff.peek = fb;
function ff(e, t, n, i) {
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
  d.inside && (l = ci(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = fr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ci(f));
  const p = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: d.outside
  }, a + l + p;
}
function fb(e, t, n) {
  return n.options.emphasis || "*";
}
function hf(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), lf(e, o, a, r);
  function a(l, c) {
    const d = c[c.length - 1], f = d ? d.children.indexOf(l) : void 0;
    return s(l, f, d);
  }
}
const hb = {};
function oa(e, t) {
  const n = hb, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return pf(e, i, r);
}
function pf(e, t, n) {
  if (pb(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return nc(e.children, t, n);
  }
  return Array.isArray(e) ? nc(e, t, n) : "";
}
function nc(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = pf(e[r], t, n);
  return i.join("");
}
function pb(e) {
  return !!(e && typeof e == "object");
}
function mb(e, t) {
  let n = !1;
  return hf(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Zn;
  }), !!((!e.depth || e.depth < 3) && oa(e) && (t.options.setext || n));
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
  return /^[\t ]/.test(c) && (c = ci(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
mf.peek = xb;
function mf(e) {
  return e.value || "";
}
function xb() {
  return "<";
}
gf.peek = yb;
function gf(e, t, n, i) {
  const r = sa(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
xf.peek = bb;
function xf(e, t, n, i) {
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
yf.peek = vb;
function yf(e, t, n) {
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
function bf(e, t) {
  const n = oa(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
vf.peek = wb;
function vf(e, t, n, i) {
  const r = sa(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (bf(e, n)) {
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
  return bf(e, n) ? "<" : "[";
}
wf.peek = kb;
function wf(e, t, n, i) {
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
function aa(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function Nb(e) {
  const t = aa(e), n = e.options.bulletOther;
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
function kf(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Sb(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Tb(n) : aa(n);
  const a = e.ordered ? s === "." ? ")" : "." : Nb(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const d = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      d && (!d.children || !d.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), kf(n) === s && d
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
  let o = n.bulletCurrent || aa(n);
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
Nf.peek = Lb;
function Nf(e, t, n, i) {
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
  d.inside && (l = ci(c) + l.slice(1));
  const f = l.charCodeAt(l.length - 1), h = fr(i.after.charCodeAt(0), f, r);
  h.inside && (l = l.slice(0, -1) + ci(f));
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
  const i = (kf(n) + (n.options.ruleSpaces ? " " : "")).repeat(Vb(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const Ks = {
  blockquote: nb,
  break: tc,
  code: lb,
  definition: ub,
  emphasis: ff,
  hardBreak: tc,
  heading: gb,
  html: mf,
  image: gf,
  imageReference: xf,
  inlineCode: yf,
  link: vf,
  linkReference: wf,
  list: Sb,
  listItem: Mb,
  paragraph: Ab,
  root: Eb,
  strong: Nf,
  text: Rb,
  thematicBreak: Fb
};
function Ib() {
  return {
    enter: {
      table: $b,
      tableData: ic,
      tableHeader: ic,
      tableRow: Bb
    },
    exit: {
      codeText: zb,
      table: Ob,
      tableData: os,
      tableHeader: os,
      tableRow: os
    }
  };
}
function $b(e) {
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
function Ob(e) {
  this.exit(e), this.data.inTable = void 0;
}
function Bb(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function os(e) {
  this.exit(e);
}
function ic(e) {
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
  function s(p, m, y, w) {
    const b = d(p, y, w), N = b[0];
    if (N) {
      let k = p.align ? p.align.length : 0, S = -1;
      if (!k)
        for (; ++S < b.length; )
          b[S].length > k && (k = b[S].length);
      for (; N.length < k; ) N.push("");
    }
    return c(b, p.align);
  }
  function a(p, m, y, w) {
    const b = f(p, y, w), N = c([b]);
    return N.slice(0, N.indexOf(`
`));
  }
  function l(p, m, y, w) {
    const b = y.enter("tableCell"), N = y.enter("phrasing"), k = y.containerPhrasing(p, {
      ...w,
      before: o,
      after: o
    });
    return N(), b(), k;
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
  function d(p, m, y) {
    const { children: w } = p;
    let b = -1;
    const N = [], k = m.enter("table");
    for (; ++b < w.length; )
      N[b] = f(w[b], m, y);
    return k(), N;
  }
  function f(p, m, y) {
    const { children: w } = p;
    let b = -1;
    const N = [], k = m.enter("tableRow");
    for (; ++b < w.length; )
      N[b] = l(w[b], p, m, y);
    return k(), N;
  }
  function h(p, m, y) {
    const w = Ks.inlineCode(p, m, y);
    if (!y.stack.includes("tableCell")) return w;
    const b = [];
    let N = 0, k = w.indexOf("|");
    for (; k !== -1; ) {
      let S = k;
      for (; S > N && w.charCodeAt(S - 1) === 92; )
        S--;
      b.push(w.slice(N, k)), (k - S) % 2 === 0 && b.push("\\"), N = k, k = w.indexOf("|", k + 1);
    }
    return b.push(w.slice(N)), b.join("");
  }
}
function Wb(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && Ub(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function Ub(e, t) {
  let n = !1;
  return hf(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Zn;
  }), !!((!e.depth || e.depth < 3) && oa(e) && (t.options.setext || n));
}
function Hb() {
  return {
    exit: {
      taskListCheckValueChecked: rc,
      taskListCheckValueUnchecked: rc,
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
function rc(e) {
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
  if (!t || t.type !== "listItem" || Tf(t) !== e)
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
function Yb(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = Tf(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function Tf(e) {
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
const sc = {}.hasOwnProperty;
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
    const r = (sc.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        sc.call(r, s) || (r[s] = []);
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
}, Sf = {
  tokenize: lv,
  partial: !0
}, Cf = {
  tokenize: cv,
  partial: !0
}, Mf = {
  tokenize: uv,
  partial: !0
}, nv = {
  tokenize: dv,
  partial: !0
}, Af = {
  name: "wwwAutolink",
  tokenize: sv,
  previous: Ef
}, Pf = {
  name: "protocolAutolink",
  tokenize: ov,
  previous: Df
}, Rt = {
  name: "emailAutolink",
  tokenize: rv,
  previous: Lf
}, bt = {};
function iv() {
  return {
    text: bt
  };
}
let qt = 48;
for (; qt < 123; )
  bt[qt] = Rt, qt++, qt === 58 ? qt = 65 : qt === 91 && (qt = 97);
bt[43] = Rt;
bt[45] = Rt;
bt[46] = Rt;
bt[95] = Rt;
bt[72] = [Rt, Pf];
bt[104] = [Rt, Pf];
bt[87] = [Rt, Af];
bt[119] = [Rt, Af];
function rv(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(f) {
    return !Ys(f) || !Lf.call(i, i.previous) || la(i.events) ? n(f) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(f));
  }
  function a(f) {
    return Ys(f) ? (e.consume(f), a) : f === 64 ? (e.consume(f), l) : n(f);
  }
  function l(f) {
    return f === 46 ? e.check(nv, d, c)(f) : f === 45 || f === 95 || ia(f) ? (o = !0, e.consume(f), l) : d(f);
  }
  function c(f) {
    return e.consume(f), r = !0, l;
  }
  function d(f) {
    return o && r && li(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(f)) : n(f);
  }
}
function sv(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Ef.call(i, i.previous) || la(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(tv, e.attempt(Sf, e.attempt(Cf, o), n), n)(s));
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
    return (f === 72 || f === 104) && Df.call(i, i.previous) && !la(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(f), e.consume(f), a) : n(f);
  }
  function a(f) {
    if (li(f) && r.length < 5)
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
    return f === null || uy(f) || Ge(f) || an(f) || Cr(f) ? n(f) : e.attempt(Sf, e.attempt(Cf, d), n)(f);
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
    return c === 46 || c === 95 ? e.check(Mf, l, a)(c) : c === null || Ge(c) || an(c) || c !== 45 && Cr(c) ? l(c) : (o = !0, e.consume(c), s);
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
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(Mf, t, o)(s) : s === null || Ge(s) || an(s) ? t(s) : (e.consume(s), r);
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
      a === null || Ge(a) || an(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || Ge(a) || an(a) ? t(a) : i(a);
  }
  function o(a) {
    return li(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : li(a) ? (e.consume(a), s) : n(a);
  }
}
function dv(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return ia(o) ? n(o) : t(o);
  }
}
function Ef(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || Ge(e);
}
function Df(e) {
  return !li(e);
}
function Lf(e) {
  return !(e === 47 || Ys(e));
}
function Ys(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || ia(e);
}
function la(e) {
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
function St(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return Tt(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return Tt(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const hv = {
  partial: !0,
  tokenize: pv
};
function pv(e, t, n) {
  return i;
  function i(o) {
    return Tt(o) ? St(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Tn(o) ? t(o) : n(o);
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
      f === null || f === 91 || Ge(f)
    )
      return n(f);
    if (f === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(bi(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(f), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(f);
    }
    return Ge(f) || (s = !0), o++, e.consume(f), f === 92 ? d : c;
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
      m === null || m === 91 || Ge(m)
    )
      return n(m);
    if (m === 93) {
      e.exit("chunkString");
      const y = e.exit("gfmFootnoteDefinitionLabelString");
      return o = bi(i.sliceSerialize(y)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(m), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return Ge(m) || (a = !0), s++, e.consume(m), m === 92 ? f : d;
  }
  function f(m) {
    return m === 91 || m === 92 || m === 93 ? (e.consume(m), s++, d) : d(m);
  }
  function h(m) {
    return m === 58 ? (e.enter("definitionMarker"), e.consume(m), e.exit("definitionMarker"), r.includes(o) || r.push(o), St(e, p, "gfmFootnoteDefinitionWhitespace")) : n(m);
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
  return St(e, r, "gfmFootnoteDefinitionIndent", 5);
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
      const y = dr(c);
      if (m === 126)
        return f > 1 ? l(m) : (s.consume(m), f++, p);
      if (f < 2 && !n) return l(m);
      const w = s.exit("strikethroughSequenceTemporary"), b = dr(m);
      return w._open = !b || b === 2 && !!y, w._close = !y || y === 2 && !!b, a(m);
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
  function a(v) {
    let O = i.events.length - 1;
    for (; O > -1; ) {
      const {
        type: ee
      } = i.events[O][1];
      if (ee === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      ee === "linePrefix")
        O--;
      else
        break;
    }
    const q = O > -1 ? i.events[O][1].type : null, z = q === "tableHead" || q === "tableRow" ? P : l;
    return z === P && i.parser.lazy[i.now().line] ? n(v) : z(v);
  }
  function l(v) {
    return e.enter("tableHead"), e.enter("tableRow"), c(v);
  }
  function c(v) {
    return v === 124 || (s = !0, o += 1), d(v);
  }
  function d(v) {
    return v === null ? n(v) : Tn(v) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(v), e.exit("lineEnding"), p) : n(v) : Tt(v) ? St(e, d, "whitespace")(v) : (o += 1, s && (s = !1, r += 1), v === 124 ? (e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), s = !0, d) : (e.enter("data"), f(v)));
  }
  function f(v) {
    return v === null || v === 124 || Ge(v) ? (e.exit("data"), d(v)) : (e.consume(v), v === 92 ? h : f);
  }
  function h(v) {
    return v === 92 || v === 124 ? (e.consume(v), f) : f(v);
  }
  function p(v) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(v) : (e.enter("tableDelimiterRow"), s = !1, Tt(v) ? St(e, m, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(v) : m(v));
  }
  function m(v) {
    return v === 45 || v === 58 ? w(v) : v === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), y) : A(v);
  }
  function y(v) {
    return Tt(v) ? St(e, w, "whitespace")(v) : w(v);
  }
  function w(v) {
    return v === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(v), e.exit("tableDelimiterMarker"), b) : v === 45 ? (o += 1, b(v)) : v === null || Tn(v) ? S(v) : A(v);
  }
  function b(v) {
    return v === 45 ? (e.enter("tableDelimiterFiller"), N(v)) : A(v);
  }
  function N(v) {
    return v === 45 ? (e.consume(v), N) : v === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(v), e.exit("tableDelimiterMarker"), k) : (e.exit("tableDelimiterFiller"), k(v));
  }
  function k(v) {
    return Tt(v) ? St(e, S, "whitespace")(v) : S(v);
  }
  function S(v) {
    return v === 124 ? m(v) : v === null || Tn(v) ? !s || r !== o ? A(v) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(v)) : A(v);
  }
  function A(v) {
    return n(v);
  }
  function P(v) {
    return e.enter("tableRow"), C(v);
  }
  function C(v) {
    return v === 124 ? (e.enter("tableCellDivider"), e.consume(v), e.exit("tableCellDivider"), C) : v === null || Tn(v) ? (e.exit("tableRow"), t(v)) : Tt(v) ? St(e, C, "whitespace")(v) : (e.enter("data"), T(v));
  }
  function T(v) {
    return v === null || v === 124 || Ge(v) ? (e.exit("data"), C(v)) : (e.consume(v), v === 92 ? D : T);
  }
  function D(v) {
    return v === 92 || v === 124 ? (e.consume(v), T) : T(v);
  }
}
function Ev(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, d, f;
  const h = new Sv();
  for (; ++n < e.length; ) {
    const p = e[n], m = p[1];
    p[0] === "enter" ? m.type === "tableHead" ? (a = !1, l !== 0 && (oc(h, t, l, c, d), d = void 0, l = 0), c = {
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
  for (l !== 0 && oc(h, t, l, c, d), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const p = t.events[n];
    p[0] === "enter" && p[1].type === "table" && (p[1]._align = Mv(t.events, n));
  }
  return e;
}
function Vi(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, yn(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = yn(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = yn(t.events, n[2]), d = yn(t.events, n[3]), f = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, d)
    };
    if (e.add(n[2], 0, [["enter", f, t]]), i !== 2) {
      const h = t.events[n[2]], p = t.events[n[3]];
      if (h[1].end = Object.assign({}, p[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const m = n[2] + 1, y = n[3] - n[2] - 1;
        e.add(m, y, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", f, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, yn(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function oc(e, t, n, i, r) {
  const o = [], s = yn(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function yn(e, t) {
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
    return Ge(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Tn(l) ? t(l) : Tt(l) ? e.check({
      tokenize: Vv
    }, t, n)(l) : n(l);
  }
}
function Vv(e, t, n) {
  return St(e, i, "whitespace");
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
function $v(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || Iv, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(Fv(n)), o.push(Xb()), s.push(Qb(n));
}
const Ov = ["img"], Bv = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: I("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, zv = [$v];
function l3({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: I(t && "md-streaming"), children: /* @__PURE__ */ u(
    Lh,
    {
      skipHtml: !0,
      remarkPlugins: zv,
      disallowedElements: Ov,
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
function ac({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption shrink-0 text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function c3({ spec: e }) {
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
            te(t.name),
            " from drawing"
          ] }),
          /* @__PURE__ */ u("dd", { children: /* @__PURE__ */ g("details", { className: "group", children: [
            /* @__PURE__ */ g("summary", { className: "flex min-h-8 cursor-pointer list-none items-center gap-2 rounded-control text-xs text-ink-soft hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 break-words", children: te(t.name) }),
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
                te(n.view),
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
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: te(t.name) }),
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
        /* @__PURE__ */ u(ac, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ac, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: te(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function Wv(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function u3({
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
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: te(e.name) }),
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
function d3(e) {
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
function f3({ designs: e, onChoose: t }) {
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
}, pe = uo(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ g(
    "button",
    {
      ref: c,
      type: a,
      className: I(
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
      className: I(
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
const Gv = de.out;
function Xs({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Qe(), s = me(), a = L([]), [l, c] = V(null), d = e.findIndex((y) => y.value === n), f = d < 0 && n ? 0 : d, h = l ?? Math.max(f, 0), p = (y) => {
    const w = (y + e.length) % e.length;
    a.current[w]?.focus();
  }, m = (y) => {
    y !== n && (zt("toggle"), i(y));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (y) => {
        y.currentTarget.contains(y.relatedTarget) || c(null);
      },
      className: I(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((y, w) => /* @__PURE__ */ g(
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
          onClick: () => m(y.value),
          onKeyDown: (b) => {
            if (b.key === "ArrowRight" || b.key === "ArrowDown") p(w + 1);
            else if (b.key === "ArrowLeft" || b.key === "ArrowUp") p(w - 1);
            else if (b.key === "Home") p(0);
            else if (b.key === "End") p(e.length - 1);
            else if (b.key === "Enter" || b.key === " ") m(y.value);
            else return;
            b.preventDefault();
          },
          className: I(
            "text-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            w === f ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            w === f ? /* @__PURE__ */ u(
              X.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : Q.settle, ease: Gv },
                className: "absolute inset-0 rounded-[3px] bg-ground"
              }
            ) : null,
            /* @__PURE__ */ u("span", { className: "relative", children: y.label })
          ]
        },
        y.value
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
function h3(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function p3({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = V(""), [s, a] = V(null), [l, c] = V(""), [d, f] = V(null), [h, p] = V(null), m = e.filter((P) => P.state !== "open"), y = e.find((P) => P.state === "open"), [w, b] = V(y?.id);
  if (y && w !== y.id && (b(y.id), o(""), f(null)), !y) return null;
  const N = s ?? y.unit, k = h === y.id || !!i, S = async (P) => {
    if (!(!t || k)) {
      p(y.id), f(null);
      try {
        await t(y, P);
      } catch (C) {
        f(C instanceof Error ? C.message : String(C));
      } finally {
        p(null);
      }
    }
  }, A = (P) => {
    P.preventDefault(), r.trim() && S({ size: r.trim(), unit: N, how: l || void 0 });
  };
  return /* @__PURE__ */ g("section", { "aria-label": `Size needed: ${te(y.name)}`, className: "flex flex-col gap-3", children: [
    m.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: m.map((P) => /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: te(P.name) }),
      /* @__PURE__ */ g("dd", { className: "mono-value text-ink", children: [
        P.state === "guessed" ? "~" : "",
        P.value_mm,
        " mm"
      ] })
    ] }, P.id)) }) : null,
    /* @__PURE__ */ g("form", { onSubmit: A, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "text-label truncate text-ink", children: te(y.name) }),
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
              "aria-label": `Skip ${te(y.name)}`,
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
          y.diagram ? /* @__PURE__ */ u("img", { className: "mb-2 max-h-40 w-full rounded object-contain", src: `data:image/png;base64,${y.diagram}`, alt: `Where to measure ${te(y.name)}` }) : null,
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: y.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: y.why })
        ] }),
        t ? /* @__PURE__ */ g(K, { children: [
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ g("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${te(y.name)} in ${N === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": d ? !0 : void 0,
                  "aria-describedby": d ? `${y.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: N === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (P) => {
                    o(P.target.value), f(null);
                  },
                  className: I(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    d ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Xs, { label: "Unit", options: qv, value: N, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            d ? /* @__PURE__ */ u("p", { id: `${y.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: d }) : null
          ] }),
          /* @__PURE__ */ u(Xs, { label: "Measured with", options: Kv, value: l, onValueChange: c }),
          /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(pe, { type: "submit", variant: "accent", size: "md", disabled: k || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ g(pe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => {
                S({ guess: !0 });
              }, children: [
                "I don't know, use ",
                y.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(pe, { className: "grow whitespace-nowrap", disabled: k, onClick: () => n(y), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, y.id)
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
function Rf(e) {
  return e.every((t) => t[0] === 1 && t[5] === 1 && t[10] === 1);
}
function m3(e) {
  return "axis" in e || /(^|_)(deg|degrees|turn|angle)$/i.test(e.name) ? "°" : /(^|_)(mm|travel|slide)$/i.test(e.name) || e.matrices.every(Rf) ? "mm" : "°";
}
function Xv(e, t, n, i, r, o, s) {
  const a = "matrices" in e && e.matrices[e.pieces.indexOf(t)];
  if (a && Rf(a)) {
    const l = a[0], c = a[a.length - 1], d = new _(c[3] - l[3], c[7] - l[7], c[11] - l[11]), f = i.localToWorld(i.worldToLocal(n.clone()).add(d)).project(r), h = n.clone().project(r), p = new Ot((f.x - h.x) * o / 2, (h.y - f.y) * s / 2);
    if (p.length() > 2) return p.setLength(Math.max(48, p.length()));
  }
  return new Ot(Math.min(260, o * 0.45), 0);
}
function lc(e, t) {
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
    const [y, w] = m.map(([N, k]) => ({ clientX: N * innerWidth, clientY: k * innerHeight }));
    if (p) {
      if (![y, w].every((N) => document.elementFromPoint(N.clientX, N.clientY) === e)) return;
      s = o = null, t.enabled = !1, t.stopMotion(), n();
    }
    const b = lc(y, w);
    a && !p && l(a, b), a = b;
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
    const m = lc(p[0], p[1]);
    o && h.type === "touchmove" && l(o, m), o = m;
  }
  function f(h) {
    if (h.preventDefault(), n(), !t.enabled || t.hasTouchPair()) {
      s = null;
      return;
    }
    const { clientX: p, clientY: m, scale: y } = h, w = { x: p, y: m, span: y };
    h.type === "gesturechange" && s && !o && l(s, w), s = h.type === "gestureend" ? null : w;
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
const Jv = de.out;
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
  disabled: c,
  triggerClassName: d,
  onOpenChange: f,
  filter: h
}) {
  const [p, m] = V(!1), [y, w] = V(""), [b, N] = V(), k = L(null), S = L(null), A = L(null), P = Qe(), C = L(f);
  C.current = f, j(() => {
    C.current?.(p), p || w("");
  }, [p]);
  const T = y.trim().toLowerCase(), D = T ? t.filter((v) => typeof v.label == "string" && v.label.toLowerCase().includes(T)) : t;
  return tt(() => {
    if (!p || !l) return;
    const v = A.current?.getBoundingClientRect();
    v && N({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - v.top + 4 } : { top: v.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - v.right } : { left: v.left }
    });
  }, [p, l, n, i]), j(() => {
    if (!p) return;
    const v = (q) => {
      const z = q.target;
      !k.current?.contains(z) && !S.current?.contains(z) && m(!1);
    }, O = (q) => {
      q.key === "Escape" && (m(!1), A.current?.focus());
    };
    return document.addEventListener("pointerdown", v), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", v), document.removeEventListener("keydown", O);
    };
  }, [p]), /* @__PURE__ */ g("div", { ref: k, className: I("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: A,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": p,
        "aria-controls": P,
        disabled: c,
        onClick: (v) => {
          v.preventDefault(), v.stopPropagation(), m((O) => !O);
        },
        onKeyDown: (v) => {
          v.stopPropagation(), v.key === "Escape" && m(!1);
        },
        className: I(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          d ?? (s ? "rounded-full" : "size-5"),
          !s && (p ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(p) : /* @__PURE__ */ u(H, { name: "dots" })
      }
    ),
    $f(
      l,
      /* @__PURE__ */ u(Ve, { children: p ? /* @__PURE__ */ g(
        If,
        {
          id: P,
          ref: S,
          style: l ? b ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: I(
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
                  value: y,
                  onChange: (v) => w(v.target.value),
                  onKeyDown: (v) => {
                    v.key === "Enter" && D[0] && (D[0].onSelect(), m(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "text-caption min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && D.length === 0 ? /* @__PURE__ */ u("div", { className: "text-caption flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Ff,
              {
                items: D,
                onPick: (v) => {
                  v.onSelect(), v.keepOpen || m(!1);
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
function Vf() {
  const [e, t] = V(null), [n, i] = V(), r = L(null), o = Qe();
  tt(() => {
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
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = $f(
    !0,
    /* @__PURE__ */ u(Ve, { children: e ? /* @__PURE__ */ u(
      If,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Ff,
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
function Ff({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(K, { children: e.map((i, r) => /* @__PURE__ */ g(co, { children: [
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
        className: I(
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
function If({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = Cx();
  return /* @__PURE__ */ u(
    X.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: Q.tick, ease: Jv },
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
  return e && typeof document < "u" ? iu(t, document.body) : t;
}
const $e = {
  Front: [0, -1, 0],
  Right: [1, 0, 0],
  Back: [0, 1, 0],
  Left: [-1, 0, 0],
  Top: [0, 0, 1],
  Bottom: [0, 0, -1]
}, Of = Object.keys($e);
function pn(e, t, n, i) {
  const r = Array.from({ length: 9 }, (o, s) => {
    const a = s % 3 - 1, l = 1 - Math.floor(s / 3), c = $e[e].map((f, h) => f + a * n[h] + l * i[h]), d = Of.filter((f) => $e[f].some((h, p) => h && h === c[p])).join(" ");
    return { direction: c, label: d, center: s === 4 };
  });
  return { name: e, rotation: t, cells: r };
}
const tw = [
  pn("Front", "rotateY(0deg)", $e.Right, $e.Top),
  pn("Right", "rotateY(90deg)", $e.Back, $e.Top),
  pn("Back", "rotateY(180deg)", $e.Left, $e.Top),
  pn("Left", "rotateY(-90deg)", $e.Front, $e.Top),
  pn("Top", "rotateX(90deg)", $e.Right, $e.Back),
  pn("Bottom", "rotateX(-90deg)", $e.Right, $e.Front)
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
          /* @__PURE__ */ u(pe, { variant: "outline", disabled: r, onClick: t, children: "Cancel" }),
          /* @__PURE__ */ u(pe, { type: "submit", variant: "ink", disabled: r || !n.trim(), children: "Save view" })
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
            children: m.map(({ label: y, direction: w, center: b }) => /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                tabIndex: -1,
                "aria-label": `${y} view`,
                title: `${y} view`,
                className: `pointer-events-auto flex min-w-0 cursor-pointer items-center justify-center group-hover:ring-1 group-hover:ring-inset group-hover:ring-panel-edge/40 ${a === y ? "bg-accent text-white" : ""}`,
                onPointerEnter: () => l(y),
                onPointerLeave: () => l(""),
                onClick: () => {
                  l(""), t(w);
                },
                children: b && /* @__PURE__ */ u("span", { className: "pointer-events-none block font-mono text-[10px] font-semibold uppercase", children: h })
              },
              y
            ))
          },
          h
        )) }) }),
        /* @__PURE__ */ g("div", { className: "flex items-center rounded-[4px] border border-line bg-ground", children: [
          /* @__PURE__ */ u("button", { type: "button", className: "text-caption h-6 px-2 font-medium hover:text-ink", title: "Reset camera", onClick: () => t("home"), children: "Home" }),
          /* @__PURE__ */ u(
            Er,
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
                ...Of.map((h, p) => ({ label: h, separated: p === 0 && (n.length > 0 || !!o), onSelect: () => t($e[h]) }))
              ]
            }
          )
        ] }),
        c && o ? /* @__PURE__ */ u(iw, { onSave: o, onClose: () => d(!1) }) : null
      ]
    }
  );
}
const Bf = (e, t) => Math.min(e / 5, t / 110);
function ow(e, t, n) {
  const i = e.diameter / 2, r = Bf(i, n);
  return [-1, 1].map((o) => {
    const s = new _().setComponent(e.axis, o), a = new Re(
      new Rh(i - r / 2, i + r / 2, 96),
      new He({
        toneMapped: !1,
        color: 1517367,
        side: Rn,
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
    const c = t.clone().sub(new _(...s)), d = Math.abs(c.getComponent(o)), f = c.setComponent(o, 0), h = l / 2, p = Bf(h, i);
    return Math.abs(f.length() - h) > p ? !1 : Math.abs(n.getComponent(o)) > 0.999 ? Math.abs(d - a / 2) < 1e-3 : Math.abs(d - a / 2) <= p && n.dot(f.normalize()) < -0.98;
  });
  return r.length === 1 ? r[0] : null;
}
const lw = 5088255, Qs = () => En() ? 7189503 : 2847945, Zs = 9226495, cc = 1.5, Kt = Math.PI / 180, cw = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
function uw({ kind: e, size: [t, n, i], inner: r }) {
  if (e === "ball") return new xr(t / 2, 24, 16);
  if (e === "cylinder") return new Vh(t / 2, t / 2, i, 40).rotateX(Math.PI / 2);
  if (e === "tube") {
    const [o, s, a] = [(r ?? 0) / 2, t / 2, i / 2], l = [[o, -a], [s, -a], [s, a], [o, a], [o, -a]].map(([c, d]) => new Ot(c, d));
    return new Fh(l, 40).rotateX(Math.PI / 2);
  }
  return new Jc(t, n, i);
}
function zf(e) {
  let t = [new _()];
  for (const { count: n, step: i } of e.repeat)
    t = t.flatMap((r) => Array.from({ length: n }, (o, s) => r.clone().addScaledVector(new _(...i), s)));
  return t;
}
function Js(e, t = !1, n = t ? 0.25 : 0.12) {
  const i = new ze(), r = new ze(), o = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }, s = new He({ color: lw, opacity: n, ...o }), a = new Pn({ color: t ? Zs : Qs(), linewidth: cc, ...o }), l = new Pn({ color: t ? Zs : Qs(), linewidth: cc, ...o, opacity: 0.4 }), { motion: c } = e, d = new ze();
  if (c?.kind === "hinge") {
    const f = new ms().setFromAxisAngle(new _(...cw[c.axis]), c.angle * Kt), h = new _(...c.at);
    d.quaternion.copy(f), d.position.copy(h).sub(h.clone().applyQuaternion(f));
  } else c && d.position.set(...c.travel);
  for (const f of e.shapes) {
    const h = { x: [0, 90, 0], y: [90, 0, 0], z: [0, 0, 0] }[f.axis], p = new Zi().makeRotationFromEuler(new va(f.rotate[0] * Kt, f.rotate[1] * Kt, f.rotate[2] * Kt, "XYZ")).multiply(new Zi().makeRotationFromEuler(new va(h[0] * Kt, h[1] * Kt, h[2] * Kt))).setPosition(...f.at), m = uw(f).applyMatrix4(p), y = new ei().fromEdgesGeometry(new gr(m, 25));
    for (const w of zf(f)) {
      const b = new Re(m, s), N = new Ct(y, a);
      if (b.position.copy(w), N.position.copy(w), b.renderOrder = 3, N.renderOrder = 4, r.add(b, N), c?.moves.includes(f.label)) {
        const k = new Ct(y, l);
        k.position.copy(w), k.renderOrder = 4, d.add(k);
      }
    }
  }
  return i.add(r, d), i;
}
function eo(e) {
  return e.updateWorldMatrix(!0, !0), new Mt().setFromObject(e.children[0]);
}
function dw(e) {
  e.traverse((t) => {
    t instanceof Ct && t.material.color.getHex() !== Zs && t.material.color.setHex(Qs());
  });
}
function fw(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e?.shapes ?? []) t.set(n.label, [...t.get(n.label) ?? [], n]);
  return [...t].map(([n, i]) => {
    const r = i.flatMap((s) => zf(s).map((a) => a.add(new _(...s.at)))), o = i.length === 1 ? r.length : 1;
    return { text: o > 1 ? `${n} × ${o}` : n, count: o, point: r.reduce((s, a) => s.add(a), new _()).divideScalar(r.length) };
  }).sort((n, i) => i.count - n.count);
}
const We = {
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
}, to = [We.part, 15131096, 5212803, 9202334, 5991296, 12159594], hr = () => En() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: We.stage, gridMinor: We.gridMinor, gridMajor: We.gridMajor, gridBorder: We.gridBorder }, hw = { fail: 0.4, warn: 0.38 }, pw = 0.62, mw = 25, jf = (e, t) => e === "fail" ? t.fail : t.warn, Fi = (e, t) => {
  const n = new Vn();
  return n.setAttribute("position", new Fn(new Float32Array(e), 3)), new Jn(n, t);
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
  ], f = hr(), h = new ze();
  return h.add(
    Fi(a, new $t({ color: f.gridMinor, toneMapped: !1 })),
    Fi(l, new $t({ color: f.gridMajor, toneMapped: !1 })),
    Fi(d, new $t({ color: f.gridBorder, toneMapped: !1 })),
    Fi(c, new $t({ color: We.accent, transparent: !0, opacity: 0.35, toneMapped: !1 }))
  ), h;
}
function xw(e) {
  const t = new ze(), n = new He({ color: hr().gridBorder, transparent: !0, opacity: 0.45, depthWrite: !1, toneMapped: !1 });
  for (const [i, r, o, s] of e) {
    const a = new Re(new yr(o - i, s - r), n);
    a.position.set((i + o) / 2, (r + s) / 2, -0.05), t.add(a);
  }
  return t;
}
const Ii = 1.2;
function yw(e) {
  const t = new Re(
    new Jc(1, Ii, Ii),
    new He({ color: We.accent, transparent: !0, opacity: 0.9, toneMapped: !1 })
  );
  return t.position.set(0, -e / 2 + Ii * 2, Ii / 2), t;
}
const _f = (e) => {
  const t = e.getSize(new _());
  return Math.max(t.x, t.y, t.z) || 10;
}, uc = [0.8, 0.64];
function Dr(e, t, n) {
  const i = n.getCenter(new _()), r = _f(n);
  e.up.set(0, 0, 1), e.position.copy(i).add(new _(0.7, -0.75, 0.6)), e.lookAt(i), e.updateMatrixWorld();
  const o = Math.tan(e.fov * Math.PI / 180 / 2), s = new _().setFromMatrixColumn(e.matrixWorld, 0), a = new _().setFromMatrixColumn(e.matrixWorld, 1), l = new _().setFromMatrixColumn(e.matrixWorld, 2);
  let c = r / 2;
  const d = new _();
  for (let f = 0; f < 8; f++) {
    d.set(f & 1 ? n.max.x : n.min.x, f & 2 ? n.max.y : n.min.y, f & 4 ? n.max.z : n.min.z).sub(i);
    const h = d.dot(l);
    c = Math.max(
      c,
      h + Math.abs(d.dot(s)) / (o * e.aspect * uc[0]),
      h + Math.abs(d.dot(a)) / (o * uc[1])
    );
  }
  e.position.copy(i).addScaledVector(l, c), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function bw(e, t, n) {
  const r = Math.max(n[1], n[0] / e.aspect) / 2 / Math.tan(e.fov * Math.PI / 360) * 1.3;
  e.up.set(0, 0, 1), e.position.set(0, -r * 0.06, r), t.target.set(0, 0, 0), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Wf(e, t, n) {
  const i = _f(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Uf(e, t) {
  return e.updateMatrixWorld(), new zh().setFromProjectionMatrix(
    new Zi().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const vw = /^color-([0-9a-f]{6})-/, ww = /^piece-\d+-1$/, kw = /^hardware-(brass|steel|rubber|bulb)$/, ca = (e) => kw.test(e), Bt = (e) => e === "context" || ca(e);
function Hf(e) {
  const t = vw.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Nw = /^body-\d+-(\d+)$/, no = (e) => e.userData.color;
function Tw(e) {
  const t = e.filter(({ paint: s }) => !Bt(s)), n = /* @__PURE__ */ new Map(), i = ({ part: s, index: a }) => s || `#${a}`, r = t.flatMap(({ piece: s }) => s ?? []).sort((s, a) => s.index - a.index);
  for (const s of r) n.has(i(s)) || n.set(i(s), n.size);
  const o = t.some(({ paint: s }) => Hf(s) !== null);
  return e.map(({ paint: s, piece: a }) => {
    if (o || s === "text" || Bt(s)) return null;
    if (a) return n.size > 1 ? n.get(i(a)) % to.length : a.index % 2;
    const l = Nw.exec(s);
    return l ? Number(l[1]) % to.length : null;
  });
}
const Sw = 1.15, Cw = (e) => new ei().fromEdgesGeometry(new gr(e, mw)), Gf = (e) => e.getHSL({ h: 0, s: 0, l: 0 }, jh).l < 0.2, Mw = 0.42;
function io(e, t = Mw) {
  const n = new sn(e);
  return Gf(n) ? n.lerp(new sn(16777215), t / 3) : n.multiplyScalar(1 - t);
}
function Aw(e, t, n) {
  const i = [];
  e.traverse((l) => {
    l.isMesh && i.push(l);
  });
  const r = i.map((l) => {
    const [c, d, f] = (l.userData.name || l.name || l.parent?.name || "").split("@");
    return { paint: c, piece: f === void 0 ? void 0 : { part: d, index: Number(f) } };
  }), o = Tw(r), s = new ze(), a = /* @__PURE__ */ new Map();
  for (const [l, c] of i.entries()) {
    const { paint: d, piece: f } = r[l], h = c.geometry;
    h.attributes.normal || h.computeVertexNormals();
    const p = new eu({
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
    const m = new Re(h, p);
    for (const w of [].concat(c.material)) w.dispose();
    m.name = d, c.updateWorldMatrix(!0, !1), m.applyMatrix4(c.matrixWorld), f && (m.userData.piece = f), s.add(m);
    const y = (w) => {
      a.has(h) || a.set(h, Cw(h)), m.add(new Ct(a.get(h), new Pn({ color: w, linewidth: Sw, clippingPlanes: [t], toneMapped: !1 })));
    };
    if (ca(d)) {
      const w = d === "hardware-bulb", b = d === "hardware-brass" ? n.brass : d === "hardware-rubber" ? n.rubber : w ? n.bulb : n.steel;
      p.color.setHex(b), p.roughness = d === "hardware-rubber" ? 0.8 : 0.45, w ? (p.transparent = !0, p.opacity = 0.45, p.depthWrite = !1, p.emissive.setHex(n.bulb), p.emissiveIntensity = 0.4) : m.castShadow = m.receiveShadow = !0, y(io(b));
      const N = new Re(
        h,
        new He({ color: b, transparent: !0, opacity: 0.35, depthFunc: Ih, depthWrite: !1, clippingPlanes: [t], toneMapped: !1 })
      );
      N.renderOrder = 2, m.add(N);
    } else if (d === "context")
      p.color.setHex(n.context), p.transparent = !0, p.opacity = Pw, p.side = Rn;
    else {
      const w = o[l], b = Hf(d) ?? (d === "text" ? n.text : ww.test(d) ? n.pieceAlt : w !== null ? to[w] : n.part);
      m.userData.color = b, p.color.setHex(b), m.castShadow = m.receiveShadow = !0, c.userData.sculpted || y(io(b));
    }
  }
  return s;
}
const Pw = 0.9, Ew = 0.16;
function dc(e, t) {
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
const qf = (e, t) => wi(e).filter((n) => n.visible && n.userData.piece.index === t), Rw = 0.06, Vw = 0.25, $i = 1e-3;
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
const Iw = (e, t) => e.lo[0] < t.hi[0] - $i && t.lo[0] < e.hi[0] - $i && e.lo[1] < t.hi[1] - $i && t.lo[1] < e.hi[1] - $i, fc = (e) => (e.hi[0] - e.lo[0]) * (e.hi[1] - e.lo[1]);
function Kf(e, t, n = [0, 0, 1]) {
  const i = wi(e), r = new _(...n).normalize(), o = new _().crossVectors(r, Math.abs(r.z) < 0.9 ? new _(0, 0, 1) : new _(1, 0, 0)).normalize(), s = [o, new _().crossVectors(r, o), r], a = Fw(i, s), l = [...a.values()], c = [0, 1, 2].map((y) => Math.min(...l.map((w) => w.lo[y]))), d = [0, 1, 2].map((y) => Math.max(...l.map((w) => w.hi[y]))), f = Rw * Math.hypot(d[0] - c[0], d[1] - c[1], d[2] - c[2]), h = [...a].sort(
    ([y, w], [b, N]) => w.lo[2] - N.lo[2] || fc(N) - fc(w) || y - b
  ), p = /* @__PURE__ */ new Map();
  for (const [y, w] of h) {
    let b = 0;
    for (const [N, k] of p) {
      const S = a.get(N);
      Iw(w, S) && (b = Math.max(b, S.hi[2] + k + f - w.lo[2]));
    }
    p.set(y, b);
  }
  const m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
  for (const y of i) {
    const w = y.userData.piece.index, b = a.get(w), N = [0, 1].map((k) => ((b.lo[k] + b.hi[k]) / 2 - m[k]) * Vw);
    y.position.copy(s[0]).multiplyScalar(N[0]).addScaledVector(s[1], N[1]).addScaledVector(r, p.get(w)).multiplyScalar(t);
  }
  e.updateMatrixWorld(!0);
}
function hc(e, t, n, i) {
  const o = t.intersectObjects(ki(e).filter((s) => s.visible), !1).find((s) => !i || n.distanceToPoint(s.point) >= 0)?.object.userData.piece;
  return o?.part ? o : null;
}
const $w = 5592405, Ow = 0.75;
function Bw(e, t) {
  for (const n of wi(e)) {
    const i = !!t && n.userData.piece.part === t;
    n.material.emissive.setHex(i ? $w : 0);
    for (const r of n.children) r instanceof Ct && r.material.color.copy(io(no(n), i ? Ow : void 0));
  }
}
const ki = (e) => e.children.filter((t) => t.isMesh && !Bt(t.name) && t.name !== "target");
function zw(e, t = !1) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const n = new Mt();
  for (const a of e.children) a.name !== "target" && n.expandByObject(a);
  const i = new Mt();
  for (const a of ki(e)) i.expandByObject(a);
  i.isEmpty() && i.copy(n);
  const r = i.getCenter(new _()), o = new _(t ? 0 : -r.x, t ? 0 : -r.y, -i.min.z), s = e.parent ? e.parent.getWorldQuaternion(new ms()) : new ms();
  return e.position.copy(o).applyQuaternion(s.invert()), e.updateMatrixWorld(!0), n.translate(o);
}
function Yf(e) {
  const t = new Mt();
  for (const n of ki(e)) t.expandByObject(n);
  return t;
}
const pc = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: Oh
};
function jw(e, t) {
  const n = new He({
    ...pc,
    clippingPlanes: [t],
    side: $h,
    stencilFail: Rr,
    stencilZFail: Rr,
    stencilZPass: Rr
  }), i = new He({
    ...pc,
    clippingPlanes: [t],
    side: Bh,
    stencilFail: Vr,
    stencilZFail: Vr,
    stencilZPass: Vr
  });
  return [n, i].map((r) => new Re(e.geometry, r));
}
function _w(e, t, n, i) {
  const r = new Vn();
  r.setAttribute("position", new Fn(new Float32Array(e), 3));
  const o = new He({
    color: jf(t, i),
    transparent: !0,
    opacity: hw[t],
    side: Rn,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n],
    toneMapped: !1
  });
  return new Re(r, o);
}
function Ww(e, t, n) {
  const i = new Vn();
  i.setAttribute("position", new Fn(new Float32Array(e), 3));
  const r = new Jn(
    new gr(i, 1),
    new $t({ color: n.accent, depthTest: !1, clippingPlanes: [t], toneMapped: !1 })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function Uw(e, t, n, i, r) {
  const o = [];
  for (let f = 0; f + 5 < e.length; f += 3) o.push(...e.slice(f, f + 6));
  const s = new Vn();
  s.setAttribute("position", new Fn(new Float32Array(o), 3));
  const a = new ze(), l = new Jn(s, new $t({ color: r.sharp, clippingPlanes: [i], toneMapped: !1 })), c = new Jn(
    s,
    new $t({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i], toneMapped: !1 })
  );
  c.renderOrder = 997;
  const d = new Re(new xr(1, 12, 8), new He({ color: r.sharp, depthTest: !1, depthWrite: !1, toneMapped: !1 }));
  return d.position.set(t[0], t[1], t[2]), d.scale.setScalar(n * 0.8), d.renderOrder = 999, a.add(l, c, d), a;
}
function Hw(e, t, n, i) {
  const r = new ze();
  if (e.length === 0) return r;
  const o = new xr(1, 12, 8), s = new He({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 });
  for (const a of e) {
    const l = new Re(o, s);
    l.position.set(a[0], a[1], a[2]), l.scale.setScalar(t * 0.85), l.renderOrder = 999, r.add(l);
  }
  if (e.length >= 2) {
    const [a, l] = e, c = new Vn();
    c.setAttribute("position", new Fn(new Float32Array([...a, ...l]), 3));
    const d = new Jn(
      c,
      new $t({ color: i.sharp, depthTest: !1, depthWrite: !1, clippingPlanes: [n], toneMapped: !1 })
    );
    d.renderOrder = 998, r.add(d);
  }
  return r;
}
function Gw(e, t, n, i) {
  const r = new He({ color: jf(t, i), depthTest: !1, depthWrite: !1, toneMapped: !1 }), o = new Re(new xr(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const qw = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function Le(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), qw(n.material));
  });
}
const Kw = ["x", "y", "z"], Yw = 0.25;
function Xf(e, t) {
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
    if (!o.isMesh || Bt(o.name) || o.name === "target") continue;
    const { attributes: s, index: a } = o.geometry, l = a?.count ?? s.position.count;
    for (let c = 0; c < l; c += 3) {
      const d = (h) => a ? a.getX(c + h) : c + h;
      i.setFromAttributeAndIndices(s.position, d(0), d(1), d(2));
      const f = [i.a, i.b, i.c];
      if (!f.some((h) => Math.abs(h.getComponent(t.axis) - t.center[t.axis]) > 1e-3) && !(i.getNormal(r).getComponent(t.axis) * t.sign < 0.999))
        for (const h of f) n.push(h.x, h.y, h.z);
    }
  }
  return n.length ? new Vn().setAttribute("position", new Fn(new Float32Array(n), 3)) : null;
}
function Qw(e, t, n) {
  const i = [], r = [], o = { label: "", rotate: [0, 0, 0], inner: null, repeat: [] };
  if (n && e.outline) {
    const l = Xf(n, e.outline);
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
  const s = new ze().add(
    Js({ shapes: i, motion: null }, !1, Yw),
    Js({ shapes: r, motion: null }, !0)
  ), a = { transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 };
  for (const { face: l, by: c } of e.sides ?? []) {
    const d = Xw(t, l);
    if (!d) continue;
    const f = new Re(d, new He({ color: 5088255, opacity: 0.45, side: Rn, ...a })), h = new Ct(
      new ei().fromEdgesGeometry(new gr(d)),
      new Pn({ color: 9226495, linewidth: 1.5, ...a })
    );
    f.renderOrder = 3, h.renderOrder = 4;
    for (const p of [f, h]) p.position.setComponent(l.axis, c * l.travel);
    s.add(f, h);
  }
  return s;
}
const mc = 2.25;
class Zw {
  constructor() {
    this.mask = new Wh(1, 1, { samples: 4 }), this.flat = new He({ color: 16777215 }), this.pieces = new gs(), this.screen = new gs(), this.eye = new Uh(-1, 1, 1, -1, 0, 1), this.ink = new tu({
      transparent: !0,
      depthTest: !1,
      depthWrite: !1,
      uniforms: { mask: { value: this.mask.texture }, reach: { value: new Ot() }, color: { value: new sn() } },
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
    }), this.screen.add(new Re(new yr(2, 2), this.ink));
  }
  /** Over a frame that has just been drawn. */
  draw(t, n, i, r) {
    if (!i.length) return;
    const o = t.getDrawingBufferSize(new Ot());
    this.mask.setSize(o.x, o.y), this.ink.uniforms.reach.value.set(mc * t.getPixelRatio() / o.x, mc * t.getPixelRatio() / o.y), this.ink.uniforms.color.value.set(r), this.pieces.clear();
    for (const s of i) {
      const a = new Re(s.geometry, this.flat);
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
    this.scene = t, this.lamp = new Hh(16777215, e2), this.ground = new Re(
      new yr(1, 1),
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
    this.ground.material.color.setHex(En() ? 0 : 2046556), this.ground.material.opacity = En() ? 0.6 : 0.24;
  }
  dispose() {
    this.room?.dispose(), this.lamp.dispose(), this.ground.geometry.dispose(), this.ground.material.dispose();
  }
}
const gc = { x: new _(1, 0, 0), y: new _(0, 1, 0), z: new _(0, 0, 1) }, i2 = 0.07, r2 = 0.32, xc = 2e-3;
function s2(e, t, n) {
  const i = new sn(e), r = Gf(i), o = new Re(
    new yr(1, 1),
    new tu({
      side: Rn,
      uniforms: {
        base: { value: i },
        // Darker lines, or lighter ones on a material too dark to show them.
        line: { value: i.clone().lerp(new sn(r ? 16777215 : 0), r ? 0.22 : 0.5) },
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
      stencilFail: Fr,
      stencilZFail: Fr,
      stencilZPass: Fr
    })
  );
  return o.renderOrder = t, o.onAfterRender = (s) => s.clearStencil(), o;
}
class o2 {
  constructor(t) {
    this.plane = t, this.group = new ze(), this.on = !1, this.away = new nu(), this.caps = [], this.drawn = [], this.frame = new Ct(new ei(), new Pn({ color: 6582399, linewidth: 1.25, toneMapped: !1 })), this.side = 0, this.axis = "z", this.box = null, this.at = 0, this.group.visible = !1, this.frame.frustumCulled = !1, this.group.add(this.frame);
  }
  /** Make the drawing for these meshes, one color at a time, so two bodies that touch stay two. */
  attach(t) {
    this.detach();
    const n = /* @__PURE__ */ new Map();
    for (const s of t) n.set(no(s), [...n.get(no(s)) ?? [], s]);
    const i = { transparent: !0, depthWrite: !1, clippingPlanes: [this.away], toneMapped: !1 };
    let r = 1, o = 1;
    for (const [s, a] of n) {
      for (const c of a) {
        for (const f of jw(c, this.plane)) this.follow(f, c, r);
        this.follow(new Re(c.geometry, new He({ color: s, opacity: i2, ...i })), c, 3);
        const d = c.children.find((f) => f instanceof Ct);
        d && this.follow(new Ct(d.geometry, new Pn({ color: d.material.color, linewidth: 1, opacity: r2, ...i })), c, 3);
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
    (!this.on || this.axis !== r) && (this.side = i.position[r] >= o + s / 2 ? 1 : -1), this.on = !0, this.axis = r, this.box = n, this.at = o + s * Math.min(1 - xc, Math.max(xc, t.t));
    const a = t.flip ? -this.side : this.side;
    this.plane.normal.copy(gc[r]).multiplyScalar(-a), this.plane.constant = a * this.at, this.away.copy(this.plane).negate(), this.group.visible = !0;
    for (const { of: f, mesh: h } of this.drawn) h.visible = f.visible;
    const l = n.getSize(new _()).length(), c = n.getCenter(new _());
    for (const f of this.caps)
      f.scale.set(l, l, 1), f.material.uniforms.pitch.value = l / 110, this.plane.projectPoint(c, f.position), f.lookAt(f.position.clone().sub(this.plane.normal));
    const d = this.corners();
    this.frame.geometry.dispose(), this.frame.geometry = new ei().setPositions(d.flatMap((f, h) => [...f.toArray(), ...d[(h + 1) % 4].toArray()]));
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
    const l = o(a.p.clone().addScaledVector(gc[this.axis], r / 100)), [c, d] = [l.x - a.at.x, l.y - a.at.y], f = Math.hypot(c, d);
    return f * 100 < 60 ? { x: a.at.x, y: a.at.y, dir: [0, -1], perPx: 1 / 300 } : { x: a.at.x, y: a.at.y, dir: [c / f, d / f], perPx: 0.01 / f };
  }
  dispose() {
    this.detach(), this.frame.geometry.dispose(), this.frame.material.dispose();
  }
}
function a2({ ref: e, section: t, onSection: n, spot: i }) {
  const r = L(null), o = () => {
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
const Qf = (e) => 2 * Math.tan(e.fov * Math.PI / 360) * Math.min(1, e.aspect);
function l2(e, t, n, i) {
  const r = t.worldToLocal(i.clone()), o = t.worldToLocal(n.position.clone()).sub(r), s = o.length() * Qf(n);
  return { name: e, at: r.toArray(), from: o.normalize().toArray(), across: s };
}
function c2(e, t, n) {
  const i = new _(...e.at), r = new _(...e.from).normalize();
  return Math.hypot(r.x, r.y) < 1e-6 && (r.y = -1e-6), { position: t.localToWorld(i.clone().addScaledVector(r, e.across / Qf(n))), target: t.localToWorld(i) };
}
const Zf = 1e6, yc = 10, u2 = 42, d2 = 4e3, f2 = Math.PI / 12, bc = 1.8, h2 = 2, vc = 0.9, p2 = 320, Ni = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Lr(e, t) {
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
const wc = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, kc = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function m2(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((p) => requestAnimationFrame(() => p())), o = n.unschedule ?? ((p) => cancelAnimationFrame(p)), s = t ? wc(t) : [], a = e ? wc(e) : [];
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
    f = !1, kc(s), n.onDone();
  };
  return d = r(h), () => {
    f && (f = !1, d && o(d), kc(s));
  };
}
const g2 = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), x2 = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function ua(e, t, n) {
  if (!e.controls) return !1;
  const i = new _().fromArray(t.position), r = new _().fromArray(t.target);
  if (!Wf(i, r, n)) return !1;
  e.controls.stopMotion(), e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new _()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Uf(e.camera, n);
}
function Jf(e, t) {
  return !e.controls || !Wf(e.camera.position, e.controls.target, t) ? !1 : Uf(e.camera, t);
}
function Yt(e, t) {
  e.plate && (e.scene.remove(e.plate), Le(e.plate), e.plate = null);
  const n = e.floorGrid ? t ?? y2(e) : null;
  e.plateSize = n, n && (e.plate = gw(n, e.pitch), e.keptClear && e.plate.add(xw(e.keptClear)), e.scene.add(e.plate));
}
function y2(e) {
  if (!e.part && !e.sketch) return null;
  const t = (e.part ? new Mt().setFromObject(e.part) : eo(e.sketch)).getSize(new _()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function as(e, t, n) {
  e.explode = e.part && e.pieces ? t : 0, e.part && Kf(e.part, e.explode, n), e.previewing = !1, e.marks.visible = e.explode === 0 && !e.hiding, On(e), eh(e);
}
function Nc(e, t) {
  !e.part || e.explode || !t && !e.previewing || (Yv(e.part, t), e.previewing = !!t && t.track.positions[t.frame] !== t.track.at, e.marks.visible = !e.previewing && !e.hiding, On(e), e.render());
}
const b2 = 1.1;
function pr(e) {
  if (!e.controls || !e.eased.added && !e.eased.shift.lengthSq()) return;
  const t = e.controls.target, n = e.camera.position.clone().sub(t), i = n.length();
  t.sub(e.eased.shift), e.camera.position.copy(t).addScaledVector(n.normalize(), Math.max(i - e.eased.added, e.size / 100)), e.eased = { shift: new _(), added: 0 };
}
function eh(e) {
  if (!e.controls || !e.part) return e.render();
  if (e.quiet = !0, pr(e), e.explode) {
    const t = Yf(e.part), n = t.getCenter(new _()).sub(e.box.getCenter(new _())), i = e.camera.fov * Math.PI / 180 / 2, r = Math.min(i, Math.atan(Math.tan(i) * e.camera.aspect)), o = (c) => c.getBoundingSphere(new ep()).radius / Math.sin(r) * b2, s = e.camera.position.clone().sub(e.controls.target), a = s.length(), l = Math.max(0, o(t) - Math.max(a, o(e.box)));
    e.controls.target.add(n), e.camera.position.copy(e.controls.target).addScaledVector(s.normalize(), a + l), e.eased = { shift: n, added: l };
  }
  e.controls.update(), e.quiet = !1, e.render();
}
function th(e) {
  e.controls && (e.keptClear && e.plateSize ? bw(e.camera, e.controls, e.plateSize) : Dr(e.camera, e.controls, e.box));
}
function Tc(e, t) {
  if (!e.part) return;
  pr(e), e.explode && Kf(e.part, 0), e.box = zw(e.part, !!e.keptClear), e.size = e.box.getSize(new _()).length(), e.quiet = !0, (e.framed ? Jf(e, e.box) : t && ua(e, t, e.box)) || th(e), e.quiet = !1, e.framed = !0;
}
function Sc(e) {
  !e.controls || e.part || e.sketch || (e.quiet = !0, Dr(e.camera, e.controls, new Mt(new _(-50, -50, 0), new _(50, 50, 50))), e.quiet = !1, e.framed = !1);
}
function v2(e, t) {
  if (!e.sketch) return;
  if (e.part) {
    e.sketch.position.copy(e.part.position), On(e);
    return;
  }
  e.sketch.position.set(0, 0, 0);
  const n = eo(e.sketch), i = n.getCenter(new _());
  if (e.sketch.position.set(-i.x, -i.y, -n.min.z), e.box = eo(e.sketch), e.size = e.box.getSize(new _()).length(), !e.controls) return;
  const r = { position: e.camera.position.clone(), target: e.controls.target.clone() }, o = !e.framed;
  e.quiet = !0;
  const s = e.framed ? Jf(e, e.box) : t ? ua(e, t, e.box) : !1;
  s || Dr(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0, o && !s && nh(e, r);
}
function ls(e, t, n) {
  e.sketch = t ? Js(t, !!e.part) : null, e.sketch && e.root.add(e.sketch), v2(e, n);
}
function _n(e, t) {
  e.change && (e.root.remove(e.change), Le(e.change)), e.change = t && e.part ? Qw(t, e.part, e.localBox) : null, e.changeBox = e.change && e.localBox ? Xf(e.localBox, t?.outline) : null, !(!e.change || !e.part) && (e.change.position.copy(e.part.position), e.root.add(e.change), On(e));
}
function w2(e) {
  const { left: t, top: n, width: i, height: r } = e.free;
  !i || !r || (e.camera.setViewOffset(i, r, -t, -n, e.lastW, e.lastH), e.controls && (e.controls.panSpeed = e.lastH / r));
}
function k2(e, t, n, i) {
  e.freeRaf && cancelAnimationFrame(e.freeRaf), e.freeRaf = 0;
  const r = { ...e.free }, o = (l) => {
    const c = (d) => r[d] + (t[d] - r[d]) * l;
    e.free = { left: c("left"), top: c("top"), width: c("width"), height: c("height") }, w2(e), !n && e.part && e.framed && e.controls && !e.explode && (e.quiet = !0, th(e), e.quiet = !1), e.render();
  };
  if (i || Ni()) return o(1);
  const s = performance.now(), a = () => {
    e.freeRaf = 0;
    const l = Math.min(1, (performance.now() - s) / (Q.settle * 1e3));
    o(Lr(l, de.out)), l < 1 && (e.freeRaf = requestAnimationFrame(a));
  };
  e.freeRaf = requestAnimationFrame(a);
}
const Cc = (e, t) => {
  const { x: n, y: i, z: r } = e.clone().sub(t);
  return { turn: Math.atan2(i, n), tilt: Math.atan2(r, Math.hypot(n, i)), away: Math.hypot(n, i, r) };
};
function nh(e, t, n) {
  const i = e.controls;
  if (!i || Ni()) return n?.();
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const r = { position: e.camera.position.clone(), target: i.target.clone() }, o = Cc(t.position, t.target), s = Cc(r.position, r.target), a = Ir.euclideanModulo(s.turn - o.turn + Math.PI, 2 * Math.PI) - Math.PI, l = performance.now();
  e.quiet = !0;
  const c = () => {
    e.nudgeRaf = 0;
    const d = Math.min(1, (performance.now() - l) / (Q.arrive * 1e3)), f = Lr(d, de.out);
    if (i.target.lerpVectors(t.target, r.target, f), d >= 1) e.camera.position.copy(r.position);
    else {
      const h = o.turn + a * f, p = Ir.lerp(o.tilt, s.tilt, f), m = new _(Math.cos(h) * Math.cos(p), Math.sin(h) * Math.cos(p), Math.sin(p));
      e.camera.position.copy(i.target).addScaledVector(m, Ir.lerp(o.away, s.away, f));
    }
    i.update(), d >= 1 && (e.quiet = !1), e.render(!0), d < 1 ? e.nudgeRaf = requestAnimationFrame(c) : n?.();
  };
  c();
}
function cs(e, t, n, i) {
  if (i || Ni()) {
    if (!t) return;
    e.root.remove(t), Le(t);
    return;
  }
  const r = t ?? new ze();
  e.fading = {
    group: r,
    cancel: m2(t, n, {
      seconds: Q.settle,
      render: e.render,
      onDone: () => {
        e.fading = null, e.root.remove(r), Le(r), e.render();
      }
    })
  };
}
function Oi(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), Le(t.group));
}
function N2(e) {
  const t = e.controls;
  if (!t || Ni()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = new _(0, 0, 1), o = performance.now(), s = Q.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, f2 * Lr(l, de.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function ro(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), Le(e.purge), e.purge = null);
}
function T2(e) {
  if (!e.plate || !e.plateSize || Ni()) return !1;
  const [t, n] = e.plateSize, i = yw(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Lr(a / bc, de.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - bc - h2;
    if (r.opacity = c <= 0 ? vc : vc * (1 - Math.min(1, c / Q.settle)), e.render(), c < Q.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    ro(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Mc(e, t, n) {
  !t || n.current || (n.current = T2(e));
}
function mn(e, t) {
  t && e.part ? (e.cut.attached || (e.part.updateMatrixWorld(!0), e.cut.attach(ki(e.part))), e.cut.apply(t, Yf(e.part), e.camera)) : e.cut.park(Zf), e.render();
}
function us(e, { holes: t, activeSize: n, glbUrl: i }) {
  if (!(!n && !e.rims.children.length)) {
    if (Le(e.rims), e.rims.clear(), e.part && e.loadedUrl === i && n && !e.explode) {
      e.rims.position.copy(e.part.position);
      for (const r of t ?? [])
        r.param === n && e.rims.add(...ow(r, e.plane, e.size));
    }
    e.render();
  }
}
function Wn(e, t, n, i, r) {
  for (const a of e.marks.children) Le(a);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const o = e.part.position, s = Math.max(0.6, e.size / 90);
  t.forEach((a, l) => {
    if (a.face && a.face.length) {
      const d = _w(a.face, a.severity, e.plane, We);
      d.position.copy(o), d.userData.finding = l, l === n && (d.material.opacity = pw, d.add(Ww(a.face, e.plane, We))), e.marks.add(d), e.glows.push(d);
    }
    if (!a.where) return;
    const c = Gw(
      [a.where[0] + o.x, a.where[1] + o.y, a.where[2] + o.z],
      a.severity,
      s,
      We
    );
    e.marks.add(c);
  });
  for (const a of i ?? []) {
    const l = Uw(a.line, a.at, s, e.plane, We);
    l.position.copy(o), e.marks.add(l);
  }
  if (r && r.length > 0) {
    const a = Hw(r, s, e.plane, We);
    a.position.copy(o), e.marks.add(a);
  }
  e.render();
}
function Ac(e, t) {
  for (const n of e?.children ?? []) {
    const i = n.name.split("-").at(-1);
    n.visible = t === "changes" ? i !== "before" && i !== "after" : i === t;
  }
}
function Pc(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function On(e) {
  for (const n of [e.sketch, e.change]) n && (n.visible = e.explode === 0 && !e.previewing);
  const t = e.hardware && e.explode === 0 && !e.previewing && !e.hiding;
  for (const n of e.part?.children ?? []) ca(n.name) && (n.visible = t);
}
function Ec(e, t, n) {
  Lw(t, n), e.hiding = n.length > 0, e.marks.visible = !e.hiding && e.explode === 0 && !e.previewing, On(e);
}
function S2(e) {
  const t = new Mt();
  for (const n of e.children) {
    if (!n.isMesh || Bt(n.name) || n.name === "target") continue;
    const i = n.geometry;
    i.boundingBox || i.computeBoundingBox(), i.boundingBox && t.union(i.boundingBox);
  }
  return t.isEmpty() ? null : t;
}
const C2 = 10;
function da(e, t, n, i, r) {
  for (const [o, s, a] of e) {
    const l = t + i + 8 - o, c = n + r + 8 - s, d = a + 8 - n;
    if (l <= 0 || c <= 0 || d <= 0) continue;
    const f = Math.min(l, c, d);
    f === l ? t -= l : n += f === c ? -c : d;
  }
  return [t, n];
}
function M2(e, t, n, i, r, o) {
  const s = { x: 0, y: 1, z: 2 }[n], a = [0, 1, 2].filter((S) => S !== s), l = t.min.toArray(), c = t.max.toArray(), d = (S) => {
    const A = e.localToWorld(new _(S[0], S[1], S[2])).project(i);
    return { x: (A.x + 1) / 2 * r, y: (1 - A.y) / 2 * o, z: A.z, world: e.localToWorld(new _(S[0], S[1], S[2])) };
  }, f = d([(l[0] + c[0]) / 2, (l[1] + c[1]) / 2, (l[2] + c[2]) / 2]);
  let h = null;
  for (const S of [l, c])
    for (const A of [l, c]) {
      const P = (O) => {
        const q = [0, 0, 0];
        return q[s] = O[s], q[a[0]] = S[a[0]], q[a[1]] = A[a[1]], q;
      }, C = d(P(l)), T = d(P(c)), D = d(P(l.map((O, q) => (O + c[q]) / 2)));
      if (D.z > 1) continue;
      const v = n === "z" ? D.x : A === l ? -D.world.distanceTo(i.position) : -1 / 0;
      (!h || v > h.score) && (h = { a: C, b: T, mid: D, score: v });
    }
  if (!h) return null;
  const p = c[s] - l[s];
  let m = h.b.x - h.a.x, y = h.b.y - h.a.y;
  const w = Math.hypot(m, y);
  if (!p || w < 1) return null;
  m /= w, y /= w, (m < -0.2 || Math.abs(m) <= 0.2 && y > 0) && (m = -m, y = -y);
  let b = h.mid.x - f.x, N = h.mid.y - f.y;
  const k = Math.hypot(b, N) || 1;
  return b /= k, N /= k, {
    edge: [h.mid.x, h.mid.y],
    out: [b, N],
    dir: [m, y],
    pxPerMm: w / p
  };
}
const Bi = 14, A2 = 800;
function Dc(e, t, n) {
  if (!n || t === void 0 || !e.part) return;
  e.camera.updateMatrixWorld();
  let [i, r, o, s] = [1 / 0, -1 / 0, 1 / 0, -1 / 0];
  const a = new _();
  for (const m of qf(e.part, t)) {
    const y = m.geometry.getAttribute("position");
    for (let w = 0; w < y.count; w += Math.ceil(y.count / A2))
      m.localToWorld(a.fromBufferAttribute(y, w)).project(e.camera), i = Math.min(i, (a.x + 1) / 2 * e.lastW), r = Math.max(r, (a.x + 1) / 2 * e.lastW), o = Math.min(o, (1 - a.y) / 2 * e.lastH), s = Math.max(s, (1 - a.y) / 2 * e.lastH);
  }
  if (i > r) return void (n.style.visibility = "hidden");
  const { free: l } = e, c = (m, y, w) => Math.max(y, Math.min(m, w)), d = l.left + l.width - n.offsetWidth, f = r + Bi <= d ? r + Bi : i - Bi - n.offsetWidth >= l.left ? i - Bi - n.offsetWidth : d, h = c((o + s - n.offsetHeight) / 2, l.top, l.top + l.height - n.offsetHeight);
  n.style.visibility = "visible";
  const p = da(e.covers, c(f, l.left, d), h, n.offsetWidth, n.offsetHeight);
  n.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`;
}
function P2(e) {
  const t = new Mt();
  for (const n of e.part?.children ?? []) n.visible && n.name !== "target" && t.expandByObject(n);
  return t;
}
function E2(e, t) {
  if (!t) return;
  const n = e.cut.handle(e.camera, e.lastW, e.lastH);
  if (t.style.visibility = n ? "visible" : "hidden", !n) return;
  const { left: i, top: r, width: o, height: s } = e.free, [a, l] = [t.offsetWidth, t.offsetHeight], c = da(e.covers, Math.max(i, Math.min(n.x - a / 2, i + o - a)), Math.max(r, Math.min(n.y - l / 2, r + s - l)), a, l);
  t.style.transform = `translate(${c[0]}px, ${c[1]}px) rotate(${Math.atan2(n.dir[1], n.dir[0])}rad)`;
}
function g3(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, measure: a, bed: l, up: c, section: d, camera: f, settleKey: h, purge: p, explode: m, className: y } = e, [w, b] = V(!1), N = w || !!e.gridfinity, k = L(null), S = L(null), A = L(null), P = L(!1), C = L(null), T = L(null), D = L(null), v = L(e);
  v.current = e;
  const O = L(!1), q = L([]), z = L([]), ee = L(null), W = L(null), ce = L(null), [Z, B] = V(null), $ = L([]), G = be(() => fw(e.sketch), [e.sketch?.id]), ue = L(G);
  ue.current = G;
  const Pe = e.anchors ?? [], nt = e.sizes ?? [], Ze = [...Pe.map((x) => `${x.key}@${x.point.join(",")}`), ...nt.map((x) => `${x.key}@${x.axis}`)].join("|");
  tt(() => {
    e.anchors?.length && A.current?.place();
  }, [e.anchors]), j(() => {
    A.current?.render();
  }, [Ze]), j(() => {
    const x = S.current;
    if (!x) return;
    const E = new gs();
    E.background = new sn(hr().stage);
    const F = new Qh(45, 1, 0.1, 1e4);
    F.up.set(0, 0, 1);
    const J = new ze(), se = new ze();
    J.add(se), E.add(J);
    const oe = new nu(new _(0, 0, -1), Zf), ne = new o2(oe);
    E.add(ne.group);
    const we = new n2(E), M = {
      renderer: null,
      scene: E,
      camera: F,
      controls: null,
      plane: oe,
      studio: we,
      cut: ne,
      shade: !0,
      root: J,
      rims: new ze(),
      marks: se,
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
      pitch: yc,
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
      box: new Mt(),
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
    A.current = M, x.__nurbViewer = M;
    const Ie = document.createElement("canvas");
    Ie.addEventListener("webglcontextrestored", (ye) => {
      M.renderer?.getContext().isContextLost() ? ye.stopImmediatePropagation() : M.render();
    });
    try {
      M.renderer = new Zh({ canvas: Ie, antialias: !0, stencil: !0 });
    } catch {
      x.setAttribute("data-nogl", "");
    }
    const Fe = M.renderer?.domElement ?? null;
    let Ut;
    if (M.renderer && Fe) {
      M.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), M.renderer.localClippingEnabled = !0, Fe.className = "block h-full w-full";
      const { renderer: ye } = M;
      we.furnish(ye), Fe.addEventListener("webglcontextrestored", () => {
        we.furnish(ye), M.render();
      }), x.appendChild(Fe), M.controls = new Zv(F, Fe), Ut = Qv(Fe, M.controls, () => {
        C.current = T.current = null;
      });
    }
    const Ft = () => {
      if (M.raf = 0, !M.renderer || !M.controls) return;
      const ye = M.controls.update();
      ye || M.controls.stopMotion(), M.shade && (M.shade = !1, we.cast(M.renderer, P2(M))), M.renderer.render(E, F);
      const ke = v.current.piece;
      ke && M.part && M.loaded === M.generation && (M.outline ??= new Zw(), M.outline.draw(M.renderer, F, qf(M.part, ke.index), En() ? 15593974 : 1185825)), k.current && nw(k.current, F), M.place(), ye && M.render(!0);
    };
    M.place = () => {
      const ye = x.getBoundingClientRect();
      M.covers = (v.current.covers ?? []).flatMap(({ current: Ne }) => {
        const rt = Ne?.getBoundingClientRect();
        return rt?.width ? [[rt.left - ye.left, rt.top - ye.top, rt.bottom - ye.top]] : [];
      });
      const ke = M.part?.children.find((Ne) => Ne.isMesh && !Bt(Ne.name));
      for (const [Ne, rt] of (v.current.anchors ?? []).entries()) {
        const ae = q.current[Ne];
        if (!ae) continue;
        const ge = ke ? ke.localToWorld(new _(...rt.point)).project(F) : null;
        if (!ge || ge.z > 1 || M.explode || M.loaded !== M.generation) {
          ae.style.visibility = "hidden";
          continue;
        }
        const st = (ge.x + 1) / 2 * M.lastW, ht = M.free.left + M.free.width, _e = st > ht - p2;
        ae.toggleAttribute("data-flip", _e), ae.style.visibility = "visible";
        const Be = (1 - ge.y) / 2 * M.lastH;
        if (rt.keepVisible) {
          const kt = st - (_e ? ae.offsetWidth : 0), Ht = Math.max(M.free.left + 10, Math.min(kt, ht - ae.offsetWidth - 10)), dn = M.free.top + M.free.height, fn = Be + ae.offsetHeight + 24 < dn, hn = kt === Ht ? 0 : fn ? 20 : -ae.offsetHeight - 10, Mi = Math.max(M.free.top + 12, Math.min(Be + hn, dn - ae.offsetHeight - 10));
          ae.style.setProperty("--pin-x", `${kt - Ht}px`), ae.style.setProperty("--pin-y", `${Be - Mi}px`), ae.style.transform = `translate(${Ht}px, ${Mi}px)`;
        } else
          ae.style.transform = `translate(${st}px, ${Be}px)${_e ? " translateX(-100%)" : ""}`;
      }
      for (const [Ne, rt] of (v.current.sizes ?? []).entries()) {
        const ae = z.current[Ne];
        if (!ae) continue;
        const ge = !ke || !M.localBox || M.explode ? null : M2(ke, M.changeBox ?? M.localBox, rt.axis, F, M.lastW, M.lastH);
        if (!ge || ge.edge[0] < 0 || ge.edge[0] > M.lastW || ge.edge[1] < 0 || ge.edge[1] > M.lastH) {
          ae.style.visibility = "hidden";
          continue;
        }
        ae.style.visibility = "visible", ae.dataset.dx = String(ge.dir[0]), ae.dataset.dy = String(ge.dir[1]), ae.dataset.pxMm = String(ge.pxPerMm);
        const [st, ht] = ge.out, _e = ae.offsetWidth / 2, Be = ae.offsetHeight / 2, kt = C2 + Math.min(st ? _e / Math.abs(st) : 1 / 0, ht ? Be / Math.abs(ht) : 1 / 0), Ht = ge.edge[0] + st * kt - _e, dn = ge.edge[1] + ht * kt - Be, { left: fn, top: hn, width: Mi, height: Sh } = M.free, ba = da(M.covers, Math.max(fn + 4, Math.min(Ht, fn + Mi - 2 * _e - 4)), Math.max(hn + 4, Math.min(dn, hn + Sh - 2 * Be - 4)), 2 * _e, 2 * Be);
        ae.style.transform = `translate(${ba[0]}px, ${ba[1]}px)`;
      }
      Dc(M, v.current.piece?.index, W.current), E2(M, ce.current);
      const ft = [];
      for (const [Ne, rt] of ue.current.entries()) {
        const ae = $.current[Ne];
        if (!ae) continue;
        const ge = M.sketch?.visible ? M.sketch.localToWorld(rt.point.clone()).project(F) : null, [st, ht] = [ae.offsetWidth, ae.offsetHeight], _e = ge ? (ge.x + 1) / 2 * M.lastW - st / 2 : 0, Be = ge ? (1 - ge.y) / 2 * M.lastH - ht / 2 : 0, kt = !!ge && ge.z <= 1 && ft.every(([Ht, dn, fn, hn]) => _e > fn || _e + st < Ht || Be > hn || Be + ht < dn);
        ae.style.visibility = kt ? "visible" : "hidden", kt && (ae.style.transform = `translate(${_e}px, ${Be}px)`, ft.push([_e - 4, Be - 4, _e + st + 4, Be + ht + 4]));
      }
    }, M.render = (ye) => {
      ye || (M.shade = !0), !(!M.renderer || M.raf) && (M.raf = requestAnimationFrame(Ft));
    };
    const it = (ye, ke) => {
      const ft = Math.floor(ye), Ne = Math.floor(ke);
      !ft || !Ne || ft === M.lastW && Ne === M.lastH || (M.lastW = ft, M.lastH = Ne, M.renderer?.setSize(ft, Ne, !1), qe(!0));
    }, qe = (ye) => {
      const ke = v.current.free?.current?.getBoundingClientRect(), ft = x.getBoundingClientRect(), Ne = ke?.width && ke.height ? { left: ke.left - ft.left, top: ke.top - ft.top, width: ke.width, height: ke.height } : { left: 0, top: 0, width: M.lastW, height: M.lastH };
      ke && (x.style.setProperty("--free-left", `${Ne.left}px`), x.style.setProperty("--free-bottom", `${M.lastH - Ne.top - Ne.height}px`)), k2(M, Ne, !!v.current.camera || M.touched || !!M.nudgeRaf, ye || !M.free.width);
    }, dt = new ResizeObserver((ye) => {
      const ke = ye[ye.length - 1].contentRect;
      it(ke.width, ke.height);
    });
    dt.observe(x), it(x.clientWidth, x.clientHeight);
    const De = v.current.free?.current, wt = De ? new ResizeObserver(() => {
      x.clientWidth === M.lastW && x.clientHeight === M.lastH && qe(!1);
    }) : null;
    De && wt?.observe(De);
    const zn = M.report = () => {
      M.camTimer = null, M.controls && v.current.onCamera?.({
        position: M.camera.position.toArray(),
        target: M.controls.target.toArray()
      });
    }, un = () => {
      M.render(!0), !(M.quiet || !M.part && !M.sketch) && (M.touched = !0, B(null), M.camTimer && clearTimeout(M.camTimer), M.camTimer = setTimeout(zn, 250));
    };
    M.controls?.addEventListener("change", un);
    const Si = () => {
      M.nudgeRaf && (cancelAnimationFrame(M.nudgeRaf), M.nudgeRaf = 0, M.quiet = !1);
    };
    M.controls?.addEventListener("start", Si);
    const Ci = new MutationObserver(() => {
      E.background = new sn(hr().stage), M.plateSize && Yt(M, M.plateSize), M.sketch && dw(M.sketch), we.tint(), M.render();
    });
    return Ci.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      Ci.disconnect(), dt.disconnect(), wt?.disconnect(), M.freeRaf && cancelAnimationFrame(M.freeRaf), M.outline?.dispose(), M.raf && cancelAnimationFrame(M.raf), M.nudgeRaf && cancelAnimationFrame(M.nudgeRaf), M.camTimer && (clearTimeout(M.camTimer), zn()), M.generation++, M.targetGeneration++, Le(M.rims), M.controls?.removeEventListener("change", un), M.controls?.removeEventListener("start", Si), Ut?.(), M.controls?.dispose(), ne.dispose(), we.dispose(), ro(M);
      for (const ye of se.children) Le(ye);
      Oi(M), M.part && Le(M.part), M.sketch && Le(M.sketch), M.change && Le(M.change), M.ghost && (M.ghost.geometry.dispose(), M.ghost.material.dispose()), M.plate && Le(M.plate), M.renderer?.setAnimationLoop(null), M.renderer?.forceContextLoss(), M.renderer?.dispose(), Fe?.remove(), delete x.__nurbViewer, A.current = null;
    };
  }, []), j(() => {
    const x = A.current;
    if (!x || !x.controls) return;
    const E = ++x.generation;
    Oi(x);
    const F = () => {
      x.part && (x.root.remove(x.part), x.ghost && x.part.remove(x.ghost), Le(x.part), x.part = null, x.localBox = null);
    };
    if (!t && !e.comparison) {
      F(), _n(x, null), he(x, null), x.pieces = 0, v.current.onPieces?.([]), Yt(x, v.current.bed), Sc(x), x.cut.detach(), Wn(x, [], null, null), mn(x, v.current.section);
      return;
    }
    const J = new wa();
    (e.comparison ? J.parseAsync(Uint8Array.from(atob(e.comparison.glb), (oe) => oe.charCodeAt(0)).buffer, "") : J.loadAsync(t)).then((oe) => {
      if (E !== x.generation) {
        Le(oe.scene);
        return;
      }
      const ne = Aw(oe.scene, x.plane, We);
      if (x.loaded = E, x.loadedUrl = t ?? void 0, !ne.children.length) {
        F(), Le(ne), x.cut.detach(), Wn(x, [], null, null), mn(x, v.current.section);
        return;
      }
      const we = x.part;
      we && x.ghost && we.remove(x.ghost), x.ghost && ne.add(x.ghost), Pc(ne, v.current.scenery ?? !0), v.current.comparison && Ac(ne, v.current.comparison.layer), x.hardware = v.current.hardware ?? !0, v.current.seeThrough && dc(ne, !0), x.root.add(ne, x.rims), x.part = ne, x.localBox = S2(ne), _n(x, null), he(x, null);
      const M = Dw(ne);
      x.pieces = M.length, Ec(x, ne, v.current.hiddenPieces ?? []), Tc(x, v.current.camera), as(x, v.current.explode ?? 0, v.current.up), Nc(x, v.current.playback), v.current.onPieces?.(M), Yt(x, v.current.bed), Mc(x, v.current.purge, O), D.current = v.current.camera ?? null, _n(x, v.current.change), x.cut.detach(), mn(x, v.current.section), us(x, v.current), Wn(x, v.current.findings ?? [], v.current.highlight, v.current.sharpEdges, v.current.measure);
      const Ie = x.sketch;
      ls(x, v.current.sketch, null);
      const Fe = we && Ie ? new ze().add(we, Ie) : we ?? Ie;
      Fe && (x.root.add(Fe), cs(x, Fe, ne, !!v.current.instantSwap)), x.render();
    }).catch((oe) => {
      if (E !== x.generation) return;
      _n(x, v.current.change), v.current.comparison?.failed();
      const ne = x.sketch;
      ls(x, v.current.sketch, null), cs(x, ne, x.sketch, !0), x.render(), console.warn(`ViewerIsland: could not load ${t}`, oe);
    });
  }, [t, e.comparison?.glb]), j(() => {
    const x = A.current;
    !x || !e.comparison || (Ac(x.part, e.comparison.layer), x.render());
  }, [e.comparison?.layer]), j(() => {
    const x = A.current;
    if (!x) return;
    const { sketch: E } = v.current;
    if (t && x.loaded !== x.generation || !E && !x.sketch) return;
    Oi(x);
    const F = x.sketch;
    ls(x, E, v.current.camera), x.part || Yt(x, v.current.bed), cs(x, F, x.sketch, !1), x.render();
  }, [e.sketch?.id]);
  const ve = JSON.stringify(e.change ?? null);
  j(() => {
    const x = A.current;
    !x || t && x.loaded !== x.generation || !e.change && !x.change || (_n(x, e.change), x.render());
  }, [ve]);
  const Je = (i ?? [0, 0, 0]).join(",");
  j(() => {
    const x = A.current;
    if (!x || !x.controls) return;
    const E = ++x.targetGeneration;
    if (x.ghost && (x.ghost.parent?.remove(x.ghost), x.ghost.geometry.dispose(), x.ghost.material.dispose(), x.ghost = null), !n) {
      x.render();
      return;
    }
    new wa().loadAsync(n).then((F) => {
      if (E !== x.targetGeneration) {
        Le(F.scene);
        return;
      }
      const J = x2(F.scene);
      if (!J) return;
      J.attributes.normal || J.computeVertexNormals();
      const se = new Re(
        J,
        new eu({
          color: We.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Rn,
          clippingPlanes: [x.plane]
        })
      );
      se.name = "target";
      const oe = Je.split(",").map(Number);
      se.position.set(oe[0], oe[1], oe[2]), x.ghost = se, x.part?.add(se), x.render();
    }).catch(() => {
    });
  }, [n, Je]), tt(() => {
    const x = A.current;
    x && us(x, v.current);
  }, [t, e.holes, e.activeSize]), tt(() => {
    C.current = T.current = null, S.current && (S.current.style.cursor = "");
  }, [t, !!e.playback]), tt(() => {
    const x = A.current;
    x && Nc(x, x.loadedUrl === t ? e.playback : void 0);
  }, [e.playback, t]), j(() => {
    const x = A.current;
    !x || x.loaded !== x.generation || Wn(x, r ?? [], o, s, a);
  }, [r, o, s, a]), j(() => {
    const x = A.current;
    x && (Pc(x.part, e.scenery ?? !0), x.render());
  }, [e.scenery]), j(() => {
    const x = A.current;
    x && (x.hardware = e.hardware ?? !0, On(x), x.render());
  }, [e.hardware]), j(() => {
    const x = A.current;
    x && (x.floorGrid = e.floorGrid ?? !0, x.keptClear = e.keptClear, x.floorGrid || ro(x), Yt(x, l), Sc(x), x.render());
  }, [l?.[0], l?.[1], !l, e.floorGrid, JSON.stringify(e.keptClear)]);
  const Ee = !!e.seeThrough;
  j(() => {
    const x = A.current;
    x?.part && (Oi(x), dc(x.part, Ee), x.render());
  }, [Ee]);
  const ut = L(h);
  j(() => {
    const x = A.current, E = ut.current;
    ut.current = h, !(!x || h === void 0 || h === E) && N2(x);
  }, [h]), j(() => {
    const x = A.current;
    x && Mc(x, p, O);
  }, [p, l?.[0], l?.[1]]), j(() => {
    let x = null;
    const E = () => {
      b(!0), x && clearTimeout(x), x = setTimeout(() => b(!1), d2);
    };
    return window.addEventListener("nurb:gridfinity", E), () => {
      window.removeEventListener("nurb:gridfinity", E), x && clearTimeout(x);
    };
  }, []), j(() => {
    const x = A.current;
    x && (x.pitch = N ? u2 : yc, Yt(x, v.current.bed), x.render());
  }, [N]);
  const Wt = (c ?? [0, 0, 1]).join(",");
  j(() => {
    const x = A.current;
    if (!x) return;
    const E = new _(...Wt.split(",").map(Number)).normalize();
    x.root.quaternion.setFromUnitVectors(E, new _(0, 0, 1)), x.root.updateMatrixWorld(!0), x.part && (Tc(x, v.current.camera), as(x, x.explode, v.current.up), Yt(x, v.current.bed), mn(x, v.current.section), us(x, v.current), Wn(x, v.current.findings ?? [], v.current.highlight, v.current.sharpEdges, v.current.measure)), x.render();
  }, [Wt]), j(() => {
    const x = A.current;
    x && as(x, m ?? 0, v.current.up);
  }, [m]), j(() => {
    const x = A.current;
    x && mn(x, d);
  }, [d]);
  const Vt = (e.hiddenPieces ?? []).join(",");
  j(() => {
    const x = A.current;
    x?.part && (Ec(x, x.part, v.current.hiddenPieces ?? []), mn(x, v.current.section));
  }, [Vt]), tt(() => {
    const x = A.current;
    x && (Dc(x, e.piece?.index, W.current), x.render());
  }, [e.piece]);
  const vt = !!e.onPick;
  j(() => {
    const x = A.current;
    x && vt && he(x, null);
  }, [vt]), j(() => {
    const x = A.current;
    if (!x || !(x.part || x.sketch) || !f || g2(f, D.current)) return;
    D.current = f, x.nudgeRaf && cancelAnimationFrame(x.nudgeRaf), x.nudgeRaf = 0, x.quiet = !0;
    const E = ua(x, f, x.box);
    x.quiet = !1, E && x.render();
  }, [f]);
  function et(x) {
    const E = A.current;
    if (!(!E?.controls || !(E.part || E.sketch))) {
      if (E.nudgeRaf && cancelAnimationFrame(E.nudgeRaf), E.nudgeRaf = 0, E.quiet = !1, E.controls.stopMotion(), pr(E), x === "home")
        Dr(E.camera, E.controls, E.box);
      else {
        const F = E.camera.position.distanceTo(E.controls.target);
        E.box.getCenter(E.controls.target), E.camera.position.fromArray(x), x[0] === 0 && x[1] === 0 && (E.camera.position.y = -1e-6), E.camera.position.setLength(F).add(E.controls.target), E.controls.update();
      }
      eh(E);
    }
  }
  function R(x) {
    const E = A.current;
    if (!E?.controls || !E.part) return;
    const F = { position: E.camera.position.clone(), target: E.controls.target.clone() };
    E.controls.stopMotion(), pr(E);
    const { position: J, target: se } = c2(x, E.part, E.camera);
    E.quiet = !0, E.camera.position.copy(J), E.controls.target.copy(se), E.controls.update(), E.quiet = !1, E.touched = !0, nh(E, F, () => {
      B(x.name), E.report();
    }), E.render(!0);
  }
  const Y = (x, E) => {
    const F = S.current?.getBoundingClientRect();
    if (!F?.width || !F.height) return null;
    const J = new Jh();
    return J.setFromCamera(
      new Ot((x.clientX - F.left) / F.width * 2 - 1, -((x.clientY - F.top) / F.height) * 2 + 1),
      E.camera
    ), J;
  };
  function re(x, E) {
    const F = v.current.playback;
    if (!F || !E || !x.part || x.loadedUrl !== t || x.loaded !== x.generation) return;
    const J = E.intersectObjects(x.part.children.filter((ne) => ne.visible && ne.isMesh), !1).find((ne) => !x.cut.on || x.plane.distanceToPoint(ne.point) >= 0), se = J?.object.userData.piece;
    if (!J || !se) return;
    const oe = F.tracks.findIndex((ne) => ne.pieces.includes(se.index));
    if (oe >= 0) return { index: oe, piece: se, point: J.point };
  }
  const he = (x, E, F) => {
    const J = ee.current, se = S.current?.getBoundingClientRect();
    J && se && E && F ? (J.textContent = te(E), J.style.transform = `translate(${F.clientX - se.left + 14}px, ${F.clientY - se.top + 14}px)`, J.style.visibility = "visible") : J && (J.style.visibility = "hidden"), S.current && (S.current.style.cursor = E ? "pointer" : ""), !(E === x.lit || !x.part) && (x.lit = E, Bw(x.part, E), x.render());
  };
  return /* @__PURE__ */ g(
    "div",
    {
      ref: S,
      className: I("relative block h-full w-full", e.onPick && "cursor-crosshair", y),
      onMouseDown: (x) => {
        P.current && x.preventDefault();
      },
      onPointerDown: (x) => {
        P.current = !1;
        const E = A.current, F = v.current.playback;
        if (C.current = null, T.current = x.isPrimary === !1 || E?.controls?.enabled === !1 ? null : [x.clientX, x.clientY], !T.current || !F || !E?.part || x.target !== E.renderer?.domElement || x.button !== 0 || x.shiftKey || x.ctrlKey || x.metaKey) return;
        const J = re(E, Y(x, E));
        if (!J) return;
        E.controls?.stopMotion();
        const se = F.tracks[J.index], { width: oe, height: ne } = x.currentTarget.getBoundingClientRect();
        C.current = {
          id: x.pointerId,
          origin: new Ot(x.clientX, x.clientY),
          index: J.index,
          active: !1,
          start: se === F.track ? F.frame : se.positions.indexOf(se.at),
          path: Xv(se, J.piece.index, J.point, E.part, E.camera, oe, ne)
        };
      },
      onLostPointerCapture: () => {
        C.current = null;
      },
      onPointerCancel: () => {
        C.current = T.current = null;
      },
      onPointerMove: (x) => {
        const E = A.current, F = C.current, { onPiece: J, onPick: se, playback: oe } = v.current;
        if (F && oe && F.id === x.pointerId) {
          const M = new Ot(x.clientX, x.clientY).sub(F.origin);
          if (!F.active) {
            if (M.length() <= 5) return x.stopPropagation();
            if (T.current = null, E && he(E, null), Math.abs(M.cross(F.path)) > Math.abs(M.dot(F.path))) {
              C.current = null;
              return;
            }
            F.active = !0, x.currentTarget.style.cursor = "grabbing";
          }
          x.stopPropagation();
          const Ie = oe.tracks[F.index], Fe = Ie.positions.length - 1, Ut = Math.round(M.dot(F.path) / F.path.lengthSq() * Fe);
          oe.seek(Ie, Math.max(0, Math.min(Fe, F.start + Ut)), !0);
          return;
        }
        if (!E?.part || !E.pieces || !J && !oe || se || x.buttons) return;
        const ne = Y(x, E), we = re(E, ne);
        we ? (he(E, we.piece.part || null, x), x.currentTarget.style.cursor = "grab", ee.current && we.piece.part && (ee.current.textContent = `${te(we.piece.part)} · Drag to move`)) : he(E, ne && J && hc(E.part, ne, E.plane, E.cut.on)?.part || null, x);
      },
      onPointerLeave: () => {
        const x = A.current;
        x && he(x, null);
      },
      onPointerUp: (x) => {
        C.current && (x.currentTarget.style.cursor = ""), C.current = null;
        const E = T.current;
        T.current = null;
        const F = A.current, { onHighlight: J, onPick: se, onPiece: oe, holes: ne, faces: we, onFeature: M } = v.current;
        if (!E || !F || !J && !se && !oe && !M || Math.hypot(x.clientX - E[0], x.clientY - E[1]) > 5) return;
        const Ie = Y(x, F);
        if (!Ie) return;
        if (se) {
          if (x.button !== 0 || F.loaded !== F.generation) return;
          const Ft = (F.part?.children ?? []).filter((De) => De.isMesh && De.visible), it = (De) => !F.cut.on || F.plane.distanceToPoint(De.point) >= 0, qe = Ie.intersectObjects(Ft.filter((De) => !Bt(De.name)), !1).find(it), dt = qe ?? Ie.intersectObjects(Ft.filter((De) => De.name === "context"), !1).find(it);
          if (dt?.face) {
            const De = dt.object.worldToLocal(dt.point.clone()), wt = dt.face.normal;
            se({ point: [De.x, De.y, De.z], normal: [wt.x, wt.y, wt.z], on: qe ? "part" : "object" });
          }
          return;
        }
        const Fe = F.marks.visible ? Ie.intersectObjects(F.glows, !1).find((Ft) => !F.cut.on || F.plane.distanceToPoint(Ft.point) >= 0) : void 0;
        if (Fe) {
          J?.(Fe.object.userData.finding);
          return;
        }
        const Ut = oe && F.part ? hc(F.part, Ie, F.plane, F.cut.on) : null;
        if (Ut && oe) {
          he(F, null), oe(Ut);
          return;
        }
        if (oe?.(null), M && (ne?.length || we?.length) && F.part && F.loadedUrl === t && F.loaded === F.generation && !F.explode && x.button === 0) {
          const Ft = F.part.children.filter((qe) => qe.isMesh && qe.visible), it = Ie.intersectObjects(Ft, !1).find((qe) => !F.cut.on || F.plane.distanceToPoint(qe.point) >= 0);
          if (it?.face && !Bt(it.object.name)) {
            const qe = it.object.worldToLocal(it.point.clone()), dt = it.face.normal, De = aw(ne ?? [], qe, dt, F.size), wt = we?.filter(({ axis: un, center: Si, sign: Ci }) => Ci * dt.getComponent(un) > 0.999 && Math.abs(qe.getComponent(un) - Si[un]) < 1e-3), zn = De ?? (wt?.length === 1 ? wt[0] : null);
            if (zn) {
              P.current = x.pointerType === "touch", M(zn);
              return;
            }
          }
        }
        M?.(null), J?.(null);
      },
      children: [
        Pe.map((x, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (F) => {
              q.current[E] = F;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (F) => F.stopPropagation(),
            onPointerUp: (F) => F.stopPropagation(),
            children: x.node
          },
          x.key
        )),
        nt.map((x, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (F) => {
              z.current[E] = F;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (F) => {
              P.current = !1, F.stopPropagation();
            },
            onPointerUp: (F) => F.stopPropagation(),
            onWheel: (F) => S.current?.querySelector("canvas")?.dispatchEvent(new WheelEvent("wheel", F.nativeEvent)),
            children: x.node
          },
          x.key
        )),
        e.piece ? /* @__PURE__ */ u(
          "div",
          {
            ref: W,
            className: "pointer-events-none absolute top-0 left-0 z-20 *:pointer-events-auto",
            onPointerDown: (x) => x.stopPropagation(),
            onPointerUp: (x) => x.stopPropagation(),
            onPointerMove: (x) => x.stopPropagation(),
            children: e.piece.node
          }
        ) : null,
        G.map(({ text: x }, E) => /* @__PURE__ */ u(
          "div",
          {
            ref: (F) => {
              $.current[E] = F;
            },
            className: "pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-panel-edge bg-ground px-[7px] py-[2px] text-[12px] leading-4 font-medium whitespace-nowrap text-ink",
            style: { visibility: "hidden" },
            children: x
          },
          x
        )),
        d && e.onSection ? /* @__PURE__ */ u(
          a2,
          {
            ref: ce,
            section: d,
            onSection: e.onSection,
            spot: () => {
              const x = A.current;
              return x ? x.cut.handle(x.camera, x.lastW, x.lastH) : null;
            }
          }
        ) : null,
        /* @__PURE__ */ u(
          "div",
          {
            ref: ee,
            className: "text-caption pointer-events-none absolute top-0 left-0 z-10 rounded-[3px] border border-line bg-ground px-2 py-1 text-ink",
            style: { visibility: "hidden" }
          }
        ),
        /* @__PURE__ */ g(
          "div",
          {
            className: I("pointer-events-none absolute z-20 flex flex-col items-center gap-1", e.free ? "bottom-(--free-bottom) left-(--free-left)" : "bottom-4 left-2"),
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
                  snap: et,
                  views: e.views,
                  at: Z,
                  onView: R,
                  onSave: e.onSaveView && t ? async (x) => {
                    const E = A.current;
                    !E?.controls || !E.part || (await e.onSaveView?.(l2(x, E.part, E.camera, E.controls.target)), B(x));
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
const D2 = de.out, L2 = { duration: Q.settle, ease: D2 }, R2 = { duration: 0 };
function V2({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = V("idle"), r = L("idle"), o = L(0), s = L(null), a = L(!0), l = L(e);
  l.current = e;
  const c = fe(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), d = fe(() => {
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
  return j(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: d, pending: n === "pending" };
}
function F2({ still: e }) {
  return /* @__PURE__ */ g(
    X.svg,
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
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Lc({ d: e, extra: t }) {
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
function I2({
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
  const c = me(), { status: d, run: f, pending: h } = V2({ action: r, resetAfter: o }), p = c ? R2 : L2, m = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(F2, { still: c === !0 || d !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Lc, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Lc, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], y = m.find((w) => w.key === d) ?? m[0];
  return /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u(
      pe,
      {
        variant: s,
        disabled: a,
        "aria-label": y.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (zt("press"), f());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: m.map((w) => /* @__PURE__ */ g(
          X.span,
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
function Un(e) {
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
  const a = be(() => o.map((w) => typeof w == "number" ? { value: w } : w), [o]), l = s ?? (i - n) * 0.045, c = L(t);
  c.current = t;
  const d = be(() => a.findIndex((w) => Un(w.value) === Un(e)), [a, e]), f = L(d);
  f.current = d;
  const h = L(!1), p = fe(
    (w) => {
      let b = -1, N = l;
      for (let k = 0; k < a.length; k += 1) {
        const S = Math.abs(w - a[k].value);
        S <= N && (N = S, b = k);
      }
      return b >= 0 ? a[b].value : n + Math.round((w - n) / r) * r;
    },
    [l, a, n, r]
  ), m = fe(
    (w) => {
      const b = Number(w.target.value);
      if (!Number.isFinite(b)) return;
      const N = h.current;
      h.current = !1;
      const k = Un(Math.min(i, Math.max(n, N ? b : p(b)))), S = a.findIndex((A) => Un(A.value) === k);
      S >= 0 && S !== f.current && zt("tick"), k !== Un(e) && c.current(k);
    },
    [a, i, n, p, e]
  ), y = fe((w) => {
    (w.key.startsWith("Arrow") || w.key === "PageUp" || w.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: m, onKeyDown: y, activeDetent: d, detents: a, activeLabel: a[d]?.label };
}
function O2({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: I("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: I(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
const B2 = 9, ds = /* @__PURE__ */ new Set();
function ih(e) {
  return `"nurb ${e.replace(/["\\]/g, "")}"`;
}
function rh(e, t) {
  return t?.kind === "installed" ? { fontFamily: `"${e.replace(/["\\]/g, "")}"`, fontWeight: t.weight } : { fontFamily: ih(e) };
}
function z2({ name: e, font: t, className: n, children: i }) {
  const r = L(null), [o, s] = V(t?.kind !== "installed" || typeof IntersectionObserver > "u");
  return j(() => {
    if (o || !r.current) return;
    const a = new IntersectionObserver((l) => {
      l.some((c) => c.isIntersecting) && s(!0);
    });
    return a.observe(r.current), () => a.disconnect();
  }, [o]), /* @__PURE__ */ u("span", { ref: r, className: n, style: o ? rh(e, t) : void 0, children: i });
}
function j2(e) {
  if (!(typeof FontFace > "u" || typeof document > "u" || !document.fonts))
    for (const t of e)
      !t.url || ds.has(t.name) || (ds.add(t.name), fetch(t.url).then((n) => {
        if (!n.ok) throw new Error(`${t.url} answered ${n.status}`);
        return n.arrayBuffer();
      }).then((n) => new FontFace(ih(t.name).slice(1, -1), n).load()).then((n) => document.fonts.add(n)).catch(() => ds.delete(t.name)));
}
function _2({
  id: e,
  options: t,
  fonts: n,
  value: i,
  sample: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, c] = V(null), [d, f] = V(""), h = L(null), p = L(null), m = be(() => n.filter((T) => t.includes(T.name) || T.kind === "installed"), [n, t]), y = be(() => [...new Set(m.map((T) => T.kind))], [m]), w = m.length >= B2 && y.length > 1, b = d.trim().toLowerCase(), N = m.filter((T) => (!w || !l || T.kind === l) && (!b || T.name.toLowerCase().includes(b))), k = n.find((T) => T.name === i), S = n.length > 0 && !k;
  j(() => j2(m), [m]), j(() => {
    if (!s) return;
    h.current?.scrollIntoView?.({ block: "nearest" }), p.current?.querySelector('[aria-selected="true"]')?.focus({ preventScroll: !0 });
    const T = (D) => {
      h.current?.contains(D.target) || a(!1);
    };
    return document.addEventListener("pointerdown", T), () => document.removeEventListener("pointerdown", T);
  }, [s]);
  const A = (T) => r.trim() || T, P = (T) => {
    T.error || (o(T.name), a(!1), h.current?.querySelector("button")?.focus());
  }, C = (T) => {
    const D = [...p.current?.querySelectorAll('[role="option"]') ?? []], v = D.indexOf(document.activeElement);
    if (T.key === "ArrowDown" || T.key === "ArrowUp") {
      T.preventDefault();
      const O = T.key === "ArrowDown" ? Math.min(v + 1, D.length - 1) : Math.max(v - 1, 0);
      D[O]?.focus();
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
        className: I(
          "flex w-full items-center gap-2 rounded-control border bg-raised px-2 py-1 text-left outline-none transition-colors focus-visible:border-accent",
          s ? "border-accent" : "border-line hover:border-ink-soft"
        ),
        children: [
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-lg leading-7 text-ink", style: rh(S ? "Standard" : i, k), children: A(i) }),
          /* @__PURE__ */ u("span", { className: "max-w-[60%] shrink-0 truncate text-xs text-muted", children: S ? `Not installed: ${i}` : i }),
          /* @__PURE__ */ u(H, { name: s ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ]
      }
    ),
    s ? /* @__PURE__ */ g("div", { className: "flex flex-col overflow-hidden rounded-control border border-line bg-ground", onKeyDown: C, children: [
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
      w ? /* @__PURE__ */ u("div", { role: "group", "aria-label": "Kind of lettering", className: "flex flex-wrap gap-0.5 border-b border-line-soft p-1.5", children: [null, ...y].map((T) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          "aria-pressed": l === T,
          onClick: () => c(T),
          className: I(
            "rounded-control px-2 py-0.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            l === T ? "bg-ink font-medium text-ground" : "text-ink-soft hover:bg-raised hover:text-ink"
          ),
          children: T ? T[0].toUpperCase() + T.slice(1) : "All"
        },
        T ?? "all"
      )) }) : null,
      /* @__PURE__ */ g("div", { ref: p, role: "listbox", "aria-labelledby": `${e}-label`, className: "flex max-h-72 flex-col overflow-y-auto p-1", children: [
        N.length === 0 ? /* @__PURE__ */ u("p", { className: "px-2 py-3 text-sm text-muted", children: "No font is called that." }) : null,
        N.map((T, D) => {
          const v = T.name === i, O = T.kind === "installed" && N[D - 1]?.kind !== "installed" && D > 0;
          return /* @__PURE__ */ g("div", { role: "presentation", className: "flex flex-col", children: [
            O ? /* @__PURE__ */ u("p", { role: "presentation", className: "border-t border-line-soft px-2 pb-1 pt-2.5 text-xs text-muted", children: "Installed on this computer" }) : null,
            /* @__PURE__ */ g(
              "div",
              {
                role: "option",
                "aria-selected": v,
                "aria-disabled": T.error ? !0 : void 0,
                tabIndex: -1,
                onClick: () => P(T),
                onKeyDown: (q) => {
                  (q.key === "Enter" || q.key === " ") && (q.preventDefault(), P(T));
                },
                className: I(
                  "flex items-center gap-2 rounded-control px-2 py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  T.error ? "cursor-default" : "cursor-pointer",
                  v ? "bg-raised" : !T.error && "hover:bg-raised"
                ),
                children: [
                  /* @__PURE__ */ g("span", { className: "flex min-w-0 flex-1 flex-col", children: [
                    /* @__PURE__ */ u(z2, { name: T.name, font: T, className: I("truncate text-xl leading-8", T.error ? "text-muted" : "text-ink"), children: A(T.name) }),
                    /* @__PURE__ */ u("span", { className: I("text-xs leading-4", v ? "font-medium text-ink-soft" : "text-muted"), children: T.error ? `${T.name} · can't be used: ${T.error}` : T.name })
                  ] }),
                  /* @__PURE__ */ u("span", { className: "flex w-3.5 shrink-0 justify-center text-accent", children: v ? /* @__PURE__ */ u(H, { name: "check" }) : null })
                ]
              }
            )
          ] }, T.name);
        })
      ] })
    ] }) : null
  ] });
}
const sh = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", fa = 12;
function W2(e) {
  const t = e.replace(/\n/g, "/").split("/").map((i) => i.replace(/ /g, "")).filter(Boolean);
  if (t.length === 0 || t.some((i) => i.length !== t[0].length)) return null;
  const n = t.map((i) => [...i]);
  return n.flat().some((i) => !sh.includes(i)) ? null : Ti(n).every((i) => H2(i).every(([r, o]) => n[o][r] === i.name)) ? n : null;
}
const U2 = (e) => e.map((t) => t.join("")).join("/");
function Ti(e) {
  const t = /* @__PURE__ */ new Map();
  return e.forEach(
    (n, i) => n.forEach((r, o) => {
      const s = t.get(r);
      t.set(r, s ? { c0: Math.min(s.c0, o), r0: Math.min(s.r0, i), c1: Math.max(s.c1, o), r1: Math.max(s.r1, i) } : { c0: o, r0: i, c1: o, r1: i });
    })
  ), [...t].map(([n, i]) => ({ name: n, col: i.c0, row: i.r0, cols: i.c1 - i.c0 + 1, rows: i.r1 - i.r0 + 1 }));
}
function H2(e) {
  const t = [];
  for (let n = e.row; n < e.row + e.rows; n++) for (let i = e.col; i < e.col + e.cols; i++) t.push([i, n]);
  return t;
}
function oh(e, t) {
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
function G2(e, t) {
  return Ti(e).filter((n) => n.col >= t.c0 && n.col + n.cols - 1 <= t.c1 && n.row >= t.r0 && n.row + n.rows - 1 <= t.r1);
}
function q2(e, t) {
  const n = oh(e, t), i = e[n.r0][n.c0];
  return e.map((r, o) => r.map((s, a) => o >= n.r0 && o <= n.r1 && a >= n.c0 && a <= n.c1 ? i : s));
}
function ha(e, t) {
  const n = new Set(e.flat()), i = [...sh].filter((r) => !n.has(r));
  return i.length >= t ? i.slice(0, t) : null;
}
function K2(e, t) {
  const n = Ti(e).find((o) => o.name === t);
  if (!n) return e;
  const i = ha(e, n.cols * n.rows - 1);
  if (!i) return null;
  let r = 0;
  return e.map(
    (o, s) => o.map((a, l) => a === t && !(s === n.row && l === n.col) ? i[r++] : a)
  );
}
function Y2(e, t) {
  const n = e[0].length;
  if (t < 1 || t > fa) return null;
  if (t <= n) return e.map((o) => o.slice(0, t));
  const i = ha(e, (t - n) * e.length);
  if (!i) return null;
  let r = 0;
  return e.map((o) => [...o, ...Array.from({ length: t - n }, () => i[r++])]);
}
function X2(e, t) {
  const n = e.length;
  if (t < 1 || t > fa) return null;
  if (t <= n) return e.slice(0, t);
  const i = ha(e, (t - n) * e[0].length);
  if (!i) return null;
  let r = 0;
  return [...e, ...Array.from({ length: t - n }, () => e[0].map(() => i[r++]))];
}
const Q2 = 256, Z2 = 220, pt = 4;
function J2({
  param: e,
  value: t,
  dirty: n,
  reset: i,
  footprint: r,
  sizes: o,
  onValue: s
}) {
  const a = be(() => W2(t), [t]), [l, c] = V(null), d = L(null), f = L(null);
  if (j(() => c(null), [t]), !a)
    return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4", children: [
      /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: te(e.name) }),
      /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-ink-soft", children: "This layout cannot be drawn. Ask in the chat to fix it, or reset it." }),
      i
    ] });
  const h = a[0].length, p = a.length, [m, y] = r && r[0] > 0 && r[1] > 0 ? r : [h, p], w = Math.min(Q2 / m, Z2 / y), b = Math.round(m * w), N = Math.round(y * w), k = (b - pt) / h, S = (N - pt) / p, A = Ti(a), P = l ? oh(a, l) : null, C = P ? G2(a, P) : [], T = C.length > 1, D = C.length === 1 && C[0].cols * C[0].rows > 1 ? C[0] : null, v = ($) => C.some((G) => G.name === $), O = ($) => {
    const G = o?.[$];
    return G ? `${Math.round(G[0])} × ${Math.round(G[1])}` : null;
  }, q = C.length === 1 ? O(C[0].name) : null, z = ($) => {
    if (!$) return;
    c(null);
    const G = U2($);
    G !== t && s(G);
  }, ee = ($) => {
    const G = f.current.getBoundingClientRect(), ue = Math.min(h - 1, Math.max(0, Math.floor(($.clientX - G.left - pt / 2) / k))), Pe = Math.min(p - 1, Math.max(0, Math.floor(($.clientY - G.top - pt / 2) / S)));
    return { col: ue, row: Pe };
  }, W = ($) => {
    if ($.button !== 0) return;
    const G = ee($), ue = $.shiftKey && l ? { col: l.c0, row: l.r0 } : G;
    d.current = ue, c({ c0: ue.col, r0: ue.row, c1: G.col, r1: G.row }), $.currentTarget.setPointerCapture?.($.pointerId);
  }, ce = ($) => {
    if (!d.current || !$.buttons) return;
    const G = ee($);
    c({ c0: d.current.col, r0: d.current.row, c1: G.col, r1: G.row });
  }, Z = () => {
    d.current = null;
  }, B = ($, G, ue) => /* @__PURE__ */ g("div", { className: "flex flex-1 items-center justify-between rounded-control border border-line px-1 py-0.5 text-sm text-ink-soft", children: [
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `Fewer ${$}`,
        disabled: G <= 1,
        onClick: () => z(ue(G - 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "−"
      }
    ),
    /* @__PURE__ */ g("span", { className: "tabular-nums", children: [
      G,
      " ",
      $
    ] }),
    /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-label": `More ${$}`,
        disabled: G >= fa,
        onClick: () => z(ue(G + 1)),
        className: "size-6 rounded-control text-muted hover:bg-raised disabled:opacity-40",
        children: "+"
      }
    )
  ] });
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-4", role: "group", "aria-label": `${te(e.name)}: ${A.length} compartments`, children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u("span", { title: e.description, className: I("text-caption min-w-0 truncate", n ? "font-medium text-ink" : "text-muted"), children: te(e.name) }),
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
          onPointerDown: W,
          onPointerMove: ce,
          onPointerUp: Z,
          onPointerCancel: Z,
          onKeyDown: ($) => {
            $.key === "Escape" && c(null);
          },
          className: "relative touch-none select-none rounded-[6px] border-[1.5px] border-line bg-surface",
          style: { width: b + 3, height: N + 3 },
          children: A.map(($) => {
            const G = $.cols * k - pt, ue = $.rows * S - pt, Pe = O($.name), nt = Pe && G >= Pe.length * 6 + 8 && ue >= 18;
            return /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                "aria-pressed": v($.name),
                "aria-label": Pe ? `Compartment ${Pe} mm` : `Compartment ${$.cols} by ${$.rows} ${$.cols * $.rows === 1 ? "cell" : "cells"}`,
                onKeyDown: (Ze) => {
                  if (Ze.key !== "Enter" && Ze.key !== " ") return;
                  Ze.preventDefault();
                  const ve = { c0: $.col, r0: $.row, c1: $.col + $.cols - 1, r1: $.row + $.rows - 1 };
                  c(Ze.shiftKey && l ? { c0: Math.min(l.c0, ve.c0), r0: Math.min(l.r0, ve.r0), c1: Math.max(l.c1, ve.c1), r1: Math.max(l.r1, ve.r1) } : ve);
                },
                className: I(
                  "absolute flex items-center justify-center rounded-[3px] text-[11px] leading-3 tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
                  v($.name) ? "border-[1.5px] border-accent bg-accent-wash text-ink" : "bg-raised text-muted hover:bg-line"
                ),
                style: {
                  left: pt / 2 + $.col * k + pt / 2,
                  top: pt / 2 + $.row * S + pt / 2,
                  width: G,
                  height: ue
                },
                children: nt ? Pe : null
              },
              $.name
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
          onClick: () => P && z(q2(a, P)),
          className: I(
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
          disabled: !D,
          onClick: () => D && z(K2(a, D.name)),
          className: I(
            "flex-1 rounded-control py-1.5 text-sm transition-colors",
            D ? "bg-ink font-medium text-ground hover:bg-ink-soft" : "border border-line text-muted"
          ),
          children: "Split"
        }
      )
    ] }),
    /* @__PURE__ */ g("div", { className: "flex gap-1.5", children: [
      B("across", h, ($) => Y2(a, $)),
      B("deep", p, ($) => X2(a, $))
    ] }),
    q ? /* @__PURE__ */ g("p", { className: "text-xs leading-4 text-muted tabular-nums", children: [
      q,
      " mm inside"
    ] }) : null,
    P ? null : /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: "Drag across compartments to pick them. Sizes are inside, in mm." })
  ] });
}
const ah = de.out, lh = 2.5, zi = 20, ek = 10;
function tk({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = V(0), [o, s] = V("idle"), a = L("idle"), l = L(!1), c = L(0), d = L(0), f = L(0), h = L(null), p = L(e);
  p.current = e;
  const m = fe((k) => {
    a.current = k, s(k);
  }, []), y = fe(() => {
    cancelAnimationFrame(f.current), f.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), m("idle");
  }, [m]), w = fe(
    (k) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = k ?? null, l.current = !0, m("holding"), zt("press"), f.current)) return;
      d.current = performance.now();
      const S = (A) => {
        const P = Math.max(0, Math.min(64, A - d.current));
        if (d.current = A, c.current += l.current ? P : -P * lh, c.current >= t) {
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
  ), b = fe(() => {
    a.current === "holding" && (l.current = !1, h.current = null, m("releasing"));
  }, [m]);
  return j(() => {
    const k = () => b(), S = () => {
      document.hidden && b();
    };
    return window.addEventListener("blur", k), document.addEventListener("visibilitychange", S), () => {
      window.removeEventListener("blur", k), document.removeEventListener("visibilitychange", S), cancelAnimationFrame(f.current), f.current = 0;
    };
  }, [b]), { bind: {
    onPointerDown: (k) => {
      k.pointerType === "mouse" && k.button !== 0 || (k.currentTarget.setPointerCapture?.(k.pointerId), w({ x: k.clientX, y: k.clientY }));
    },
    onPointerMove: (k) => {
      const S = h.current;
      a.current !== "holding" || !S || Math.hypot(k.clientX - S.x, k.clientY - S.y) > ek && b();
    },
    onPointerUp: b,
    onPointerCancel: b,
    onPointerLeave: b,
    onKeyDown: (k) => {
      if (k.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (k.preventDefault(), y());
        return;
      }
      k.repeat || (k.key === " " || k.key === "Enter") && (k.preventDefault(), w());
    },
    onKeyUp: (k) => {
      (k.key === " " || k.key === "Enter") && b();
    },
    onBlur: b,
    onClick: (k) => k.preventDefault(),
    onContextMenu: (k) => k.preventDefault()
  }, phase: o, progress: i / zi, reset: y };
}
function nk({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = tk({ onConfirm: i, holdMs: n, disabled: o }), d = me(), f = Qe(), h = l === "committed", p = Math.round(n / 100) / 10, m = Qd(0), y = $1(m, (w) => `inset(0 ${(1 - w) * 100}% 0 0)`);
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
      const N = ns(m, 1, { duration: Q.tick, ease: "linear" });
      return () => N.stop();
    }
    const w = m.get();
    if (l === "holding") {
      const N = ns(m, 1, { duration: n * (1 - w) / 1e3, ease: "linear" });
      return () => N.stop();
    }
    const b = ns(m, 0, { duration: n * w / lh / 1e3, ease: ah });
    return () => b.stop();
  }, [l, n, d, m]), /* @__PURE__ */ g(
    pe,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": f,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(Rc, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          X.span,
          {
            "aria-hidden": "true",
            style: { clipPath: y },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(Rc, { committed: h, label: e, confirmLabel: t })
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
function Rc({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: Q.settle, ease: ah };
  return /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      X.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ g(
      X.span,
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
const ik = de.out;
function rk({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = L(null), a = L(null);
  return j(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ g(
    X.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: Q.settle, ease: ik },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      "data-tauri-drag-region": "false",
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ g("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(pe, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? (
            // The label says to hold, because a click does nothing and a person has no other way to know.
            /* @__PURE__ */ u(nk, { label: `Hold to ${n.toLowerCase()}`, confirmLabel: "Done", holdMs: 1200, onConfirm: r })
          ) : /* @__PURE__ */ u(pe, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
function x3({ variants: e, current: t, dirty: n, onPick: i, onDelete: r }) {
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
      rk,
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
      Er,
      {
        label: "Pick a variant",
        items: l,
        align: "right",
        className: "-mr-1.5 max-w-[170px]",
        menuClassName: "min-w-[200px]",
        triggerClassName: "flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent",
        trigger: (c) => /* @__PURE__ */ g(K, { children: [
          /* @__PURE__ */ u("span", { className: I("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", t ? "text-ink" : "text-ink-soft"), children: a }),
          /* @__PURE__ */ u(H, { name: c ? "chevron-up" : "chevron-down", className: "shrink-0 text-muted" })
        ] })
      }
    )
  ] });
}
function sk({ variants: e, onSave: t, onDone: n }) {
  const i = L(null), [r, o] = V(""), [s, a] = V(!1), [l, c] = V(null), d = r.trim(), f = e.some((p) => p.name === d);
  j(() => {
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
      /* @__PURE__ */ u("p", { role: "status", className: I("flex-1 text-xs leading-4", l ? "text-fail" : "text-ink-soft"), children: l ?? (f ? `${d} gets these values in place of the ones it has.` : "Pick it at the top of this panel later. The part's defaults stay as they are.") }),
      /* @__PURE__ */ u("button", { type: "button", onClick: n, className: "text-label shrink-0 text-ink-soft hover:text-ink", children: "Cancel" })
    ] })
  ] });
}
function ok(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -ma(e));
  return { lo: Ln(Math.floor(n / r) * r, r), hi: Ln(Math.ceil(i / r) * r, r), step: r };
}
function pa(e, t) {
  const n = ok(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function ma(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Ln(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const ak = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color", "artwork", "layout"]);
function ui(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : ak.has(e.kind);
}
const fs = 200;
function lk(e, t) {
  const n = {};
  for (const i of e) {
    if (!ui(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
function y3(e, t, n, i) {
  const r = e.filter(ui), o = n.filter((s) => r.every((a) => (t[a.name] ?? a.default) === (s.values[a.name] ?? a.default)));
  return o.find((s) => s.name === i) ?? o[0] ?? null;
}
const ck = /wall|thickness|lip|rim|shell/;
function uk(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = pa(e, !1), a = (d) => Number.isFinite(d) && d >= r && d <= o, l = [{ value: e.default, label: i }];
  for (const d of t ?? [])
    a(d.value_mm) && l.push({ value: d.value_mm, label: "measured" });
  if (ck.test(e.name.toLowerCase()) && n > 0)
    for (let d = 2; d * n <= o; d += 1) {
      const f = Ln(d * n, 1e-3);
      a(f) && l.push({ value: f, label: `${d} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const d of l) {
    const f = Ln(d.value, s);
    c.has(f) || c.set(f, d);
  }
  return [...c.values()].sort((d, f) => d.value - f.value);
}
const Vc = "More";
function dk(e) {
  if (!e.some((i) => i.group || i.main)) return { lead: e, folds: [] };
  const t = /* @__PURE__ */ new Map(), n = [];
  for (const i of e)
    i.main || (i.group ? t.set(i.group, [...t.get(i.group) ?? [], i]) : n.push(i));
  return n.length && t.set(Vc, [...t.get(Vc) ?? [], ...n]), { lead: e.filter((i) => i.main), folds: [...t].map(([i, r]) => ({ name: i, params: r })) };
}
const fk = /(^|_)(width|height|depth|length|wall|floor|thick|thickness|diameter|radius|gap|clearance|size|hole|bore|pitch|spacing|offset|reach|angle)$/, ga = (e) => e.kind === "int" && !fk.test(e.name);
function hk(e) {
  const t = (i) => i.main || !i.group && (i.kind === "int" ? ga(i) : i.kind !== "float"), n = e.filter(ui);
  return { choices: n.filter(t), rest: n.filter((i) => !t(i)) };
}
function pk(e) {
  const t = e.every((n) => n.kind === "float" || n.kind === "int" && !ga(n));
  return `${e.length} ${t ? "size" : "setting"}${e.length === 1 ? "" : "s"}`;
}
function ch(e) {
  const t = e.replace(/_count$/, "");
  return t === e || /(s|x|z|ch|sh|th|f|fe|foot|man|[^aeiou]y)$/.test(t) ? e : `${t}s`;
}
function mk(e) {
  const t = [];
  for (const n of e) {
    const i = t[t.length - 1];
    i && !Array.isArray(i) && i.kind === "int" && n.kind === "int" && i.name.endsWith("_x") && n.name === `${i.name.slice(0, -1)}y` ? t[t.length - 1] = [i, n] : t.push(n);
  }
  return t;
}
const gk = /(^|_)(angle|deg|degrees|turn|tilt|twist|lean|rotation)(_|$)/, xk = /(^|_)(ratio|factor|scale|percent|fraction|density|roughness|taper|curl)(_|$)/, yk = /(^|_)(width|height|depth|length|wall|thick|thickness|diameter|radius|gap|clearance|spacing|offset)$/;
function bk(e) {
  return yk.test(e.name) ? "mm" : gk.test(e.name) ? "°" : xk.test(e.name) ? "" : "mm";
}
const so = de.out, Fc = "mm", Ic = 4, vk = 60, $c = 6;
function wk(e) {
  return e.map((t) => Math.round(t * 10) / 10).join(" × ") + " mm";
}
function Sn(e, t, n) {
  return String(t ? Math.round(e) : Ln(e, n));
}
function kk(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Nk({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Tk({
  fold: e,
  open: t,
  changed: n,
  onToggle: i,
  children: r
}) {
  const o = me(), s = Qe();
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
          /* @__PURE__ */ u("span", { className: I("text-faint transition-transform", !t && "-rotate-90"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u(Ve, { initial: !1, children: t ? /* @__PURE__ */ u(
      X.div,
      {
        id: s,
        initial: { height: 0, opacity: 0 },
        animate: { height: "auto", opacity: 1 },
        onAnimationComplete: () => {
          const a = document.activeElement;
          a?.matches("input[aria-describedby]") && document.getElementById(s)?.contains(a) && a.scrollIntoView?.({ block: "nearest" });
        },
        exit: { height: 0, opacity: 0 },
        transition: { duration: o ? 0 : Q.settle, ease: so },
        className: "overflow-hidden",
        children: /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pt-1 pb-3", children: r })
      }
    ) : null })
  ] });
}
function Bn({ param: e, onReset: t }) {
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
function xa({ value: e, int: t, step: n, param: i, floor: r = -1 / 0, onValue: o }) {
  const [s, a] = V(() => Sn(e, t, n)), l = L(!1);
  if (!l.current) {
    const b = Sn(e, t, n);
    b !== s && a(b);
  }
  const c = (b) => Math.min(i?.max ?? 1 / 0, Math.max(i?.min ?? -1 / 0, b)), d = () => {
    l.current = !1;
    const b = Number(s), N = c(t ? Math.round(b) : b);
    if (s.trim() === "" || !Number.isFinite(b) || N === e) {
      a(Sn(e, t, n));
      return;
    }
    o(N);
  }, f = (b, N, k) => {
    const S = c(Math.max(Math.min(r, e), t ? Math.round(b + N * k) : Ln(b + N * k, k)));
    return S !== e && o(S), S;
  }, h = L(null), p = L(0), m = (b) => {
    b.button === 0 && (h.current = { x: b.clientX, from: e, step: n, scrubbing: !1 });
  }, y = (b) => {
    const N = h.current;
    if (!N) return;
    const k = b.clientX - N.x;
    if (!N.scrubbing) {
      if (Math.abs(k) < Ic) return;
      N.scrubbing = !0, b.currentTarget.setPointerCapture?.(b.pointerId);
    }
    const S = e;
    if (f(N.from, Math.round(k / Ic), N.step) === S) return;
    const P = Date.now();
    P - p.current >= vk && (p.current = P, zt("tick"));
  }, w = (b) => {
    const N = h.current;
    h.current = null, N?.scrubbing && b.currentTarget.hasPointerCapture?.(b.pointerId) && b.currentTarget.releasePointerCapture(b.pointerId);
  };
  return {
    value: s,
    onChange: (b) => {
      l.current = !0, a(b.target.value);
    },
    onBlur: d,
    onPointerDown: m,
    onPointerMove: y,
    onPointerUp: w,
    onPointerCancel: w,
    onKeyDown: (b) => {
      if (b.key === "Enter" && d(), b.key === "Escape") {
        const N = h.current;
        h.current = null, l.current = !1, N?.scrubbing ? o(N.from) : a(Sn(e, t, n));
      }
      (b.key === "ArrowUp" || b.key === "ArrowDown") && (b.preventDefault(), f(e, (b.key === "ArrowUp" ? 1 : -1) * (b.shiftKey ? 10 : 1), n));
    }
  };
}
function uh({ param: e, onValue: t }) {
  return /* @__PURE__ */ g(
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
const dh = (e) => I("text-label min-w-0 flex-1 truncate", e ? "font-semibold text-ink" : "font-normal text-ink-soft");
function Sk({ id: e, param: t, value: n, dirty: i, holeCount: r, onSizeHighlight: o, onValue: s }) {
  const a = t.kind === "int", l = a ? 1 : Math.min(pa(t, a).step, 10 ** -ma(n)), c = xa({ value: n, int: a, step: l, param: t, floor: t.default > 0 ? 0 : void 0, onValue: s }), d = bk(t), f = r ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      className: "flex h-[30px] items-center gap-2 px-3.5",
      onFocus: () => o?.("focus", t.name),
      onBlur: (h) => {
        h.currentTarget.contains(h.relatedTarget) || o?.("focus");
      },
      onPointerEnter: (h) => {
        h.pointerType !== "touch" && o?.("hover", t.name);
      },
      onPointerLeave: (h) => {
        h.pointerType !== "touch" && o?.("hover");
      },
      children: [
        f ? /* @__PURE__ */ g("span", { className: "sr-only", id: f, children: [
          "Sizes ",
          r === 1 ? "one through hole" : `${r} through holes`,
          "."
        ] }) : null,
        /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: dh(i), children: te(t.name) }),
        i ? /* @__PURE__ */ u(uh, { param: t, onValue: s }) : null,
        /* @__PURE__ */ g("span", { className: "flex h-6 w-[76px] shrink-0 items-center gap-1 rounded-[4px] border border-line px-[7px] focus-within:border-accent", children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: e,
              ...c,
              inputMode: a ? "numeric" : "decimal",
              "aria-label": `${t.name} value`,
              "aria-describedby": f,
              className: I("mono-value min-w-0 flex-1 cursor-ew-resize border-0 bg-transparent p-0 text-right text-ink outline-none", i && "font-bold")
            }
          ),
          d ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value font-normal text-muted", children: d }) : null
        ] })
      ]
    }
  );
}
function oo({ id: e, param: t, value: n, narrow: i, onValue: r }) {
  const o = t.min ?? (t.default >= 1 ? 1 : t.default >= 0 ? 0 : -1 / 0), s = t.max ?? 1 / 0, a = xa({ value: n, int: !0, step: 1, param: t, floor: o, onValue: r }), l = (c) => /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-label": `${c < 0 ? "Fewer" : "More"} ${te(ch(t.name)).toLowerCase()}`,
      title: c < 0 ? "One less" : "One more",
      disabled: c < 0 ? n <= o : n >= s,
      onClick: () => r(n + c),
      className: "flex h-full w-[22px] shrink-0 items-center justify-center rounded-[3px] text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:text-faint disabled:opacity-40 disabled:hover:bg-transparent",
      children: /* @__PURE__ */ u(H, { name: c < 0 ? "minus" : "plus" })
    }
  );
  return /* @__PURE__ */ g("span", { className: I("flex h-7 shrink-0 items-center rounded-[4px] border border-line focus-within:border-accent", i ? "w-[66px]" : "w-[74px]"), children: [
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
function Ck({ id: e, param: t, value: n, dirty: i, onValue: r }) {
  return /* @__PURE__ */ g("div", { className: "flex h-8 items-center gap-2 px-3.5", children: [
    /* @__PURE__ */ u("label", { htmlFor: e, title: t.description, className: dh(i), children: te(ch(t.name)) }),
    i ? /* @__PURE__ */ u(uh, { param: t, onValue: r }) : null,
    /* @__PURE__ */ u(oo, { id: e, param: t, value: n, onValue: r })
  ] });
}
function Mk({ label: e, open: t, onOpen: n }) {
  return /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      "aria-expanded": t,
      onClick: () => n(!t),
      className: I(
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
function b3({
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
  const h = t.kind === "int", p = pa(t, h), m = Math.min(p.lo, n), y = Math.max(p.hi, n), w = h ? 1 : Math.min(p.step, 10 ** -ma(n)), b = me(), N = be(
    () => uk(t, r, o, s),
    [t, r, o, s]
  ), k = $2({
    value: n,
    onValueChange: f,
    min: m,
    max: y,
    step: w,
    detents: N,
    pull: (y - m) * 0.045
  }), [S, A] = V(null), [P, C] = V(0);
  j(() => {
    if (!S) return;
    C(S.end === "max" ? 3 : -3);
    const B = setTimeout(() => C(0), b ? 0 : Q.tick * 1e3), $ = setTimeout(() => A(null), 1200);
    return () => {
      clearTimeout(B), clearTimeout($);
    };
  }, [S, b]);
  const T = (B) => A({ end: B }), D = (B) => {
    if (h) {
      f(Math.round(Number(B.target.value)));
      return;
    }
    k.onChange(B);
  }, v = L(!1), O = L(!1), q = (B) => {
    B.button === 0 && (v.current = !0, O.current = !1);
  }, z = (B) => {
    if (!v.current) return;
    const $ = B.currentTarget.getBoundingClientRect(), G = B.clientX > $.right + $c ? "max" : B.clientX < $.left - $c ? "min" : null;
    if (!G) {
      O.current = !1;
      return;
    }
    O.current || (G === "max" && n >= y ? (O.current = !0, T("max")) : G === "min" && n <= m && (O.current = !0, T("min")));
  }, ee = () => {
    v.current = !1, O.current = !1;
  }, W = (B) => {
    const $ = B.key === "ArrowRight" || B.key === "ArrowUp" || B.key === "PageUp", G = B.key === "ArrowLeft" || B.key === "ArrowDown" || B.key === "PageDown";
    $ && n >= y ? T("max") : G && n <= m && T("min"), k.onKeyDown(B);
  }, ce = xa({ value: n, int: h, step: w, onValue: f }), Z = c ? `${e}-holes` : void 0;
  return /* @__PURE__ */ g(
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
        Z && /* @__PURE__ */ g("span", { className: "sr-only", id: Z, children: [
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
              className: I("text-label min-w-0 truncate", l ? "text-fail" : i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
              children: te(t.name)
            }
          ),
          /* @__PURE__ */ g("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
            k.activeLabel && n !== t.default ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: k.activeLabel }) : null,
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
                ...ce,
                "aria-describedby": a ? `${e}-unit` : Z,
                "aria-invalid": l,
                inputMode: h ? "numeric" : "decimal",
                "aria-label": `${t.name} value`,
                className: I(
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
          X.div,
          {
            className: "relative",
            animate: { x: P },
            transition: { duration: b ? 0 : Q.tick, ease: so },
            children: [
              /* @__PURE__ */ u(
                "input",
                {
                  id: e,
                  type: "range",
                  "aria-describedby": Z,
                  min: m,
                  max: y,
                  step: w,
                  value: n,
                  onChange: D,
                  onKeyDown: W,
                  onPointerDown: q,
                  onPointerMove: z,
                  onPointerUp: ee,
                  onPointerCancel: ee,
                  onLostPointerCapture: ee,
                  "aria-label": te(t.name),
                  "aria-invalid": l,
                  "aria-valuetext": a ? `${n} ${a}` : `${n}`,
                  className: "param-slider w-full",
                  style: { "--pct": y === m ? 0 : (n - m) / (y - m) }
                }
              ),
              /* @__PURE__ */ u(O2, { detents: k.detents, min: m, max: y, activeDetent: k.activeDetent })
            ]
          }
        ),
        /* @__PURE__ */ u(Ve, { children: S ? /* @__PURE__ */ u(
          X.p,
          {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: { duration: b ? 0 : Q.settle, ease: so },
            className: "text-caption text-accent-ink",
            children: S.end === "max" ? `${Sn(y, h, w)} ${a ?? Fc} · widest this will go` : `${Sn(m, h, w)} ${a ?? Fc} · thinnest this will go`
          }
        ) : null })
      ]
    }
  );
}
function Ak({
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
        className: I("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
        children: te(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(Bn, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": te(t.name),
        onClick: () => r(!n),
        className: I(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-ink" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: I(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function Pk({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = L(n);
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: I("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: te(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Bn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > fs * 0.8 ? /* @__PURE__ */ g("span", { className: "text-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        fs
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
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
        className: I(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Ek({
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
          className: I("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
          children: te(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(Bn, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    l ? /* @__PURE__ */ u(_2, { id: e, options: a, fonts: o ?? [], value: n, sample: s, onValue: r }) : c ? /* @__PURE__ */ u(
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
            className: I(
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
function Dk({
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
            className: I("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: te(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Bn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("mono-value shrink-0 uppercase", i ? "font-semibold text-ink" : "text-ink"), children: o })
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
          className: I(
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
          className: I(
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
              "aria-label": `${te(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function Lk({
  id: e,
  param: t,
  value: n,
  dirty: i,
  source: r,
  onValue: o
}) {
  const [s, a] = V(!1), [l, c] = V(null), d = r?.kept ?? [], f = L(o);
  f.current = o;
  const h = L(!0);
  j(() => (h.current = !0, () => {
    h.current = !1;
  }), []);
  const p = async (y) => {
    const w = y.target.files?.[0];
    if (y.target.value = "", !(!w || !r)) {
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
  return /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-3.5", children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ g("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: I("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "font-normal text-ink-soft"),
            children: te(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(Bn, { param: t, onReset: () => o(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: I("text-label min-w-0 truncate", i ? "font-semibold text-ink" : "text-ink"), children: te(n) })
    ] }),
    /* @__PURE__ */ g("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex flex-wrap items-center gap-2", children: [
      d.map((y) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": y.name === n,
          "aria-label": te(y.name),
          title: te(y.name),
          onClick: () => {
            c(null), o(y.name);
          },
          className: I(
            m,
            // The outlines are black on white paper in either theme, like a printout.
            "border-line bg-white p-1.5",
            y.name === n && "ring-2 ring-ink ring-offset-2 ring-offset-ground"
          ),
          children: /* @__PURE__ */ u("img", { src: y.picture, alt: "", className: "size-full object-contain", draggable: !1 })
        },
        y.name
      )),
      r ? /* @__PURE__ */ g(
        "label",
        {
          title: "Add a logo or drawing: an SVG, PNG or JPG",
          className: I(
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
                onChange: (y) => {
                  p(y);
                },
                "aria-label": `${te(t.name)}, add a logo or drawing`,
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
const Rk = {
  pins: "joined with filament pins",
  dovetail: "joined with dovetails",
  puzzle: "joined with puzzle tabs",
  glue: "glued flat"
};
function v3({
  holes: e,
  revealSize: t,
  onSizeHighlight: n,
  params: i,
  open: r = !0,
  onOpen: o,
  top: s,
  details: a,
  values: l,
  onChange: c,
  onHold: d,
  onApply: f,
  stats: h,
  error: p,
  note: m,
  artwork: y,
  onSuggestColors: w,
  variants: b = [],
  onSaveVariant: N,
  fonts: k
}) {
  const S = L(d);
  S.current = d;
  const A = be(() => i.filter(ui), [i]), P = be(() => i.filter((R) => !ui(R)), [i]), { choices: C, rest: T } = be(() => hk(A), [A]), D = be(() => {
    const R = (Y) => Y.kind === "layout" || Y.kind === "artwork" || Y.kind === "str";
    return mk([...C.filter(R), ...C.filter((Y) => !R(Y))]);
  }, [C]), { lead: v, folds: O } = be(() => dk(T), [T]), [q, z] = V({}), ee = (R) => q[R] ?? C.length === 0, W = A.find((R) => R.kind === "str" && R.name === "text") ?? A.find((R) => R.kind === "str"), ce = W ? String(l[W.name] ?? W.default) : "", Z = be(() => lk(i, l), [i, l]), B = Object.keys(Z).length, $ = !C.some((R) => R.name in Z) && T.every((R) => !(R.name in Z) || R.kind === "int" || R.kind === "float"), [G, ue] = V(!1), Pe = G ? null : m, nt = L(null), Ze = fe((R) => {
    if (R)
      return () => {
        R.contains(document.activeElement) && queueMicrotask(() => {
          document.activeElement === document.body && nt.current?.textContent && nt.current.focus();
        });
      };
  }, []);
  G && B === 0 && ue(!1);
  const ve = Qe(), Je = L(void 0);
  tt(() => {
    if (!t || Je.current === t) return;
    const R = O.find((re) => re.params.some((he) => he.name === t.param));
    if (R && !ee(R.name)) {
      z((re) => ({ ...re, [R.name]: !0 }));
      return;
    }
    Je.current = t;
    const Y = document.getElementById(ve + t.param);
    Y?.focus({ preventScroll: !0 }), Y?.scrollIntoView?.({ block: "nearest" });
  }, [t, O, q, ve]);
  const Ee = (R, Y) => {
    c({ ...l, [R]: Y });
  }, ut = h?.size_mm ? [h.size_mm[0], h.size_mm[1]] : null, Wt = (R, Y) => {
    const re = String(l[R.name] ?? R.default);
    return /* @__PURE__ */ u(
      J2,
      {
        param: R,
        value: re,
        dirty: Y,
        footprint: ut,
        sizes: h?.compartments?.find((he) => he.layout === re)?.cells ?? null,
        reset: Y ? /* @__PURE__ */ u(Bn, { param: R, onReset: () => Ee(R.name, R.default) }) : null,
        onValue: (he) => Ee(R.name, he)
      },
      R.name
    );
  }, Vt = (R) => l[R.name] ?? R.default, vt = (R) => {
    const Y = { id: `${ve}${R.name}`, param: R, dirty: R.name in Z }, re = l[R.name] ?? R.default;
    if (R.kind === "bool") return /* @__PURE__ */ u(Ak, { ...Y, value: re, onValue: (x) => Ee(R.name, x) }, R.name);
    if (ga(R)) return /* @__PURE__ */ u(Ck, { ...Y, value: Vt(R), onValue: (x) => Ee(R.name, x) }, R.name);
    if (R.kind === "int" || R.kind === "float") {
      const x = e?.filter((E) => E.param === R.name).length;
      return /* @__PURE__ */ u(
        Sk,
        {
          ...Y,
          holeCount: x,
          onSizeHighlight: x ? n : void 0,
          value: re,
          onValue: (E) => Ee(R.name, E)
        },
        R.name
      );
    }
    if (R.kind === "choice")
      return /* @__PURE__ */ u(Ek, { ...Y, value: String(re), onValue: (x) => Ee(R.name, x), fonts: k, sample: ce }, R.name);
    if (R.kind === "artwork")
      return /* @__PURE__ */ u(Lk, { ...Y, value: String(re), source: y, onValue: (x) => Ee(R.name, x) }, R.name);
    if (R.kind === "layout") return Wt(R, Y.dirty);
    const he = R.kind === "str" ? Pk : Dk;
    return /* @__PURE__ */ u(he, { ...Y, value: String(re), onValue: (x) => Ee(R.name, x) }, R.name);
  }, et = (R) => {
    if (Array.isArray(R)) {
      const [Y, re] = R, he = Y.name in Z || re.name in Z, x = te(Y.name.slice(0, -2));
      return /* @__PURE__ */ g("div", { role: "group", "aria-label": x, className: "flex h-8 items-center gap-1.5 px-3.5", children: [
        /* @__PURE__ */ u("span", { title: [Y.description, re.description].filter(Boolean).join(`
`), className: I("text-label min-w-0 truncate", he ? "font-semibold text-ink" : "font-normal text-ink-soft"), children: x }),
        he ? /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            title: `Back to ${Y.default} × ${re.default}`,
            "aria-label": `Reset ${x.toLowerCase()} to default`,
            onClick: () => c({ ...l, [Y.name]: Y.default, [re.name]: re.default }),
            className: "size-1.5 shrink-0 rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          }
        ) : null,
        /* @__PURE__ */ u("span", { className: "flex-1" }),
        /* @__PURE__ */ u(oo, { narrow: !0, id: ve + Y.name, param: Y, value: Vt(Y), onValue: (E) => Ee(Y.name, E) }),
        /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "text-label font-normal text-muted", children: "×" }),
        /* @__PURE__ */ u(oo, { narrow: !0, id: ve + re.name, param: re, value: Vt(re), onValue: (E) => Ee(re.name, E) })
      ] }, Y.name);
    }
    return vt(R);
  };
  return A.length === 0 && !w && !o ? null : /* @__PURE__ */ g("div", { className: "flex shrink-0 flex-col", role: "group", "aria-label": "Part sizes", children: [
    /* @__PURE__ */ g(
      "div",
      {
        className: "flex flex-col",
        onPointerDown: (R) => {
          const Y = R.target;
          if (!d || R.button || !(Y instanceof HTMLInputElement) || Y.type !== "range" && !["numeric", "decimal"].includes(Y.inputMode)) return;
          d(!0);
          const re = ["pointerup", "pointercancel", "blur"], he = () => {
            for (const x of re) window.removeEventListener(x, he);
            S.current?.(!1);
          };
          for (const x of re) window.addEventListener(x, he);
        },
        children: [
          s,
          D.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-2 py-2", children: D.map(et) }) : null,
          /* @__PURE__ */ g("div", { className: I("flex flex-col not-first:border-t not-first:border-line-soft", !r && "has-[>[data-rest]:empty]:hidden"), children: [
            o ? /* @__PURE__ */ u(Mk, { label: T.length > 0 ? pk(T) : "More", open: r, onOpen: o }) : null,
            /* @__PURE__ */ g("div", { "data-rest": !0, hidden: !r, className: r ? "peer flex flex-col empty:hidden" : void 0, children: [
              p ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3.5 py-2.5", children: [
                /* @__PURE__ */ g("p", { className: "text-label flex items-center gap-2 text-fail", children: [
                  /* @__PURE__ */ u(H, { name: "warning" }),
                  "Build failed at these values"
                ] }),
                /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: p }),
                /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
              ] }) : null,
              P.length > 0 ? /* @__PURE__ */ g(K, { children: [
                /* @__PURE__ */ u(Nk, { children: "Set by the plan" }),
                /* @__PURE__ */ u("dl", { className: "flex flex-col", children: P.map((R) => /* @__PURE__ */ g("div", { className: "flex items-center gap-[9px] px-3.5 py-1.5", title: R.description, children: [
                  /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
                  /* @__PURE__ */ u("dt", { className: "text-caption min-w-0 flex-1 truncate text-muted", children: te(R.name) }),
                  /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(l[R.name] ?? R.default) })
                ] }, R.name)) })
              ] }) : null,
              v.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col pb-2", children: v.map(vt) }) : null,
              O.length > 0 ? /* @__PURE__ */ u("div", { className: "flex flex-col", children: O.map((R) => /* @__PURE__ */ u(
                Tk,
                {
                  fold: R,
                  open: ee(R.name),
                  changed: R.params.some((Y) => Y.name in Z),
                  onToggle: () => z((Y) => ({ ...Y, [R.name]: !ee(R.name) })),
                  children: R.params.map(vt)
                },
                R.name
              )) }) : null,
              a,
              w ? /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  title: "Writes the request in the chat for you to send",
                  onClick: () => w(i.some((R) => R.kind === "color")),
                  className: "text-label chrome flex h-9 items-center gap-2 border-t border-line-soft px-3.5 text-left font-normal text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                  children: [
                    /* @__PURE__ */ u(H, { name: "chat" }),
                    i.some((R) => R.kind === "color") ? "Suggest other colors" : "Suggest colors"
                  ]
                }
              ) : null
            ] }),
            r && o ? /* @__PURE__ */ u("p", { className: "text-label hidden px-3.5 pb-3 font-normal text-muted peer-empty:block", children: "Nothing else to change on this part." }) : null
          ] })
        ]
      }
    ),
    /* @__PURE__ */ u(
      "p",
      {
        ref: nt,
        tabIndex: -1,
        role: "status",
        className: Pe ? "mx-3.5 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: Pe
      }
    ),
    B > 0 && G && N ? /* @__PURE__ */ u("div", { ref: Ze, className: "chrome sticky bottom-0 z-10 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: /* @__PURE__ */ u(
      sk,
      {
        variants: b,
        onSave: N,
        onDone: () => ue(!1)
      }
    ) }) : B > 0 ? /* @__PURE__ */ g("div", { ref: Ze, className: "chrome sticky bottom-0 z-10 flex flex-col gap-1.5 border-t border-line-soft bg-ground px-3.5 pt-2 pb-3", children: [
      /* @__PURE__ */ g("div", { className: "flex h-[22px] items-center gap-2", children: [
        /* @__PURE__ */ g("span", { className: "text-label flex-1 whitespace-nowrap text-ink-soft", children: [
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
      /* @__PURE__ */ g("div", { className: "flex gap-1.5 [&_button]:h-[30px] [&_button]:px-1 [&_button]:text-xs", children: [
        /* @__PURE__ */ u("span", { className: "flex min-w-0 flex-1 [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
          I2,
          {
            label: "Save as default",
            pendingLabel: "Saving",
            successLabel: "Saved",
            errorLabel: "Try again",
            resetAfter: 1400,
            variant: "ink",
            onAction: () => f(Z)
          }
        ) }),
        N ? /* @__PURE__ */ u(
          pe,
          {
            title: "Keep these values under a name, and switch between them at the top of this card.",
            onClick: () => ue(!0),
            className: "min-w-0 flex-1 text-ink",
            children: "Save as variant"
          }
        ) : null
      ] })
    ] }) : null
  ] });
}
function w3({ stats: e, building: t, onChooseJoint: n }) {
  if (!e?.size_mm) return null;
  const i = e.pieces && e.pieces > 1 ? e.pieces : null;
  return /* @__PURE__ */ g("div", { className: "chrome flex flex-col gap-0.5 border-b border-line-soft px-3.5 py-2 text-ink-soft", children: [
    e.finished_bbox ? /* @__PURE__ */ u(Bc, { label: "Finished", size: e.finished_bbox }) : null,
    /* @__PURE__ */ u(Bc, { label: e.finished_bbox ? "With fins" : void 0, size: e.size_mm, fading: t }),
    i ? /* @__PURE__ */ g("span", { className: "text-caption", children: [
      "Prints in ",
      i,
      " pieces",
      e.joint ? `, ${Rk[e.joint]}` : null
    ] }) : null,
    i && e.joint && n ? /* @__PURE__ */ u(pe, { className: "mt-1", icon: "chat", title: "Writes the request in the chat for you to send", onClick: n, children: "Choose how the pieces join" }) : null,
    e.meshes?.length ? (
      // A part cut from an attached file is triangles, not a solid: say which
      // files, so the missing chamfers and STEP export have a visible reason.
      /* @__PURE__ */ g("span", { className: "text-xs leading-4", "data-testid": "mesh-sources", children: [
        "Made from ",
        kk(e.meshes)
      ] })
    ) : null
  ] });
}
function Bc({ label: e, size: t, fading: n }) {
  return /* @__PURE__ */ g("span", { className: I("text-caption transition-opacity", n && "opacity-50"), children: [
    e ? `${e} ` : null,
    /* @__PURE__ */ u("span", { className: "mono-value font-normal", children: wk(t) })
  ] });
}
const fh = uo(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, d] = V(null), f = fe(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const p = i === "right" ? h.right - n : h.left;
    d({
      left: Math.max(8, Math.min(p, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return tt(f, [f]), j(() => (window.addEventListener("resize", f), window.addEventListener("scroll", f, !0), () => {
    window.removeEventListener("resize", f), window.removeEventListener("scroll", f, !0);
  }), [f]), typeof document > "u" ? null : iu(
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
function Vk(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const ph = "nurb.exportFormat";
function Fk() {
  try {
    const e = localStorage.getItem(ph);
    if (hh.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function k3({ ref: e, partId: t, export: n, status: i, revision: r, runId: o, openIn: s }) {
  const [a, l] = V(Fk), [c, d] = V(!1), [f, h] = V(null), [p, m] = V(null), y = L(null), w = L(null), b = L(null), N = L(null), k = L(0);
  Dh(e, () => ({
    open: () => {
      d(!0), requestAnimationFrame(() => b.current?.querySelector('[role="menuitem"]')?.focus());
    }
  }), []);
  const S = L({ partId: t, revision: r, runId: o });
  j(() => {
    const T = S.current;
    T.partId === t && Object.is(T.revision, r) && Object.is(T.runId, o) || (S.current = { partId: t, revision: r, runId: o }, k.current += 1, h(null), m(null));
  }, [t, r, o]), j(() => {
    if (!c) return;
    const T = (v) => {
      const O = v.target;
      y.current?.contains(O) || N.current?.contains(O) || d(!1);
    }, D = (v) => {
      if (v.key === "Escape") {
        d(!1), w.current?.focus();
        return;
      }
      if (v.key !== "ArrowDown" && v.key !== "ArrowUp") return;
      const O = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (O.length === 0) return;
      v.preventDefault();
      const q = v.key === "ArrowDown" ? 1 : -1, z = O.indexOf(document.activeElement), ee = z === -1 ? q === 1 ? 0 : O.length - 1 : (z + q + O.length) % O.length;
      O[ee].focus();
    };
    return document.addEventListener("pointerdown", T), document.addEventListener("keydown", D), () => {
      document.removeEventListener("pointerdown", T), document.removeEventListener("keydown", D);
    };
  }, [c]);
  const A = async (T, D) => {
    const v = ++k.current;
    h(T), m(null);
    try {
      await D(), v === k.current && d(!1);
    } catch (O) {
      if (v !== k.current) return;
      m(O instanceof Error ? O.message : "The export did not finish."), d(!0);
    } finally {
      v === k.current && h(null);
    }
  }, P = (T) => A(T, () => n(T)), C = (T) => {
    l(T);
    try {
      localStorage.setItem(ph, T);
    } catch {
    }
    P(T);
  };
  return /* @__PURE__ */ g("div", { ref: y, className: "relative flex-1", children: [
    /* @__PURE__ */ g("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ g(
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
    c ? /* @__PURE__ */ g(
      fh,
      {
        ref: N,
        anchor: w,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ g("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "text-label text-muted", children: "File type" }),
            r != null ? /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: ai(r) }) : null
          ] }),
          p ? /* @__PURE__ */ g("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "text-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: p })
          ] }) : null,
          /* @__PURE__ */ g(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                hh.map((T) => {
                  const D = f === T.format, v = a === T.format;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": v || void 0,
                      onClick: () => C(T.format),
                      className: I(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        v && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ g("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "text-label text-ink", children: T.format.toUpperCase() }),
                          v ? /* @__PURE__ */ u(H, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          D ? /* @__PURE__ */ g("span", { className: "text-caption ml-auto flex items-center gap-1.5 text-muted", children: [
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
                      P("gif");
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
          i ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "text-caption text-muted", children: Vk(i) }) }) : null
        ]
      }
    ) : null
  ] });
}
function N3({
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
  const c = L(null);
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
              className: I(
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
function ya({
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
const ao = (e) => e && e.length === 3 ? e.map((t) => Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10)).join(" × ") : "", gn = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", ji = "text-caption text-muted";
function T3({
  catalogue: e,
  slicers: t,
  busy: n,
  error: i,
  onAdd: r,
  onCreateCustom: o,
  onClose: s
}) {
  const [a, l] = V("catalog"), [c, d] = V(""), [f, h] = V(null), [p, m] = V(""), [y, w] = V("256"), [b, N] = V("256"), [k, S] = V("256"), [A, P] = V(""), [C, T] = V(""), [D, v] = V(null);
  j(() => {
    const W = (ce) => {
      ce.key === "Escape" && s();
    };
    return window.addEventListener("keydown", W), () => window.removeEventListener("keydown", W);
  }, [s]);
  const O = be(() => {
    const W = c.trim().toLowerCase(), ce = W ? e.filter(
      ($) => $.label.toLowerCase().includes(W) || $.brand.toLowerCase().includes(W) || ao($.bed).toLowerCase().includes(W)
    ) : e, Z = [], B = /* @__PURE__ */ new Map();
    for (const $ of ce)
      B.has($.brand) || (B.set($.brand, []), Z.push($.brand)), B.get($.brand).push($);
    return Z.map(($) => ({ brand: $, rows: B.get($) }));
  }, [e, c]), q = (W) => {
    W && !p.trim() && m(W.trim()), v(null), l("custom");
  }, z = () => {
    if (!o) return;
    const W = p.trim();
    if (!W) {
      v("Give this printer a name.");
      return;
    }
    const ce = [Number(y), Number(b), Number(k)];
    if (ce.some((Z) => !Number.isFinite(Z) || Z < 10 || Z > 2e3)) {
      v("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    v(null), o({
      label: W,
      bed: [ce[0], ce[1], ce[2]],
      ...A.trim() ? { slicer: A.trim() } : {},
      ...C ? { slicer_app: C } : {}
    });
  }, ee = D || i;
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (W) => W.target === W.currentTarget && s(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              ya,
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
                  Xs,
                  {
                    label: "Printer source",
                    options: [
                      { value: "catalog", label: "Catalog" },
                      { value: "custom", label: "Custom" }
                    ],
                    value: a,
                    onValueChange: (W) => {
                      v(null), l(W);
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
                    onChange: (W) => d(W.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent text-caption text-ink placeholder:text-faint focus:outline-none"
                  }
                )
              ] }) : null
            ] }),
            a === "catalog" ? /* @__PURE__ */ g(K, { children: [
              /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: O.length === 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col gap-2 px-5 py-4", children: [
                /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: "No printer matches that." }),
                o ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: () => q(c),
                    className: "chrome text-label self-start text-accent-ink transition-colors hover:text-accent",
                    children: [
                      "+ Add ",
                      c.trim() ? `"${c.trim()}"` : "a custom printer"
                    ]
                  }
                ) : null
              ] }) : O.map((W) => /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
                /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 text-caption font-medium text-faint", children: W.brand }),
                W.rows.map((ce) => {
                  const Z = f === ce.name;
                  return /* @__PURE__ */ g(
                    "button",
                    {
                      type: "button",
                      disabled: n,
                      "aria-pressed": Z,
                      onClick: () => h(ce.name),
                      className: I(
                        "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        Z ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                      ),
                      children: [
                        /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: Z ? /* @__PURE__ */ u(H, { name: "check" }) : null }),
                        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: ce.label }),
                        /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 text-muted tabular-nums", children: ao(ce.bed) })
                      ]
                    },
                    ce.name
                  );
                })
              ] }, W.brand)) }),
              ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
              /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
                o ? /* @__PURE__ */ g("div", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: [
                  "Not listed?",
                  " ",
                  /* @__PURE__ */ u(
                    "button",
                    {
                      type: "button",
                      onClick: () => q(c),
                      className: "chrome text-accent-ink underline underline-offset-2 transition-colors hover:text-accent",
                      children: "Add a custom printer"
                    }
                  )
                ] }) : /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
                /* @__PURE__ */ u(pe, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                /* @__PURE__ */ u(
                  pe,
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
                onSubmit: (W) => {
                  W.preventDefault(), z();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "mt-3 flex flex-col gap-3.5 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: ji, children: "Printer name" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "custom-printer-name",
                          className: gn,
                          placeholder: "e.g. Custom CoreXY 270",
                          value: p,
                          onChange: (W) => m(W.target.value),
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
                              className: `${gn} font-mono tabular-nums`,
                              value: y,
                              onChange: (W) => w(W.target.value)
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
                              className: `${gn} font-mono tabular-nums`,
                              value: b,
                              onChange: (W) => N(W.target.value)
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
                              className: `${gn} font-mono tabular-nums`,
                              value: k,
                              onChange: (W) => S(W.target.value)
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
                          className: gn,
                          value: C,
                          onChange: (W) => T(W.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            t.map((W) => /* @__PURE__ */ u("option", { value: W.name, children: W.label }, W.name))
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
                          className: gn,
                          placeholder: "e.g. Voron 2.4 300",
                          value: A,
                          onChange: (W) => P(W.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight. Leave blank if you only want bed checks and 3MF export." })
                    ] })
                  ] }),
                  ee ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: ee }) : null,
                  /* @__PURE__ */ g("div", { className: "flex shrink-0 items-center justify-end gap-3 border-t border-line-soft px-5 py-4", children: [
                    /* @__PURE__ */ u(pe, { size: "md", className: "px-3.5", onClick: s, children: "Cancel" }),
                    /* @__PURE__ */ u(pe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: n, children: n ? "Adding" : "Add printer" })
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
const Xt = "h-8 w-full rounded-[3px] border border-line bg-ground px-2.5 text-[13px] text-ink outline-none focus:border-accent", Hn = "text-caption text-muted";
function S3({
  printer: e,
  sharedModel: t,
  slicers: n,
  busy: i,
  error: r,
  onSave: o,
  onReset: s,
  onClose: a
}) {
  const l = e.id ? e.name : e.label, [c, d] = V(l), [f, h] = V(e.nozzle), [p, m] = V(String(e.bed[0] ?? 256)), [y, w] = V(String(e.bed[1] ?? 256)), [b, N] = V(String(e.bed[2] ?? 256)), [k, S] = V(e.slicer ?? ""), [A, P] = V(e.slicer_app ?? ""), [C, T] = V(null), [D, v] = V(l);
  j(() => {
    const z = (ee) => {
      ee.key === "Escape" && a();
    };
    return window.addEventListener("keydown", z), () => window.removeEventListener("keydown", z);
  }, [a]);
  const O = () => {
    const z = c.trim();
    if (!z) {
      T("Give this printer a name.");
      return;
    }
    const ee = [Number(p), Number(y), Number(b)];
    if (ee.some((W) => !Number.isFinite(W) || W < 10 || W > 2e3)) {
      T("Build volume width, depth and height must each be between 10 and 2000 mm.");
      return;
    }
    T(null), v(c), o({
      ...e.id ? { name: z, nozzle: f } : { label: z },
      bed: [ee[0], ee[1], ee[2]],
      slicer: k.trim(),
      slicer_app: A
    });
  }, q = C || (D === c ? r : null);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (z) => z.target === z.currentTarget && a(),
      children: /* @__PURE__ */ g(
        "div",
        {
          className: "panel flex max-h-full w-[480px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": `Edit ${l}`,
          children: [
            /* @__PURE__ */ u(
              ya,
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
                onSubmit: (z) => {
                  z.preventDefault(), O();
                },
                children: [
                  /* @__PURE__ */ g("div", { className: "flex flex-col gap-3.5 overflow-y-auto px-5 py-4", children: [
                    /* @__PURE__ */ g("div", { className: "flex items-end gap-2.5", children: [
                      /* @__PURE__ */ g("label", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: Hn, children: "Printer name" }),
                        /* @__PURE__ */ u(
                          "input",
                          {
                            name: "edit-printer-name",
                            className: Xt,
                            value: c,
                            maxLength: 80,
                            onChange: (z) => {
                              d(z.target.value), T(null);
                            },
                            autoFocus: !0
                          }
                        )
                      ] }),
                      e.nozzles && /* @__PURE__ */ g("label", { className: "flex w-28 flex-col gap-1", children: [
                        /* @__PURE__ */ u("span", { className: Hn, children: "Nozzle" }),
                        /* @__PURE__ */ u("select", { name: "edit-nozzle", className: Xt, value: f, onChange: (z) => h(z.target.value), children: e.nozzles.map((z) => /* @__PURE__ */ g("option", { value: z, children: [
                          z,
                          " mm"
                        ] }, z)) })
                      ] })
                    ] }),
                    t && /* @__PURE__ */ g("p", { className: "border-t border-line-soft pt-3 text-[12px] leading-4 text-muted", children: [
                      "Build volume and slicer settings apply to all your ",
                      e.label,
                      " printers."
                    ] }),
                    /* @__PURE__ */ g("div", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ g("div", { className: "flex items-center justify-between gap-2", children: [
                        /* @__PURE__ */ u("span", { className: Hn, children: "Build volume (mm)" }),
                        e.default_bed ? /* @__PURE__ */ g("span", { className: "text-caption text-faint tabular-nums", children: [
                          "Default ",
                          ao(e.default_bed),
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
                              className: `${Xt} font-mono tabular-nums`,
                              value: p,
                              onChange: (z) => m(z.target.value)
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
                              className: `${Xt} font-mono tabular-nums`,
                              value: y,
                              onChange: (z) => w(z.target.value)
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
                              className: `${Xt} font-mono tabular-nums`,
                              value: b,
                              onChange: (z) => N(z.target.value)
                            }
                          )
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Hn, children: "Preferred slicer" }),
                      /* @__PURE__ */ g(
                        "select",
                        {
                          name: "edit-slicer-app",
                          className: Xt,
                          value: A,
                          onChange: (z) => P(z.target.value),
                          children: [
                            /* @__PURE__ */ u("option", { value: "", children: "Automatic" }),
                            (n ?? []).map((z) => /* @__PURE__ */ u("option", { value: z.name, children: z.label }, z.name))
                          ]
                        }
                      )
                    ] }),
                    /* @__PURE__ */ g("label", { className: "flex flex-col gap-1", children: [
                      /* @__PURE__ */ u("span", { className: Hn, children: "Slicer machine profile (optional)" }),
                      /* @__PURE__ */ u(
                        "input",
                        {
                          name: "edit-slicer-profile",
                          className: Xt,
                          placeholder: "e.g. Elegoo Centauri Carbon",
                          value: k,
                          onChange: (z) => S(z.target.value)
                        }
                      ),
                      /* @__PURE__ */ u("span", { className: "text-[12px] leading-4 text-muted", children: "Exact machine name in your slicer for print time and weight." })
                    ] })
                  ] }),
                  q ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: q }) : null,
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
                    /* @__PURE__ */ u(pe, { size: "md", className: "px-3.5", onClick: a, children: "Cancel" }),
                    /* @__PURE__ */ u(pe, { variant: "accent", size: "md", className: "px-3.5", type: "submit", disabled: i, children: i ? "Saving" : "Save" })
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
const Ik = "" + new URL("nurb-lockup.svg", import.meta.url).href, $k = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Ok = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Bk = "" + new URL("nurb-mark-small.svg", import.meta.url).href, zk = "" + new URL("favicon.svg", import.meta.url).href, jk = "" + new URL("auth-plane.svg", import.meta.url).href, _k = "" + new URL("ghost-bracket.svg", import.meta.url).href, Wk = "" + new URL("404-squiggle.svg", import.meta.url).href, mh = { lockup: Ik, mark: $k, markOutline: Ok, markSmall: Bk, favicon: zk, authPlane: jk, ghostBracket: _k, squiggle: Wk }, gh = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), Gn = 240, _i = 148;
function It(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function xh({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((v) => v > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((v) => v / o), c = [
    It(0, 0, 0),
    It(s, 0, 0),
    It(s, a, 0),
    It(0, a, 0),
    It(0, 0, l),
    It(s, 0, l),
    It(s, a, l),
    It(0, a, l)
  ], d = c.map((v) => v[0]), f = c.map((v) => v[1]), h = Math.min(...d), p = Math.max(...d), m = Math.min(...f), y = Math.max(...f), w = Math.min((Gn - 60) / (p - h), (_i - 40) / (y - m)), b = Gn / 2 - (h + p) / 2 * w, N = _i / 2 - (m + y) / 2 * w, k = (v) => `${(c[v][0] * w + b).toFixed(1)},${(c[v][1] * w + N).toFixed(1)}`, S = `${k(4)} ${k(5)} ${k(6)} ${k(7)}`, A = `${k(3)} ${k(2)} ${k(6)} ${k(7)}`, P = `${k(1)} ${k(2)} ${k(6)} ${k(5)}`, C = Gn / 2, T = Math.max(...c.map((v) => v[1])) * w + N + 6, D = (p - h) * w / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${Gn} ${_i}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ g("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: S }),
    /* @__PURE__ */ u("polygon", { points: A }),
    /* @__PURE__ */ u("polygon", { points: P })
  ] }) }) : /* @__PURE__ */ g("svg", { viewBox: `0 0 ${Gn} ${_i}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: C, cy: T, rx: D, ry: D * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ g("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: S, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: A, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: P, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Uk = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Hk = Uk.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function C3({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Hk }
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
const Gk = de.out, qk = { duration: 0 }, Kk = typeof window > "u" ? j : tt;
function Yk({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = L(null), [r, o] = V({ status: "loading", instant: !1 }), s = L(t);
  s.current = t;
  const a = L(n);
  return a.current = n, Kk(() => {
    const l = i.current, c = (m, y) => o((w) => w.status === m && w.instant === y ? w : { status: m, instant: y });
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
function Xk({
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
  const f = me() === !0, { ref: h, status: p, instant: m } = Yk({ src: e, onReady: l, onError: c }), y = p === "ready", w = f || m, b = w ? qk : { duration: Q.arrive, ease: Gk };
  return /* @__PURE__ */ g(
    "div",
    {
      "aria-busy": p === "loading",
      "data-status": p,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: I("relative w-full overflow-hidden rounded-[6px]", d),
      children: [
        /* @__PURE__ */ u(
          X.img,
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
              w ? { opacity: y ? 1 : 0, filter: "blur(0px)", scale: 1 } : y ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: b
          }
        ),
        p === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u(H, { name: "image" }) }) : null
      ]
    }
  );
}
const zc = 3e4;
function Qk(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = V(() => Date.now());
  return j(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + zc - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < zc : !1;
}
function M3({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = J1(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = nf(e.builtAt), l = e.status === "failed", c = e.status === "building", d = e.status === "draft", f = Qk(c, e.buildingSince), h = Vf(), p = au(), m = e.thumbnailUrl && p ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
  return /* @__PURE__ */ g(
    "div",
    {
      onContextMenu: (y) => h.open(y, i ? void 0 : n),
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
                Xk,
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
          Er,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ g("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ g("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Zk, { name: e.name, onDone: (y) => r?.(y) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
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
          /* @__PURE__ */ u("span", { className: `min-w-0 truncate pl-3 ${l ? "text-warn" : ""}`, children: l ? "Failed" : s ?? (d ? "" : ai(e.revision)) })
        ] })
      ]
    }
  );
}
function Zk({ name: e, onDone: t }) {
  const [n, i] = V(e), r = L(!1), o = (s) => {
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
function A3({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Vf(), r = au(), o = nf(e.builtAt), s = e.pictures.slice(0, 4);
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
          className: I(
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
        Er,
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
function P3({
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
      n ? /* @__PURE__ */ u(pe, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(pe, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null,
    r
  ] });
}
function E3({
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
function D3({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ g(
    "div",
    {
      className: I("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        o ? /* @__PURE__ */ u("div", { className: "fixed inset-x-0 top-0 z-[1] h-[84px]", "data-tauri-drag-region": !0 }) : null,
        e,
        /* @__PURE__ */ u("div", { className: "relative flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Jk({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: I("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function L3({ children: e, className: t }) {
  return /* @__PURE__ */ u(Jk, { className: I("items-center justify-center", t), children: e });
}
const jc = { insert: "#B5893B", board: "#78818D", bulb: "#E8C77A", oring: "#5A5E66" }, e5 = /* @__PURE__ */ new Set(["screw", "insert", "nut", "washer", "magnet", "bumper", "zip_tie", "oring", "bearing", "pin"]);
function t5(e, t) {
  return e5.has(e.kind) ? t.some(
    (n) => n.kind === e.kind && n.size === e.size && (e.kind === "nut" || e.kind === "magnet" || e.kind === "bumper" || e.kind === "zip_tie" || e.kind === "oring" || e.kind === "bearing" || n.length === e.length) && (e.kind !== "nut" || (n.style ?? "hex") === (e.style ?? "hex")) && (e.kind !== "washer" || n.style === e.style) && (e.kind !== "screw" || n.head === e.head)
  ) : !0;
}
function R3({ items: e, saved: t, onManage: n }) {
  return /* @__PURE__ */ g("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((i) => {
      const r = !!t?.length && !t5(i, t);
      return /* @__PURE__ */ g("li", { className: "flex items-start gap-2 border-t border-line-soft px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: "flex w-4 shrink-0 pt-[5px]", "aria-hidden": !0, children: /* @__PURE__ */ u(
          "span",
          {
            className: "size-2 rounded-full",
            style: i.kind === "oring" ? { border: `2px solid ${jc.oring}` } : { backgroundColor: jc[i.kind] ?? "#5A5E66" }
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
function V3(e) {
  const t = /* @__PURE__ */ new Map();
  for (const i of e)
    for (const r of i ?? []) {
      const o = t.get(r.name), s = r.kind === "lamp_socket" || r.kind === "bulb";
      t.set(r.name, o ? { ...o, count: o.count + r.count } : { ...r, note: s ? r.note : void 0 });
    }
  const n = { board: -1, screw: 0, insert: 1, nut: 2, magnet: 3, weight: 4, nfc_tag: 4, bumper: 5, zip_tie: 6, oring: 7, bearing: 8, pin: 9, wall_screw: 10, strip: 11, lamp_socket: 12, bulb: 13, lamp_puck: 14 };
  return [...t.values()].sort((i, r) => (n[i.kind] ?? 15) - (n[r.kind] ?? 15) || i.name.localeCompare(r.name));
}
function F3({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ g(
    "header",
    {
      className: "panel chrome z-10 flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": "deep" } : {},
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
function I3() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function n5({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center px-4", t), children: e });
}
function $3({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(n5, { className: n, children: /* @__PURE__ */ g("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "text-label whitespace-nowrap text-ink", children: t })
  ] }) });
}
function O3({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: I("flex h-full items-center gap-1 px-3", t), children: e });
}
const i5 = ln(null);
function B3({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  const s = Me(i5);
  return /* @__PURE__ */ g("section", { className: "panel z-10 flex w-[304px] shrink-0 min-[1360px]:w-[372px] flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      ya,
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
function r5({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "chrome flex items-center gap-2 px-3.5 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "text-caption text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function s5({ rows: e }) {
  return /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u(r5, { children: "Set by the plan" }),
    /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-3.5 pb-3", children: e.map((t) => /* @__PURE__ */ g("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u(H, { name: "lock" }) }),
      /* @__PURE__ */ u("span", { className: "text-label truncate font-normal text-muted", children: te(t.name) }),
      /* @__PURE__ */ u("span", { className: "flex-1" }),
      /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: t.value })
    ] }, t.name)) })
  ] });
}
function z3({
  label: e,
  choices: t = !1,
  unsaved: n = 0,
  variantPicker: i,
  pinned: r,
  notes: o,
  params: s,
  problem: a,
  print: l,
  actions: c,
  printRef: d,
  cardRef: f,
  folded: h = !1,
  onFold: p
}) {
  const m = h && !t, y = i ? /* @__PURE__ */ g("div", { className: "flex h-10 items-center gap-2 border-b border-line-soft px-3.5", children: [
    /* @__PURE__ */ u("span", { className: "text-label flex-1 font-normal text-ink-soft", children: "Variant" }),
    i
  ] }) : null, w = /* @__PURE__ */ g(K, { children: [
    r?.length ? /* @__PURE__ */ u(s5, { rows: r }) : null,
    o
  ] });
  return /* @__PURE__ */ g(
    "aside",
    {
      "aria-label": "Settings and printing",
      className: `pointer-events-none z-10 flex w-[244px] shrink-0 flex-col items-end justify-between gap-4 *:pointer-events-auto ${m ? "absolute inset-y-0 right-0" : ""}`,
      children: [
        m ? /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            "aria-expanded": !1,
            title: "Show the sizes",
            onClick: () => p?.(!1),
            className: "panel chrome flex h-10 shrink-0 items-center gap-2.5 px-3.5 text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { className: "text-label font-medium text-ink-soft", children: e }),
              n ? /* @__PURE__ */ g("span", { className: "text-label text-accent-ink", children: [
                n,
                " unsaved"
              ] }) : null,
              /* @__PURE__ */ u(H, { name: "chevron-down", className: "text-ink-soft" })
            ]
          }
        ) : null,
        /* @__PURE__ */ u("section", { ref: f, "aria-label": "Settings", hidden: m, className: m ? void 0 : "panel flex min-h-0 w-full flex-col overflow-hidden", children: /* @__PURE__ */ u("div", { className: "flex min-h-0 scroll-pb-20 flex-col overflow-y-auto", children: s({ top: y, details: w }) }) }),
        /* @__PURE__ */ g("section", { ref: d, "aria-label": "Print", className: "panel flex max-h-[70%] w-full shrink-0 flex-col overflow-hidden", children: [
          /* @__PURE__ */ g("div", { className: "min-h-0 overflow-y-auto", children: [
            h && a ? /* @__PURE__ */ g("div", { className: "flex h-[38px] items-center gap-2 border-b border-line-soft px-3.5", children: [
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
const o5 = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, a5 = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function j3({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = o5[n];
  return /* @__PURE__ */ g("div", { className: "flex flex-col border-t border-line-soft first:border-t-0", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-[34px] w-full items-center gap-2 px-3.5 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: I("shrink-0", a5[n]), children: /* @__PURE__ */ u(H, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "text-label font-normal text-ink-soft", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "text-label min-w-0 truncate font-normal text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: I("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
function _3({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ u(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: I(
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
const yh = de.out, hs = 3;
function _c(e) {
  return typeof e == "boolean" ? e ? "on" : "off" : typeof e == "number" ? String(+e.toFixed(3)) : e;
}
function l5({ from: e, to: t }) {
  const [n, i] = [_c(e), _c(t)];
  return n.length + i.length > 24 ? "Changed" : `${n} → ${i}`;
}
function W3({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i,
  changes: r = [],
  onUndo: o,
  onAsk: s
}) {
  const a = me();
  return /* @__PURE__ */ u(Ve, { children: e ? /* @__PURE__ */ g(
    X.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: a ? 0 : Q.settle, ease: yh },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }),
        /* @__PURE__ */ g("div", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ u("span", { className: "text-label text-fail", children: r.length ? "These values don’t build" : `${ai(t)} did not build` }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null && n !== t ? /* @__PURE__ */ g("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            ai(n).toLowerCase(),
            ", the last one that built."
          ] }) : null,
          r.length ? /* @__PURE__ */ g("dl", { className: "flex flex-col gap-0.5 py-1", children: [
            r.slice(0, hs).map((l) => /* @__PURE__ */ g("div", { className: "text-caption flex justify-between gap-2", children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-ink-soft", children: te(l.name) }),
              /* @__PURE__ */ u("dd", { className: "shrink-0 text-ink", children: l5(l) })
            ] }, l.name)),
            r.length > hs ? /* @__PURE__ */ g("div", { className: "text-caption text-ink-soft", children: [
              "and ",
              r.length - hs,
              " more"
            ] }) : null
          ] }) : null,
          r.length && o || s ? /* @__PURE__ */ g("div", { className: "flex flex-wrap gap-1.5 pt-1 pb-0.5", children: [
            r.length && o ? /* @__PURE__ */ u(pe, { variant: "ink", onClick: o, children: "Undo" }) : null,
            s ? /* @__PURE__ */ u(pe, { title: "Writes the request in the chat for you to send", onClick: s, children: "Ask for a fix" }) : null
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function U3({
  problems: e,
  highlight: t,
  onHighlight: n,
  onAsk: i
}) {
  const r = me(), o = t != null ? e[t]?.message : void 0;
  return /* @__PURE__ */ u(Ve, { children: e.length > 0 ? /* @__PURE__ */ g(
    X.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : Q.settle, ease: yh },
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
                className: I(
                  "w-full rounded-sm px-1.5 py-[3px] text-left text-chat text-ink enabled:hover:bg-fail/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                  s.message === o && "bg-fail/8"
                ),
                children: s.message.charAt(0).toUpperCase() + s.message.slice(1)
              }
            ) }, `${s.rule}:${s.message}`)
          )) }),
          i ? /* @__PURE__ */ u("div", { className: "flex pt-1 pb-0.5", children: /* @__PURE__ */ u(pe, { title: "Writes the request in the chat for you to send", onClick: i, children: "Ask for a fix" }) }) : null
        ] })
      ]
    }
  ) : null });
}
function H3({ children: e }) {
  return /* @__PURE__ */ g("div", { className: "panel chrome flex min-h-8 max-w-full shrink-0 items-center gap-2 rounded-[8px] px-3 py-1", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "text-label text-ink", children: e })
  ] });
}
const Wc = de.out;
function G3({ open: e, expected: t, label: n = "Rebuilding" }) {
  return /* @__PURE__ */ u(Ve, { children: e ? /* @__PURE__ */ u(c5, { expected: t ?? null, label: n }, "building") : null });
}
function q3({ children: e, hint: t }) {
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
function c5({ expected: e, label: t }) {
  const n = me(), [i] = V(() => performance.now()), [r, o] = V(0), [s, a] = V(!1);
  return j(() => {
    const l = setInterval(() => o((performance.now() - i) / 1e3), 100), c = requestAnimationFrame(() => a(!0));
    return () => {
      clearInterval(l), cancelAnimationFrame(c);
    };
  }, [i]), /* @__PURE__ */ g(
    X.div,
    {
      role: "status",
      initial: { opacity: 0, y: n ? 0 : -6 },
      animate: { opacity: 1, y: 0, transition: { duration: Q.settle, ease: Wc, delay: 0.15 } },
      exit: { opacity: 0, y: n ? 0 : -6 },
      transition: { duration: Q.settle, ease: Wc },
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
const bh = de.out, u5 = 3e3;
function K3({ on: e }) {
  const t = me();
  return /* @__PURE__ */ u(Ve, { children: e ? /* @__PURE__ */ u(
    X.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: t ? 0 : Q.settle, ease: bh },
      "aria-hidden": !0,
      "data-testid": "working-frame",
      className: "pointer-events-none fixed inset-1 z-30 rounded-[12px] border-2 border-accent"
    }
  ) : null });
}
function Y3({ who: e, doing: t, finished: n = !1, onStop: i }) {
  const r = me(), o = L(e), [s, a] = V(!1), [l, c] = V(!1);
  j(() => {
    const h = o.current;
    if (o.current = e, c(!1), e || !h || !n) return a(!1);
    a(!0);
    const p = setTimeout(() => a(!1), u5);
    return () => clearTimeout(p);
  }, [e]);
  const d = e ? "working" : s ? "finished" : null, f = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: r ? 0 : Q.settle, ease: bh }
  };
  return /* @__PURE__ */ u("div", { role: "status", className: "pointer-events-none flex max-w-full justify-center empty:hidden", children: /* @__PURE__ */ u(Ve, { mode: "popLayout", initial: !1, children: d ? /* @__PURE__ */ u(
    X.div,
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
const d5 = de.out;
function X3({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = me() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ g(
    X.div,
    {
      ...s,
      transition: { duration: o ? 0 : Q.settle, ease: d5 },
      className: I("panel flex w-[260px] flex-col gap-2 p-4", r),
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
          t || !n ? null : /* @__PURE__ */ u(pe, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(pe, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const Uc = de.out;
function f5(e, t = 900) {
  const [n, i] = V({ direction: null, from: e, changeId: 0, flashing: !1 }), r = L(e), o = L(null);
  return j(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), j(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function Q3({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = f5(e, i), l = me(), c = t ? t(e) : String(e), [d, f] = V(c);
  j(() => {
    const m = setTimeout(() => f(c), 700);
    return () => clearTimeout(m);
  }, [c]);
  const h = { duration: l ? 0 : Q.settle, ease: Uc }, p = { duration: l ? 0 : Q.tick * 2, ease: Uc };
  return /* @__PURE__ */ g(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: I(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          X.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: I(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(Ve, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          X.span,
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
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(Ve, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          X.svg,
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
const h5 = de.out, Hc = [100, 93, 97, 88, 95, 91];
function p5(e, t) {
  return t > 1 && e === t - 1 ? 62 : Hc[(e * 7 + 3) % Hc.length];
}
function m5({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = V(!1), o = L(0);
  return j(() => {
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
function Z3({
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
  const { showSkeleton: c } = m5({ loading: e, delay: o, minVisible: s }), d = me(), f = L(null), h = L(null), [p, m] = V(!1), y = r ?? n * i, w = { duration: d ? 0 : Q.settle, ease: h5 };
  return j(() => {
    const b = f.current;
    if (!b || typeof ResizeObserver > "u") return;
    const N = () => m(b.scrollHeight - b.clientHeight > 1);
    N();
    const k = new ResizeObserver(N);
    return k.observe(b), h.current && k.observe(h.current), () => k.disconnect();
  }, []), /* @__PURE__ */ g(
    "div",
    {
      ref: f,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: p ? 0 : void 0,
      style: { height: y },
      className: I("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          X.div,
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
        /* @__PURE__ */ u(Ve, { initial: !1, children: c ? /* @__PURE__ */ u(
          X.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: w,
            children: Array.from({ length: n }, (b, N) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${p5(N, n)}%` } }) }, N))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Gc = de.out, qc = 0.35, g5 = 2200;
function J3({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = me(), l = Qe(), [c, d] = V(0), f = e === null;
  j(() => {
    if (!f || a) return;
    const k = performance.now();
    let S = requestAnimationFrame(function A() {
      const P = qc * (1 - Math.exp(-(performance.now() - k) / g5));
      d((C) => Math.max(C, P)), qc - P > 2e-3 && (S = requestAnimationFrame(A));
    });
    return () => cancelAnimationFrame(S);
  }, [f, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), p = Math.max(f ? c : 0, h), m = n ? Math.round(p * n) / n : p, y = Math.round(m * 100), w = !f && m >= 1, b = f ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${y}%` }, N = { duration: a ? 0 : Q.settle, ease: Gc };
  return /* @__PURE__ */ g("div", { className: I("w-full", s), children: [
    /* @__PURE__ */ g("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "text-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ g("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          X.span,
          {
            className: "text-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: f ? 1 : 0 },
            transition: N,
            children: r
          }
        ),
        /* @__PURE__ */ g(
          X.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: f ? 0 : 1 },
            transition: N,
            children: [
              y,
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
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (k, S) => /* @__PURE__ */ u(
          X.span,
          {
            "data-lit": S < Math.round(m * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: S < Math.round(m * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : Q.tick, ease: Gc }
          },
          S
        )) }) : /* @__PURE__ */ u(
          X.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: m },
            transition: N
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: w ? o : f ? r : "" })
  ] });
}
const ps = de.out, Kc = { duration: 0 }, Yc = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function x5({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = V(t), s = e ?? r, a = L(n);
  a.current = n;
  const l = L(i);
  l.current = i;
  const c = fe((m) => {
    o(m), a.current?.(m);
  }, []), d = fe(() => c("folded"), [c]), f = fe(() => c("open"), [c]), h = fe(() => c(s === "open" ? "folded" : "open"), [c, s]), p = fe(() => {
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
function eN({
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
  const h = me() === !0, p = Qe(), m = `${p}-body`, y = `${p}-title`, { state: w, open: b, dismissed: N, toggle: k, fold: S, dismiss: A } = x5({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), P = !!(t || n || i), C = { duration: h ? 0 : Q.settle, ease: ps };
  return /* @__PURE__ */ g(K, { children: [
    /* @__PURE__ */ u(
      X.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: N ? 0 : "auto", opacity: N ? 0 : 1 },
        transition: C,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ g(
          "div",
          {
            role: "region",
            "aria-labelledby": y,
            className: I("rounded-[12px] border", Yc[r].surface, f),
            children: [
              /* @__PURE__ */ g("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex shrink-0", Yc[r].mark), children: /* @__PURE__ */ u(H, { name: r === "neutral" ? "box" : "warning" }) }),
                P ? /* @__PURE__ */ g(
                  "button",
                  {
                    type: "button",
                    onClick: k,
                    onKeyDown: (T) => {
                      T.key !== "Escape" || !b || (T.stopPropagation(), S());
                    },
                    "aria-expanded": b,
                    "aria-controls": m,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: y, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        X.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: b ? 180 : 0 },
                          transition: h ? Kc : { duration: Q.tick, ease: ps },
                          children: /* @__PURE__ */ u(H, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: y, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(vi, { icon: "xmark", label: d, onClick: A }) : null
              ] }),
              P ? /* @__PURE__ */ u(
                X.div,
                {
                  id: m,
                  inert: !b,
                  initial: !1,
                  animate: { height: b ? "auto" : 0, opacity: b ? 1 : 0 },
                  transition: h ? Kc : { height: C, opacity: { duration: Q.tick, ease: ps, delay: b ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: w === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const y5 = de.out, vh = { duration: 0 }, b5 = { duration: Q.coast, ease: "linear", repeat: 1 / 0 };
function tN({ linger: e = 2e3 } = {}) {
  const [t, n] = V(null), i = L(0), r = L(null), o = fe(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = fe(
    (f) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...f, id: h, tone: "working" }), h;
    },
    [o]
  ), a = fe((f) => {
    n((h) => h && { ...h, ...f });
  }, []), l = fe(() => {
    o(), n(null);
  }, [o]), c = fe(
    (f) => {
      n((h) => h && { ...h, ...f, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), d = fe(
    (f) => {
      o(), n((h) => h && { ...h, ...f, tone: "fail" });
    },
    [o]
  );
  return j(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: d, dismiss: l };
}
function nN({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = me() === !0, o = v5(e, r ? 0 : Q.settle * 1e3), s = !e && o !== null, [a, l] = V(""), c = L(/* @__PURE__ */ new Set()), d = o?.tone ?? "working";
  return j(() => {
    if (!e) return;
    const f = `${e.id}:${d}`;
    c.current.has(f) || (c.current.add(f), l(
      d === "working" ? `${e.title} started.` : d === "done" ? `${e.title} finished.` : `${e.title} failed.${e.detail ? ` ${e.detail}` : ""}`
    ));
  }, [e, d]), /* @__PURE__ */ g("div", { role: "region", "aria-label": n, className: I("pointer-events-none flex justify-center", i), children: [
    o ? /* @__PURE__ */ g(
      X.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: s ? r ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 } : { opacity: 1, y: 0, scale: 1 },
        transition: r ? vh : { duration: Q.settle, ease: y5 },
        style: { transformOrigin: "50% 0%" },
        className: I(
          s ? "pointer-events-none" : "pointer-events-auto",
          "flex items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
          d === "fail" ? "max-w-[440px]" : "max-w-[320px]"
        ),
        children: [
          /* @__PURE__ */ u(w5, { tone: d, reduced: r }),
          /* @__PURE__ */ g("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: o.title }),
            o.detail ? /* @__PURE__ */ u(
              "span",
              {
                className: I(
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
function v5(e, t) {
  const [n, i] = V(e);
  return e && e !== n && i(e), j(() => {
    if (e) return;
    const r = setTimeout(() => i(null), t);
    return () => clearTimeout(r);
  }, [e, t]), e ?? n;
}
function w5({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u(H, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u(H, { name: "warning" }) }) : /* @__PURE__ */ u(
    X.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? vh : b5,
      children: /* @__PURE__ */ u(H, { name: "loader" })
    }
  );
}
const k5 = de.out, Xc = { duration: 0 }, N5 = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function iN({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = N5,
  className: r
}) {
  const o = me() === !0, [s, a] = V(0);
  j(() => {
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
      className: I(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(Ve, { initial: !1, children: e > 0 ? /* @__PURE__ */ g(
          X.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: Xc } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? Xc : { duration: Q.settle, ease: k5 },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u(H, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const wh = de.out, bn = { duration: 0 };
function T5({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function S5({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    X.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : Q.settle, ease: wh }
    }
  ) });
}
function C5() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function M5({ reduced: e }) {
  return /* @__PURE__ */ g(
    X.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? bn : { duration: Q.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const A5 = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function rN({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = T5({ steps: e, current: t, failed: n }), l = me() === !0, [c, d] = V("");
  j(() => {
    if (!a) return;
    const h = setTimeout(() => d(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const f = { duration: l ? 0 : Q.settle, ease: wh };
  return /* @__PURE__ */ g("div", { className: I("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ g(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(Ve, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            X.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: bn },
              transition: f,
              children: /* @__PURE__ */ u(S5, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            X.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: bn },
              transition: f,
              children: /* @__PURE__ */ u(C5, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            X.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: bn },
              transition: f,
              children: /* @__PURE__ */ u(M5, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            X.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: bn },
              transition: bn
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: I("text-caption min-w-0 flex-1 truncate transition-colors", A5[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: I(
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
const P5 = de.out, kh = /-?\d*\.?\d+/g, E5 = "12", D5 = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function L5(e) {
  const t = e.match(kh);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function R5(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(kh, E5);
    return { key: o, d: l, visible: !L5(l) };
  });
}
function sN({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = D5[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = be(() => R5(s, a), [s, a]), d = me() ? { duration: 0 } : { duration: Q.settle, ease: P5 };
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
        X.path,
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
const Nh = de.out;
function V5({ value: e }) {
  const t = me() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(Ve, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    X.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : Q.tick, ease: Nh },
      children: e
    },
    e
  ) }) });
}
function oN({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = V(0), o = L(!1), s = e.length;
  j(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, zt("scan"));
  }, [s]);
  const a = na(!0), l = e[0];
  if (!l) return null;
  const c = i + s, d = Math.min(i + 1, c), f = (h) => {
    r((p) => p + 1), t(l.id, h);
  };
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ g("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ g("span", { "aria-hidden": "true", className: "text-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(V5, { value: d }),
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
    /* @__PURE__ */ u(X.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(Ve, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ g(
      X.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: Q.settle, ease: Nh },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "text-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(pe, { variant: h.variant ?? "outline", onClick: () => f(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const F5 = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function I5(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Qc(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(F5);
  if (!n) return t;
  for (const i of I5(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function $5(e, t) {
  const n = Qc(e), i = Qc(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function O5(e, t) {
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
function B5(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Zc = 12;
function aN({ input: e, className: t }) {
  const [n, i] = V(null), [r, o] = V(!1), s = na(n !== null), a = B5(e), l = a?.before !== void 0 ? $5(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], d = O5(a.before ?? "", a.after), f = r ? d : d.slice(0, Zc);
  return /* @__PURE__ */ g("div", { className: I("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((p) => p === h ? null : h),
        className: I(
          "text-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(X.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && d.length > 0 ? /* @__PURE__ */ g("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      f.map((h, p) => /* @__PURE__ */ g(
        "span",
        {
          className: I(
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
      !r && d.length > Zc ? /* @__PURE__ */ u(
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
const Th = de.out;
function lN({ active: e, label: t = "Drop the photo here" }) {
  const n = me() === !0;
  return /* @__PURE__ */ u(Ve, { initial: !1, children: e ? /* @__PURE__ */ u(
    X.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : Q.tick, ease: Th },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function cN({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = V(0), s = me() === !0;
  return j(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: I("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(Ve, { initial: !1, children: /* @__PURE__ */ u(
    X.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : Q.settle, ease: Th },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
function uN(e, t, n) {
  const i = n?.find((r) => r.index === t)?.opening;
  return i ? i === "unclear" ? `${e}. The opening is hard to see in this photo.` : `${e}. The opening appears to face ${i} in this photo.` : e;
}
export {
  Ov as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  T3 as AddPrinterDialog,
  oN as ApprovalCard,
  l3 as AssistantMarkdown,
  Xk as BlurUpImage,
  a3 as BuildCard,
  W3 as BuildFailedBanner,
  pe as Button,
  B3 as ChatPanel,
  eN as CollapsibleBanner,
  rk as ConfirmDialog,
  cN as CyclingPlaceholder,
  f3 as DesignsCard,
  O2 as DetentMarks,
  lN as DropHint,
  aN as EditChips,
  S3 as EditPrinterDialog,
  E3 as EmptyProject,
  P3 as EmptyShelf,
  k3 as ExportMenu,
  fh as Floating,
  F3 as FloatingHeader,
  i5 as FoldChatContext,
  R3 as HardwareList,
  n5 as HeaderCell,
  I3 as HeaderDivider,
  O3 as HeaderIcons,
  $3 as HeaderStack,
  nk as HoldToConfirm,
  H as Icon,
  vi as IconButton,
  sN as IconMorph,
  xh as IsoBox,
  nN as LiveActivity,
  I2 as LoadingButton,
  C3 as Lockup,
  u3 as MeasurementCard,
  Er as Menu,
  iN as NewItemsPill,
  ya as PanelStrip,
  z3 as ParamRail,
  b3 as ParamSlider,
  v3 as ParamsPanel,
  M3 as PartCard,
  w3 as PartSize,
  N3 as PrinterMenu,
  U3 as ProblemsBanner,
  J3 as ProgressBar,
  A3 as ProjectCard,
  j3 as RailDisclosure,
  Xs as SegmentedControl,
  _3 as SharpEdges,
  p3 as SizeCard,
  Mk as SizesToggle,
  Z3 as SkeletonSwap,
  c3 as SpecCard,
  D3 as Stage,
  G3 as StageBuilding,
  Jk as StageColumn,
  L3 as StageEmpty,
  H3 as StageNotice,
  q3 as StageSize,
  Y3 as StageWorking,
  rN as TaskSteps,
  of as ToolStepCard,
  ay as ToolStepGroup,
  X3 as UpdateCard,
  Q3 as ValueFlash,
  x3 as VariantPicker,
  g3 as ViewerIsland,
  K3 as WorkingFrame,
  ui as adjustable,
  h3 as askedSizes,
  ao as bedLine,
  mh as brand,
  O5 as changedLines,
  Wv as changedSize,
  tf as clock,
  zt as cue,
  y3 as currentVariant,
  ma as decimals,
  $5 as diffDefaults,
  _v as dimensionSource,
  lk as dirtyValues,
  Q as duration,
  de as ease,
  yi as elapsedLabel,
  J1 as formatBbox,
  o3 as initials,
  En as isDark,
  Qc as keywordDefaults,
  m3 as motionUnit,
  uN as photoDescription,
  pa as rangeFor,
  Z5 as readSoundPrefs,
  yp as readThemeChoice,
  nf as relativeTime,
  pk as restLabel,
  ai as rev,
  J5 as setSoundEnabled,
  e3 as setSoundVolume,
  t3 as setThemeChoice,
  d3 as settledDesigns,
  ok as sliderRange,
  B5 as sourceEdit,
  hk as splitParams,
  s3 as stackLabel,
  n3 as startTheme,
  Ln as tidy,
  V3 as totalHardware,
  V2 as useAsyncAction,
  na as useAutoHeight,
  Yk as useBlurUpImage,
  x5 as useCollapsibleBanner,
  Vf as useContextMenu,
  i3 as useCopyToClipboard,
  tk as useHoldToConfirm,
  au as useIsDark,
  tN as useLiveActivity,
  m5 as useSkeletonSwap,
  $2 as useSliderDetents,
  T5 as useTaskSteps,
  f5 as useValueFlash,
  te as words
};
