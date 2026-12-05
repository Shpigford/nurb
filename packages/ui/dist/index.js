import * as Jn from "react";
import { useSyncExternalStore as rf, useState as F, useRef as D, useEffect as O, useCallback as J, createContext as Et, useLayoutEffect as Dt, useId as Ne, useContext as ue, useInsertionEffect as Ar, useMemo as he, Children as sf, isValidElement as of, Fragment as Cr, createElement as af, forwardRef as Nr, Component as lf } from "react";
import { jsx as u, jsxs as y, Fragment as W } from "react/jsx-runtime";
import R from "clsx";
import cf from "react-markdown";
import { DirectionalLight as uf, HemisphereLight as ff, Mesh as Je, PlaneGeometry as df, MeshStandardMaterial as Pr, ReplaceStencilOp as di, NotEqualStencilFunc as hf, DoubleSide as Mr, Group as Kt, LineSegments as qt, EdgesGeometry as Qa, LineBasicMaterial as Xe, BufferGeometry as ei, BufferAttribute as ti, MeshBasicMaterial as Nt, SphereGeometry as Za, Box3 as Yt, Vector3 as pe, Quaternion as Ls, IncrementWrapStencilOp as hi, BackSide as pf, AlwaysStencilFunc as mf, DecrementWrapStencilOp as pi, FrontSide as gf, Frustum as yf, Matrix4 as xf, BoxGeometry as bf, Scene as vf, Color as Vs, PerspectiveCamera as wf, Plane as kf, WebGLRenderer as Tf, Vector2 as Sf, Raycaster as Af } from "three";
import { OrbitControls as Cf } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader as Fs } from "three/addons/loaders/GLTFLoader.js";
import { createPortal as Ja } from "react-dom";
const el = {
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
function Nf(e) {
  return typeof e == "string" && Object.prototype.hasOwnProperty.call(el, e);
}
const Er = 0.05, Pf = 0.05, Mf = 1e-3, Ef = 4;
function Df(e, t, n, i) {
  const r = e.createOscillator();
  if (r.type = n.waveform, r.frequency.setValueAtTime(n.frequency, i), n.detune && (r.detune.value = n.detune), n.glideTo !== void 0) {
    const s = n.glideTime ?? n.attack + n.decay;
    r.frequency.exponentialRampToValueAtTime(n.glideTo, i + s);
  }
  const o = e.createGain();
  o.gain.setValueAtTime(1e-4, i), o.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), o.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), r.connect(o).connect(t), r.start(i), r.stop(i + n.attack + n.decay + Er);
}
function Rf(e, t, n, i) {
  const r = n.attack + n.decay + Er, o = Math.max(1, Math.floor(r * e.sampleRate)), s = e.createBuffer(1, o, e.sampleRate), a = s.getChannelData(0);
  for (let d = 0; d < o; d++)
    a[d] = 2 * Math.random() - 1;
  const l = e.createBufferSource();
  l.buffer = s;
  const c = e.createBiquadFilter();
  c.type = n.filterType, c.frequency.value = n.filterFrequency, n.filterQ !== void 0 && (c.Q.value = n.filterQ);
  const f = e.createGain();
  f.gain.setValueAtTime(1e-4, i), f.gain.exponentialRampToValueAtTime(n.peak, i + n.attack), f.gain.exponentialRampToValueAtTime(1e-4, i + n.attack + n.decay), l.connect(c).connect(f).connect(t), l.start(i), l.stop(i + r);
}
function Lf(e, t, n, i) {
  const r = e.createDelay(1);
  r.delayTime.value = i.delay;
  const o = e.createBiquadFilter();
  o.type = "lowpass", o.frequency.value = i.lowpass;
  const s = e.createGain();
  s.gain.value = i.feedback;
  const a = e.createGain();
  return a.gain.value = i.wet, t.connect(r), r.connect(o), o.connect(s), s.connect(r), o.connect(a), a.connect(n), [r, o, s, a];
}
function Vf(e) {
  return Math.max(...e.layers.map((t) => (t.offset ?? 0) + t.attack + t.decay + Er));
}
function Ff(e) {
  return !e || e.feedback <= 0 ? 0 : e.feedback >= 1 ? e.delay : e.delay * (1 + Math.ceil(Math.log(Mf) / Math.log(e.feedback)));
}
let mi = null;
function If(e) {
  if (mi)
    return mi;
  const t = e.createGain();
  t.gain.value = Ef;
  const n = e.createDynamicsCompressor();
  return n.threshold.value = -8, n.knee.value = 6, n.ratio.value = 12, n.attack.value = 2e-3, n.release.value = 0.08, t.connect(n).connect(e.destination), mi = t, t;
}
function Is(e, t, n) {
  const i = e.currentTime, r = If(e), o = e.createGain();
  o.gain.value = t.masterGain * n, o.connect(r);
  const s = t.shimmer ? Lf(e, o, r, t.shimmer) : [];
  for (const l of t.layers) {
    const c = i + (l.offset ?? 0);
    l.kind === "tone" ? Df(e, o, l, c) : Rf(e, o, l, c);
  }
  const a = (Vf(t) + Ff(t.shimmer) + Pf) * 1e3;
  setTimeout(() => {
    o.disconnect();
    for (const l of s)
      l.disconnect();
  }, a);
}
let yn = null, _i = !0, Ui = 1;
function tl(e, t) {
  return typeof e == "number" && Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : t;
}
function Of(e) {
  typeof e == "boolean" && (_i = e);
}
function Bf(e) {
  Ui = tl(e, Ui);
}
function $f() {
  if (yn)
    return yn;
  if (typeof window > "u")
    return null;
  const e = window.AudioContext ?? window.webkitAudioContext;
  if (!e)
    return null;
  try {
    yn = new e();
  } catch {
    return null;
  }
  return yn;
}
function jf(e = "chime", t) {
  if (!_i || !Nf(e) || typeof navigator < "u" && navigator.userActivation?.hasBeenActive === !1)
    return;
  const n = Ui * tl(t?.volume, 1);
  if (n === 0)
    return;
  const i = $f();
  if (!i)
    return;
  const r = el[e];
  if (i.state === "running")
    Is(i, r, n);
  else
    try {
      i.resume().then(() => {
        _i && i.state === "running" && Is(i, r, n);
      }, () => {
      });
    } catch {
    }
}
const St = "nurb-sound-enabled", Dr = "nurb-sound-volume", Os = "nurb-completion-sound", Rr = 0.6;
function st(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function $n(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
  }
}
function Lr(e) {
  return Number.isFinite(e) ? Math.min(1, Math.max(0, e)) : Rr;
}
function _v() {
  const e = st(Os);
  e !== null && (e === "off" && st(St) === null && $n(St, "off"), $n(Os, null));
  const t = st(St) !== "off", n = st(Dr), i = n === null ? Rr : Lr(Number(n));
  return Vr(t, i), { enabled: t, volume: i };
}
function Uv(e) {
  $n(St, e ? null : "off"), Vr(e, zf());
}
function Wv(e) {
  const t = Lr(e);
  $n(Dr, String(t)), Vr(st(St) !== "off", t);
}
function zf() {
  const e = st(Dr);
  return e === null ? Rr : Lr(Number(e));
}
function Vr(e, t) {
  try {
    Of(e), Bf(t);
  } catch {
  }
}
function Qe(e, t) {
  if (!(typeof window > "u") && st(St) !== "off")
    try {
      jf(e, t);
    } catch {
    }
}
const Wi = "nurb-theme", nl = typeof matchMedia == "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
function _f() {
  let e = null;
  try {
    e = localStorage.getItem(Wi);
  } catch {
  }
  return e === "light" || e === "dark" ? e : "system";
}
function Hi() {
  const e = _f(), t = e === "dark" || e === "system" && !!nl?.matches;
  document.documentElement.dataset.theme = t ? "dark" : "light";
}
function Hv(e) {
  try {
    e === "system" ? localStorage.removeItem(Wi) : localStorage.setItem(Wi, e);
  } catch {
  }
  Hi();
}
function Gv() {
  Hi(), nl?.addEventListener("change", Hi);
}
const il = () => document.documentElement.dataset.theme === "dark", Uf = (e) => {
  const t = new MutationObserver(e);
  return t.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => t.disconnect();
}, rl = () => rf(Uf, il, () => !1), _ = {
  tick: 0.09,
  settle: 0.24,
  arrive: 0.42,
  coast: 1.4
}, ee = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.65, 0, 0.35, 1]
};
function Kv({ timeout: e = 1500, onCopy: t, onError: n } = {}) {
  const [i, r] = F("idle"), o = D(null);
  O(() => () => {
    o.current && clearTimeout(o.current);
  }, []);
  const s = J(
    (l) => {
      r(l), o.current && clearTimeout(o.current), o.current = setTimeout(() => r("idle"), e);
    },
    [e]
  ), a = J(
    async (l) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(l);
        else if (!Wf(l)) throw new Error("clipboard unavailable");
        Qe("success"), t?.(l), s("copied");
      } catch (c) {
        Qe("error"), n?.(c), s("error");
      }
    },
    [t, n, s]
  );
  return { status: i, copy: a };
}
function Wf(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", document.body.appendChild(t);
  try {
    return t.select(), document.execCommand("copy");
  } finally {
    t.remove();
  }
}
const Hf = {
  share: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M6 1V8.75" }),
    /* @__PURE__ */ u("path", { d: "M8.25 3L6 0.75L3.75 3" }),
    /* @__PURE__ */ u("path", { d: "M3 5.25H2.75C1.645 5.25 0.75 6.145 0.75 7.25V9.25C0.75 10.355 1.645 11.25 2.75 11.25H9.25C10.355 11.25 11.25 10.355 11.25 9.25V7.25C11.25 6.145 10.355 5.25 9.25 5.25H9" })
  ] }),
  "chevron-left": /* @__PURE__ */ u("polyline", { points: "7.75 1.75 3.5 6 7.75 10.25" }),
  "chevron-down": /* @__PURE__ */ u("polyline", { points: "1.75 4.25 6 8.5 10.25 4.25" }),
  "chevron-up": /* @__PURE__ */ u("polyline", { points: "10.25 7.75 6 3.5 1.75 7.75" }),
  check: /* @__PURE__ */ u("path", { d: "m1.76,7.004l2.25,3L10.24,1.746" }),
  warning: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "10.125", r: ".875", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "4.75", x2: "6", y2: "7.75" }),
    /* @__PURE__ */ u("path", { d: "m8.625,10.25h1.164c1.123,0,1.826-1.216,1.265-2.189L7.265,1.484c-.562-.975-1.969-.975-2.53,0L.946,8.061c-.561.973.142,2.189,1.265,2.189h1.164" })
  ] }),
  lock: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.5", x2: "6", y2: "8.5" }),
    /* @__PURE__ */ u("path", { d: "m3.75,4.75v-1.75c0-1.243,1.007-2.25,2.25-2.25h0c1.243,0,2.25,1.007,2.25,2.25v1.75" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "4.75", width: "9.5", height: "6.5", rx: "1.5", ry: "1.5" })
  ] }),
  plus: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: "10.75", x2: "6", y2: "1.25" })
  ] }),
  minus: /* @__PURE__ */ u("line", { x1: "10.75", y1: "6", x2: "1.25", y2: "6" }),
  camera: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "3.25", cy: "5.75", r: ".75", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: ".75", y: "3.25", width: "10.5", height: "8", rx: "2", ry: "2" }),
    /* @__PURE__ */ u("line", { x1: "2.75", y1: ".75", x2: "4.75", y2: ".75" }),
    /* @__PURE__ */ u("circle", { cx: "7.25", cy: "7.25", r: "1", fill: "currentColor" })
  ] }),
  search: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "7.652", y1: "7.652", x2: "10.75", y2: "10.75" }),
    /* @__PURE__ */ u("circle", { cx: "5", cy: "5", r: "3.75" })
  ] }),
  xmark: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "2.25", y1: "9.75", x2: "9.75", y2: "2.25" }),
    /* @__PURE__ */ u("line", { x1: "9.75", y1: "9.75", x2: "2.25", y2: "2.25" })
  ] }),
  image: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "m2.32,10.516l4.723-4.723c.391-.391,1.024-.391,1.414,0l2.293,2.293" }),
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("rect", { x: "1.25", y: "1.25", width: "9.5", height: "9.5", rx: "2", ry: "2" })
  ] }),
  download: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "7.75", x2: "6", y2: ".75" }),
    /* @__PURE__ */ u("polyline", { points: "3.75 5.75 6 8 8.25 5.75" }),
    /* @__PURE__ */ u("path", { d: "m8.69,2.75c1.028,0,1.888.779,1.99,1.801l.35,3.5c.118,1.177-.807,2.199-1.99,2.199H2.96c-1.183,0-2.108-1.022-1.99-2.199l.35-3.5c.102-1.022.963-1.801,1.99-1.801" })
  ] }),
  expand: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "m1.25,4.25v-1c0-1.105.895-2,2-2h1" }),
    /* @__PURE__ */ u("path", { d: "m7.75,1.25h1c1.105,0,2,.895,2,2v1" }),
    /* @__PURE__ */ u("path", { d: "m10.75,7.75v1c0,1.105-.895,2-2,2h-1" }),
    /* @__PURE__ */ u("path", { d: "m4.25,10.75h-1c-1.105,0-2-.895-2-2v-1" })
  ] }),
  eye: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M5.99997 10.25C8.64947 10.25 10.2021 8.38538 10.9485 7.12628C11.3599 6.43238 11.3599 5.56762 10.9485 4.87372C10.2021 3.61462 8.64937 1.75 5.99997 1.75C3.42267 1.75 1.87667 3.53288 1.10727 4.78918C0.649466 5.53658 0.649466 6.46338 1.10727 7.21088C1.87667 8.46718 3.42267 10.25 5.99997 10.25Z" }),
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1.25", fill: "currentColor" })
  ] }),
  "arrow-up": /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6", y1: "11", x2: "6", y2: "1.25" }),
    /* @__PURE__ */ u("polyline", { points: "9.25 4.25 6 1 2.75 4.25" })
  ] }),
  link: /* @__PURE__ */ y(W, { children: [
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
  loader: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M6 2.25V0.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.5", d: "M6 11.25V9.75" }),
    /* @__PURE__ */ u("path", { opacity: "0.75", d: "M9.75488 5.995L11.2549 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.25", d: "M0.754883 5.995L2.25488 5.995" }),
    /* @__PURE__ */ u("path", { opacity: "0.88", d: "M8.65321 3.3449L9.71387 2.28424" }),
    /* @__PURE__ */ u("path", { opacity: "0.38", d: "M2.28895 9.70885L3.34961 8.64819" }),
    /* @__PURE__ */ u("path", { opacity: "0.63", d: "M8.66004 8.64811L9.7207 9.70877" }),
    /* @__PURE__ */ u("path", { opacity: "0.13", d: "M2.29627 2.28416L3.35693 3.34482" })
  ] }),
  dots: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "2", cy: "6", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("circle", { cx: "10", cy: "6", r: "1", fill: "currentColor", stroke: "none" })
  ] }),
  trash: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "1", y1: "2.25", x2: "11", y2: "2.25" }),
    /* @__PURE__ */ u("path", { d: "m4.75,2.25v-1c0-.276.224-.5.5-.5h1.5c.276,0,.5.224.5.5v1" }),
    /* @__PURE__ */ u("path", { d: "m9.5,4.75l-.195,5.058c-.031.805-.693,1.442-1.499,1.442h-3.613c-.806,0-1.468-.637-1.499-1.442l-.195-5.058" })
  ] }),
  ruler: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "6.623", y1: "6.623", x2: "7.754", y2: "7.754" }),
    /* @__PURE__ */ u("line", { x1: "7.873", y1: "4.373", x2: "9.504", y2: "6.004" }),
    /* @__PURE__ */ u("line", { x1: "4.373", y1: "7.873", x2: "6.004", y2: "9.504" }),
    /* @__PURE__ */ u("rect", { x: ".42", y: "3.52", width: "11.161", height: "4.96", rx: "1.086", ry: "1.086", transform: "translate(-2.485 6) rotate(-45)" })
  ] }),
  gear: /* @__PURE__ */ y(W, { children: [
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
  user: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "6", cy: "2.491", r: "1.75" }),
    /* @__PURE__ */ u("path", { d: "m9.425,10.458c.551-.255.759-.92.458-1.446-.773-1.349-2.215-2.262-3.882-2.262s-3.11.912-3.882,2.262c-.301.526-.093,1.192.458,1.446,2.283,1.056,4.566,1.056,6.849,0Z" })
  ] }),
  logout: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "M5.75 3.25V2.25c0-.828.672-1.5 1.5-1.5h2.5c.828 0 1.5.672 1.5 1.5v7.5c0 .828-.672 1.5-1.5 1.5h-2.5c-.828 0-1.5-.672-1.5-1.5v-1" }),
    /* @__PURE__ */ u("line", { x1: "8.25", y1: "6", x2: "1", y2: "6" }),
    /* @__PURE__ */ u("polyline", { points: "3 3.75 .75 6 3 8.25" })
  ] }),
  box: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("line", { x1: "1.25", y1: "3.75", x2: "10.75", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "6", y1: ".75", x2: "6", y2: "3.75" }),
    /* @__PURE__ */ u("line", { x1: "3.75", y1: "8.25", x2: "5.25", y2: "8.25" }),
    /* @__PURE__ */ u("path", { d: "m1.25,3.75l1.461-2.504c.179-.307.508-.496.864-.496h4.851c.356,0,.685.189.864.496l1.461,2.504v5c0,1.105-.895,2-2,2H3.25c-1.105,0-2-.895-2-2V3.75Z" })
  ] }),
  copy: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("rect", { x: "3.25", y: ".75", width: "8", height: "8", rx: "1.5", ry: "1.5" }),
    /* @__PURE__ */ u("path", { d: "m8.25,11.25H2.25c-.828,0-1.5-.672-1.5-1.5V3.75" })
  ] }),
  folder: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("path", { d: "m.75,7.25V3.25c0-1.105.895-2,2-2h1.701c.607,0,1.18.275,1.56.748l.603.752h2.636c1.105,0,2,.895,2,2v2.5" }),
    /* @__PURE__ */ u("path", { d: "m2.75,5.25h6.5c1.105,0,2,.895,2,2v1.5c0,1.105-.895,2-2,2H2.75c-1.105,0-2-.895-2-2v-1.5c0-1.105.895-2,2-2Z" })
  ] }),
  tag: /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u("circle", { cx: "4", cy: "4", r: "1", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ u("path", { d: "m1.25,2.25v3.086c0,.265.105.52.293.707l4.105,4.105c.781.781,2.047.781,2.828,0l1.672-1.672c.781-.781.781-2.047,0-2.828L6.043,1.543c-.188-.188-.442-.293-.707-.293h-3.086c-.552,0-1,.448-1,1Z" })
  ] }),
  pointer: /* @__PURE__ */ u("path", { d: "m1.455.814l9.367,3.422c.447.163.434.801-.019.946l-4.258,1.363-1.363,4.258c-.145.454-.782.467-.946.019L.814,1.455c-.146-.399.242-.787.641-.641Z" })
};
function $({ name: e, className: t, ...n }) {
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
      children: Hf[e]
    }
  );
}
const Fr = Et({});
function on(e) {
  const t = D(null);
  return t.current === null && (t.current = e()), t.current;
}
const Gf = typeof window < "u", Xt = Gf ? Dt : O, an = /* @__PURE__ */ Et(null);
function Ir(e, t) {
  e.indexOf(t) === -1 && e.push(t);
}
function ft(e, t) {
  const n = e.indexOf(t);
  n > -1 && e.splice(n, 1);
}
const Re = (e, t, n) => n > t ? t : n < e ? e : n;
function Gi(e, t) {
  return t ? `${e}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${t}` : e;
}
let ht = () => {
}, Ce = () => {
};
typeof process < "u" && process.env?.NODE_ENV !== "production" && (ht = (e, t, n) => {
  !e && typeof console < "u" && console.warn(Gi(t, n));
}, Ce = (e, t, n) => {
  if (!e)
    throw new Error(Gi(t, n));
});
const _e = {}, Or = (e) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e), Br = (e) => typeof e == "object" && e !== null, $r = (e) => /^0[^.\s]+$/u.test(e);
// @__NO_SIDE_EFFECTS__
function sl(e) {
  let t;
  return () => (t === void 0 && (t = e()), t);
}
const De = /* @__NO_SIDE_EFFECTS__ */ (e) => e, ln = (...e) => e.reduce((t, n) => (i) => n(t(i))), Pt = /* @__NO_SIDE_EFFECTS__ */ (e, t, n) => {
  const i = t - e;
  return i ? (n - e) / i : 1;
};
class jn {
  constructor() {
    this.subscriptions = [];
  }
  add(t) {
    return Ir(this.subscriptions, t), () => this.remove(t);
  }
  remove(t) {
    ft(this.subscriptions, t);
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
const ve = /* @__NO_SIDE_EFFECTS__ */ (e) => e * 1e3, Se = /* @__NO_SIDE_EFFECTS__ */ (e) => e / 1e3, ol = /* @__NO_SIDE_EFFECTS__ */ (e, t) => t ? e * (1e3 / t) : 0, Bs = /* @__PURE__ */ new Set();
function ni(e, t, n) {
  e || Bs.has(t) || (console.warn(Gi(t, n)), Bs.add(t));
}
const Kf = (e, t, n) => {
  const i = t - e;
  return ((n - e) % i + i) % i + e;
}, al = (e, t, n) => (((1 - 3 * n + 3 * t) * e + (3 * n - 6 * t)) * e + 3 * t) * e, qf = 1e-7, Yf = 12;
function Xf(e, t, n, i, r) {
  let o, s, a = 0;
  do
    s = t + (n - t) / 2, o = al(s, i, r) - e, o > 0 ? n = s : t = s;
  while (Math.abs(o) > qf && ++a < Yf);
  return s;
}
// @__NO_SIDE_EFFECTS__
function cn(e, t, n, i) {
  if (e === t && n === i)
    return De;
  const r = (o) => Xf(o, 0, 1, e, n);
  return (o) => o === 0 || o === 1 ? o : al(r(o), t, i);
}
const ll = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => t <= 0.5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2, jr = /* @__NO_SIDE_EFFECTS__ */ (e) => (t) => 1 - e(1 - t), cl = /* @__PURE__ */ cn(0.33, 1.53, 0.69, 0.99), zr = /* @__PURE__ */ jr(cl), ul = /* @__PURE__ */ ll(zr), fl = (e) => e >= 1 ? 1 : (e *= 2) < 1 ? 0.5 * zr(e) : 0.5 * (2 - Math.pow(2, -10 * (e - 1))), _r = (e) => 1 - Math.sin(Math.acos(e)), dl = /* @__PURE__ */ jr(_r), hl = /* @__PURE__ */ ll(_r), Qf = /* @__PURE__ */ cn(0.42, 0, 1, 1), Zf = /* @__PURE__ */ cn(0, 0, 0.58, 1), pl = /* @__PURE__ */ cn(0.42, 0, 0.58, 1), ml = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] != "number";
// @__NO_SIDE_EFFECTS__
function gl(e, t) {
  return /* @__PURE__ */ ml(e) ? e[Kf(0, e.length, t)] : e;
}
const yl = /* @__NO_SIDE_EFFECTS__ */ (e) => Array.isArray(e) && typeof e[0] == "number", $s = {
  linear: De,
  easeIn: Qf,
  easeInOut: pl,
  easeOut: Zf,
  circIn: _r,
  circInOut: hl,
  circOut: dl,
  backIn: zr,
  backInOut: ul,
  backOut: cl,
  anticipate: fl
}, Jf = (e) => typeof e == "string", js = (e) => {
  if (/* @__PURE__ */ yl(e)) {
    Ce(e.length === 4, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
    const [t, n, i, r] = e;
    return /* @__PURE__ */ cn(t, n, i, r);
  } else if (Jf(e))
    return Ce($s[e] !== void 0, `Invalid easing type '${e}'`, "invalid-easing-type"), $s[e];
  return e;
}, xn = [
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
function ed(e) {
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
    schedule: (c, f = !1, d = !1) => {
      const m = d && i ? t : n;
      return f && o.add(c), m.add(c), c;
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
      const f = t;
      t = n, n = f, t.forEach(a), t.clear(), i = !1, r && (r = !1, l.process(c));
    }
  };
  return l;
}
const td = 40;
function xl(e, t) {
  let n = !1, i = !0;
  const r = {
    delta: 0,
    timestamp: 0,
    isProcessing: !1
  }, o = () => n = !0, s = xn.reduce((v, T) => (v[T] = ed(o), v), {}), { setup: a, read: l, resolveKeyframes: c, preUpdate: f, update: d, preRender: h, render: m, postRender: p } = s, g = () => {
    const v = _e.useManualTiming, T = v ? r.timestamp : performance.now();
    n = !1, v || (r.delta = i ? 1e3 / 60 : Math.max(Math.min(T - r.timestamp, td), 1)), r.timestamp = T, r.isProcessing = !0, a.process(r), l.process(r), c.process(r), f.process(r), d.process(r), h.process(r), m.process(r), p.process(r), r.isProcessing = !1, n && t && (i = !1, e(g));
  }, b = () => {
    n = !0, i = !0, r.isProcessing || e(g);
  };
  return { schedule: xn.reduce((v, T) => {
    const E = s[T];
    return v[T] = (C, S = !1, N = !1) => (n || b(), E.schedule(C, S, N)), v;
  }, {}), cancel: (v) => {
    for (let T = 0; T < xn.length; T++)
      s[xn[T]].cancel(v);
  }, state: r, steps: s };
}
const { schedule: G, cancel: Ue, state: ae, steps: gi } = /* @__PURE__ */ xl(typeof requestAnimationFrame < "u" ? requestAnimationFrame : De, !0);
let Mn;
function nd() {
  Mn = void 0;
}
const de = {
  now: () => (Mn === void 0 && de.set(ae.isProcessing || _e.useManualTiming ? ae.timestamp : performance.now()), Mn),
  set: (e) => {
    Mn = e, queueMicrotask(nd);
  }
}, At = (e) => Math.round(e * 1e5) / 1e5, bl = (e) => (t) => typeof t == "string" && t.startsWith(e), vl = /* @__PURE__ */ bl("--"), id = /* @__PURE__ */ bl("var(--"), Ur = (e) => id(e) ? rd.test(e.split("/*")[0].trim()) : !1, rd = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
function zs(e) {
  return typeof e != "string" ? !1 : e.split("/*")[0].includes("var(--");
}
const Rt = {
  test: (e) => typeof e == "number",
  parse: parseFloat,
  transform: (e) => e
}, Qt = {
  ...Rt,
  transform: (e) => Re(0, 1, e)
}, bn = {
  ...Rt,
  default: 1
}, Wr = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function sd(e) {
  return e == null;
}
const od = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu, Hr = (e, t) => (n) => !!(typeof n == "string" && od.test(n) && n.startsWith(e) || t && !sd(n) && Object.prototype.hasOwnProperty.call(n, t)), wl = (e, t, n) => (i) => {
  if (typeof i != "string")
    return i;
  const [r, o, s, a] = i.match(Wr);
  return {
    [e]: parseFloat(r),
    [t]: parseFloat(o),
    [n]: parseFloat(s),
    alpha: a !== void 0 ? parseFloat(a) : 1
  };
}, ad = (e) => Re(0, 255, e), yi = {
  ...Rt,
  transform: (e) => Math.round(ad(e))
}, ot = {
  test: /* @__PURE__ */ Hr("rgb", "red"),
  parse: /* @__PURE__ */ wl("red", "green", "blue"),
  transform: ({ red: e, green: t, blue: n, alpha: i = 1 }) => "rgba(" + yi.transform(e) + ", " + yi.transform(t) + ", " + yi.transform(n) + ", " + At(Qt.transform(i)) + ")"
};
function ld(e) {
  let t = "", n = "", i = "", r = "";
  return e.length > 5 ? (t = e.substring(1, 3), n = e.substring(3, 5), i = e.substring(5, 7), r = e.substring(7, 9)) : (t = e.substring(1, 2), n = e.substring(2, 3), i = e.substring(3, 4), r = e.substring(4, 5), t += t, n += n, i += i, r += r), {
    red: parseInt(t, 16),
    green: parseInt(n, 16),
    blue: parseInt(i, 16),
    alpha: r ? parseInt(r, 16) / 255 : 1
  };
}
const Ki = {
  test: /* @__PURE__ */ Hr("#"),
  parse: ld,
  transform: ot.transform
}, un = /* @__NO_SIDE_EFFECTS__ */ (e) => ({
  test: (t) => typeof t == "string" && t.endsWith(e) && t.split(" ").length === 1,
  parse: parseFloat,
  transform: (t) => `${t}${e}`
}), Be = /* @__PURE__ */ un("deg"), Fe = /* @__PURE__ */ un("%"), L = /* @__PURE__ */ un("px"), cd = /* @__PURE__ */ un("vh"), ud = /* @__PURE__ */ un("vw"), _s = {
  ...Fe,
  parse: (e) => Fe.parse(e) / 100,
  transform: (e) => Fe.transform(e * 100)
}, bt = {
  test: /* @__PURE__ */ Hr("hsl", "hue"),
  parse: /* @__PURE__ */ wl("hue", "saturation", "lightness"),
  transform: ({ hue: e, saturation: t, lightness: n, alpha: i = 1 }) => "hsla(" + Math.round(e) + ", " + Fe.transform(At(t)) + ", " + Fe.transform(At(n)) + ", " + At(Qt.transform(i)) + ")"
}, le = {
  test: (e) => ot.test(e) || Ki.test(e) || bt.test(e),
  parse: (e) => ot.test(e) ? ot.parse(e) : bt.test(e) ? bt.parse(e) : Ki.parse(e),
  transform: (e) => typeof e == "string" ? e : e.hasOwnProperty("red") ? ot.transform(e) : bt.transform(e),
  getAnimatableNone: (e) => {
    const t = le.parse(e);
    return t.alpha = 0, le.transform(t);
  }
}, fd = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu, kl = /* @__PURE__ */ new RegExp(Wr.source), Tl = /* @__PURE__ */ new RegExp(fd.source, "i");
function dd(e) {
  return isNaN(e) && typeof e == "string" && (kl.test(e) || Tl.test(e));
}
const Sl = "number", Al = "color", hd = "var", pd = "var(", Us = "${}", md = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function gd(e) {
  const t = e.toString();
  return kl.test(t) || Tl.test(t);
}
function Zt(e) {
  const t = e.toString(), n = [], i = {
    color: [],
    number: [],
    var: []
  }, r = [];
  let o = 0;
  const a = t.replace(md, (l) => (le.test(l) ? (i.color.push(o), r.push(Al), n.push(le.parse(l))) : l.startsWith(pd) ? (i.var.push(o), r.push(hd), n.push(l)) : (i.number.push(o), r.push(Sl), n.push(parseFloat(l))), ++o, Us)).split(Us);
  return { values: n, split: a, indexes: i, types: r };
}
function yd(e) {
  return Zt(e).values;
}
function Cl({ split: e, types: t }) {
  const n = e.length;
  return (i) => {
    let r = "";
    for (let o = 0; o < n; o++)
      if (r += e[o], i[o] !== void 0) {
        const s = t[o];
        s === Sl ? r += At(i[o]) : s === Al ? r += le.transform(i[o]) : r += i[o];
      }
    return r;
  };
}
function xd(e) {
  return Cl(Zt(e));
}
const bd = (e) => typeof e == "number" ? 0 : le.test(e) ? le.getAnimatableNone(e) : e, vd = (e, t) => typeof e == "number" ? t?.trim().endsWith("/") ? e : 0 : bd(e);
function wd(e) {
  const t = Zt(e);
  return Cl(t)(t.values.map((i, r) => vd(i, t.split[r])));
}
const Ae = {
  test: dd,
  parse: yd,
  createTransformer: xd,
  getAnimatableNone: wd
};
function xi(e, t, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e;
}
function kd({ hue: e, saturation: t, lightness: n, alpha: i }) {
  e /= 360, t /= 100, n /= 100;
  let r = 0, o = 0, s = 0;
  if (!t)
    r = o = s = n;
  else {
    const a = n < 0.5 ? n * (1 + t) : n + t - n * t, l = 2 * n - a;
    r = xi(l, a, e + 1 / 3), o = xi(l, a, e), s = xi(l, a, e - 1 / 3);
  }
  return {
    red: Math.round(r * 255),
    green: Math.round(o * 255),
    blue: Math.round(s * 255),
    alpha: i
  };
}
function zn(e, t) {
  return (n) => n > 0 ? t : e;
}
const q = (e, t, n) => e + (t - e) * n, bi = (e, t, n) => {
  const i = e * e, r = n * (t * t - i) + i;
  return r < 0 ? 0 : Math.sqrt(r);
}, Td = [Ki, ot, bt], Sd = (e) => Td.find((t) => t.test(e));
function Ws(e) {
  const t = Sd(e);
  if (!t)
    return ht(!1, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !1;
  let n = t.parse(e);
  return t === bt && (n = kd(n)), n;
}
const Hs = (e, t) => {
  const n = Ws(e), i = Ws(t);
  if (!n || !i)
    return zn(e, t);
  const r = { ...n };
  return (o) => (r.red = bi(n.red, i.red, o), r.green = bi(n.green, i.green, o), r.blue = bi(n.blue, i.blue, o), r.alpha = q(n.alpha, i.alpha, o), ot.transform(r));
}, qi = /* @__PURE__ */ new Set(["none", "hidden"]);
function Ad(e, t) {
  return qi.has(e) ? (n) => n <= 0 ? e : t : (n) => n >= 1 ? t : e;
}
function Cd(e, t) {
  return (n) => q(e, t, n);
}
function Gr(e) {
  return typeof e == "number" ? Cd : typeof e == "string" ? Ur(e) ? zn : le.test(e) ? Hs : Md : Array.isArray(e) ? Nl : typeof e == "object" ? le.test(e) ? Hs : Nd : zn;
}
function Nl(e, t) {
  const n = [...e], i = n.length, r = e.map((o, s) => Gr(o)(o, t[s]));
  return (o) => {
    for (let s = 0; s < i; s++)
      n[s] = r[s](o);
    return n;
  };
}
function Nd(e, t) {
  const n = { ...e, ...t }, i = {};
  for (const r in n)
    e[r] !== void 0 && t[r] !== void 0 && (i[r] = Gr(e[r])(e[r], t[r]));
  return (r) => {
    for (const o in i)
      n[o] = i[o](r);
    return n;
  };
}
function Pd(e, t) {
  const n = [], i = { color: 0, var: 0, number: 0 };
  for (let r = 0; r < t.values.length; r++) {
    const o = t.types[r], s = e.indexes[o][i[o]], a = e.values[s] ?? 0;
    n[r] = a, i[o]++;
  }
  return n;
}
const Md = (e, t) => {
  const n = Ae.createTransformer(t), i = Zt(e), r = Zt(t);
  return i.indexes.var.length === r.indexes.var.length && i.indexes.color.length === r.indexes.color.length && i.indexes.number.length >= r.indexes.number.length ? qi.has(e) && !r.values.length || qi.has(t) && !i.values.length ? Ad(e, t) : ln(Nl(Pd(i, r), r.values), n) : (ht(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), zn(e, t));
}, Gs = /^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;
function Ed(e, t) {
  const n = Gs.exec(e);
  if (!n)
    return;
  const i = Gs.exec(t);
  if (!i || n[2] !== i[2])
    return;
  const r = n[2], o = parseFloat(n[1]), s = parseFloat(i[1]);
  return (a) => At(q(o, s, a)) + r;
}
function Kr(e, t, n) {
  if (typeof e == "number" && typeof t == "number" && typeof n == "number")
    return q(e, t, n);
  if (typeof e == "string" && typeof t == "string") {
    const r = Ed(e, t);
    if (r)
      return r;
  }
  return Gr(e)(e, t);
}
const Dd = (e) => {
  const t = ({ timestamp: n }) => e(n);
  return {
    start: (n = !0) => G.update(t, n),
    stop: () => Ue(t),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => ae.isProcessing ? ae.timestamp : de.now()
  };
}, Pl = (e, t, n = 10) => {
  let i = "";
  const r = Math.max(Math.round(t / n), 2);
  for (let o = 0; o < r; o++)
    i += Math.round(e(o / (r - 1)) * 1e4) / 1e4 + ", ";
  return `linear(${i.substring(0, i.length - 2)})`;
}, qr = 2e4;
function Yr(e, t = 50, n = qr, i) {
  let r = 0, o = e.next(r);
  for (; !o.done && r < n; )
    r += t, o = e.next(r);
  return r >= n ? 1 / 0 : r;
}
function Ml(e, t = 100, n) {
  const i = n({ ...e, keyframes: [0, t] }), r = Math.min(Yr(i), qr);
  return {
    type: "keyframes",
    ease: (o) => i.next(r * o).value / t,
    duration: /* @__PURE__ */ Se(r)
  };
}
const ne = {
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
function Yi(e, t) {
  return e * Math.sqrt(1 - t * t);
}
const Rd = 12;
function Ld(e, t, n) {
  let i = n;
  for (let r = 1; r < Rd; r++)
    i = i - e(i) / t(i);
  return i;
}
const vi = 1e-3;
function Vd({ duration: e = ne.duration, bounce: t = ne.bounce, velocity: n = ne.velocity, mass: i = ne.mass }) {
  let r, o;
  ht(e <= /* @__PURE__ */ ve(ne.maxDuration), "Spring duration must be 10 seconds or less", "spring-duration-limit");
  let s = 1 - t;
  s = Re(ne.minDamping, ne.maxDamping, s), e = Re(ne.minDuration, ne.maxDuration, /* @__PURE__ */ Se(e)), s < 1 ? (r = (c) => {
    const f = c * s, d = f * e, h = f - n, m = Yi(c, s), p = Math.exp(-d);
    return vi - h / m * p;
  }, o = (c) => {
    const d = c * s * e, h = d * n + n, m = s * s * c * c * e, p = Math.exp(-d), g = Yi(c * c, s);
    return (-r(c) + vi > 0 ? -1 : 1) * ((h - m) * p) / g;
  }) : (r = (c) => {
    const f = Math.exp(-c * e), d = (c - n) * e + 1;
    return -vi + f * d;
  }, o = (c) => {
    const f = Math.exp(-c * e), d = (n - c) * (e * e);
    return f * d;
  });
  const a = 5 / e, l = Ld(r, o, a);
  if (e = /* @__PURE__ */ ve(e), isNaN(l))
    return {
      stiffness: ne.stiffness,
      damping: ne.damping,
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
const El = ["duration", "bounce"], Dl = ["stiffness", "damping", "mass"];
function _n(e, t) {
  return t.some((n) => e[n] !== void 0);
}
function Fd(e) {
  let t = {
    velocity: ne.velocity,
    stiffness: ne.stiffness,
    damping: ne.damping,
    mass: ne.mass,
    isResolvedFromDuration: !1,
    ...e
  };
  if (!_n(e, Dl) && _n(e, El))
    if (t.velocity = 0, e.visualDuration) {
      const n = e.visualDuration, i = 2 * Math.PI / (n * 1.2), r = i * i, o = 2 * Re(0.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(r);
      t = {
        ...t,
        mass: ne.mass,
        stiffness: r,
        damping: o
      };
    } else {
      const n = Vd({ ...e, velocity: 0 });
      t = {
        ...t,
        ...n,
        mass: ne.mass
      }, t.isResolvedFromDuration = !0;
    }
  return t;
}
function Jt(e = ne.visualDuration, t = ne.bounce) {
  const n = typeof e != "object" ? {
    visualDuration: e,
    keyframes: [0, 1],
    bounce: t
  } : e, i = n.keyframes[0], r = n.keyframes[n.keyframes.length - 1], o = { done: !1, value: i }, { stiffness: s, damping: a, mass: l, duration: c, velocity: f, isResolvedFromDuration: d } = Fd({
    ...n,
    velocity: -/* @__PURE__ */ Se(n.velocity || 0)
  }), h = a / (2 * Math.sqrt(s * l)), m = /* @__PURE__ */ Se(Math.sqrt(s / l)), p = h * m, g = {
    target: r,
    delta: r - i,
    velocity: f || 0,
    restSpeed: 0,
    restDelta: 0
  }, b = () => {
    const S = Math.abs(g.delta) < 5;
    g.restSpeed = n.restSpeed || (S ? ne.restSpeed.granular : ne.restSpeed.default), g.restDelta = n.restDelta || (S ? ne.restDelta.granular : ne.restDelta.default);
  };
  b();
  let x, k, v;
  if (h < 1) {
    const S = Yi(m, h), N = { A: 0, sinC: 0, cosC: 0, t: -1, env: 0, sin: 0, cos: 0 };
    v = () => {
      N.A = (g.velocity + p * g.delta) / S, N.sinC = p * N.A + g.delta * S, N.cosC = p * g.delta - N.A * S;
    };
    const M = (w) => {
      w !== N.t && (N.t = w, N.env = Math.exp(-p * w), N.sin = Math.sin(S * w), N.cos = Math.cos(S * w));
    };
    x = (w) => (M(w), g.target - N.env * (N.A * N.sin + g.delta * N.cos)), k = (w) => (M(w), N.env * (N.sinC * N.sin + N.cosC * N.cos));
  } else if (h === 1) {
    x = (N) => g.target - Math.exp(-m * N) * (g.delta + (g.velocity + m * g.delta) * N);
    const S = { C: 0 };
    v = () => {
      S.C = g.velocity + m * g.delta;
    }, k = (N) => Math.exp(-m * N) * (m * S.C * N - g.velocity);
  } else {
    const S = m * Math.sqrt(h * h - 1);
    x = (M) => {
      const w = Math.exp(-p * M), j = Math.min(S * M, 300);
      return g.target - w * ((g.velocity + p * g.delta) * Math.sinh(j) + S * g.delta * Math.cosh(j)) / S;
    };
    const N = { P: 0, sinh: 0, cosh: 0 };
    v = () => {
      N.P = (g.velocity + p * g.delta) / S, N.sinh = p * N.P - g.delta * S, N.cosh = p * g.delta - N.P * S;
    }, k = (M) => {
      const w = Math.exp(-p * M), j = Math.min(S * M, 300);
      return w * (N.sinh * Math.sinh(j) + N.cosh * Math.cosh(j));
    };
  }
  v();
  const T = !_n(n, Dl) && _n(n, El), E = d && c || null, C = {
    calculatedDuration: E,
    /**
     * Aim the spring at a new target from its current position and
     * velocity, reusing the resolved physics and closures.
     */
    retarget: (S, N) => {
      g.target = S[S.length - 1], g.delta = g.target - S[0], g.velocity = T ? 0 : -/* @__PURE__ */ Se(N), n.restSpeed && n.restDelta || b(), C.calculatedDuration = E, o.done = !1, v();
    },
    velocity: (S) => /* @__PURE__ */ ve(k(S)),
    next: (S) => {
      const N = x(S);
      if (d)
        o.done = S >= c;
      else {
        const M = /* @__PURE__ */ ve(k(S));
        o.done = Math.abs(M) <= g.restSpeed && Math.abs(g.target - N) <= g.restDelta;
      }
      return o.value = o.done ? g.target : N, o;
    },
    toString: () => {
      const S = Math.min(Yr(C), qr), N = Pl((M) => C.next(S * M).value, S, 30);
      return S + "ms " + N;
    },
    toTransition: () => {
    }
  };
  return C;
}
Jt.applyToOptions = (e) => {
  const t = Ml(e, 100, Jt);
  return e.ease = t.ease, e.duration = /* @__PURE__ */ ve(t.duration), e.type = "keyframes", e;
};
function Xi({ keyframes: e, velocity: t = 0, power: n = 0.8, timeConstant: i = 325, bounceDamping: r = 10, bounceStiffness: o = 500, modifyTarget: s, min: a, max: l, restDelta: c = 0.5, restSpeed: f }) {
  const d = e[0], h = {
    done: !1,
    value: d
  }, m = (S) => S < a || S > l, p = (S) => a === void 0 ? l : l === void 0 || Math.abs(a - S) < Math.abs(l - S) ? a : l;
  let g = n * t;
  const b = d + g, x = s === void 0 ? b : s(b);
  x !== b && (g = x - d);
  const k = (S) => -g * Math.exp(-S / i), v = (S) => {
    const N = k(S);
    h.done = Math.abs(N) <= c, h.value = h.done ? x : x + N;
  };
  let T, E;
  const C = (S) => {
    m(h.value) && (T = S, E = Jt({
      keyframes: [h.value, p(h.value)],
      /**
       * The friction curve is target + calcDelta(t), so its exact
       * derivative is -calcDelta(t) / timeConstant in units/ms,
       * converted here to the units/second expected by spring.
       */
      velocity: -k(S) / i * 1e3,
      damping: r,
      stiffness: o,
      restDelta: c,
      restSpeed: f
    }));
  };
  return C(0), {
    calculatedDuration: null,
    next: (S) => {
      let N = !1;
      return !E && T === void 0 && (N = !0, v(S), C(S)), T !== void 0 && S >= T ? E.next(S - T) : (!N && v(S), h);
    }
  };
}
function Id(e, t, n) {
  const i = [], r = n || _e.mix || Kr, o = e.length - 1;
  for (let s = 0; s < o; s++) {
    let a = r(e[s], e[s + 1]);
    if (t) {
      const l = Array.isArray(t) ? t[s] || De : t;
      a = ln(l, a);
    }
    i.push(a);
  }
  return i;
}
function Rl(e, t, { clamp: n = !0, ease: i, mixer: r } = {}) {
  const o = e.length;
  if (Ce(o === t.length, "Both input and output ranges must be the same length", "range-length"), o === 1)
    return () => t[0];
  if (o === 2 && t[0] === t[1])
    return () => t[1];
  const s = e[0] === e[1];
  e[0] > e[o - 1] && (e = [...e].reverse(), t = [...t].reverse());
  const a = Id(t, i, r), l = a.length, c = (f) => {
    if (s && f < e[0])
      return t[0];
    let d = 0;
    if (l > 1)
      for (; d < e.length - 2 && !(f < e[d + 1]); d++)
        ;
    const h = /* @__PURE__ */ Pt(e[d], e[d + 1], f);
    return a[d](h);
  };
  return n ? (f) => c(Re(e[0], e[o - 1], f)) : c;
}
function Ll(e, t) {
  const n = e[e.length - 1];
  for (let i = 1; i <= t; i++) {
    const r = /* @__PURE__ */ Pt(0, t, i);
    e.push(q(n, 1, r));
  }
}
function Vl(e) {
  const t = [0];
  return Ll(t, e.length - 1), t;
}
function Od(e, t) {
  return e.map((n) => n * t);
}
function Bd(e, t) {
  return e.map(() => t || pl).splice(0, e.length - 1);
}
function vt({ duration: e = 300, keyframes: t, times: n, ease: i = "easeInOut" }) {
  const r = /* @__PURE__ */ ml(i) ? i.map(js) : js(i), o = {
    done: !1,
    value: t[0]
  };
  if (t.length === 2 && !Array.isArray(r) && (!n || n.length !== 2 || n[0] === 0 && n[1] === 1)) {
    const [l, c] = t, f = l === c ? void 0 : (_e.mix || Kr)(l, c);
    return {
      calculatedDuration: e,
      next: (d) => (o.value = f ? f(r(e > 0 ? Re(0, 1, d / e) : 1)) : c, o.done = d >= e, o)
    };
  }
  const s = Od(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    n && n.length === t.length ? n : Vl(t),
    e
  ), a = Rl(s, t, {
    ease: Array.isArray(r) ? r : Bd(t, r)
  });
  return {
    calculatedDuration: e,
    next: (l) => (o.value = a(l), o.done = l >= e, o)
  };
}
const $d = 5;
function jd(e, t, n) {
  const i = Math.max(t - $d, 0);
  return /* @__PURE__ */ ol(n - e(i), t - i);
}
function zd(e, t, n = 0) {
  return t <= 0 ? n : e.velocity ? e.velocity(t) : jd((i) => e.next(i).value, t, e.next(t).value);
}
const _d = (e) => e !== null;
function ii(e, { repeat: t, repeatType: n = "loop" }, i, r = 1) {
  const o = e.filter(_d), a = r < 0 || t && n !== "loop" && t % 2 === 1 ? 0 : o.length - 1;
  return !a || i === void 0 ? o[a] : i;
}
const Ud = {
  decay: Xi,
  inertia: Xi,
  tween: vt,
  keyframes: vt,
  spring: Jt
};
function Fl(e) {
  typeof e.type == "string" && (e.type = Ud[e.type]);
}
function Il(e, t) {
  return {
    kind: e,
    animation: t,
    timestamp: de.now(),
    frameTimestamp: ae.timestamp,
    frameIsProcessing: ae.isProcessing
  };
}
function Ol(e, t, n) {
  const i = globalThis.__MOTION_INSPECT__;
  if (i)
    try {
      i({
        ...Il("animation-start", e),
        options: n ? { ...t, ...n } : t
      });
    } catch {
    }
}
function Wd(e, t) {
  const n = globalThis.__MOTION_INSPECT__;
  if (n)
    try {
      n({
        ...Il("layout-animation-start", e),
        node: t
      });
    } catch {
    }
}
class Xr {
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
const Hd = (e) => e / 100;
class Un extends Xr {
  constructor(t) {
    super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.delayState = {
      done: !1,
      value: void 0
    }, this.stop = () => {
      const { motionValue: n } = this.options;
      n && n.updatedAt !== de.now() && this.tick(de.now()), this.isStopped = !0, this.state !== "idle" && (this.teardown(), this.options.onStop?.());
    }, this.options = t, this.initAnimation(), this.play(), t.autoplay === !1 && this.pause(), Ol(this, this.options);
  }
  initAnimation() {
    const { options: t } = this;
    Fl(t);
    const { type: n = vt, repeat: i = 0, repeatDelay: r = 0, repeatType: o, velocity: s = 0 } = t;
    let { keyframes: a } = t;
    const l = n || vt;
    process.env.NODE_ENV !== "production" && l !== vt && Ce(a.length <= 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${a}`, "spring-two-frames"), l !== vt && typeof a[0] != "number" && (this.mixKeyframes = ln(Hd, Kr(a[0], a[1])), a = [0, 100]);
    const c = l(a === t.keyframes ? t : { ...t, keyframes: a });
    o === "mirror" && (this.mirroredGenerator = l({
      ...t,
      keyframes: [...a].reverse(),
      velocity: -s
    })), c.calculatedDuration === null && (c.calculatedDuration = Yr(c));
    const { calculatedDuration: f } = c;
    this.calculatedDuration = f, this.resolvedDuration = f + r, this.totalDuration = this.resolvedDuration * (i + 1) - r, this.generator = c;
  }
  updateTime(t) {
    const n = Math.round(t - this.startTime) * this.playbackSpeed;
    this.holdTime !== null ? this.currentTime = this.holdTime : this.currentTime = n;
  }
  tick(t, n = !1) {
    const { generator: i, totalDuration: r, mixKeyframes: o, mirroredGenerator: s, resolvedDuration: a, calculatedDuration: l } = this;
    if (this.startTime === null)
      return i.next(0);
    const { delay: c = 0, keyframes: f, repeat: d, repeatType: h, repeatDelay: m, type: p, onUpdate: g, finalKeyframe: b } = this.options;
    this.speed > 0 ? this.startTime = Math.min(this.startTime, t) : this.speed < 0 && (this.startTime = Math.min(t - r / this.speed, this.startTime)), n ? this.currentTime = t : this.updateTime(t);
    const x = this.currentTime - c * (this.playbackSpeed >= 0 ? 1 : -1), k = this.playbackSpeed >= 0 ? x < 0 : x > r;
    this.currentTime = Math.max(x, 0), this.state === "finished" && this.holdTime === null && (this.currentTime = r);
    let v = this.currentTime, T = i;
    if (d) {
      const N = Math.min(this.currentTime, r) / a;
      let M = Math.floor(N), w = N % 1;
      !w && N >= 1 && (w = 1), w === 1 && M--, M = Math.min(M, d + 1), M % 2 && (h === "reverse" ? (w = 1 - w, m && (w -= m / a)) : h === "mirror" && (T = s)), v = Re(0, 1, w) * a;
    }
    let E;
    k ? (this.delayState.value = f[0], E = this.delayState) : E = T.next(v), o && !k && (E.value = o(E.value));
    let { done: C } = E;
    !k && l !== null && (C = this.playbackSpeed >= 0 ? this.currentTime >= r : this.currentTime <= 0);
    const S = this.holdTime === null && (this.state === "finished" || this.state === "running" && C);
    return S && p !== Xi && (E.value = ii(f, this.options, b, this.speed)), g && g(E.value), S && this.finish(), E;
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
    return /* @__PURE__ */ Se(this.calculatedDuration);
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Se(t);
  }
  get time() {
    return /* @__PURE__ */ Se(this.currentTime);
  }
  set time(t) {
    t = /* @__PURE__ */ ve(t), this.currentTime = t, this.startTime === null || this.holdTime !== null || this.playbackSpeed === 0 ? this.holdTime = t : this.driver && (this.startTime = this.driver.now() - t / this.playbackSpeed), this.driver ? this.driver.start(!1) : (this.startTime = 0, this.state = "paused", this.holdTime = t, this.tick(t));
  }
  /**
   * Returns the generator's velocity at the current time in units/second.
   * Uses the analytical derivative when available (springs), avoiding
   * the MotionValue's frame-dependent velocity estimation.
   */
  getGeneratorVelocity() {
    return zd(this.generator, this.currentTime, this.options.velocity);
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(t) {
    const n = this.playbackSpeed !== t;
    n && this.driver && this.updateTime(de.now()), this.playbackSpeed = t, n && this.driver && (this.time = /* @__PURE__ */ Se(this.currentTime));
  }
  play() {
    if (this.isStopped)
      return;
    const { driver: t = Dd, startTime: n } = this.options;
    this.driver || (this.driver = t((r) => this.tick(r))), this.options.onPlay?.();
    const i = this.driver.now();
    this.state === "finished" ? (this.updateFinished(), this.startTime = i) : this.holdTime !== null ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = n ?? i), this.state === "finished" && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start();
  }
  pause() {
    this.state = "paused", this.updateTime(de.now()), this.holdTime = this.currentTime;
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
const Gd = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function Kd(e) {
  const [t, n] = e.slice(0, -1).split("(");
  if (t === "drop-shadow")
    return e;
  const [i] = n.match(Wr) || [];
  if (!i)
    return e;
  const r = n.replace(i, "");
  let o = Gd.has(t) ? 1 : 0;
  return i !== n && (o *= 100), t + "(" + o + r + ")";
}
const qd = /\b([a-z-]*)\(.*?\)/gu, Qi = {
  ...Ae,
  getAnimatableNone: (e) => {
    const t = e.match(qd);
    return t ? t.map(Kd).join(" ") : e;
  }
}, Zi = {
  ...Ae,
  getAnimatableNone: (e) => {
    const t = Ae.parse(e);
    return Ae.createTransformer(e)(t.map((i) => typeof i == "number" ? 0 : typeof i == "object" ? { ...i, alpha: 1 } : i));
  }
}, Ks = {
  ...Rt,
  transform: Math.round
}, Ji = {
  rotate: Be,
  /**
   * Internal channel for `transition.path` orientToPath. Composed onto
   * `rotate` at the transform-build sites so the user's `rotate` is
   * never read or overwritten. Not part of `transformPropOrder`.
   */
  pathRotation: Be,
  rotateX: Be,
  rotateY: Be,
  rotateZ: Be,
  scale: bn,
  scaleX: bn,
  scaleY: bn,
  scaleZ: bn,
  skew: Be,
  skewX: Be,
  skewY: Be,
  distance: L,
  translateX: L,
  translateY: L,
  translateZ: L,
  x: L,
  y: L,
  z: L,
  perspective: L,
  transformPerspective: L,
  opacity: Qt,
  originX: _s,
  originY: _s,
  originZ: L
}, Ie = {
  // Border props
  borderWidth: L,
  borderTopWidth: L,
  borderRightWidth: L,
  borderBottomWidth: L,
  borderLeftWidth: L,
  borderRadius: L,
  borderTopLeftRadius: L,
  borderTopRightRadius: L,
  borderBottomRightRadius: L,
  borderBottomLeftRadius: L,
  // Positioning props
  width: L,
  maxWidth: L,
  height: L,
  maxHeight: L,
  top: L,
  right: L,
  bottom: L,
  left: L,
  inset: L,
  insetBlock: L,
  insetBlockStart: L,
  insetBlockEnd: L,
  insetInline: L,
  insetInlineStart: L,
  insetInlineEnd: L,
  // Spacing props
  padding: L,
  paddingTop: L,
  paddingRight: L,
  paddingBottom: L,
  paddingLeft: L,
  paddingBlock: L,
  paddingBlockStart: L,
  paddingBlockEnd: L,
  paddingInline: L,
  paddingInlineStart: L,
  paddingInlineEnd: L,
  margin: L,
  marginTop: L,
  marginRight: L,
  marginBottom: L,
  marginLeft: L,
  marginBlock: L,
  marginBlockStart: L,
  marginBlockEnd: L,
  marginInline: L,
  marginInlineStart: L,
  marginInlineEnd: L,
  // Typography
  fontSize: L,
  // Misc
  backgroundPositionX: L,
  backgroundPositionY: L,
  ...Ji,
  zIndex: Ks,
  // SVG
  fillOpacity: Qt,
  strokeOpacity: Qt,
  numOctaves: Ks
}, Yd = {
  ...Ie,
  // Color props
  color: le,
  backgroundColor: le,
  outlineColor: le,
  fill: le,
  stroke: le,
  // Border props
  borderColor: le,
  borderTopColor: le,
  borderRightColor: le,
  borderBottomColor: le,
  borderLeftColor: le,
  filter: Qi,
  WebkitFilter: Qi,
  mask: Zi,
  WebkitMask: Zi
}, Bl = (e) => Yd[e], Xd = /* @__PURE__ */ new Set([Qi, Zi]);
function Qr(e, t) {
  let n = Bl(e);
  return Xd.has(n) || (n = Ae), n.getAnimatableNone ? n.getAnimatableNone(t) : void 0;
}
function Qd(e) {
  for (let t = 1; t < e.length; t++)
    e[t] ?? (e[t] = e[t - 1]);
}
const at = (e) => e * 180 / Math.PI, er = (e) => {
  const t = at(Math.atan2(e[1], e[0]));
  return tr(t);
}, Zd = {
  x: 4,
  y: 5,
  translateX: 4,
  translateY: 5,
  scaleX: 0,
  scaleY: 3,
  scale: (e) => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
  rotate: er,
  rotateZ: er,
  skewX: (e) => at(Math.atan(e[1])),
  skewY: (e) => at(Math.atan(e[2])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[2])) / 2
}, tr = (e) => (e = e % 360, e < 0 && (e += 360), e), qs = er, Ys = (e) => Math.sqrt(e[0] * e[0] + e[1] * e[1]), Xs = (e) => Math.sqrt(e[4] * e[4] + e[5] * e[5]), Jd = {
  x: 12,
  y: 13,
  z: 14,
  translateX: 12,
  translateY: 13,
  translateZ: 14,
  scaleX: Ys,
  scaleY: Xs,
  scale: (e) => (Ys(e) + Xs(e)) / 2,
  rotateX: (e) => tr(at(Math.atan2(e[6], e[5]))),
  rotateY: (e) => tr(at(Math.atan2(-e[2], e[0]))),
  rotateZ: qs,
  rotate: qs,
  skewX: (e) => at(Math.atan(e[4])),
  skewY: (e) => at(Math.atan(e[1])),
  skew: (e) => (Math.abs(e[1]) + Math.abs(e[4])) / 2
};
function nr(e) {
  return e.includes("scale") ? 1 : 0;
}
function ir(e, t) {
  if (!e || e === "none")
    return nr(t);
  const n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
  let i, r;
  if (n)
    i = Jd, r = n;
  else {
    const a = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
    i = Zd, r = a;
  }
  if (!r)
    return nr(t);
  const o = i[t], s = r[1].split(",").map(eh);
  return typeof o == "function" ? o(s) : s[o];
}
const $l = (e, t) => {
  const { transform: n = "none" } = getComputedStyle(e);
  return ir(n, t);
};
function eh(e) {
  return parseFloat(e.trim());
}
const Ze = [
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
], Ke = /* @__PURE__ */ new Set([...Ze, "pathRotation"]), Qs = (e) => e === Rt || e === L, th = /* @__PURE__ */ new Set(["x", "y", "z"]), nh = Ze.filter((e) => !th.has(e));
function ih(e) {
  const t = [];
  return nh.forEach((n) => {
    const i = e.getValue(n);
    if (i !== void 0) {
      const r = i.get(), o = n.startsWith("scale") ? 1 : 0;
      if (r === o)
        return;
      t.push([n, r]), i.set(o);
    }
  }), t;
}
const rh = /* @__PURE__ */ new Set(["bottom", "right"]);
function Zs(e, t, n, i, r, o) {
  const s = parseFloat(e);
  if (!isNaN(s))
    return s;
  const { min: a, max: l } = t()[n], c = l - a;
  return o === "border-box" ? c : c - parseFloat(i) - parseFloat(r);
}
const lt = {
  // Dimensions
  width: ({ width: e, paddingLeft: t = "0", paddingRight: n = "0", boxSizing: i }, r) => Zs(e, r, "x", t, n, i),
  height: ({ height: e, paddingTop: t = "0", paddingBottom: n = "0", boxSizing: i }, r) => Zs(e, r, "y", t, n, i),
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
  x: ({ transform: e }) => ir(e, "x"),
  y: ({ transform: e }) => ir(e, "y")
};
lt.translateX = lt.x;
lt.translateY = lt.y;
const ct = /* @__PURE__ */ new Set();
let rr = !1, sr = !1, or = !1;
function jl() {
  if (sr) {
    const e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
    ct.forEach((r) => {
      r.needsMeasurement && (e.push(r), t.add(r.element), rh.has(r.name) && n.add(r.element));
    });
    const i = /* @__PURE__ */ new Map();
    n.forEach((r) => {
      const o = ih(r);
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
  sr = !1, rr = !1, ct.forEach((e) => e.complete(or)), ct.clear();
}
function zl() {
  ct.forEach((e) => {
    e.readKeyframes(), e.needsMeasurement && (sr = !0);
  });
}
function sh() {
  or = !0, zl(), jl(), or = !1;
}
function oh(e, t, n) {
  if (typeof e == "string") {
    if (Or(e) || $r(e))
      return parseFloat(e);
    if (!Ae.test(e) && Ae.test(n))
      return Qr(t, n);
  }
  return e ?? void 0;
}
class Zr {
  constructor(t, n, i, r, o, s = !1) {
    this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...t], this.onComplete = n, this.name = i, this.motionValue = r, this.element = o, this.isAsync = s;
  }
  scheduleResolve() {
    this.state = "scheduled", this.isAsync ? (ct.add(this), rr || (rr = !0, G.read(zl), G.resolveKeyframes(jl))) : (this.readKeyframes(), this.complete());
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, name: n, element: i, motionValue: r } = this;
    if (t[0] === null) {
      const o = r?.get(), s = t[t.length - 1];
      if (o !== void 0)
        t[0] = o;
      else if (i && n) {
        const a = oh(i.readValue(n, s), n, s);
        a !== void 0 && (t[0] = a);
      }
      t[0] === void 0 && (t[0] = s), r && o === void 0 && r.set(t[0]);
    }
    Qd(t);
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
    this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, t), ct.delete(this);
  }
  cancel() {
    this.state === "scheduled" && (ct.delete(this), this.state = "pending");
  }
  resume() {
    this.state === "pending" && this.scheduleResolve();
  }
}
const Jr = (e) => e.startsWith("--");
function _l(e, t, n) {
  Jr(t) ? e.style.setProperty(t, n) : e.style[t] = n;
}
const ah = {};
function Ul(e, t) {
  const n = /* @__PURE__ */ sl(e);
  return () => ah[t] ?? n();
}
const lh = /* @__PURE__ */ Ul(() => window.ScrollTimeline !== void 0, "scrollTimeline"), Wl = /* @__PURE__ */ Ul(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch {
    return !1;
  }
  return !0;
}, "linearEasing"), zt = ([e, t, n, i]) => `cubic-bezier(${e}, ${t}, ${n}, ${i})`, Js = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ zt([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ zt([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ zt([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ zt([0.33, 1.53, 0.69, 0.99])
};
function Hl(e, t) {
  if (e)
    return typeof e == "function" ? Wl() ? Pl(e, t) : "ease-out" : /* @__PURE__ */ yl(e) ? zt(e) : Array.isArray(e) ? e.map((n) => Hl(n, t) || Js.easeOut) : Js[e];
}
function ch(e, t, n, { delay: i = 0, duration: r = 300, repeat: o = 0, repeatType: s = "loop", ease: a = "easeOut", times: l } = {}, c = void 0) {
  const f = {
    [t]: n
  };
  l && (f.offset = l);
  const d = Hl(a, r);
  Array.isArray(d) && (f.easing = d);
  const h = {
    delay: i,
    duration: r,
    easing: Array.isArray(d) ? "linear" : d,
    fill: "both",
    iterations: o + 1,
    direction: s === "reverse" ? "alternate" : "normal"
  };
  return c && (h.pseudoElement = c), e.animate(f, h);
}
function es(e) {
  return typeof e == "function" && "applyToOptions" in e;
}
function uh({ type: e, ...t }) {
  return es(e) && Wl() ? e.applyToOptions(t) : (t.duration ?? (t.duration = 300), t.ease ?? (t.ease = "easeOut"), t);
}
class Gl extends Xr {
  constructor(t) {
    if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !t)
      return;
    const { element: n, name: i, keyframes: r, pseudoElement: o, allowFlatten: s = !1, finalKeyframe: a, onComplete: l } = t;
    this.isPseudoElement = !!o, this.allowFlatten = s, this.options = t, Ce(typeof t.type != "string", `Mini animate() doesn't support "type" as a string.`, "mini-spring");
    const c = uh(t);
    this.animation = ch(n, i, r, c, o), c.autoplay === !1 && this.animation.pause(), this.animation.onfinish = () => {
      if (this.finishedTime = this.time, !o) {
        const f = ii(r, this.options, a, this.speed);
        this.updateMotionValue && this.updateMotionValue(f), _l(n, i, f), this.animation.cancel();
      }
      l?.(), this.notifyFinished();
    }, Ol(this, t, c);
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
    return /* @__PURE__ */ Se(Number(t));
  }
  get iterationDuration() {
    const { delay: t = 0 } = this.options || {};
    return this.duration + /* @__PURE__ */ Se(t);
  }
  get time() {
    return /* @__PURE__ */ Se(Number(this.animation.currentTime) || 0);
  }
  set time(t) {
    const n = this.finishedTime !== null;
    this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = /* @__PURE__ */ ve(t), n && this.animation.pause();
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
    return this.allowFlatten && this.animation.effect?.updateTiming({ easing: "linear" }), this.animation.onfinish = null, t && lh() ? (this.animation.timeline = t, n && (this.animation.rangeStart = n), i && (this.animation.rangeEnd = i), De) : r(this);
  }
}
const Kl = {
  anticipate: fl,
  backInOut: ul,
  circInOut: hl
};
function fh(e) {
  return e in Kl;
}
function dh(e) {
  typeof e.ease == "string" && fh(e.ease) && (e.ease = Kl[e.ease]);
}
const wi = 10;
class hh extends Gl {
  constructor(t) {
    dh(t), Fl(t), super(t), t.startTime !== void 0 && t.autoplay !== !1 && (this.startTime = t.startTime), this.options = t;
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
    const a = new Un({
      ...s,
      autoplay: !1
    }), l = Math.max(wi, de.now() - this.startTime), c = Re(0, wi, l - wi), f = a.sample(l).value, { name: d } = this.options;
    o && d && _l(o, d, f), n.setWithVelocity(a.sample(Math.max(0, l - c)).value, f, c), a.stop();
  }
}
const eo = (e, t) => t === "zIndex" ? !1 : !!(typeof e == "number" || Array.isArray(e) || typeof e == "string" && // It's animatable if we have a string
(Ae.test(e) || e === "0") && // And it contains numbers and/or colors
!e.startsWith("url("));
function ph(e) {
  const t = e[0];
  if (e.length === 1)
    return !0;
  for (let n = 0; n < e.length; n++)
    if (e[n] !== t)
      return !0;
}
function mh(e, t, n, i) {
  const r = e[0];
  if (r === null)
    return !1;
  if (t === "display" || t === "visibility")
    return !0;
  const o = e[e.length - 1], s = eo(r, t), a = eo(o, t);
  return !s || !a ? (s !== a && ht(!1, `You are trying to animate ${t} from "${r}" to "${o}". "${s ? o : r}" is not an animatable value.`, "value-not-animatable"), !1) : ph(e) || (n === "spring" || es(n)) && i;
}
function ar(e) {
  e.duration = 0, e.type = "keyframes";
}
const lr = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform",
  "backgroundColor"
]), gh = /^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;
function yh(e) {
  for (let t = 0; t < e.length; t++)
    if (typeof e[t] == "string" && gh.test(e[t]))
      return !0;
  return !1;
}
const to = /* @__PURE__ */ new Set([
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
]), xh = /* @__PURE__ */ sl(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
function bh(e) {
  const { motionValue: t, name: n, repeatDelay: i, repeatType: r, damping: o, type: s, keyframes: a } = e;
  if (!n || !(lr.has(n) || to.has(n)))
    return !1;
  const l = t?.owner?.current;
  if (!(l instanceof HTMLElement) && !(l instanceof SVGElement))
    return !1;
  const { onUpdate: c, transformTemplate: f } = t.owner.getProps();
  return xh() && /**
   * Force WAAPI for color properties with browser-only color formats
   * (oklch, oklab, lab, lch, etc.) that the JS animation path can't parse.
   */
  (lr.has(n) || to.has(n) && yh(a)) && (n !== "transform" || !f) && /**
   * If we're outputting values to onUpdate then we can't use WAAPI as there's
   * no way to read the value from WAAPI every frame.
   */
  !c && !i && r !== "mirror" && o !== 0 && s !== "inertia";
}
const vh = 40;
class wh extends Xr {
  constructor(t) {
    super(), this.stop = () => {
      this._animation && (this._animation.stop(), this.stopTimeline?.()), this.keyframeResolver?.cancel();
    }, this.createdAt = de.now();
    const { keyframes: n, name: i, motionValue: r, element: o } = t, s = t;
    s.autoplay ?? (s.autoplay = !0), s.delay ?? (s.delay = 0), s.type ?? (s.type = "keyframes"), s.repeat ?? (s.repeat = 0), s.repeatDelay ?? (s.repeatDelay = 0), s.repeatType ?? (s.repeatType = "loop");
    const a = o?.KeyframeResolver || Zr;
    this.keyframeResolver = new a(n, (l, c, f) => this.onKeyframesResolved(l, c, s, !f), i, r, o), this.keyframeResolver?.scheduleResolve();
  }
  onKeyframesResolved(t, n, i, r) {
    this.keyframeResolver = void 0;
    const { name: o, type: s, velocity: a, delay: l, isHandoff: c, onUpdate: f } = i;
    this.resolvedAt = de.now();
    let d = !0;
    mh(t, o, s, a) || (d = !1, (_e.instantAnimations || !l) && f?.(ii(t, i, n)), t[0] = t[t.length - 1], ar(i), i.repeat = 0);
    const h = r ? this.resolvedAt ? this.resolvedAt - this.createdAt > vh ? this.resolvedAt : this.createdAt : this.createdAt : void 0, { onComplete: m } = i;
    i.startTime ?? (i.startTime = h), i.finalKeyframe = n, i.keyframes = t, i.onComplete = () => {
      m?.(), this.notifyFinished();
    };
    const p = d && !c && bh(i);
    let g;
    if (p) {
      i.element = i.motionValue?.owner?.current;
      try {
        g = new hh(i);
      } catch {
        g = new Un(i);
      }
    } else
      g = new Un(i);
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
    return this._animation || (this.keyframeResolver?.resume(), sh()), this._animation;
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
class kh {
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
    return no(this.animations, "duration");
  }
  get iterationDuration() {
    return no(this.animations, "iterationDuration");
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
function no(e, t) {
  let n = 0;
  for (let i = 0; i < e.length; i++) {
    const r = e[i][t];
    r !== null && r > n && (n = r);
  }
  return n;
}
class Th extends kh {
  then(t, n) {
    return this.finished.finally(t).then(() => {
    });
  }
}
function ql(e, t, n, i = 0, r = 1) {
  const o = Array.from(e).sort((c, f) => c.sortNodePosition(f)).indexOf(t), s = e.size, a = (s - 1) * i;
  return typeof n == "function" ? n(o, s) : r === 1 ? o * i : a - o * i;
}
const io = 30, Sh = (e) => !isNaN(parseFloat(e)), _t = {
  current: void 0
};
class Ut {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   */
  constructor(t, n = {}) {
    this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = (i) => {
      const r = de.now();
      if (this.updatedAt !== r && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(i), this.current !== this.prev && (this.notifyChange(), this.dependents))
        for (const o of this.dependents)
          o.dirty();
    }, this.hasAnimated = !1, this.setCurrent(t), this.owner = n.owner;
  }
  setCurrent(t) {
    this.current = t, this.updatedAt = de.now(), this.canTrackVelocity === null && t !== void 0 && (this.canTrackVelocity = Sh(this.current));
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
    return process.env.NODE_ENV !== "production" && ni(!1, 'value.onChange(callback) is deprecated. Switch to value.on("change", callback).'), this.on("change", t);
  }
  on(t, n) {
    var i;
    return t === "change" ? this.onChangeSubscribe(n) : ((i = this.events)[t] || (i[t] = new jn())).add(n);
  }
  onChangeSubscribe(t) {
    const { events: n } = this;
    return !n.change && !this.changeSubscriber ? this.changeSubscriber = t : (n.change || (n.change = new jn(), n.change.add(this.changeSubscriber), this.changeSubscriber = void 0), n.change.add(t)), () => {
      this.changeSubscriber === t ? this.changeSubscriber = void 0 : n.change?.remove(t), this.stopIfUnobserved();
    };
  }
  /**
   * If we have no more change listeners by the start
   * of the next frame, stop active animations.
   */
  stopIfUnobserved() {
    G.read(() => {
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
    return _t.current && _t.current.push(this), this.current;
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
    const t = de.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || t - this.updatedAt > io)
      return 0;
    const n = Math.min(this.updatedAt - this.prevUpdatedAt, io);
    return /* @__PURE__ */ ol(parseFloat(this.current) - parseFloat(this.prevFrameValue), n);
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
function We(e, t) {
  return new Ut(e, t);
}
function Yl(e, t) {
  if (e?.inherit && t) {
    const { inherit: n, ...i } = e;
    return { ...t, ...i };
  }
  return e;
}
function ts(e, t) {
  const n = e?.[t] ?? e?.default ?? e;
  return n !== e ? Yl(n, e) : n;
}
const Ah = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
}, Ch = (e) => ({
  type: "spring",
  stiffness: 550,
  damping: e === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
}), Nh = {
  type: "keyframes",
  duration: 0.8
}, Ph = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
}, Mh = (e, { keyframes: t }) => t.length > 2 ? Nh : Ke.has(e) ? e.startsWith("scale") ? Ch(t[1]) : Ah : Ph, Eh = /* @__PURE__ */ new Set([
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
function Dh(e) {
  for (const t in e)
    if (!Eh.has(t))
      return !0;
  return !1;
}
const ri = (e, t, n, i = {}, r, o) => (s) => {
  const a = ts(i, e) || {}, l = a.delay || i.delay || 0;
  let { elapsed: c = 0 } = i;
  c = c - /* @__PURE__ */ ve(l);
  const f = {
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
  Dh(a) || Object.assign(f, Mh(e, f)), f.duration && (f.duration = /* @__PURE__ */ ve(f.duration)), f.repeatDelay && (f.repeatDelay = /* @__PURE__ */ ve(f.repeatDelay)), f.from !== void 0 && (f.keyframes[0] = f.from);
  let d = !1;
  if ((f.type === !1 || f.duration === 0 && !f.repeatDelay) && (ar(f), f.delay === 0 && (d = !0)), (_e.instantAnimations || _e.skipAnimations || r?.shouldSkipAnimations || a.skipAnimations) && (d = !0, ar(f), f.delay = 0), f.allowFlatten = !a.type && !a.ease, d && !o && t.get() !== void 0) {
    const h = ii(f.keyframes, a);
    if (h !== void 0) {
      G.update(() => {
        f.onUpdate(h), f.onComplete();
      });
      return;
    }
  }
  return a.isSync ? new Un(f) : new wh(f);
}, Rh = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function Lh(e) {
  const t = Rh.exec(e);
  if (!t)
    return [,];
  const [, n, i, r] = t;
  return [`--${n ?? i}`, r];
}
const Vh = 4;
function Xl(e, t, n = 1) {
  Ce(n <= Vh, `Max CSS variable fallback depth detected in property "${e}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
  const [i, r] = Lh(e);
  if (!i)
    return;
  const o = window.getComputedStyle(t).getPropertyValue(i);
  if (o) {
    const s = o.trim();
    return Or(s) ? parseFloat(s) : s;
  }
  return Ur(r) ? Xl(r, t, n + 1) : r;
}
function ro(e) {
  const t = [{}, {}];
  return e?.values.forEach((n, i) => {
    t[0][i] = n.get(), t[1][i] = n.getVelocity();
  }), t;
}
function ns(e, t, n, i) {
  if (typeof t == "function") {
    const [r, o] = ro(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  if (typeof t == "string" && (t = e.variants && e.variants[t]), typeof t == "function") {
    const [r, o] = ro(i);
    t = t(n !== void 0 ? n : e.custom, r, o);
  }
  return t;
}
function ut(e, t, n) {
  const i = e.getProps();
  return ns(i, t, n !== void 0 ? n : i.custom, e);
}
const is = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...Ze
]), cr = (e) => Array.isArray(e);
function Fh(e, t, n) {
  e.hasValue(t) ? e.getValue(t).set(n) : e.addValue(t, We(n));
}
function Ih(e) {
  return cr(e) ? e[e.length - 1] || 0 : e;
}
function Oh(e, t) {
  const n = ut(e, t);
  let { transitionEnd: i = {}, transition: r = {}, ...o } = n || {};
  o = { ...o, ...i };
  for (const s in o) {
    const a = Ih(o[s]);
    Fh(e, s, a);
  }
}
const ce = (e) => !!(e && e.getVelocity);
function Bh(e) {
  return !!(ce(e) && e.add);
}
function ur(e, t) {
  const n = e.getValue("willChange");
  if (Bh(n))
    return n.add(t);
  if (!n && _e.WillChange) {
    const i = new _e.WillChange("auto");
    e.addValue("willChange", i), i.add(t);
  }
}
function fn(e) {
  return e.replace(/([A-Z])/g, (t) => `-${t.toLowerCase()}`);
}
const $h = "framerAppearId", Ql = "data-" + fn($h);
function Zl(e) {
  return e.props[Ql];
}
const jh = typeof window < "u";
function zh({ protectedKeys: e, needsAnimating: t }, n) {
  const i = e.hasOwnProperty(n) && t[n] !== !0;
  return t[n] = !1, i;
}
function Jl(e, t, { delay: n = 0, transitionOverride: i, type: r } = {}) {
  let { transition: o, transitionEnd: s, ...a } = t;
  const l = e.getDefaultTransition();
  o = o ? Yl(o, l) : l;
  const c = o?.reduceMotion, f = o?.skipAnimations;
  i && (o = i);
  const d = [], h = r && e.animationState && e.animationState.getState()[r], m = o?.path;
  m && m.animateVisualElement(e, a, o, n, d);
  for (const p in a) {
    const g = e.getValue(p, e.latestValues[p] ?? null), b = a[p];
    if (b === void 0 || h && zh(h, p))
      continue;
    const x = {
      delay: n,
      ...ts(o || {}, p)
    };
    f && (x.skipAnimations = !0);
    const k = g.get();
    if (k !== void 0 && !g.isAnimating() && !Array.isArray(b) && b === k && !x.velocity) {
      G.update(() => g.set(b));
      continue;
    }
    let v = !1;
    if (jh && window.MotionHandoffAnimation) {
      const C = Zl(e);
      if (C) {
        const S = window.MotionHandoffAnimation(C, p, G);
        S !== null && (x.startTime = S, v = !0);
      }
    }
    ur(e, p);
    const T = c ?? e.shouldReduceMotion;
    g.start(ri(p, g, b, T && is.has(p) ? { type: !1 } : x, e, v));
    const E = g.animation;
    E && d.push(E);
  }
  if (s) {
    const p = () => G.update(() => {
      s && Oh(e, s);
    });
    d.length ? Promise.all(d).then(p) : p();
  }
  return d;
}
function fr(e, t, n = {}) {
  const i = ut(e, t, n.type === "exit" ? e.presenceContext?.custom : void 0);
  let { transition: r = e.getDefaultTransition() || {} } = i || {};
  n.transitionOverride && (r = n.transitionOverride);
  const o = i ? () => Promise.all(Jl(e, i, n)) : () => Promise.resolve(), s = e.variantChildren && e.variantChildren.size ? (l = 0) => {
    const { delayChildren: c = 0, staggerChildren: f, staggerDirection: d } = r;
    return _h(e, t, l, c, f, d, n);
  } : () => Promise.resolve(), { when: a } = r;
  if (a) {
    const [l, c] = a === "beforeChildren" ? [o, s] : [s, o];
    return l().then(() => c());
  } else
    return Promise.all([o(), s(n.delay)]);
}
function _h(e, t, n = 0, i = 0, r = 0, o = 1, s) {
  const a = [];
  for (const l of e.variantChildren)
    l.notify("AnimationStart", t), a.push(fr(l, t, {
      ...s,
      delay: n + (typeof i == "function" ? 0 : i) + ql(e.variantChildren, l, i, r, o)
    }).then(() => l.notify("AnimationComplete", t)));
  return Promise.all(a);
}
function Uh(e, t, n = {}) {
  e.notify("AnimationStart", t);
  let i;
  if (Array.isArray(t)) {
    const r = t.map((o) => fr(e, o, n));
    i = Promise.all(r);
  } else if (typeof t == "string")
    i = fr(e, t, n);
  else {
    const r = typeof t == "function" ? ut(e, t, n.custom) : t;
    i = Promise.all(Jl(e, r, n));
  }
  return i.then(() => {
    e.notify("AnimationComplete", t);
  });
}
const Wh = {
  test: (e) => e === "auto",
  parse: (e) => e
}, Hh = (e) => (t) => t.test(e), Gh = [Rt, L, Fe, Be, ud, cd, Wh], so = (e) => Gh.find(Hh(e));
function Kh(e) {
  return typeof e == "number" ? e === 0 : e !== null ? e === "none" || e === "0" || $r(e) : !0;
}
const qh = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function Yh(e, t, n) {
  let i = 0, r;
  for (; i < e.length && !r; ) {
    const o = e[i];
    typeof o == "string" && !qh.has(o) && gd(o) && (r = e[i]), i++;
  }
  if (r && n)
    for (const o of t)
      e[o] !== r && (e[o] = Qr(n, r));
}
class ec extends Zr {
  constructor(t, n, i, r, o) {
    super(t, n, i, r, o, !0);
  }
  readKeyframes() {
    const { unresolvedKeyframes: t, element: n, name: i } = this;
    if (!n || !n.current)
      return;
    super.readKeyframes();
    for (let f = 0; f < t.length; f++) {
      let d = t[f];
      if (typeof d == "string" && (d = d.trim(), Ur(d))) {
        const h = Xl(d, n.current);
        h !== void 0 && (t[f] = h), f === t.length - 1 && (this.finalKeyframe = d);
      }
    }
    if (this.resolveNoneKeyframes(), !is.has(i) || t.length !== 2)
      return;
    const [r, o] = t;
    if (typeof r == "number" && typeof o == "number")
      return;
    const s = so(r), a = so(o), l = zs(r), c = zs(o);
    if (l !== c && lt[i]) {
      this.needsMeasurement = !0;
      return;
    }
    if (s !== a)
      if (Qs(s) && Qs(a))
        for (let f = 0; f < t.length; f++) {
          const d = t[f];
          typeof d == "string" && (t[f] = parseFloat(d));
        }
      else lt[i] && (this.needsMeasurement = !0);
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes: t, name: n } = this, i = [];
    for (let r = 0; r < t.length; r++)
      (t[r] === null || Kh(t[r])) && i.push(r);
    i.length && Yh(t, i, n);
  }
  measure() {
    const { element: t, name: n } = this;
    return lt[n](window.getComputedStyle(t.current), () => t.measureViewportBox());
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
const rs = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius"
], ss = [];
function Xh(e) {
  Ce(typeof e.test == "function" && typeof e.read == "function", "Effects passed to animate.addEffect() need test() and read().", "effect-missing-test"), tc(e), ss.unshift(e);
}
function tc(e) {
  ft(ss, e);
}
function Qh(e) {
  return ss.find((t) => t.test(e));
}
function nc(e, t, n = {}, i) {
  const r = [], { velocity: o } = n, s = n.reduceMotion ?? i?.shouldReduceMotion;
  for (const l in t) {
    if (l === "transition" || l === "transitionEnd")
      continue;
    const c = t[l];
    if (c === void 0)
      continue;
    const f = e(l), d = f.get();
    if (d !== void 0 && !f.isAnimating() && !Array.isArray(c) && c === d && !o) {
      G.update(() => f.set(c));
      continue;
    }
    f.start(ri(l, f, c, s && is.has(l) ? { type: !1 } : n, i)), f.animation && r.push(f.animation);
  }
  const { transitionEnd: a } = t;
  if (a) {
    const l = () => G.update(() => {
      for (const c in a)
        e(c).set(a[c]);
    });
    r.length ? Promise.all(r).then(l) : l();
  }
  return r;
}
function ic(e, t, n, i, r) {
  return nc((o) => {
    let s = e.get(t, o);
    if (!s) {
      let a;
      if (!r) {
        const l = n[o];
        a = Zh(l) ?? e.read(t, o, l), Ce(a !== void 0, `"${o}" can't be read from the animated subject. Provide [from, to] keyframes.`, "effect-unreadable-value");
      }
      s = We(a, { owner: r }), e(t, { [o]: s });
    }
    return s;
  }, n, i, r);
}
function Zh(e) {
  const t = Array.isArray(e) ? e[0] : void 0;
  return t === null ? void 0 : t;
}
function Ct(e) {
  return Br(e) && "offsetHeight" in e && !("ownerSVGElement" in e);
}
function Lt(e) {
  return Br(e) && "ownerSVGElement" in e;
}
const He = (e, t) => t && typeof e == "number" ? t.transform(e) : e;
function os(e, t, n) {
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
class Jh {
  /**
   * @param step - The frameloop step renders are scheduled in. Defaults
   * to `frame.render`. Effects that feed a render loop running in
   * `frame.render` (GPU scenes) should write in `frame.preRender`.
   */
  constructor(t = G.render) {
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
function as(e, { step: t, ...n } = {}) {
  const i = /* @__PURE__ */ new WeakMap();
  return Object.assign((o, s) => {
    const a = i.get(o) ?? new Jh(t);
    i.set(o, a);
    const l = [];
    for (const c in s) {
      const f = s[c], d = e(o, a, c, f);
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
const ep = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, oo = {};
function tp(e) {
  let t = "";
  const { transformKeys: n = [], transformValues: i = {} } = e;
  for (let o = 0; o < n.length; o++) {
    const s = n[o], a = i[s].get();
    if (a === void 0)
      continue;
    (typeof a == "number" ? a : parseFloat(a)) !== (s.startsWith("scale") ? 1 : 0) && (t += (t && " ") + (oo[s] || (oo[s] = (ep[s] || s) + "(")) + He(a, Ji[s]) + ")");
  }
  const r = e.get("pathRotation")?.get();
  return r && (t += (t && " ") + "rotate(" + He(r, Ji.pathRotation) + ")"), t || "none";
}
const np = /* @__PURE__ */ new Set(["originX", "originY", "originZ"]), ki = (e, t) => He(e.get(t)?.get(), Ie[t]), ls = (e, t, n, i) => {
  let r, o;
  if (Ke.has(n)) {
    if (n !== "pathRotation") {
      const s = t.transformKeys ?? (t.transformKeys = []);
      (t.transformValues ?? (t.transformValues = {}))[n] = i, s.includes(n) || (s.push(n), s.sort((a, l) => Ze.indexOf(a) - Ze.indexOf(l)));
    }
    t.get("transform") || (!Ct(e) && !t.get("transformBox") && ls(e, t, "transformBox", new Ut("fill-box")), t.set("transform", new Ut("none"), () => {
      e.style.transform = tp(t);
    })), o = t.get("transform");
  } else np.has(n) ? (t.get("transformOrigin") || t.set("transformOrigin", new Ut(""), () => {
    const s = ki(t, "originX") ?? "50%", a = ki(t, "originY") ?? "50%", l = ki(t, "originZ") ?? 0;
    e.style.transformOrigin = `${s} ${a} ${l}`;
  }), o = t.get("transformOrigin")) : Jr(n) ? r = () => {
    e.style.setProperty(n, i.get());
  } : r = () => {
    e.style[n] = He(i.get(), Ie[n]);
  };
  return t.set(n, i, r, o);
}, ip = (e) => Ct(e) || Lt(e), rc = (e, t) => {
  if (Ke.has(t))
    return $l(e, t);
  const n = getComputedStyle(e), i = Jr(t) ? n.getPropertyValue(t) : n[t];
  return typeof i == "string" && i.trim() || 0;
}, rp = /* @__PURE__ */ as(ls, {
  test: ip,
  read: rc
}), sp = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
}, op = Ze.length;
function ap(e, t, n) {
  let i = "", r = !0;
  for (let s = 0; s < op; s++) {
    const a = Ze[s], l = e[a];
    if (l === void 0)
      continue;
    let c = !0;
    if (typeof l == "number")
      c = l === (a.startsWith("scale") ? 1 : 0);
    else {
      const f = parseFloat(l);
      c = a.startsWith("scale") ? f === 1 : f === 0;
    }
    if (!c || n) {
      const f = He(l, Ie[a]);
      if (!c) {
        r = !1;
        const d = sp[a] || a;
        i += `${d}(${f}) `;
      }
      n && (t[a] = f);
    }
  }
  const o = e.pathRotation;
  return o && (r = !1, i += `rotate(${He(o, Ie.pathRotation)}) `), i = i.trim(), n ? i = n(t, r ? "" : i) : r && (i = "none"), i;
}
function cs(e, t, n) {
  const { style: i, vars: r, transformOrigin: o } = e;
  let s = !1, a = !1;
  for (const l in t) {
    const c = t[l];
    if (Ke.has(l)) {
      s = !0;
      continue;
    } else if (vl(l)) {
      r[l] = c;
      continue;
    } else {
      const f = He(c, Ie[l]);
      l.startsWith("origin") ? (a = !0, o[l] = f) : i[l] = f;
    }
  }
  if (t.transform || (s || n ? i.transform = ap(t, e.transform, n) : i.transform && (i.transform = "none")), a) {
    const { originX: l = "50%", originY: c = "50%", originZ: f = 0 } = o;
    i.transformOrigin = `${l} ${c} ${f}`;
  }
}
const lp = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
}, cp = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function up(e, t, n = 1, i = 0, r = !0) {
  e.pathLength = 1;
  const o = r ? lp : cp;
  e[o.offset] = `${-i}`, e[o.array] = `${t} ${n}`;
}
const us = [
  "transform",
  "opacity",
  "offsetDistance",
  "offsetPath",
  "offsetRotate",
  "offsetAnchor"
];
function sc(e, {
  attrX: t,
  attrY: n,
  attrScale: i,
  pathLength: r,
  pathSpacing: o = 1,
  pathOffset: s = 0,
  // This is object creation, which we try to avoid per-frame.
  ...a
}, l, c, f) {
  if (cs(e, a, c), l) {
    e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
    return;
  }
  e.attrs = e.style, e.style = {};
  const { attrs: d, style: h } = e;
  for (const m of us)
    d[m] !== void 0 && (h[m] = d[m], delete d[m]);
  (h.transform || d.transformOrigin) && (h.transformOrigin = d.transformOrigin ?? "50% 50%", delete d.transformOrigin), h.transform && (h.transformBox = f?.transformBox ?? "fill-box", delete d.transformBox), t !== void 0 && (d.x = t), n !== void 0 && (d.y = n), i !== void 0 && (d.scale = i), r !== void 0 && up(d, r, o, s, !1);
}
function fp(e, t) {
  if (!(t in e))
    return !1;
  const n = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), t) || Object.getOwnPropertyDescriptor(e, t);
  return n && typeof n.set == "function";
}
const ao = (e, t, n, i, r = n) => {
  const o = fp(e, r);
  !o && (r.startsWith("data") || r.startsWith("aria")) && (r = fn(r));
  const s = Ie[n] || Ie[r], a = o ? () => {
    e[r] = He(i.get(), Ie[n]);
  } : () => {
    const l = He(i.get(), s);
    l == null ? e.removeAttribute(r) : e.setAttribute(r, String(l));
  };
  return t.set(n, i, a);
};
function dp(e, t, n, i) {
  return G.render(() => e.setAttribute("pathLength", "1")), n === "pathOffset" ? t.set(n, i, () => {
    const r = i.get();
    e.setAttribute("stroke-dashoffset", `${-r}`);
  }) : (t.get("stroke-dasharray") || t.set("stroke-dasharray", new Ut("1 1"), () => {
    const r = t.get("pathLength")?.get() ?? 1, o = t.get("pathSpacing")?.get();
    e.setAttribute("stroke-dasharray", `${r} ${o ?? 1 - Number(r)}`);
  }), t.set(n, i, void 0, t.get("stroke-dasharray")));
}
const hp = (e, t, n, i) => n.startsWith("path") ? dp(e, t, n, i) : n.startsWith("attr") ? ao(e, t, n, i, oc(n)) : (n in e.style ? ls : ao)(e, t, n, i), pp = (e, t) => Ke.has(t) ? Ie[t]?.default || 0 : us.includes(t) ? rc(e, t) : (t = oc(t), e.getAttribute(fn(t)) ?? e.getAttribute(t) ?? void 0), mp = /* @__PURE__ */ as(hp, {
  test: Lt,
  read: pp
});
function oc(e) {
  return e.replace(/^attr([A-Z])/, (t, n) => n.toLowerCase());
}
function ac({ top: e, left: t, right: n, bottom: i }) {
  return {
    x: { min: t, max: n },
    y: { min: e, max: i }
  };
}
function gp({ x: e, y: t }) {
  return { top: t.min, right: e.max, bottom: t.max, left: e.min };
}
function yp(e, t) {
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
function Ti(e) {
  return e === void 0 || e === 1;
}
function dr({ scale: e, scaleX: t, scaleY: n }) {
  return !Ti(e) || !Ti(t) || !Ti(n);
}
function rt(e) {
  return dr(e) || lc(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY;
}
function lc(e) {
  return lo(e.x) || lo(e.y);
}
function lo(e) {
  return e && e !== "0%";
}
function Wn(e, t, n) {
  const i = e - n, r = t * i;
  return n + r;
}
function co(e, t, n, i, r) {
  return r !== void 0 && (e = Wn(e, r, i)), Wn(e, n, i) + t;
}
function hr(e, t = 0, n = 1, i, r) {
  e.min = co(e.min, t, n, i, r), e.max = co(e.max, t, n, i, r);
}
function cc(e, { x: t, y: n }) {
  hr(e.x, t.translate, t.scale, t.originPoint), hr(e.y, n.translate, n.scale, n.originPoint);
}
const uo = 0.999999999999, fo = 1.0000000000001;
function xp(e, t, n, i = !1) {
  const r = n.length;
  if (!r)
    return;
  t.x = t.y = 1;
  let o, s;
  for (let a = 0; a < r; a++) {
    o = n[a], s = o.projectionDelta;
    const { visualElement: l } = o.options;
    l && l.props.style && l.props.style.display === "contents" || (i && o.options.layoutScroll && o.scroll && o !== o.root && (Ve(e.x, -o.scroll.offset.x), Ve(e.y, -o.scroll.offset.y)), s && (t.x *= s.x.scale, t.y *= s.y.scale, cc(e, s)), i && rt(o.latestValues) && En(e, o.latestValues, o.layout?.layoutBox));
  }
  t.x < fo && t.x > uo && (t.x = 1), t.y < fo && t.y > uo && (t.y = 1);
}
function Ve(e, t) {
  e.min += t, e.max += t;
}
function ho(e, t, n, i, r = 0.5) {
  const o = q(e.min, e.max, r);
  hr(e, t, n, o, i);
}
function po(e, t) {
  return typeof e == "string" ? parseFloat(e) / 100 * (t.max - t.min) : e;
}
function En(e, t, n) {
  const i = n ?? e;
  ho(e.x, po(t.x, i.x), t.scaleX, t.scale, t.originX), ho(e.y, po(t.y, i.y), t.scaleY, t.scale, t.originY);
}
function fs(e, t) {
  return ac(yp(e.getBoundingClientRect(), t));
}
function bp(e, t, n) {
  const i = fs(e, n), { scroll: r } = t;
  return r && (Ve(i.x, r.offset.x), Ve(i.y, r.offset.y)), i;
}
const vp = {}, wp = (e) => Lt(e) ? mp : rp;
class kp {
  constructor(t, n) {
    this.effect = t, this.current = n, this.KeyframeResolver = ec;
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
    return fs(this.current);
  }
  getProps() {
    return vp;
  }
}
function Tp(e, t, n, i) {
  if (i)
    return nc((o) => i.getValue(o, null), t, n, i);
  const r = wp(e);
  return ic(r, e, t, n, new kp(r, e));
}
const Sp = /* @__PURE__ */ as((e, t, n, i) => t.set(n, i, () => {
  e[n] = i.get();
}), {
  test: (e) => Br(e),
  read: (e, t) => {
    const n = e[t];
    return typeof n == "string" || typeof n == "number" ? n : void 0;
  }
}), { schedule: ds } = /* @__PURE__ */ xl(queueMicrotask, !1), Ee = {
  x: !1,
  y: !1
};
function uc() {
  return Ee.x || Ee.y;
}
function Ap(e) {
  return e === "x" || e === "y" ? Ee[e] ? null : (Ee[e] = !0, () => {
    Ee[e] = !1;
  }) : Ee.x || Ee.y ? null : (Ee.x = Ee.y = !0, () => {
    Ee.x = Ee.y = !1;
  });
}
function fc(e, t) {
  const n = os(e), i = new AbortController(), r = {
    passive: !0,
    ...t,
    signal: i.signal
  };
  return [n, r, () => i.abort()];
}
function Cp(e) {
  return !(e.pointerType === "touch" || uc());
}
function Np(e, t, n = {}) {
  const [i, r, o] = fc(e, n);
  return i.forEach((s) => {
    let a = !1, l = !1, c;
    const f = () => {
      s.removeEventListener("pointerleave", p);
    }, d = (b) => {
      c && (c(b), c = void 0), f();
    }, h = (b) => {
      a = !1, window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", h), l && (l = !1, d(b));
    }, m = () => {
      a = !0, window.addEventListener("pointerup", h, r), window.addEventListener("pointercancel", h, r);
    }, p = (b) => {
      if (b.pointerType !== "touch") {
        if (a) {
          l = !0;
          return;
        }
        d(b);
      }
    }, g = (b) => {
      if (!Cp(b))
        return;
      l = !1;
      const x = t(s, b);
      typeof x == "function" && (c = x, s.addEventListener("pointerleave", p, r));
    };
    s.addEventListener("pointerenter", g, r), s.addEventListener("pointerdown", m, r);
  }), o;
}
const dc = (e, t) => t ? e === t ? !0 : dc(e, t.parentElement) : !1, hs = (e) => e.pointerType === "mouse" ? typeof e.button != "number" || e.button <= 0 : e.isPrimary !== !1, Pp = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function Mp(e) {
  return Pp.has(e.tagName) || e.isContentEditable === !0;
}
const Ep = /* @__PURE__ */ new Set(["INPUT", "SELECT", "TEXTAREA"]);
function Dp(e) {
  return Ep.has(e.tagName) || e.isContentEditable === !0;
}
const Dn = /* @__PURE__ */ new WeakSet();
function mo(e) {
  return (t) => {
    t.key === "Enter" && e(t);
  };
}
function Si(e, t) {
  e.dispatchEvent(new PointerEvent("pointer" + t, { isPrimary: !0, bubbles: !0 }));
}
const Rp = (e, t) => {
  const n = e.currentTarget;
  if (!n)
    return;
  const i = mo(() => {
    if (Dn.has(n))
      return;
    Si(n, "down");
    const r = mo(() => {
      Si(n, "up");
    }), o = () => Si(n, "cancel");
    n.addEventListener("keyup", r, t), n.addEventListener("blur", o, t);
  });
  n.addEventListener("keydown", i, t), n.addEventListener("blur", () => n.removeEventListener("keydown", i), t);
};
function go(e) {
  return hs(e) && !uc();
}
const yo = /* @__PURE__ */ new WeakSet();
function Lp(e, t, n = {}) {
  const [i, r, o] = fc(e, n), s = (a) => {
    const l = a.currentTarget;
    if (!go(a) || yo.has(a))
      return;
    Dn.add(l), n.stopPropagation && yo.add(a);
    const c = t(l, a), f = { ...r, capture: !0 }, d = (p, g) => {
      window.removeEventListener("pointerup", h, f), window.removeEventListener("pointercancel", m, f), Dn.has(l) && Dn.delete(l), go(p) && typeof c == "function" && c(p, { success: g });
    }, h = (p) => {
      d(p, l === window || l === document || n.useGlobalTarget || dc(l, p.target));
    }, m = (p) => {
      d(p, !1);
    };
    window.addEventListener("pointerup", h, f), window.addEventListener("pointercancel", m, f);
  };
  return i.forEach((a) => {
    (n.useGlobalTarget ? window : a).addEventListener("pointerdown", s, r), Ct(a) && (a.addEventListener("focus", (c) => Rp(c, r)), !Mp(a) && !a.hasAttribute("tabindex") && (a.tabIndex = 0));
  }), o;
}
const Rn = /* @__PURE__ */ new WeakMap();
let Ln;
const hc = (e, t, n) => (i, r) => r && r[0] ? r[0][e + "Size"] : Lt(i) && "getBBox" in i ? i.getBBox()[t] : i[n], Vp = /* @__PURE__ */ hc("inline", "width", "offsetWidth"), Fp = /* @__PURE__ */ hc("block", "height", "offsetHeight");
function Ip({ target: e, borderBoxSize: t }) {
  Rn.get(e)?.forEach((n) => {
    n(e, {
      get width() {
        return Vp(e, t);
      },
      get height() {
        return Fp(e, t);
      }
    });
  });
}
function Op(e) {
  e.forEach(Ip);
}
function Bp() {
  typeof ResizeObserver > "u" || (Ln = new ResizeObserver(Op));
}
function $p(e, t) {
  Ln || Bp();
  const n = os(e);
  return n.forEach((i) => {
    let r = Rn.get(i);
    r || (r = /* @__PURE__ */ new Set(), Rn.set(i, r)), r.add(t), Ln?.observe(i);
  }), () => {
    n.forEach((i) => {
      const r = Rn.get(i);
      r?.delete(t), r?.size || Ln?.unobserve(i);
    });
  };
}
const Vn = /* @__PURE__ */ new Set();
let wt;
function jp() {
  wt = () => {
    const e = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    Vn.forEach((t) => t(e));
  }, window.addEventListener("resize", wt);
}
function zp(e) {
  return Vn.add(e), wt || jp(), () => {
    Vn.delete(e), !Vn.size && typeof wt == "function" && (window.removeEventListener("resize", wt), wt = void 0);
  };
}
function xo(e, t) {
  return typeof e == "function" ? zp(e) : $p(e, t);
}
function _p(e) {
  return Lt(e) && e.tagName === "svg";
}
function Up(...e) {
  const t = !Array.isArray(e[0]), n = t ? 0 : -1, i = e[0 + n], r = e[1 + n], o = e[2 + n], s = e[3 + n], a = Rl(r, o, s);
  return t ? a(i) : a;
}
const bo = () => ({
  translate: 0,
  scale: 1,
  origin: 0,
  originPoint: 0
}), kt = () => ({
  x: bo(),
  y: bo()
}), vo = () => ({ min: 0, max: 0 }), oe = () => ({
  x: vo(),
  y: vo()
}), pc = /* @__PURE__ */ new WeakMap();
function si(e) {
  return e !== null && typeof e == "object" && typeof e.start == "function";
}
function en(e) {
  return typeof e == "string" || Array.isArray(e);
}
const ps = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
], Hn = ["initial", ...ps];
function oi(e) {
  if (si(e.animate))
    return !0;
  for (let t = 0; t < Hn.length; t++)
    if (en(e[Hn[t]]))
      return !0;
  return !1;
}
function mc(e) {
  return !!(oi(e) || e.variants);
}
function Wp(e, t, n) {
  for (const i in t) {
    const r = t[i], o = n[i];
    if (ce(r))
      e.addValue(i, r);
    else if (ce(o))
      e.addValue(i, We(r, { owner: e }));
    else if (o !== r)
      if (e.hasValue(i)) {
        const s = e.getValue(i);
        s.liveStyle === !0 ? s.jump(r) : s.hasAnimated || s.set(r);
      } else {
        const s = e.getStaticValue(i);
        e.addValue(i, We(s !== void 0 ? s : r, { owner: e }));
      }
  }
  for (const i in n)
    t[i] === void 0 && e.removeValue(i);
  return t;
}
const Gn = { current: null }, ms = { current: !1 }, Hp = typeof window < "u";
function gc() {
  if (ms.current = !0, !!Hp)
    if (window.matchMedia) {
      const e = window.matchMedia("(prefers-reduced-motion)"), t = () => Gn.current = e.matches;
      e.addEventListener("change", t), t();
    } else
      Gn.current = !1;
}
const wo = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
let Kn = {};
function yc(e) {
  Kn = e;
}
function Gp() {
  return Kn;
}
class Kp {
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
    this.current = null, this.children = /* @__PURE__ */ new Set(), this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.shouldSkipAnimations = !1, this.values = /* @__PURE__ */ new Map(), this.KeyframeResolver = Zr, this.features = {}, this.valueSubscriptions = /* @__PURE__ */ new Map(), this.prevMotionValues = {}, this.hasBeenMounted = !1, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
      this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection));
    }, this.renderScheduledAt = 0, this.scheduleRender = () => {
      const m = de.now();
      this.renderScheduledAt < m && (this.renderScheduledAt = m, G.render(this.render, !1, !0));
    };
    const { latestValues: c, renderState: f } = a;
    this.latestValues = c, this.baseTarget = { ...c }, this.initialValues = n.initial ? { ...c } : {}, this.renderState = f, this.parent = t, this.props = n, this.presenceContext = i, this.depth = t ? t.depth + 1 : 0, this.reducedMotionConfig = r, this.skipAnimationsConfig = o, this.options = l, this.blockInitialAnimation = !!s, this.isControllingVariants = oi(n), this.isVariantNode = mc(n), this.isVariantNode && (this.variantChildren = /* @__PURE__ */ new Set()), this.manuallyAnimateOnMount = !!(t && t.current);
    const { willChange: d, ...h } = this.scrapeMotionValuesFromProps(n, {}, this);
    for (const m in h) {
      const p = h[m];
      c[m] !== void 0 && ce(p) && p.set(c[m]);
    }
  }
  mount(t) {
    if (this.hasBeenMounted)
      for (const n in this.initialValues)
        this.values.get(n)?.jump(this.initialValues[n]), this.latestValues[n] = this.initialValues[n];
    this.current = t, pc.set(t, this), this.projection && !this.projection.instance && this.projection.mount(t), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((n, i) => this.bindToMotionValue(i, n)), this.reducedMotionConfig === "never" ? this.shouldReduceMotion = !1 : this.reducedMotionConfig === "always" ? this.shouldReduceMotion = !0 : (ms.current || gc(), this.shouldReduceMotion = Gn.current), process.env.NODE_ENV !== "production" && ni(this.shouldReduceMotion !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), this.shouldSkipAnimations = this.skipAnimationsConfig ?? !1, this.parent?.addChild(this), this.update(this.props, this.presenceContext), this.hasBeenMounted = !0;
  }
  unmount() {
    this.projection && this.projection.unmount(), Ue(this.notifyUpdate), Ue(this.render), this.valueSubscriptions.forEach((t) => t()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent?.removeChild(this);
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
    if (this.valueSubscriptions.has(t) && this.valueSubscriptions.get(t)(), n.accelerate && lr.has(t) && this.current instanceof HTMLElement) {
      const { factory: s, keyframes: a, times: l, ease: c, duration: f } = n.accelerate, d = new Gl({
        element: this.current,
        name: t,
        keyframes: a,
        times: l,
        ease: c,
        duration: /* @__PURE__ */ ve(f)
      }), h = s(d);
      this.valueSubscriptions.set(t, () => {
        h(), d.cancel();
      });
      return;
    }
    const i = Ke.has(t);
    i && this.onBindTransform && this.onBindTransform();
    const r = n.on("change", (s) => {
      this.latestValues[t] = s, this.props.onUpdate && G.preRender(this.notifyUpdate), i && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender();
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
    for (t in Kn) {
      const n = Kn[t];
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
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : oe();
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
    for (let i = 0; i < wo.length; i++) {
      const r = wo[i];
      this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
      const o = "on" + r, s = t[o];
      s && (this.propEventSubscriptions[r] = this.on(r, s));
    }
    this.prevMotionValues = Wp(this, this.scrapeMotionValuesFromProps(t, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue();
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
    return i === void 0 && n !== void 0 && (i = We(n === null ? void 0 : n, { owner: this }), this.addValue(t, i)), i;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(t, n) {
    let i = this.latestValues[t] !== void 0 || !this.current ? this.latestValues[t] : this.getBaseTargetFromProps(this.props, t) ?? this.readValueFromInstance(this.current, t, this.options);
    return i != null && (typeof i == "string" && (Or(i) || $r(i)) ? i = parseFloat(i) : (
      /**
       * If the value as read isn't animatable (e.g. "none") but
       * the target is, derive an animatable none from the target.
       * A value is animatable if it's a number or contains a
       * number or color, which is cheaper to check than trying
       * every value type in turn.
       */
      typeof i != "number" && !Ae.test(i) && Ae.test(n) && (i = Qr(t, n))
    ), this.setBaseTarget(t, ce(i) ? i.get() : i)), ce(i) ? i.get() : i;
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
      const o = ns(this.props, n, this.presenceContext?.custom);
      o && (i = o[t]);
    }
    if (n && i !== void 0)
      return i;
    const r = this.getBaseTargetFromProps(this.props, t);
    return r !== void 0 && !ce(r) ? r : this.initialValues[t] !== void 0 && i === void 0 ? void 0 : this.baseTarget[t];
  }
  on(t, n) {
    return this.events[t] || (this.events[t] = new jn()), this.events[t].add(n);
  }
  notify(t, ...n) {
    this.events[t] && this.events[t].notify(...n);
  }
  scheduleRenderMicrotask() {
    ds.render(this.render);
  }
}
class xc extends Kp {
  constructor() {
    super(...arguments), this.KeyframeResolver = ec;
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
    ce(t) && (this.childSubscription = t.on("change", (n) => {
      this.current && (this.current.textContent = `${n}`);
    }));
  }
}
class et {
  constructor(t) {
    this.isMounted = !1, this.node = t;
  }
  update() {
  }
}
function bc(e, { style: t, vars: n }, i, r) {
  const o = e.style;
  let s;
  for (s in t)
    o[s] = t[s];
  r?.applyProjectionStyles(o, i);
  for (s in n)
    o.setProperty(s, n[s]);
}
function ko(e, t) {
  return t.max === t.min ? 0 : e / (t.max - t.min) * 100;
}
const It = {
  correct: (e, t) => {
    if (!t.target)
      return e;
    if (typeof e == "string")
      if (L.test(e))
        e = parseFloat(e);
      else
        return e;
    const n = ko(e, t.target.x), i = ko(e, t.target.y);
    return `${n}% ${i}%`;
  }
}, qp = {
  correct: (e, { treeScale: t, projectionDelta: n }) => {
    const i = e, r = Ae.parse(e);
    if (r.length > 5)
      return i;
    const o = Ae.createTransformer(e), s = typeof r[0] != "number" ? 1 : 0, a = n.x.scale * t.x, l = n.y.scale * t.y;
    r[0 + s] /= a, r[1 + s] /= l;
    const c = q(a, l, 0.5);
    return typeof r[2 + s] == "number" && (r[2 + s] /= c), typeof r[3 + s] == "number" && (r[3 + s] /= c), o(r);
  }
}, pr = {
  borderRadius: {
    ...It,
    applyTo: [...rs]
  },
  borderTopLeftRadius: It,
  borderTopRightRadius: It,
  borderBottomLeftRadius: It,
  borderBottomRightRadius: It,
  boxShadow: qp
};
function vc(e, { layout: t, layoutId: n }) {
  return Ke.has(e) || e.startsWith("origin") || (t || n !== void 0) && (!!pr[e] || e === "opacity");
}
function gs(e, t, n) {
  const i = e.style, r = t?.style, o = {};
  if (!i)
    return o;
  for (const s in i)
    (ce(i[s]) || r && ce(r[s]) || vc(s, e) || n?.getValue(s)?.liveStyle !== void 0) && (o[s] = i[s]);
  return o;
}
function Yp(e) {
  return window.getComputedStyle(e);
}
class Xp extends xc {
  constructor() {
    super(...arguments), this.type = "html", this.renderInstance = bc;
  }
  mount(t) {
    Ce(!!t.style, "motion.create() components must forward their ref to a HTML or SVG element", "custom-component-ref"), super.mount(t);
  }
  readValueFromInstance(t, n) {
    if (Ke.has(n))
      return this.projection?.isProjecting ? nr(n) : $l(t, n);
    {
      const i = Yp(t), r = (vl(n) ? i.getPropertyValue(n) : i[n]) || 0;
      return typeof r == "string" ? r.trim() : r;
    }
  }
  measureInstanceViewportBox(t, { transformPagePoint: n }) {
    return fs(t, n);
  }
  build(t, n, i) {
    cs(t, n, i.transformTemplate);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return gs(t, n, i);
  }
}
const wc = /* @__PURE__ */ new Set([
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
]), kc = (e) => typeof e == "string" && e.toLowerCase() === "svg";
function Qp(e, t, n, i) {
  bc(e, t, void 0, i);
  for (const r in t.attrs)
    e.setAttribute(wc.has(r) ? r : fn(r), t.attrs[r]);
}
function Tc(e, t, n) {
  const i = gs(e, t, n);
  for (const r in e)
    if (ce(e[r]) || ce(t[r])) {
      const o = Ze.indexOf(r) !== -1 ? "attr" + r.charAt(0).toUpperCase() + r.substring(1) : r;
      i[o] = e[r];
    }
  return i;
}
class Zp extends xc {
  constructor() {
    super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = oe;
  }
  getBaseTargetFromProps(t, n) {
    return t[n];
  }
  readValueFromInstance(t, n) {
    if (Ke.has(n)) {
      const i = Bl(n);
      return i && i.default || 0;
    }
    if (us.includes(n)) {
      const r = getComputedStyle(t)[n];
      if (typeof r == "string" && r)
        return r.trim();
    }
    return n = wc.has(n) ? n : fn(n), t.getAttribute(n);
  }
  scrapeMotionValuesFromProps(t, n, i) {
    return Tc(t, n, i);
  }
  build(t, n, i) {
    sc(t, n, this.isSVGTag, i.transformTemplate, i.style);
  }
  renderInstance(t, n, i, r) {
    Qp(t, n, i, r);
  }
  mount(t) {
    this.isSVGTag = kc(t.tagName), super.mount(t);
  }
}
const Jp = Hn.length;
function Sc(e) {
  if (!e)
    return;
  if (!e.isControllingVariants) {
    const n = e.parent ? Sc(e.parent) || {} : {};
    return e.props.initial !== void 0 && (n.initial = e.props.initial), n;
  }
  const t = {};
  for (let n = 0; n < Jp; n++) {
    const i = Hn[n], r = e.props[i];
    (en(r) || r === !1) && (t[i] = r);
  }
  return t;
}
function Ac(e, t) {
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
const em = [...ps].reverse(), tm = ps.length;
function nm(e) {
  return (t) => Promise.all(t.map(({ animation: n, options: i }) => Uh(e, n, i)));
}
function im(e) {
  let t = nm(e), n = To(), i = !0, r = !1;
  const o = (c) => (f, d) => {
    const h = ut(e, d, c === "exit" ? e.presenceContext?.custom : void 0);
    if (h) {
      const { transition: m, transitionEnd: p, ...g } = h;
      f = { ...f, ...g, ...p };
    }
    return f;
  };
  function s(c) {
    t = c(e);
  }
  function a(c) {
    const { props: f } = e, d = Sc(e.parent) || {}, h = [], m = /* @__PURE__ */ new Set();
    let p = {}, g = 1 / 0;
    for (let x = 0; x < tm; x++) {
      const k = em[x], v = n[k], T = f[k] !== void 0 ? f[k] : d[k], E = en(T), C = k === c ? v.isActive : null;
      C === !1 && (g = x);
      let S = T === d[k] && T !== f[k] && E;
      if (S && (i || r) && e.manuallyAnimateOnMount && (S = !1), v.protectedKeys = { ...p }, // If it isn't active and hasn't *just* been set as inactive
      !v.isActive && C === null || // If we didn't and don't have any defined prop for this animation type
      !T && !v.prevProp || // Or if the prop doesn't define an animation
      si(T) || typeof T == "boolean")
        continue;
      if (k === "exit" && v.isActive && C !== !0) {
        v.prevResolvedValues && (p = {
          ...p,
          ...v.prevResolvedValues
        });
        continue;
      }
      const N = rm(v.prevProp, T);
      let M = N || // If we're making this variant active, we want to always make it active
      k === c && v.isActive && !S && E || // If we removed a higher-priority variant (i is in reverse order)
      x > g && E, w = !1;
      const j = Array.isArray(T) ? T : [T];
      let A = j.reduce(o(k), {});
      C === !1 && (A = {});
      const { prevResolvedValues: I = {} } = v, U = {
        ...I,
        ...A
      }, Q = (P) => {
        M = !0, m.has(P) && (w = !0, m.delete(P)), v.needsAnimating[P] = !0;
        const Z = e.getValue(P);
        Z && (Z.liveStyle = !1);
      };
      for (const P in U) {
        const Z = A[P], re = I[P];
        if (p.hasOwnProperty(P))
          continue;
        let se = !1;
        cr(Z) && cr(re) ? se = !Ac(Z, re) || N : se = Z !== re, se ? Z != null ? Q(P) : m.add(P) : Z !== void 0 && m.has(P) ? Q(P) : v.protectedKeys[P] = !0;
      }
      v.prevProp = T, v.prevResolvedValues = A, v.isActive && (p = { ...p, ...A }), (i || r) && e.blockInitialAnimation && (M = !1);
      const Y = S && N;
      M && (!Y || w) && h.push(...j.map((P) => {
        const Z = { type: k };
        if (typeof P == "string" && (i || r) && !Y && e.manuallyAnimateOnMount && e.parent) {
          const { parent: re } = e, se = ut(re, P);
          if (re.enteringChildren && se) {
            const { delayChildren: V } = se.transition || {};
            Z.delay = ql(re.enteringChildren, e, V);
          }
        }
        return {
          animation: P,
          options: Z
        };
      }));
    }
    if (m.size) {
      const x = {};
      if (typeof f.initial != "boolean") {
        const k = ut(e, Array.isArray(f.initial) ? f.initial[0] : f.initial);
        k && k.transition && (x.transition = k.transition);
      }
      m.forEach((k) => {
        const v = e.getBaseTarget(k), T = e.getValue(k);
        T && (T.liveStyle = !0), x[k] = v ?? null;
      }), h.push({ animation: x });
    }
    let b = !!h.length;
    return i && (f.initial === !1 || f.initial === f.animate) && !e.manuallyAnimateOnMount && (b = !1), i = !1, r = !1, b ? t(h) : Promise.resolve();
  }
  function l(c, f) {
    if (n[c].isActive === f)
      return Promise.resolve();
    e.variantChildren?.forEach((h) => h.animationState?.setActive(c, f)), n[c].isActive = f;
    const d = a(c);
    for (const h in n)
      n[h].protectedKeys = {};
    return d;
  }
  return {
    animateChanges: a,
    setActive: l,
    setAnimateFunction: s,
    getState: () => n,
    reset: () => {
      n = To(), r = !0;
    }
  };
}
function rm(e, t) {
  return typeof t == "string" ? t !== e : Array.isArray(t) ? !Ac(t, e) : !1;
}
function nt(e = !1) {
  return {
    isActive: e,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function To() {
  return {
    animate: nt(!0),
    whileInView: nt(),
    whileHover: nt(),
    whileTap: nt(),
    whileDrag: nt(),
    whileFocus: nt(),
    exit: nt()
  };
}
function mr(e, t) {
  e.min = t.min, e.max = t.max;
}
function Me(e, t) {
  mr(e.x, t.x), mr(e.y, t.y);
}
function So(e, t) {
  e.translate = t.translate, e.scale = t.scale, e.originPoint = t.originPoint, e.origin = t.origin;
}
const Cc = 1e-4, sm = 1 - Cc, om = 1 + Cc, Nc = 0.01, am = 0 - Nc, lm = 0 + Nc;
function me(e) {
  return e.max - e.min;
}
function cm(e, t, n) {
  return Math.abs(e - t) <= n;
}
function Ao(e, t, n, i = 0.5) {
  e.origin = i, e.originPoint = q(t.min, t.max, e.origin), e.scale = me(n) / me(t), e.translate = q(n.min, n.max, e.origin) - e.originPoint, (e.scale >= sm && e.scale <= om || isNaN(e.scale)) && (e.scale = 1), (e.translate >= am && e.translate <= lm || isNaN(e.translate)) && (e.translate = 0);
}
function Wt(e, t, n, i) {
  Ao(e.x, t.x, n.x, i ? i.originX : void 0), Ao(e.y, t.y, n.y, i ? i.originY : void 0);
}
function Co(e, t, n, i = 0) {
  const r = i ? q(n.min, n.max, i) : n.min;
  e.min = r + t.min, e.max = e.min + me(t);
}
function um(e, t, n, i) {
  Co(e.x, t.x, n.x, i?.x), Co(e.y, t.y, n.y, i?.y);
}
function No(e, t, n, i = 0) {
  const r = i ? q(n.min, n.max, i) : n.min;
  e.min = t.min - r, e.max = e.min + me(t);
}
function qn(e, t, n, i) {
  No(e.x, t.x, n.x, i?.x), No(e.y, t.y, n.y, i?.y);
}
function Po(e, t, n, i, r) {
  return e -= t, e = Wn(e, 1 / n, i), r !== void 0 && (e = Wn(e, 1 / r, i)), e;
}
function fm(e, t = 0, n = 1, i = 0.5, r, o = e, s = e) {
  if (Fe.test(t) && (t = parseFloat(t), t = q(s.min, s.max, t / 100) - s.min), typeof t != "number")
    return;
  let a = q(o.min, o.max, i);
  e === o && (a -= t), e.min = Po(e.min, t, n, a, r), e.max = Po(e.max, t, n, a, r);
}
function Mo(e, t, [n, i, r], o, s) {
  fm(e, t[n], t[i], t[r], t.scale, o, s);
}
const dm = ["x", "scaleX", "originX"], hm = ["y", "scaleY", "originY"];
function Eo(e, t, n, i) {
  Mo(e.x, t, dm, n ? n.x : void 0, i ? i.x : void 0), Mo(e.y, t, hm, n ? n.y : void 0, i ? i.y : void 0);
}
function Do(e) {
  return e.translate === 0 && e.scale === 1;
}
function Pc(e) {
  return Do(e.x) && Do(e.y);
}
function Ro(e, t) {
  return e.min === t.min && e.max === t.max;
}
function pm(e, t) {
  return Ro(e.x, t.x) && Ro(e.y, t.y);
}
function Lo(e, t) {
  return Math.round(e.min) === Math.round(t.min) && Math.round(e.max) === Math.round(t.max);
}
function Mc(e, t) {
  return Lo(e.x, t.x) && Lo(e.y, t.y);
}
function Vo(e) {
  return me(e.x) / me(e.y);
}
function Fo(e, t) {
  return e.translate === t.translate && e.scale === t.scale && e.originPoint === t.originPoint;
}
function Le(e) {
  return [e("x"), e("y")];
}
function mm(e, t, n) {
  let i = "";
  const r = e.x.translate / t.x, o = e.y.translate / t.y, s = n?.z || 0;
  if ((r || o || s) && (i = `translate3d(${r}px, ${o}px, ${s}px) `), (t.x !== 1 || t.y !== 1) && (i += `scale(${1 / t.x}, ${1 / t.y}) `), n) {
    const { transformPerspective: c, rotate: f, pathRotation: d, rotateX: h, rotateY: m, skewX: p, skewY: g } = n;
    c && (i = `perspective(${c}px) ${i}`), f && (i += `rotate(${f}deg) `), d && (i += `rotate(${d}deg) `), h && (i += `rotateX(${h}deg) `), m && (i += `rotateY(${m}deg) `), p && (i += `skewX(${p}deg) `), g && (i += `skewY(${g}deg) `);
  }
  const a = e.x.scale * t.x, l = e.y.scale * t.y;
  return (a !== 1 || l !== 1) && (i += `scale(${a}, ${l})`), i || "none";
}
const gm = rs.length, Io = (e) => typeof e == "string" ? parseFloat(e) : e, Oo = (e) => typeof e == "number" || L.test(e);
function ym(e, t, n, i, r, o) {
  r ? (e.opacity = q(0, n.opacity ?? 1, xm(i)), e.opacityExit = q(t.opacity ?? 1, 0, bm(i))) : o && (e.opacity = q(t.opacity ?? 1, n.opacity ?? 1, i));
  for (let s = 0; s < gm; s++) {
    const a = rs[s];
    let l = Bo(t, a), c = Bo(n, a);
    if (l === void 0 && c === void 0)
      continue;
    l || (l = 0), c || (c = 0), l === 0 || c === 0 || Oo(l) === Oo(c) ? (e[a] = Math.max(q(Io(l), Io(c), i), 0), (Fe.test(c) || Fe.test(l)) && (e[a] += "%")) : e[a] = c;
  }
  (t.rotate || n.rotate) && (e.rotate = q(t.rotate || 0, n.rotate || 0, i));
}
function Bo(e, t) {
  return e[t] !== void 0 ? e[t] : e.borderRadius;
}
const xm = /* @__PURE__ */ Ec(0, 0.5, dl), bm = /* @__PURE__ */ Ec(0.5, 0.95, De);
function Ec(e, t, n) {
  return (i) => i < e ? 0 : i > t ? 1 : n(/* @__PURE__ */ Pt(e, t, i));
}
function Dc(e, t, n) {
  const i = ce(e) ? e : We(e);
  return i.start(ri("", i, t, n)), i.animation;
}
function tn(e, t, n, i = { passive: !0 }) {
  return e.addEventListener(t, n, i), () => e.removeEventListener(t, n, i);
}
const vm = (e, t) => e.depth - t.depth;
class wm {
  constructor() {
    this.children = [], this.isDirty = !1;
  }
  add(t) {
    Ir(this.children, t), this.isDirty = !0;
  }
  remove(t) {
    ft(this.children, t), this.isDirty = !0;
  }
  forEach(t) {
    this.isDirty && this.children.sort(vm), this.isDirty = !1, this.children.forEach(t);
  }
}
function km(e, t) {
  const n = de.now(), i = ({ timestamp: r }) => {
    const o = r - n;
    o >= t && (Ue(i), e(o - t));
  };
  return G.setup(i, !0), () => Ue(i);
}
function Fn(e) {
  return ce(e) ? e.get() : e;
}
class Tm {
  constructor() {
    this.members = [];
  }
  add(t) {
    Ir(this.members, t);
    for (let n = this.members.length - 1; n >= 0; n--) {
      const i = this.members[n];
      if (i === t || i === this.lead || i === this.prevLead)
        continue;
      const r = i.instance;
      (!r || r.isConnected === !1) && !i.snapshot && (ft(this.members, i), i.unmount());
    }
    t.scheduleRender();
  }
  remove(t) {
    if (ft(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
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
const In = {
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
}, Ai = ["", "X", "Y", "Z"], Sm = 1e3;
let Am = 0;
function Ci(e, t, n, i) {
  const { latestValues: r } = t;
  r[e] && (n[e] = r[e], t.setStaticValue(e, 0), i && (i[e] = 0));
}
function Rc(e) {
  if (e.hasCheckedOptimisedAppear = !0, e.root === e)
    return;
  const { visualElement: t } = e.options;
  if (!t)
    return;
  const n = Zl(t);
  if (window.MotionHasOptimisedAnimation(n, "transform")) {
    const { layout: r, layoutId: o } = e.options;
    window.MotionCancelOptimisedAnimation(n, "transform", G, !(r || o));
  }
  const { parent: i } = e;
  i && !i.hasCheckedOptimisedAppear && Rc(i);
}
function Lc({ attachResizeListener: e, defaultParent: t, measureScroll: n, checkIsScrollRoot: i, resetTransform: r }) {
  return class {
    constructor(s = {}, a = t?.()) {
      this.id = Am++, this.animationId = 0, this.animationCommitId = 0, this.children = /* @__PURE__ */ new Set(), this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = { x: 1, y: 1 }, this.eventHandlers = /* @__PURE__ */ new Map(), this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
        this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots());
      }, this.updateProjection = () => {
        this.projectionUpdateScheduled = !1, this.nodes.forEach(Pm), this.nodes.forEach(Vm), this.nodes.forEach(Fm), this.nodes.forEach(Mm);
      }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = /* @__PURE__ */ new Map(), this.latestValues = s, this.root = a ? a.root || a : this, this.path = a ? [...a.path, a] : [], this.parent = a, this.depth = a ? a.depth + 1 : 0;
      for (let l = 0; l < this.path.length; l++)
        this.path[l].shouldResetTransform = !0;
      this.root === this && (this.nodes = new wm());
    }
    addEventListener(s, a) {
      return this.eventHandlers.has(s) || this.eventHandlers.set(s, new jn()), this.eventHandlers.get(s).add(a);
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
      this.isSVG = Lt(s) && !_p(s), this.instance = s;
      const { layoutId: a, layout: l, visualElement: c } = this.options;
      if (c && !c.current && c.mount(s), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (l || a) && (this.isLayoutDirty = !0), e) {
        let f, d = 0;
        const h = () => this.root.updateBlockedByResize = !1;
        G.read(() => {
          d = window.innerWidth;
        }), e(s, () => {
          const m = window.innerWidth;
          m !== d && (d = m, this.root.updateBlockedByResize = !0, f && f(), f = km(h, 250), In.hasAnimatedSinceResize && (In.hasAnimatedSinceResize = !1, this.nodes.forEach(zo)));
        });
      }
      a && this.root.registerSharedNode(a, this), this.options.animate !== !1 && c && (a || l) && this.addEventListener("didUpdate", ({ delta: f, hasLayoutChanged: d, hasRelativeLayoutChanged: h, layout: m }) => {
        if (this.isTreeAnimationBlocked()) {
          this.target = void 0, this.relativeTarget = void 0;
          return;
        }
        const p = this.options.transition || c.getDefaultTransition() || jm, { onLayoutAnimationStart: g, onLayoutAnimationComplete: b } = c.getProps(), x = !this.targetLayout || !Mc(this.targetLayout, m), k = !d && h;
        if (this.options.layoutRoot || this.resumeFrom || k || d && (x || !this.currentAnimation)) {
          this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
          const v = {
            ...ts(p, "layout"),
            onPlay: g,
            onComplete: b
          };
          (c.shouldReduceMotion || this.options.layoutRoot) && (v.delay = 0, v.type = !1), this.startAnimation(v), this.setAnimationOrigin(f, k, v.path);
        } else
          d || zo(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
        this.targetLayout = m;
      });
    }
    unmount() {
      this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
      const s = this.getStack();
      s && s.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), Ue(this.updateProjection);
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
      this.isUpdateBlocked() || (this.isUpdating = !0, this.nodes && this.nodes.forEach(Im), this.animationId++);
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
      if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && Rc(this), !this.root.isUpdating && this.root.startUpdate(), this.isLayoutDirty)
        return;
      this.isLayoutDirty = !0;
      for (let f = 0; f < this.path.length; f++) {
        const d = this.path[f];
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
        this.unblockUpdate(), this.updateBlockedByResize = !1, this.clearAllSnapshots(), l && this.nodes.forEach(Dm), this.nodes.forEach($o);
        return;
      }
      if (this.animationId <= this.animationCommitId) {
        this.nodes.forEach(jo);
        return;
      }
      this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(Rm), this.nodes.forEach(Lm), this.nodes.forEach(Cm), this.nodes.forEach(Nm)) : this.nodes.forEach(jo), this.clearAllSnapshots();
      const a = de.now();
      ae.delta = Re(0, 1e3 / 60, a - ae.timestamp), ae.timestamp = a, ae.isProcessing = !0, gi.update.process(ae), gi.preRender.process(ae), gi.render.process(ae), ae.isProcessing = !1;
    }
    didUpdate() {
      this.updateScheduled || (this.updateScheduled = !0, ds.read(this.scheduleUpdate));
    }
    clearAllSnapshots() {
      this.nodes.forEach(Em), this.sharedNodes.forEach(Om);
    }
    scheduleUpdateProjection() {
      this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, G.preRender(this.updateProjection, !1, !0));
    }
    scheduleCheckAfterUnmount() {
      G.postRender(() => {
        this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed();
      });
    }
    /**
     * Update measurements
     */
    updateSnapshot() {
      this.snapshot || !this.instance || (this.snapshot = this.measure(), this.snapshot && !me(this.snapshot.measuredBox.x) && !me(this.snapshot.measuredBox.y) && (this.snapshot = void 0));
    }
    updateLayout() {
      if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty))
        return;
      if (this.resumeFrom && !this.resumeFrom.instance)
        for (let l = 0; l < this.path.length; l++)
          this.path[l].updateScroll();
      const s = this.layout;
      this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected || (this.layoutCorrected = oe()), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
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
      const s = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout, a = this.projectionDelta && !Pc(this.projectionDelta), l = this.getTransformTemplate(), c = l ? l(this.latestValues, "") : void 0, f = c !== this.prevTransformTemplateValue;
      s && this.instance && (a || rt(this.latestValues) || f) && (r(this.instance, c), this.shouldResetTransform = !1, this.scheduleRender());
    }
    measure(s = !0) {
      const a = this.measurePageBox();
      let l = this.removeElementScroll(a);
      return s && (l = this.removeTransform(l)), zm(l), {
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
        return oe();
      const a = s.measureViewportBox();
      if (!(this.scroll?.wasRoot || this.path.some(_m))) {
        const { scroll: c } = this.root;
        c && (Ve(a.x, c.offset.x), Ve(a.y, c.offset.y));
      }
      return a;
    }
    removeElementScroll(s) {
      const a = oe();
      if (Me(a, s), this.scroll?.wasRoot)
        return a;
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l], { scroll: f, options: d } = c;
        c !== this.root && f && d.layoutScroll && (f.wasRoot && Me(a, s), Ve(a.x, f.offset.x), Ve(a.y, f.offset.y));
      }
      return a;
    }
    applyTransform(s, a = !1, l) {
      const c = l || oe();
      Me(c, s);
      for (let f = 0; f < this.path.length; f++) {
        const d = this.path[f];
        !a && d.options.layoutScroll && d.scroll && d !== d.root && (Ve(c.x, -d.scroll.offset.x), Ve(c.y, -d.scroll.offset.y)), rt(d.latestValues) && En(c, d.latestValues, d.layout?.layoutBox);
      }
      return rt(this.latestValues) && En(c, this.latestValues, this.layout?.layoutBox), c;
    }
    removeTransform(s) {
      const a = oe();
      Me(a, s);
      for (let l = 0; l < this.path.length; l++) {
        const c = this.path[l];
        if (!rt(c.latestValues))
          continue;
        let f;
        c.instance && (dr(c.latestValues) && c.updateSnapshot(), f = oe(), Me(f, c.measurePageBox())), Eo(a, c.latestValues, c.snapshot?.layoutBox, f);
      }
      return rt(this.latestValues) && Eo(a, this.latestValues), a;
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
      this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== ae.timestamp && this.relativeParent.resolveTargetDelta(!0);
    }
    resolveTargetDelta(s = !1) {
      const a = this.getLead();
      this.isProjectionDirty || (this.isProjectionDirty = a.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = a.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = a.isSharedProjectionDirty);
      const l = !!this.resumingFrom || this !== a;
      if (!(s || l && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent?.isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize))
        return;
      const { layout: f, layoutId: d } = this.options;
      if (!this.layout || !(f || d))
        return;
      this.resolvedRelativeTargetAt = ae.timestamp;
      const h = this.getClosestProjectingParent();
      h && this.linkedParentVersion !== h.layoutVersion && !h.options.layoutRoot && this.removeRelativeTarget(), !this.targetDelta && !this.relativeTarget && (this.options.layoutAnchor !== !1 && h && h.layout ? this.createRelativeTarget(h, this.layout.layoutBox, h.layout.layoutBox) : this.removeRelativeTarget()), !(!this.relativeTarget && !this.targetDelta) && (this.target || (this.target = oe(), this.targetWithTransforms = oe()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target ? (this.forceRelativeParentToResolveTarget(), um(this.target, this.relativeTarget, this.relativeParent.target, this.options.layoutAnchor || void 0)) : this.targetDelta ? (this.resumingFrom ? this.applyTransform(this.layout.layoutBox, !1, this.target) : Me(this.target, this.layout.layoutBox), cc(this.target, this.targetDelta)) : Me(this.target, this.layout.layoutBox), this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, this.options.layoutAnchor !== !1 && h && !!h.resumingFrom == !!this.resumingFrom && !h.options.layoutScroll && h.target && this.animationProgress !== 1 ? this.createRelativeTarget(h, this.target, h.target) : this.relativeParent = this.relativeTarget = void 0));
    }
    getClosestProjectingParent() {
      if (!(!this.parent || dr(this.parent.latestValues) || lc(this.parent.latestValues)))
        return this.parent.isProjecting() ? this.parent : this.parent.getClosestProjectingParent();
    }
    isProjecting() {
      return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout);
    }
    createRelativeTarget(s, a, l) {
      this.relativeParent = s, this.linkedParentVersion = s.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = oe(), this.relativeTargetOrigin = oe(), qn(this.relativeTargetOrigin, a, l, this.options.layoutAnchor || void 0), Me(this.relativeTarget, this.relativeTargetOrigin);
    }
    removeRelativeTarget() {
      this.relativeParent = this.relativeTarget = void 0;
    }
    calcProjection() {
      const s = this.getLead(), a = !!this.resumingFrom || this !== s;
      let l = !0;
      if ((this.isProjectionDirty || this.parent?.isProjectionDirty) && (l = !1), a && (this.isSharedProjectionDirty || this.isTransformDirty) && (l = !1), this.resolvedRelativeTargetAt === ae.timestamp && (l = !1), l)
        return;
      const { layout: c, layoutId: f } = this.options;
      if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(c || f))
        return;
      Me(this.layoutCorrected, this.layout.layoutBox);
      const d = this.treeScale.x, h = this.treeScale.y;
      xp(this.layoutCorrected, this.treeScale, this.path, a), s.layout && !s.target && (this.treeScale.x !== 1 || this.treeScale.y !== 1) && (s.target = s.layout.layoutBox, s.targetWithTransforms = oe());
      const { target: m } = s;
      if (!m) {
        this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
        return;
      }
      !this.projectionDelta || !this.prevProjectionDelta ? this.createProjectionDeltas() : (So(this.prevProjectionDelta.x, this.projectionDelta.x), So(this.prevProjectionDelta.y, this.projectionDelta.y)), Wt(this.projectionDelta, this.layoutCorrected, m, this.latestValues), (this.treeScale.x !== d || this.treeScale.y !== h || !Fo(this.projectionDelta.x, this.prevProjectionDelta.x) || !Fo(this.projectionDelta.y, this.prevProjectionDelta.y)) && (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", m));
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
      this.prevProjectionDelta = kt(), this.projectionDelta = kt(), this.projectionDeltaWithTransform = kt();
    }
    setAnimationOrigin(s, a = !1, l) {
      const c = this.snapshot, f = c ? c.latestValues : {}, d = { ...this.latestValues }, h = kt();
      (!this.relativeParent || !this.relativeParent.options.layoutRoot) && (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !a;
      const m = oe(), p = c ? c.source : void 0, g = this.layout ? this.layout.source : void 0, b = p !== g, x = this.getStack(), k = !x || x.members.length <= 1, v = !!(b && !k && this.options.crossfade === !0 && !this.path.some($m));
      this.animationProgress = 0;
      let T;
      const E = l?.interpolateProjection(s);
      this.mixTargetDelta = (C) => {
        const S = C / 1e3, N = E?.(S);
        N ? (h.x.translate = N.x, h.x.scale = q(s.x.scale, 1, S), h.x.origin = s.x.origin, h.x.originPoint = s.x.originPoint, h.y.translate = N.y, h.y.scale = q(s.y.scale, 1, S), h.y.origin = s.y.origin, h.y.originPoint = s.y.originPoint) : (_o(h.x, s.x, S), _o(h.y, s.y, S)), this.setTargetDelta(h), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout && (qn(m, this.layout.layoutBox, this.relativeParent.layout.layoutBox, this.options.layoutAnchor || void 0), Bm(this.relativeTarget, this.relativeTargetOrigin, m, S), T && pm(this.relativeTarget, T) && (this.isProjectionDirty = !1), T || (T = oe()), Me(T, this.relativeTarget)), b && (this.animationValues = d, ym(d, f, this.latestValues, S, v, k)), N && N.rotate !== void 0 && (this.animationValues || (this.animationValues = d), this.animationValues.pathRotation = N.rotate), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = S;
      }, this.mixTargetDelta(this.options.layoutRoot ? 1e3 : 0);
    }
    startAnimation(s) {
      this.notifyListeners("animationStart"), this.currentAnimation?.stop(), this.resumingFrom?.currentAnimation?.stop(), this.pendingAnimation && (Ue(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = G.update(() => {
        In.hasAnimatedSinceResize = !0, this.motionValue || (this.motionValue = We(0)), this.motionValue.jump(0, !1), this.currentAnimation = Dc(this.motionValue, [0, 1e3], {
          ...s,
          velocity: 0,
          isSync: !0,
          onUpdate: (a) => {
            this.mixTargetDelta(a), s.onUpdate && s.onUpdate(a);
          },
          onComplete: () => {
            s.onComplete && s.onComplete(), this.completeAnimation();
          }
        }), Wd(this.currentAnimation, this), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0;
      });
    }
    completeAnimation() {
      this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
      const s = this.getStack();
      s && s.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete");
    }
    finishAnimation() {
      this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(Sm), this.currentAnimation.stop()), this.completeAnimation();
    }
    applyTransformsToTarget() {
      const s = this.getLead(), { targetWithTransforms: a, layout: l, latestValues: c } = s;
      let { target: f } = s;
      if (!(!a || !f || !l)) {
        if (this !== s && this.layout && l && Vc(this.options.animationType, this.layout.layoutBox, l.layoutBox)) {
          f = this.target || oe();
          const d = me(this.layout.layoutBox.x);
          f.x.min = s.target.x.min, f.x.max = f.x.min + d;
          const h = me(this.layout.layoutBox.y);
          f.y.min = s.target.y.min, f.y.max = f.y.min + h;
        }
        Me(a, f), En(a, c), Wt(this.projectionDeltaWithTransform, this.layoutCorrected, a, c);
      }
    }
    registerSharedNode(s, a) {
      this.sharedNodes.has(s) || this.sharedNodes.set(s, new Tm()), this.sharedNodes.get(s).add(a);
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
      l.z && Ci("z", s, c, this.animationValues);
      for (let f = 0; f < Ai.length; f++)
        Ci(`rotate${Ai[f]}`, s, c, this.animationValues), Ci(`skew${Ai[f]}`, s, c, this.animationValues);
      s.render();
      for (const f in c)
        s.setStaticValue(f, c[f]), this.animationValues && (this.animationValues[f] = c[f]);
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
        this.needsReset = !1, s.visibility = "", s.opacity = "", s.pointerEvents = Fn(a?.pointerEvents) || "", s.transform = l ? l(this.latestValues, "") : "none";
        return;
      }
      const c = this.getLead();
      if (!this.projectionDelta || !this.layout || !c.target) {
        this.options.layoutId && (s.opacity = this.latestValues.opacity !== void 0 ? this.latestValues.opacity : 1, s.pointerEvents = Fn(a?.pointerEvents) || ""), this.hasProjected && !rt(this.latestValues) && (s.transform = l ? l({}, "") : "none", this.hasProjected = !1);
        return;
      }
      s.visibility = "";
      const f = c.animationValues || c.latestValues;
      this.applyTransformsToTarget();
      let d = mm(this.projectionDeltaWithTransform, this.treeScale, f);
      l && (d = l(f, d)), s.transform = d;
      const { x: h, y: m } = this.projectionDelta;
      s.transformOrigin = `${h.origin * 100}% ${m.origin * 100}% 0`, c.animationValues ? s.opacity = c === this ? f.opacity ?? this.latestValues.opacity ?? 1 : this.preserveOpacity ? this.latestValues.opacity : f.opacityExit : s.opacity = c === this ? f.opacity !== void 0 ? f.opacity : "" : f.opacityExit !== void 0 ? f.opacityExit : 0;
      for (const p in pr) {
        if (f[p] === void 0)
          continue;
        const { correct: g, applyTo: b, isCSSVariable: x } = pr[p], k = d === "none" ? f[p] : g(f[p], c);
        if (b) {
          const v = b.length;
          for (let T = 0; T < v; T++)
            s[b[T]] = k;
        } else
          x ? this.options.visualElement.renderState.vars[p] = k : s[p] = k;
      }
      this.options.layoutId && (s.pointerEvents = c === this ? Fn(a?.pointerEvents) || "" : "none");
    }
    clearSnapshot() {
      this.resumeFrom = this.snapshot = void 0;
    }
    // Only run on root
    resetTree() {
      this.root.nodes.forEach((s) => s.currentAnimation?.stop()), this.root.nodes.forEach($o), this.root.sharedNodes.clear();
    }
  };
}
function Cm(e) {
  e.updateLayout();
}
function Nm(e) {
  const t = e.resumeFrom?.snapshot || e.snapshot;
  if (e.isLead() && e.layout && t && e.hasListeners("didUpdate")) {
    const { layoutBox: n, measuredBox: i } = e.layout, { animationType: r } = e.options, o = t.source !== e.layout.source;
    if (r === "size")
      Le((f) => {
        const d = o ? t.measuredBox[f] : t.layoutBox[f], h = me(d);
        d.min = n[f].min, d.max = d.min + h;
      });
    else if (r === "x" || r === "y") {
      const f = r === "x" ? "y" : "x";
      mr(o ? t.measuredBox[f] : t.layoutBox[f], n[f]);
    } else Vc(r, t.layoutBox, n) && Le((f) => {
      const d = o ? t.measuredBox[f] : t.layoutBox[f], h = me(n[f]);
      d.max = d.min + h, e.relativeTarget && !e.currentAnimation && (e.isProjectionDirty = !0, e.relativeTarget[f].max = e.relativeTarget[f].min + h);
    });
    const s = kt();
    Wt(s, n, t.layoutBox);
    const a = kt();
    o ? Wt(a, e.applyTransform(i, !0), t.measuredBox) : Wt(a, n, t.layoutBox);
    const l = !Pc(s);
    let c = !1;
    if (!e.resumeFrom) {
      const f = e.getClosestProjectingParent();
      if (f && !f.resumeFrom) {
        const { snapshot: d, layout: h } = f;
        if (d && h) {
          const m = e.options.layoutAnchor || void 0, p = oe();
          qn(p, t.layoutBox, d.layoutBox, m);
          const g = oe();
          qn(g, n, h.layoutBox, m), Mc(p, g) || (c = !0), f.options.layoutRoot && (e.relativeTarget = g, e.relativeTargetOrigin = p, e.relativeParent = f);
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
function Pm(e) {
  e.parent && (e.isProjecting() || (e.isProjectionDirty = e.parent.isProjectionDirty), e.isSharedProjectionDirty || (e.isSharedProjectionDirty = !!(e.isProjectionDirty || e.parent.isProjectionDirty || e.parent.isSharedProjectionDirty)), e.isTransformDirty || (e.isTransformDirty = e.parent.isTransformDirty));
}
function Mm(e) {
  e.isProjectionDirty = e.isSharedProjectionDirty = e.isTransformDirty = !1;
}
function Em(e) {
  e.clearSnapshot();
}
function $o(e) {
  e.clearMeasurements();
}
function Dm(e) {
  e.isLayoutDirty = !0, e.updateLayout();
}
function jo(e) {
  e.isLayoutDirty = !1;
}
function Rm(e) {
  e.isAnimationBlocked && e.layout && !e.isLayoutDirty && (e.snapshot = e.layout, e.isLayoutDirty = !0);
}
function Lm(e) {
  const { visualElement: t } = e.options;
  t && t.getProps().onBeforeLayoutMeasure && t.notify("BeforeLayoutMeasure"), e.resetTransform();
}
function zo(e) {
  e.finishAnimation(), e.targetDelta = e.relativeTarget = e.target = void 0, e.isProjectionDirty = !0;
}
function Vm(e) {
  e.resolveTargetDelta();
}
function Fm(e) {
  e.calcProjection();
}
function Im(e) {
  e.resetSkewAndRotation();
}
function Om(e) {
  e.removeLeadSnapshot();
}
function _o(e, t, n) {
  e.translate = q(t.translate, 0, n), e.scale = q(t.scale, 1, n), e.origin = t.origin, e.originPoint = t.originPoint;
}
function Uo(e, t, n, i) {
  e.min = q(t.min, n.min, i), e.max = q(t.max, n.max, i);
}
function Bm(e, t, n, i) {
  Uo(e.x, t.x, n.x, i), Uo(e.y, t.y, n.y, i);
}
function $m(e) {
  return e.animationValues && e.animationValues.opacityExit !== void 0;
}
const jm = {
  duration: 0.45,
  ease: [0.4, 0, 0.1, 1]
}, Wo = (e) => typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().includes(e), Ho = Wo("applewebkit/") && !Wo("chrome/") ? Math.round : De;
function Go(e) {
  e.min = Ho(e.min), e.max = Ho(e.max);
}
function zm(e) {
  Go(e.x), Go(e.y);
}
function Vc(e, t, n) {
  return e === "position" || e === "preserve-aspect" && !cm(Vo(t), Vo(n), 0.2);
}
function _m(e) {
  return e !== e.root && e.scroll?.wasRoot;
}
const Um = Lc({
  attachResizeListener: (e, t) => tn(e, "resize", t),
  measureScroll: () => ({
    x: document.documentElement.scrollLeft || document.body?.scrollLeft || 0,
    y: document.documentElement.scrollTop || document.body?.scrollTop || 0
  }),
  checkIsScrollRoot: () => !0
}), Ni = {
  current: void 0
}, Fc = Lc({
  measureScroll: (e) => ({
    x: e.scrollLeft,
    y: e.scrollTop
  }),
  defaultParent: () => {
    if (!Ni.current) {
      const e = new Um({});
      e.mount(window), e.setOptions({ layoutScroll: !0 }), Ni.current = e;
    }
    return Ni.current;
  },
  resetTransform: (e, t) => {
    e.style.transform = t !== void 0 ? t : "none";
  },
  checkIsScrollRoot: (e) => window.getComputedStyle(e).position === "fixed"
}), ai = Et({
  transformPagePoint: (e) => e,
  isStatic: !1,
  reducedMotion: "never"
});
function Ko(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
function Wm(...e) {
  return (t) => {
    let n = !1;
    const i = e.map((r) => {
      const o = Ko(r, t);
      return !n && typeof o == "function" && (n = !0), o;
    });
    if (n)
      return () => {
        for (let r = 0; r < i.length; r++) {
          const o = i[r];
          typeof o == "function" ? o() : Ko(e[r], null);
        }
      };
  };
}
function Hm(...e) {
  return Jn.useCallback(Wm(...e), e);
}
class Gm extends Jn.Component {
  getSnapshotBeforeUpdate(t) {
    const n = this.props.childRef.current;
    if (Ct(n) && t.isPresent && !this.props.isPresent && this.props.pop !== !1) {
      const i = n.offsetParent, r = Ct(i) && i.offsetWidth || 0, o = Ct(i) && i.offsetHeight || 0, s = getComputedStyle(n), a = this.props.sizeRef.current;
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
function Km({ children: e, isPresent: t, anchorX: n, anchorY: i, root: r, pop: o }) {
  const s = Ne(), a = D(null), l = D({
    width: 0,
    height: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    direction: "ltr"
  }), { nonce: c } = ue(ai), f = o !== !1 ? e.props?.ref ?? e?.ref : void 0, d = Hm(a, f);
  return Ar(() => {
    const { width: h, height: m, top: p, left: g, right: b, bottom: x, direction: k } = l.current;
    if (t || o === !1 || !a.current || !h || !m)
      return;
    const v = k === "rtl", T = n === "left" ? v ? `right: ${b}` : `left: ${g}` : v ? `left: ${g}` : `right: ${b}`, E = i === "bottom" ? `bottom: ${x}` : `top: ${p}`;
    a.current.dataset.motionPopId = s;
    const C = document.createElement("style");
    c && (C.nonce = c);
    const S = r ?? document.head;
    return S.appendChild(C), C.sheet && C.sheet.insertRule(`
          [data-motion-pop-id="${s}"] {
            position: absolute !important;
            width: ${h}px !important;
            height: ${m}px !important;
            ${T}px !important;
            ${E}px !important;
          }
        `), () => {
      a.current?.removeAttribute("data-motion-pop-id"), S.contains(C) && S.removeChild(C);
    };
  }, [t]), u(Gm, { isPresent: t, childRef: a, sizeRef: l, pop: o, children: o === !1 ? e : Jn.cloneElement(e, { ref: d }) });
}
const qm = ({ children: e, initial: t, isPresent: n, onExitComplete: i, custom: r, presenceAffectsLayout: o, mode: s, anchorX: a, anchorY: l, root: c }) => {
  const f = on(Ym), d = Ne(), h = D(n), m = D(i);
  Xt(() => {
    h.current = n, m.current = i;
  });
  let p = !0, g = he(() => (p = !1, {
    id: d,
    initial: t,
    isPresent: n,
    custom: r,
    onExitComplete: (b) => {
      f.set(b, !0);
      for (const x of f.values())
        if (!x)
          return;
      i && i();
    },
    register: (b) => (f.set(b, !1), () => {
      f.delete(b), !h.current && !f.size && m.current?.();
    })
  }), [n, f, i]);
  return o && p && (g = { ...g }), he(() => {
    f.forEach((b, x) => f.set(x, !1));
  }, [n]), Jn.useEffect(() => {
    !n && !f.size && i && i();
  }, [n]), e = u(Km, { pop: s === "popLayout", isPresent: n, anchorX: a, anchorY: l, root: c, children: e }), u(an.Provider, { value: g, children: e });
};
function Ym() {
  return /* @__PURE__ */ new Map();
}
function Ic(e = !0) {
  const t = ue(an);
  if (t === null)
    return [!0, null];
  const { isPresent: n, onExitComplete: i, register: r } = t, o = Ne();
  O(() => {
    if (e)
      return r(o);
  }, [e]);
  const s = J(() => e && i && i(o), [o, i, e]);
  return !n && i ? [!1, s] : [!0];
}
function Xm() {
  return Qm(ue(an));
}
function Qm(e) {
  return e === null ? !0 : e.isPresent;
}
const vn = (e) => e.key || "";
function qo(e) {
  const t = [];
  return sf.forEach(e, (n) => {
    of(n) && t.push(n);
  }), t;
}
const ge = ({ children: e, custom: t, initial: n = !0, onExitComplete: i, presenceAffectsLayout: r = !0, mode: o = "sync", propagate: s = !1, anchorX: a = "left", anchorY: l = "top", root: c }) => {
  const [f, d] = Ic(s), h = he(() => qo(e), [e]), m = s && !f ? [] : h.map(vn), p = D(!0), g = D(h), b = on(() => /* @__PURE__ */ new Map()), x = D(/* @__PURE__ */ new Set()), [k, v] = F(h), [T, E] = F(h);
  Xt(() => {
    s && !f && !T.length && d?.();
  }, [f, s, T.length, d]), Xt(() => {
    p.current = !1, g.current = h;
    for (let N = 0; N < T.length; N++) {
      const M = vn(T[N]);
      m.includes(M) ? (b.delete(M), x.current.delete(M)) : b.get(M) !== !0 && b.set(M, !1);
    }
  }, [T, m.length, m.join("-")]);
  const C = [];
  if (h !== k) {
    let N = [...h], M = 0;
    for (const w of T) {
      const j = m.indexOf(vn(w));
      j === -1 ? (N.splice(M++, 0, w), C.push(w)) : M = j + C.length + 1;
    }
    return o === "wait" && C.length && (N = C), E(qo(N)), v(h), null;
  }
  process.env.NODE_ENV !== "production" && o === "wait" && T.length > 1 && console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  const { forceRender: S } = ue(Fr);
  return u(W, { children: T.map((N) => {
    const M = vn(N), w = s && !f ? !1 : h === T || m.includes(M), j = () => {
      if (x.current.has(M))
        return;
      if (b.has(M))
        x.current.add(M), b.set(M, !0);
      else
        return;
      let A = !0;
      b.forEach((I) => {
        I || (A = !1);
      }), A && (S?.(), E(g.current), s && d?.(), i && i());
    };
    return u(qm, { isPresent: w, initial: !p.current || n ? void 0 : !1, custom: t, presenceAffectsLayout: r, mode: o, root: c, onExitComplete: w ? void 0 : j, anchorX: a, anchorY: l, children: N }, M);
  }) });
}, Oc = Et({ strict: !1 }), Yo = {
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
let Xo = !1;
function Zm() {
  if (Xo)
    return;
  const e = {};
  for (const t in Yo)
    e[t] = {
      isEnabled: (n) => Yo[t].some((i) => !!n[i])
    };
  yc(e), Xo = !0;
}
function Bc() {
  return Zm(), Gp();
}
function Jm(e) {
  const t = Bc();
  for (const n in e)
    t[n] = {
      ...t[n],
      ...e[n]
    };
  yc(t);
}
const li = /* @__PURE__ */ Et({});
function eg(e, t) {
  if (oi(e)) {
    const { initial: n, animate: i } = e;
    return {
      initial: n === !1 || en(n) ? n : void 0,
      animate: en(i) ? i : void 0
    };
  }
  return e.inherit !== !1 ? t : {};
}
function tg(e) {
  const { initial: t, animate: n } = eg(e, ue(li));
  return he(() => ({ initial: t, animate: n }), [Qo(t), Qo(n)]);
}
function Qo(e) {
  return Array.isArray(e) ? e.join(" ") : e;
}
const ys = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
function $c(e, t, n) {
  for (const i in t)
    !ce(t[i]) && !vc(i, n) && (e[i] = t[i]);
}
function ng({ transformTemplate: e }, t) {
  return he(() => {
    const n = ys();
    return cs(n, t, e), Object.assign({}, n.vars, n.style);
  }, [t]);
}
function ig(e, t) {
  const n = e.style || {}, i = {};
  return $c(i, n, e), Object.assign(i, ng(e, t)), i;
}
function rg(e, t) {
  const n = {}, i = ig(e, t);
  return e.drag && e.dragListener !== !1 && (n.draggable = !1, i.userSelect = i.WebkitUserSelect = i.WebkitTouchCallout = "none", i.touchAction = e.drag === !0 ? "none" : `pan-${e.drag === "x" ? "y" : "x"}`), e.tabIndex === void 0 && (e.onTap || e.onTapStart || e.whileTap) && (n.tabIndex = 0), n.style = i, n;
}
const jc = () => ({
  ...ys(),
  attrs: {}
});
function sg(e, t, n, i) {
  const r = he(() => {
    const o = jc();
    return sc(o, t, kc(i), e.transformTemplate, e.style), {
      ...o.attrs,
      style: { ...o.style }
    };
  }, [t]);
  if (e.style) {
    const o = {};
    $c(o, e.style, e), r.style = { ...o, ...r.style };
  }
  return r;
}
const og = /* @__PURE__ */ new Set([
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
function Yn(e) {
  return e.startsWith("while") || e.startsWith("drag") && e !== "draggable" || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || og.has(e);
}
function ag(e, t) {
  return e.startsWith("on") ? !Yn(e) : t?.(e) ?? !Yn(e);
}
function lg(e, t, n, i) {
  const r = {};
  for (const o in e)
    o === "values" && typeof e.values == "object" || ce(e[o]) || (ag(o, i) || n === !0 && Yn(o) || !t && !Yn(o) || // If trying to use native HTML drag events, forward drag listeners
    e.draggable && o.startsWith("onDrag")) && (r[o] = e[o]);
  return r;
}
const cg = [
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
function xs(e) {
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
      !!(cg.indexOf(e) > -1 || /**
       * If it contains a capital letter, it's an SVG component
       */
      /[A-Z]/u.test(e))
    )
  );
}
function ug(e, t, n, { latestValues: i }, r, o = !1, s, a) {
  const c = (s ?? xs(e) ? sg : rg)(t, i, r, e), f = lg(t, typeof e == "string", o, a), d = e !== Cr ? { ...f, ...c, ref: n } : {}, { children: h } = t, m = he(() => ce(h) ? h.get() : h, [h]);
  return af(e, {
    ...d,
    children: m
  });
}
function fg({ scrapeMotionValuesFromProps: e, createRenderState: t }, n, i, r) {
  return {
    latestValues: dg(n, i, r, e),
    renderState: t()
  };
}
function dg(e, t, n, i) {
  const r = {}, o = i(e, {});
  for (const h in o)
    r[h] = Fn(o[h]);
  let { initial: s, animate: a } = e;
  const l = oi(e), c = mc(e);
  t && c && !l && e.inherit !== !1 && (s === void 0 && (s = t.initial), a === void 0 && (a = t.animate));
  let f = n ? n.initial === !1 : !1;
  f = f || s === !1;
  const d = f ? a : s;
  if (d && typeof d != "boolean" && !si(d)) {
    const h = Array.isArray(d) ? d : [d];
    for (let m = 0; m < h.length; m++) {
      const p = ns(e, h[m]);
      if (p) {
        const { transitionEnd: g, transition: b, ...x } = p;
        for (const k in x) {
          let v = x[k];
          if (Array.isArray(v)) {
            const T = f ? v.length - 1 : 0;
            v = v[T];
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
const zc = (e) => (t, n) => {
  const i = ue(li), r = ue(an), o = () => fg(e, t, i, r);
  return n ? o() : on(o);
}, hg = /* @__PURE__ */ zc({
  scrapeMotionValuesFromProps: gs,
  createRenderState: ys
}), pg = /* @__PURE__ */ zc({
  scrapeMotionValuesFromProps: Tc,
  createRenderState: jc
}), mg = /* @__PURE__ */ Symbol.for("motionComponentSymbol");
function gg(e, t, n) {
  const i = D(n);
  Ar(() => {
    i.current = n;
  });
  const r = D(null);
  return J((o) => {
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
const _c = Et({});
function gt(e) {
  return e && typeof e == "object" && Object.prototype.hasOwnProperty.call(e, "current");
}
function yg(e, t, n, i, r, o) {
  const { visualElement: s } = ue(li), a = ue(Oc), l = ue(an), c = ue(ai), f = c.reducedMotion, d = c.skipAnimations, h = D(null), m = D(!1);
  i = i || a.renderer, !h.current && i && (h.current = i(e, {
    visualState: t,
    parent: s,
    props: n,
    presenceContext: l,
    blockInitialAnimation: l ? l.initial === !1 : !1,
    reducedMotionConfig: f,
    skipAnimations: d,
    isSVG: o
  }), m.current && h.current && (h.current.manuallyAnimateOnMount = !0));
  const p = h.current, g = ue(_c);
  p && !p.projection && r && (p.type === "html" || p.type === "svg") && xg(h.current, n, r, g);
  const b = D(!1);
  Ar(() => {
    p && b.current && p.update(n, l);
  });
  const x = n[Ql], k = D(!!x && typeof window < "u" && !window.MotionHandoffIsComplete?.(x) && window.MotionHasOptimisedAnimation?.(x));
  return Xt(() => {
    m.current = !0, p && (b.current = !0, window.MotionIsMounted = !0, p.updateFeatures(), p.scheduleRenderMicrotask(), k.current && p.animationState && p.animationState.animateChanges());
  }), O(() => {
    p && (!k.current && p.animationState && p.animationState.animateChanges(), k.current && (queueMicrotask(() => {
      window.MotionHandoffMarkAsComplete?.(x);
    }), k.current = !1), p.enteringChildren = void 0);
  }), p;
}
function xg(e, t, n, i) {
  const { layoutId: r, layout: o, drag: s, dragConstraints: a, layoutScroll: l, layoutRoot: c, layoutAnchor: f, layoutCrossfade: d } = t;
  e.projection = new n(e.latestValues, t["data-framer-portal-id"] ? void 0 : Uc(e.parent)), e.projection.setOptions({
    layoutId: r,
    layout: o,
    alwaysMeasureLayout: !!s || a && gt(a),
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
    layoutAnchor: f
  });
}
function Uc(e) {
  if (e)
    return e.options.allowProjection !== !1 ? e.projection : Uc(e.parent);
}
function Pi(e, { forwardMotionProps: t = !1, type: n } = {}, i, r) {
  i && Jm(i);
  const o = n ? n === "svg" : xs(e), s = o ? pg : hg;
  function a(c, f) {
    let d;
    const h = {
      ...ue(ai),
      ...c,
      layoutId: bg(c)
    }, { isStatic: m, isValidProp: p } = h, g = tg(c), b = s(c, m);
    if (!m && typeof window < "u") {
      vg(h, i);
      const x = wg(h);
      d = x.MeasureLayout, g.visualElement = yg(e, b, h, r, x.ProjectionNode, o);
    }
    return y(li.Provider, { value: g, children: [d && g.visualElement ? u(d, { visualElement: g.visualElement, ...h }) : null, ug(e, c, gg(b, g.visualElement, f), b, m, t, o, p)] });
  }
  a.displayName = `motion.${typeof e == "string" ? e : `create(${e.displayName ?? e.name ?? ""})`}`;
  const l = Nr(a);
  return l[mg] = e, l;
}
function bg({ layoutId: e }) {
  const t = ue(Fr).id;
  return t && e !== void 0 ? t + "-" + e : e;
}
function vg(e, t) {
  const n = ue(Oc).strict;
  if (process.env.NODE_ENV !== "production" && t && n) {
    const i = "You have rendered a `motion` component within a `LazyMotion` component. This will break tree shaking. Import and render a `m` component instead.";
    e.ignoreStrict ? ht(!1, i, "lazy-strict-mode") : Ce(!1, i, "lazy-strict-mode");
  }
}
function wg(e) {
  const t = Bc(), { drag: n, layout: i } = t;
  if (!n && !i)
    return {};
  const r = { ...n, ...i };
  return {
    MeasureLayout: n?.isEnabled(e) || i?.isEnabled(e) ? r.MeasureLayout : void 0,
    ProjectionNode: r.ProjectionNode
  };
}
function kg(e, t) {
  if (typeof Proxy > "u")
    return Pi;
  const n = /* @__PURE__ */ new Map(), i = (o, s) => Pi(o, s, e, t), r = (o, s) => (process.env.NODE_ENV !== "production" && ni(!1, "motion() is deprecated. Use motion.create() instead."), i(o, s));
  return new Proxy(r, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (o, s) => s === "create" ? i : (n.has(s) || n.set(s, Pi(s, void 0, e, t)), n.get(s))
  });
}
const Tg = (e, t) => t.isSVG ?? xs(e) ? new Zp(t) : new Xp(t, {
  allowProjection: e !== Cr
});
class Sg extends et {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(t) {
    super(t), t.animationState || (t.animationState = im(t));
  }
  updateAnimationControlsSubscription() {
    const { animate: t } = this.node.getProps();
    si(t) && (this.unmountControls = t.subscribe(this.node));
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
let Ag = 0;
class Cg extends et {
  constructor() {
    super(...arguments), this.id = Ag++, this.isExitComplete = !1;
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
          const a = ut(this.node, o, s);
          if (a) {
            const { transition: l, transitionEnd: c, ...f } = a;
            for (const d in f)
              this.node.getValue(d)?.jump(f[d]);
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
const Ng = {
  animation: {
    Feature: Sg
  },
  exit: {
    Feature: Cg
  }
};
function dn(e) {
  return {
    point: {
      x: e.pageX,
      y: e.pageY
    }
  };
}
const Pg = (e) => (t) => hs(t) && e(t, dn(t));
function Ht(e, t, n, i) {
  return tn(e, t, Pg(n), i);
}
const Wc = ({ current: e }) => e ? e.ownerDocument.defaultView : null, Zo = (e, t) => Math.abs(e - t);
function Mg(e, t) {
  const n = Zo(e.x, t.x), i = Zo(e.y, t.y);
  return Math.sqrt(n ** 2 + i ** 2);
}
const Jo = /* @__PURE__ */ new Set(["auto", "scroll"]);
class Hc {
  constructor(t, n, { transformPagePoint: i, contextWindow: r = window, dragSnapToOrigin: o = !1, distanceThreshold: s = 3, element: a } = {}) {
    if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.lastRawMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = /* @__PURE__ */ new Map(), this.removeScrollListeners = null, this.onElementScroll = (p) => {
      this.handleScroll(p.target);
    }, this.onWindowScroll = () => {
      this.handleScroll(window);
    }, this.updatePoint = () => {
      if (!(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      this.lastRawMoveEventInfo && (this.lastMoveEventInfo = wn(this.lastRawMoveEventInfo, this.transformPagePoint));
      const p = Mi(this.lastMoveEventInfo, this.history), g = this.startEvent !== null, b = Mg(p.offset, { x: 0, y: 0 }) >= this.distanceThreshold;
      if (!g && !b)
        return;
      const { point: x } = p, { timestamp: k } = ae;
      this.history.push({ ...x, timestamp: k });
      const { onStart: v, onMove: T } = this.handlers;
      g || (v && v(this.lastMoveEvent, p), this.startEvent = this.lastMoveEvent), T && T(this.lastMoveEvent, p);
    }, this.handlePointerMove = (p, g) => {
      this.lastMoveEvent = p, this.lastRawMoveEventInfo = g, this.lastMoveEventInfo = wn(g, this.transformPagePoint), G.update(this.updatePoint, !0);
    }, this.handlePointerUp = (p, g) => {
      this.end();
      const { onEnd: b, onSessionEnd: x, resumeAnimation: k } = this.handlers;
      if ((this.dragSnapToOrigin || !this.startEvent) && k && k(), !(this.lastMoveEvent && this.lastMoveEventInfo))
        return;
      const v = Mi(p.type === "pointercancel" ? this.lastMoveEventInfo : wn(g, this.transformPagePoint), this.history);
      this.startEvent && b && b(p, v), x && x(p, v);
    }, !hs(t))
      return;
    this.dragSnapToOrigin = o, this.handlers = n, this.transformPagePoint = i, this.distanceThreshold = s, this.contextWindow = r || window;
    const l = dn(t), c = wn(l, this.transformPagePoint), { point: f } = c, { timestamp: d } = ae;
    this.history = [{ ...f, timestamp: d }];
    const { onSessionStart: h } = n;
    h && h(t, Mi(c, this.history));
    const m = { passive: !0, capture: !0 };
    this.removeListeners = ln(Ht(this.contextWindow, "pointermove", this.handlePointerMove, m), Ht(this.contextWindow, "pointerup", this.handlePointerUp, m), Ht(this.contextWindow, "pointercancel", this.handlePointerUp, m)), a && this.startScrollTracking(a);
  }
  /**
   * Start tracking scroll on ancestors and window.
   */
  startScrollTracking(t) {
    let n = t.parentElement;
    for (; n; ) {
      const i = getComputedStyle(n);
      (Jo.has(i.overflowX) || Jo.has(i.overflowY)) && this.scrollPositions.set(n, {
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
    o.x === 0 && o.y === 0 || (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += o.x, this.lastMoveEventInfo.point.y += o.y) : this.history.length > 0 && (this.history[0].x -= o.x, this.history[0].y -= o.y), this.scrollPositions.set(t, r), G.update(this.updatePoint, !0));
  }
  updateHandlers(t) {
    this.handlers = t;
  }
  end() {
    this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), Ue(this.updatePoint);
  }
}
function wn(e, t) {
  return t ? { point: t(e.point) } : e;
}
function ea(e, t) {
  return { x: e.x - t.x, y: e.y - t.y };
}
function Mi({ point: e }, t) {
  return {
    point: e,
    delta: ea(e, Gc(t)),
    offset: ea(e, Eg(t)),
    velocity: Dg(t, 0.1)
  };
}
function Eg(e) {
  return e[0];
}
function Gc(e) {
  return e[e.length - 1];
}
function Dg(e, t) {
  if (e.length < 2)
    return { x: 0, y: 0 };
  let n = e.length - 1, i = null;
  const r = Gc(e);
  for (; n >= 0 && (i = e[n], !(r.timestamp - i.timestamp > /* @__PURE__ */ ve(t))); )
    n--;
  if (!i)
    return { x: 0, y: 0 };
  i === e[0] && e.length > 2 && r.timestamp - i.timestamp > /* @__PURE__ */ ve(t) * 2 && (i = e[1]);
  const o = /* @__PURE__ */ Se(r.timestamp - i.timestamp);
  if (o === 0)
    return { x: 0, y: 0 };
  const s = {
    x: (r.x - i.x) / o,
    y: (r.y - i.y) / o
  };
  return s.x === 1 / 0 && (s.x = 0), s.y === 1 / 0 && (s.y = 0), s;
}
function Rg(e, { min: t, max: n }, i) {
  return t !== void 0 && e < t ? e = i ? q(t, e, i.min) : Math.max(e, t) : n !== void 0 && e > n && (e = i ? q(n, e, i.max) : Math.min(e, n)), e;
}
function ta(e, t, n) {
  return {
    min: t !== void 0 ? e.min + t : void 0,
    max: n !== void 0 ? e.max + n - (e.max - e.min) : void 0
  };
}
function Lg(e, { top: t, left: n, bottom: i, right: r }) {
  return {
    x: ta(e.x, n, r),
    y: ta(e.y, t, i)
  };
}
function na(e, t) {
  let n = t.min - e.min, i = t.max - e.max;
  return t.max - t.min < e.max - e.min && ([n, i] = [i, n]), { min: n, max: i };
}
function Vg(e, t) {
  return {
    x: na(e.x, t.x),
    y: na(e.y, t.y)
  };
}
function Fg(e, t) {
  let n = 0.5;
  const i = me(e), r = me(t);
  return r > i ? n = /* @__PURE__ */ Pt(t.min, t.max - i, e.min) : i > r && (n = /* @__PURE__ */ Pt(e.min, e.max - r, t.min)), Re(0, 1, n);
}
function Ig(e, t) {
  const n = {};
  return t.min !== void 0 && (n.min = t.min - e.min), t.max !== void 0 && (n.max = t.max - e.min), n;
}
const gr = 0.35;
function Og(e = gr) {
  return e === !1 ? e = 0 : e === !0 && (e = gr), {
    x: ia(e, "left", "right"),
    y: ia(e, "top", "bottom")
  };
}
function ia(e, t, n) {
  return {
    min: ra(e, t),
    max: ra(e, n)
  };
}
function ra(e, t) {
  return typeof e == "number" ? e : e[t] || 0;
}
const Bg = /* @__PURE__ */ new WeakMap();
class $g {
  constructor(t) {
    this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = { x: 0, y: 0 }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = oe(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t;
  }
  start(t, { snapToCursor: n = !1, distanceThreshold: i } = {}) {
    const { presenceContext: r } = this.visualElement;
    if (r && r.isPresent === !1)
      return;
    const o = (d) => {
      n && this.snapToCursor(dn(d).point), this.stopAnimation();
    }, s = (d, h) => {
      const { drag: m, dragPropagation: p, onDragStart: g } = this.getProps();
      if (m && !p && (this.openDragLock && this.openDragLock(), this.openDragLock = Ap(m), !this.openDragLock))
        return;
      this.latestPointerEvent = d, this.latestPanInfo = h, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), Le((x) => {
        let k = this.getAxisMotionValue(x).get() || 0;
        if (Fe.test(k)) {
          const { projection: v } = this.visualElement;
          if (v && v.layout) {
            const T = v.layout.layoutBox[x];
            T && (k = me(T) * (parseFloat(k) / 100));
          }
        }
        this.originPoint[x] = k;
      }), g && G.update(() => g(d, h), !1, !0), ur(this.visualElement, "transform");
      const { animationState: b } = this.visualElement;
      b && b.setActive("whileDrag", !0);
    }, a = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h;
      const { dragPropagation: m, dragDirectionLock: p, onDirectionLock: g, onDrag: b } = this.getProps();
      if (!m && !this.openDragLock)
        return;
      const { offset: x } = h;
      if (p && this.currentDirection === null) {
        this.currentDirection = zg(x), this.currentDirection !== null && g && g(this.currentDirection);
        return;
      }
      this.updateAxis("x", h.point, x), this.updateAxis("y", h.point, x), this.visualElement.render(), b && G.update(() => b(d, h), !1, !0);
    }, l = (d, h) => {
      this.latestPointerEvent = d, this.latestPanInfo = h, this.stop(d, h), this.latestPointerEvent = null, this.latestPanInfo = null;
    }, c = () => {
      const { dragSnapToOrigin: d } = this.getProps();
      (d || this.constraints) && this.startAnimation({ x: 0, y: 0 });
    }, { dragSnapToOrigin: f } = this.getProps();
    this.panSession = new Hc(t, {
      onSessionStart: o,
      onStart: s,
      onMove: a,
      onSessionEnd: l,
      resumeAnimation: c
    }, {
      transformPagePoint: this.visualElement.getTransformPagePoint(),
      dragSnapToOrigin: f,
      distanceThreshold: i,
      contextWindow: Wc(this.visualElement),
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
    a && G.postRender(() => a(i, r));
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
    if (!i || !kn(t, r, this.currentDirection))
      return;
    const o = this.getAxisMotionValue(t);
    let s = this.originPoint[t] + i[t];
    this.constraints && this.constraints[t] && (s = Rg(s, this.constraints[t], this.elastic[t])), o.set(s);
  }
  resolveConstraints() {
    const { dragConstraints: t, dragElastic: n } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection?.layout, r = this.constraints;
    t && gt(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = Lg(i.layoutBox, t) : this.constraints = !1, this.elastic = Og(n), r !== this.constraints && !gt(t) && i && this.constraints && !this.hasMutatedConstraints && Le((o) => {
      this.constraints !== !1 && this.getAxisMotionValue(o) && (this.constraints[o] = Ig(i.layoutBox[o], this.constraints[o]));
    });
  }
  resolveRefConstraints() {
    const { dragConstraints: t, onMeasureDragConstraints: n } = this.getProps();
    if (!t || !gt(t))
      return !1;
    const i = t.current;
    Ce(i !== null, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
    const { projection: r } = this.visualElement;
    if (!r || !r.layout)
      return !1;
    r.root && (r.root.scroll = void 0, r.root.updateScroll());
    const o = bp(i, r.root, this.visualElement.getTransformPagePoint());
    let s = Vg(r.layout.layoutBox, o);
    if (n) {
      const a = n(gp(s));
      this.hasMutatedConstraints = !!a, a && (s = ac(a));
    }
    return s;
  }
  startAnimation(t) {
    const { drag: n, dragMomentum: i, dragElastic: r, dragTransition: o, dragSnapToOrigin: s, onDragTransitionEnd: a } = this.getProps(), l = this.constraints || {}, c = Le((f) => {
      if (!kn(f, n, this.currentDirection))
        return;
      let d = l && l[f] || {};
      (s === !0 || s === f) && (d = { min: 0, max: 0 });
      const h = r ? 200 : 1e6, m = r ? 40 : 1e7, p = {
        type: "inertia",
        velocity: i ? t[f] : 0,
        bounceStiffness: h,
        bounceDamping: m,
        timeConstant: 750,
        restDelta: 1,
        restSpeed: 10,
        ...o,
        ...d
      };
      return this.startAxisValueAnimation(f, p);
    });
    return Promise.all(c).then(a);
  }
  startAxisValueAnimation(t, n) {
    const i = this.getAxisMotionValue(t);
    return ur(this.visualElement, t), i.start(ri(t, i, 0, n, this.visualElement, !1));
  }
  stopAnimation() {
    Le((t) => this.getAxisMotionValue(t).stop());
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
    Le((n) => {
      const { drag: i } = this.getProps();
      if (!kn(n, i, this.currentDirection))
        return;
      const { projection: r } = this.visualElement, o = this.getAxisMotionValue(n);
      if (r && r.layout) {
        const { min: s, max: a } = r.layout.layoutBox[n], l = o.get() || 0;
        o.set(t[n] - q(s, a, 0.5) + l);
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
    if (!gt(n) || !i || !this.constraints)
      return;
    this.stopAnimation();
    const r = { x: 0, y: 0 };
    Le((s) => {
      const a = this.getAxisMotionValue(s);
      if (a && this.constraints !== !1) {
        const l = a.get();
        r[s] = Fg({ min: l, max: l }, this.constraints[s]);
      }
    });
    const { transformTemplate: o } = this.visualElement.getProps();
    this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.constraints = !1, this.resolveConstraints(), Le((s) => {
      if (!kn(s, t, null))
        return;
      const a = this.getAxisMotionValue(s), { min: l, max: c } = this.constraints[s];
      a.set(q(l, c, r[s]));
    }), this.visualElement.render();
  }
  addListeners() {
    if (!this.visualElement.current)
      return;
    Bg.set(this.visualElement, this);
    const t = this.visualElement.current, n = Ht(t, "pointerdown", (c) => {
      const { drag: f, dragListener: d = !0 } = this.getProps(), h = c.target, m = h !== t && Dp(h);
      f && d && !m && this.start(c);
    });
    let i;
    const r = () => {
      const { dragConstraints: c } = this.getProps();
      gt(c) && c.current && (this.constraints = this.resolveRefConstraints(), i || (i = jg(t, c.current, () => this.scalePositionWithinConstraints())));
    }, { projection: o } = this.visualElement, s = o.addEventListener("measure", r);
    o && !o.layout && (o.root && o.root.updateScroll(), o.updateLayout()), G.read(r);
    const a = tn(window, "resize", () => this.scalePositionWithinConstraints()), l = o.addEventListener("didUpdate", (({ delta: c, hasLayoutChanged: f }) => {
      this.isDragging && f && (Le((d) => {
        const h = this.getAxisMotionValue(d);
        h && (this.originPoint[d] += c[d].translate, h.set(h.get() + c[d].translate));
      }), this.visualElement.render());
    }));
    return () => {
      a(), n(), s(), l && l(), i && i();
    };
  }
  getProps() {
    const t = this.visualElement.getProps(), { drag: n = !1, dragDirectionLock: i = !1, dragPropagation: r = !1, dragConstraints: o = !1, dragElastic: s = gr, dragMomentum: a = !0 } = t;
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
function sa(e) {
  let t = !0;
  return () => {
    if (t) {
      t = !1;
      return;
    }
    e();
  };
}
function jg(e, t, n) {
  const i = xo(e, sa(n)), r = xo(t, sa(n));
  return () => {
    i(), r();
  };
}
function kn(e, t, n) {
  return (t === !0 || t === e) && (n === null || n === e);
}
function zg(e, t = 10) {
  let n = null;
  return Math.abs(e.y) > t ? n = "y" : Math.abs(e.x) > t && (n = "x"), n;
}
class _g extends et {
  constructor(t) {
    super(t), this.removeGroupControls = De, this.removeListeners = De, this.controls = new $g(t);
  }
  mount() {
    const { dragControls: t } = this.node.getProps();
    t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || De;
  }
  update() {
    const { dragControls: t } = this.node.getProps(), { dragControls: n } = this.node.prevProps || {};
    t !== n && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)));
  }
  unmount() {
    this.removeGroupControls(), this.removeListeners(), this.controls.isDragging || this.controls.endPanSession();
  }
}
const Ei = (e) => (t, n) => {
  e && G.update(() => e(t, n), !1, !0);
};
class Ug extends et {
  constructor() {
    super(...arguments), this.removePointerDownListener = De;
  }
  onPointerDown(t) {
    this.session = new Hc(t, this.createPanHandlers(), {
      transformPagePoint: this.node.getTransformPagePoint(),
      contextWindow: Wc(this.node)
    });
  }
  createPanHandlers() {
    const { onPanSessionStart: t, onPanStart: n, onPan: i, onPanEnd: r } = this.node.getProps();
    return {
      onSessionStart: Ei(t),
      onStart: Ei(n),
      onMove: Ei(i),
      onEnd: (o, s) => {
        delete this.session, r && G.postRender(() => r(o, s));
      }
    };
  }
  mount() {
    this.removePointerDownListener = Ht(this.node.current, "pointerdown", (t) => this.onPointerDown(t));
  }
  update() {
    this.session && this.session.updateHandlers(this.createPanHandlers());
  }
  unmount() {
    this.removePointerDownListener(), this.session && this.session.end();
  }
}
let Di = !1;
class Wg extends lf {
  /**
   * This only mounts projection nodes for components that
   * need measuring, we might want to do it for all components
   * in order to incorporate transforms
   */
  componentDidMount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i, layoutId: r } = this.props, { projection: o } = t;
    o && (n.group && n.group.add(o), i && i.register && r && i.register(o), Di && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
      this.safeToRemove();
    }), o.setOptions({
      ...o.options,
      layoutDependency: this.props.layoutDependency,
      onExitComplete: () => this.safeToRemove()
    })), In.hasEverUpdated = !0;
  }
  getSnapshotBeforeUpdate(t) {
    const { layoutDependency: n, visualElement: i, drag: r, isPresent: o } = this.props, { projection: s } = i;
    return s && (s.isPresent = o, t.layoutDependency !== n && s.setOptions({
      ...s.options,
      layoutDependency: n
    }), Di = !0, r || t.layoutDependency !== n || n === void 0 || t.isPresent !== o ? s.willUpdate() : this.safeToRemove(), t.isPresent !== o && (o ? s.promote() : s.relegate() || G.postRender(() => {
      const a = s.getStack();
      (!a || !a.members.length) && this.safeToRemove();
    }))), null;
  }
  componentDidUpdate() {
    const { visualElement: t, layoutAnchor: n } = this.props, { projection: i } = t;
    i && (i.options.layoutAnchor = n, i.root.didUpdate(), ds.postRender(() => {
      !i.currentAnimation && i.isLead() && this.safeToRemove();
    }));
  }
  componentWillUnmount() {
    const { visualElement: t, layoutGroup: n, switchLayoutGroup: i } = this.props, { projection: r } = t;
    Di = !0, r && (r.scheduleCheckAfterUnmount(), n && n.group && n.group.remove(r), i && i.deregister && i.deregister(r));
  }
  safeToRemove() {
    const { safeToRemove: t } = this.props;
    t && t();
  }
  render() {
    return null;
  }
}
function Kc(e) {
  const [t, n] = Ic(), i = ue(Fr);
  return u(Wg, { ...e, layoutGroup: i, switchLayoutGroup: ue(_c), isPresent: t, safeToRemove: n });
}
const Hg = {
  pan: {
    Feature: Ug
  },
  drag: {
    Feature: _g,
    ProjectionNode: Fc,
    MeasureLayout: Kc
  }
};
function oa(e, t, n) {
  const { props: i } = e;
  e.animationState && i.whileHover && e.animationState.setActive("whileHover", n === "Start");
  const r = "onHover" + n, o = i[r];
  o && G.postRender(() => o(t, dn(t)));
}
class Gg extends et {
  mount() {
    const { current: t } = this.node;
    t && (this.unmount = Np(t, (n, i) => (oa(this.node, i, "Start"), (r) => oa(this.node, r, "End"))));
  }
  unmount() {
  }
}
class Kg extends et {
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
    this.unmount = ln(tn(this.node.current, "focus", () => this.onFocus()), tn(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
function aa(e, t, n) {
  const { props: i } = e;
  if (e.current instanceof HTMLButtonElement && e.current.disabled)
    return;
  e.animationState && i.whileTap && e.animationState.setActive("whileTap", n === "Start");
  const r = "onTap" + (n === "End" ? "" : n), o = i[r];
  o && G.postRender(() => o(t, dn(t)));
}
class qg extends et {
  mount() {
    const { current: t } = this.node;
    if (!t)
      return;
    const { globalTapTarget: n, propagate: i } = this.node.props;
    this.unmount = Lp(t, (r, o) => (aa(this.node, o, "Start"), (s, { success: a }) => aa(this.node, s, a ? "End" : "Cancel")), {
      useGlobalTarget: n,
      stopPropagation: i?.tap === !1
    });
  }
  unmount() {
  }
}
const yr = /* @__PURE__ */ new WeakMap(), Ri = /* @__PURE__ */ new WeakMap(), Yg = (e) => {
  const t = yr.get(e.target);
  t && t(e);
}, Xg = (e) => {
  e.forEach(Yg);
};
function Qg({ root: e, ...t }) {
  const n = e || document;
  Ri.has(n) || Ri.set(n, {});
  const i = Ri.get(n), r = JSON.stringify(t);
  return i[r] || (i[r] = new IntersectionObserver(Xg, { root: e, ...t })), i[r];
}
function Zg(e, t, n) {
  const i = Qg(t);
  return yr.set(e, n), i.observe(e), () => {
    yr.delete(e), i.unobserve(e);
  };
}
const Jg = {
  some: 0,
  all: 1
};
class e0 extends et {
  constructor() {
    super(...arguments), this.hasEnteredView = !1, this.isInView = !1;
  }
  startObserver() {
    this.stopObserver?.();
    const { viewport: t = {} } = this.node.getProps(), { root: n, margin: i, amount: r = "some", once: o } = t, s = {
      root: n ? n.current : void 0,
      rootMargin: i,
      threshold: typeof r == "number" ? r : Jg[r]
    }, a = (l) => {
      const { isIntersecting: c } = l;
      if (this.isInView === c || (this.isInView = c, o && !c && this.hasEnteredView))
        return;
      c && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", c);
      const { onViewportEnter: f, onViewportLeave: d } = this.node.getProps(), h = c ? f : d;
      h && h(l);
    };
    this.stopObserver = Zg(this.node.current, s, a);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver > "u")
      return;
    const { props: t, prevProps: n } = this.node;
    ["amount", "margin", "root"].some(t0(t, n)) && this.startObserver();
  }
  unmount() {
    this.stopObserver?.(), this.hasEnteredView = !1, this.isInView = !1;
  }
}
function t0({ viewport: e = {} }, { viewport: t = {} } = {}) {
  return (n) => e[n] !== t[n];
}
const n0 = {
  inView: {
    Feature: e0
  },
  tap: {
    Feature: qg
  },
  focus: {
    Feature: Kg
  },
  hover: {
    Feature: Gg
  }
}, i0 = {
  layout: {
    ProjectionNode: Fc,
    MeasureLayout: Kc
  }
}, r0 = {
  ...Ng,
  ...n0,
  ...Hg,
  ...i0
}, s0 = /* @__PURE__ */ kg(r0, Tg);
function qc(e) {
  const t = on(() => We(e)), { isStatic: n } = ue(ai);
  if (n) {
    const [, i] = F(e);
    O(() => t.on("change", i), []);
  }
  return t;
}
function Yc(e, t) {
  const n = qc(t()), i = () => n.set(t());
  return i(), Xt(() => {
    const r = () => G.preRender(i, !1, !0), o = e.map((s) => s.on("change", r));
    return () => {
      o.forEach((s) => s()), Ue(i);
    };
  }), n;
}
function o0(e) {
  _t.current = [], e();
  const t = Yc(_t.current, e);
  return _t.current = void 0, t;
}
function a0(e, t, n, i) {
  if (typeof e == "function")
    return o0(e);
  const o = typeof t == "function" ? t : Up(t, n, i), s = Array.isArray(e) ? la(e, o) : la([e], ([l]) => o(l)), a = Array.isArray(e) ? void 0 : e.accelerate;
  return a && !a.isTransformed && typeof t != "function" && Array.isArray(n) && i?.clamp !== !1 && (s.accelerate = {
    ...a,
    times: t,
    keyframes: n,
    isTransformed: !0
  }), s;
}
function la(e, t) {
  const n = on(() => []);
  return Yc(e, () => {
    n.length = 0;
    const i = e.length;
    for (let r = 0; r < i; r++)
      n[r] = e[r].get();
    return t(n);
  });
}
function ie() {
  !ms.current && gc();
  const [e] = F(Gn.current);
  return process.env.NODE_ENV !== "production" && ni(e !== !0, "You have Reduced Motion enabled on your device. Animations may not appear as expected.", "reduced-motion-disabled"), e;
}
function bs(e) {
  return typeof e == "object" && !Array.isArray(e);
}
function Xc(e, t, n, i) {
  return e == null ? [] : typeof e == "string" && bs(t) ? os(e, n, i) : e instanceof NodeList ? Array.from(e) : Array.isArray(e) ? e.filter((r) => r != null) : [e];
}
function l0(e, t, n) {
  return e * (t + 1) + n * t;
}
function ca(e, t, n, i) {
  return typeof t == "number" ? t : t.startsWith("-") || t.startsWith("+") ? Math.max(0, e + parseFloat(t)) : t === "<" ? n : t.startsWith("<") ? Math.max(0, n + parseFloat(t.slice(1))) : i.get(t) ?? e;
}
function c0(e, t, n) {
  for (let i = 0; i < e.length; i++) {
    const r = e[i];
    r.at > t && r.at < n && (ft(e, r), i--);
  }
}
function u0(e, t, n, i, r, o) {
  c0(e, r, o);
  for (let s = 0; s < t.length; s++)
    e.push({
      value: t[s],
      at: q(r, o, i[s]),
      easing: /* @__PURE__ */ gl(n, s)
    });
}
function f0(e, t, n = 0) {
  const i = t + 1 + t * n;
  for (let r = 0; r < e.length; r++)
    e[r] = e[r] / i;
}
function d0(e, t) {
  return e.at === t.at ? e.value === null ? 1 : t.value === null ? -1 : 0 : e.at - t.at;
}
const h0 = "easeInOut", Li = 20;
function p0(e, { defaultTransition: t = {}, ...n } = {}, i, r) {
  const o = t.duration || 0.3, s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), l = {}, c = /* @__PURE__ */ new Map();
  let f = 0, d = 0, h = 0;
  for (let m = 0; m < e.length; m++) {
    const p = e[m];
    if (typeof p == "string") {
      c.set(p, d);
      continue;
    } else if (!Array.isArray(p)) {
      c.set(p.name, ca(d, p.at, f, c));
      continue;
    }
    let [g, b, x = {}] = p;
    x.at !== void 0 && (d = ca(d, x.at, f, c));
    let k = 0;
    const v = (T, E, C, S = 0, N = 0) => {
      const M = m0(T), { delay: w = 0, times: j = Vl(M), type: A = t.type || "keyframes", repeat: I, repeatType: U, repeatDelay: Q = 0, ...Y } = E;
      let { ease: z = t.ease || "easeOut", duration: P } = E;
      const Z = typeof w == "function" ? w(S, N) : w, re = M.length, se = es(A) ? A : r?.[A || "keyframes"];
      if (re <= 2 && se) {
        let X = 100;
        if (re === 2 && x0(M)) {
          const Te = M[1] - M[0];
          X = Math.abs(Te);
        }
        const K = {
          ...t,
          ...Y
        };
        P !== void 0 && (K.duration = /* @__PURE__ */ ve(P));
        const fe = Ml(K, X, se);
        z = fe.ease, P = fe.duration;
      }
      P ?? (P = o);
      const V = d + Z;
      j.length === 1 && j[0] === 0 && (j[1] = 1);
      const H = j.length - M.length;
      if (H > 0 && Ll(j, H), M.length === 1 && M.unshift(null), I && ht(I < Li, `Sequence segments can't repeat ${I} times — ignoring repeat option. Use a value below ${Li} or apply repeat at the sequence level instead.`), I && I < Li) {
        const X = P > 0 ? Q / P : 0;
        P = l0(P, I, Q);
        const K = [...M], fe = [...j];
        z = Array.isArray(z) ? [...z] : [z];
        const Te = [...z], ye = U === "reverse" || U === "mirror";
        let tt = K, Vt = Te;
        ye && (tt = [...K].reverse(), U === "reverse" && (Vt = [...Te].reverse().map((Pe) => typeof Pe == "function" ? /* @__PURE__ */ jr(Pe) : Pe)));
        for (let Pe = 0; Pe < I; Pe++) {
          const Es = ye && Pe % 2 === 0, Ds = Es ? tt : K, nf = Es ? Vt : Te, Rs = (Pe + 1) * (1 + X);
          X > 0 && (M.push(M[M.length - 1]), j.push(Rs), z.push("linear")), M.push(...Ds);
          for (let Ft = 0; Ft < Ds.length; Ft++)
            j.push(fe[Ft] + Rs), z.push(Ft === 0 ? "linear" : /* @__PURE__ */ gl(nf, Ft - 1));
        }
        f0(j, I, X);
      }
      const te = V + P;
      u0(C, M, z, j, V, te), k = Math.max(Z + P, k), h = Math.max(te, h);
    };
    if (ce(g)) {
      const T = ua(g, a);
      v(b, x, fa("default", T));
    } else {
      const T = Xc(g, b, i, l), E = T.length;
      for (let C = 0; C < E; C++) {
        b = b, x = x;
        const S = T[C], N = ua(S, a);
        for (const M in b)
          v(b[M], g0(x, M), fa(M, N), C, E);
      }
    }
    f = d, d += k;
  }
  return a.forEach((m, p) => {
    for (const g in m) {
      const b = m[g];
      b.sort(d0);
      const x = [], k = [], v = [];
      for (let S = 0; S < b.length; S++) {
        const { at: N, value: M, easing: w } = b[S];
        x.push(M), k.push(/* @__PURE__ */ Pt(0, h, N)), v.push(w || "easeOut");
      }
      k[0] !== 0 && (k.unshift(0), x.unshift(x[0]), v.unshift(h0)), k[k.length - 1] !== 1 && (k.push(1), x.push(null)), s.has(p) || s.set(p, {
        keyframes: {},
        transition: {}
      });
      const T = s.get(p);
      T.keyframes[g] = x;
      const { type: E, ...C } = t;
      T.transition[g] = {
        ...C,
        duration: h,
        ease: v,
        times: k,
        ...n
      };
    }
  }), s;
}
function ua(e, t) {
  return !t.has(e) && t.set(e, {}), t.get(e);
}
function fa(e, t) {
  return t[e] || (t[e] = []), t[e];
}
function m0(e) {
  return Array.isArray(e) ? e : [e];
}
function g0(e, t) {
  return e && e[t] ? {
    ...e,
    ...e[t]
  } : { ...e };
}
const y0 = (e) => typeof e == "number", x0 = (e) => e.every(y0);
function b0(e, t) {
  return ce(e) || typeof e == "number" || typeof e == "string" && !bs(t);
}
function Qc(e, t, n, i) {
  const r = [];
  if (b0(e, t))
    r.push(Dc(e, bs(t) && t.default || t, n && (n.default || n)));
  else {
    if (e == null)
      return r;
    const o = Xc(e, t, i), s = o.length;
    Ce(!!s, "No valid elements provided.", "no-valid-elements");
    for (let a = 0; a < s; a++) {
      const l = o[a], c = { ...n };
      "delay" in c && typeof c.delay == "function" && (c.delay = c.delay(a, s)), l instanceof Element ? r.push(...Tp(l, t, c, pc.get(l))) : r.push(...ic(Qh(l) ?? Sp, l, t, c));
    }
  }
  return r;
}
function v0(e, t, n) {
  const i = [], r = e.map((s) => {
    if (Array.isArray(s) && typeof s[0] == "function") {
      const a = s[0], l = We(0);
      return l.on("change", a), s.length === 1 ? [l, [0, 1]] : s.length === 2 ? [l, [0, 1], s[1]] : [l, s[1], s[2]];
    }
    return s;
  });
  return p0(r, t, n, { spring: Jt }).forEach(({ keyframes: s, transition: a }, l) => {
    i.push(...Qc(l, s, a));
  }), i;
}
function w0(e) {
  return Array.isArray(e) && e.some(Array.isArray);
}
function k0(e = {}) {
  const { scope: t, reduceMotion: n, skipAnimations: i } = e;
  function r(o, s, a) {
    let l = [], c;
    const f = {};
    if (n !== void 0 && (f.reduceMotion = n), i !== void 0 && (f.skipAnimations = i), w0(o)) {
      const { onComplete: h, ...m } = s || {};
      typeof h == "function" && (c = h), l = v0(o, { ...f, ...m }, t);
    } else {
      const { onComplete: h, ...m } = a || {};
      typeof h == "function" && (c = h), l = Qc(o, s, { ...f, ...m }, t);
    }
    const d = new Th(l);
    return c && d.finished.then(c), t && (t.animations.push(d), d.finished.then(() => {
      ft(t.animations, d);
    })), d;
  }
  return r;
}
const Vi = Object.assign(k0(), {
  /**
   * Register an effect so `animate()` can animate the subjects it
   * claims, for instance `animate.addEffect(threeEffect)`. The most
   * recently added effect is tested first. DOM elements are always
   * animated directly.
   */
  addEffect: Xh,
  removeEffect: tc
}), B = s0;
function nn(e) {
  return `REV ${String(Math.max(0, e ?? 0)).padStart(2, "0")}`;
}
function Yv(e, t) {
  if (!e) return null;
  const n = e.replace(/^claude-/, "");
  return t ? `${n} ${t}` : n;
}
function Zc(e) {
  if (e == null) return null;
  const t = Math.max(0, Math.round(e));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function hn(e) {
  const t = Math.max(0, e);
  return t < 59.95 ? `${t.toFixed(1)}s` : Zc(t);
}
function Jc(e, t = Date.now()) {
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
function T0(e) {
  return !e || e.length !== 3 ? null : e.map((t) => Math.round(t * 10) / 10).join(" × ");
}
function Xv(e) {
  if (!e) return "·";
  if (e.includes("@")) return e.split("@")[0].slice(0, 2).toUpperCase();
  const t = e.trim().split(/\s+/);
  return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 2)).toUpperCase();
}
function $e(e) {
  const t = e.replace(/_+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const S0 = typeof window > "u" ? O : Dt, A0 = ee.out;
function vs(e) {
  const t = D(null), [n, i] = F(0), [r, o] = F(!1), [s, a] = F(e), l = D(e);
  l.current !== e && (l.current = e, s && a(!1)), S0(() => {
    const f = t.current;
    if (!f) return;
    const d = () => {
      const m = f.getBoundingClientRect().height;
      i((p) => Math.abs(p - m) < 0.5 ? p : m);
    };
    if (d(), o(!0), typeof ResizeObserver > "u") return;
    const h = new ResizeObserver(d);
    return h.observe(f), () => h.disconnect();
  }, []);
  const c = ie();
  return {
    ref: t,
    height: n,
    animate: { height: e ? s || !r ? "auto" : n : 0 },
    transition: { duration: c ? 0 : _.settle, ease: A0 },
    onAnimationComplete: () => {
      e && a(!0);
    },
    style: { overflow: "hidden" }
  };
}
const C0 = {
  done: "check",
  failed: "warning",
  running: "ruler"
};
function Xn(e, t) {
  return e.status !== "running" ? e.elapsed_s ?? 0 : Math.max(0, (t - new Date(e.started_at).getTime()) / 1e3);
}
function N0({ startedAt: e, className: t }) {
  const [n, i] = F(() => Date.now());
  O(() => {
    const o = setInterval(() => i(Date.now()), 100);
    return () => clearInterval(o);
  }, []);
  const r = Math.max(0, (n - new Date(e).getTime()) / 1e3);
  return /* @__PURE__ */ u("span", { "aria-hidden": "true", className: t, children: hn(r) });
}
function eu({ open: e }) {
  const t = ie() === !0;
  return /* @__PURE__ */ u(
    B.span,
    {
      "aria-hidden": "true",
      className: "flex shrink-0 items-center text-faint",
      animate: { rotate: e ? 0 : -90 },
      transition: { duration: t ? 0 : _.tick, ease: ee.out },
      children: /* @__PURE__ */ u($, { name: "chevron-down" })
    }
  );
}
function tu({ open: e, id: t, className: n, children: i }) {
  const r = vs(e);
  return /* @__PURE__ */ u(B.div, { id: t, style: r.style, animate: r.animate, transition: r.transition, onAnimationComplete: r.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: r.ref, className: n, children: e ? i : null }) });
}
function P0(e) {
  const t = `${e.verb.charAt(0).toUpperCase()}${e.verb.slice(1)} ${e.object}`;
  if (e.status === "running")
    return `${t}, running for ${Math.round(Xn(e, Date.now()))} seconds`;
  const n = Xn(e, Date.now()).toFixed(1);
  return `${t}, ${e.status === "failed" ? "failed after" : "finished in"} ${n} seconds`;
}
function nu({ step: e, defaultOpen: t }) {
  const [n, i] = F(t ?? e.status === "failed");
  O(() => {
    e.status === "failed" && i(!0);
  }, [e.status]);
  const r = Ne(), o = e.status === "running", s = e.status === "failed", a = e.input == null ? null : JSON.stringify(e.input, null, 2), l = e.output?.trim() ? e.output : null, c = a != null || l != null;
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: c ? () => i((f) => !f) : void 0,
        "aria-expanded": c ? n : void 0,
        "aria-controls": c ? r : void 0,
        className: R(
          "flex min-h-[28px] w-full items-center gap-2 rounded-[3px] px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          s ? "bg-fail-wash" : o ? "bg-accent-wash" : "bg-transparent",
          c && !s && !o && "hover:bg-raised",
          !c && "cursor-default"
        ),
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: R("flex shrink-0 items-center", s ? "text-fail" : "text-ink-soft"), children: /* @__PURE__ */ u($, { name: C0[e.status] }) }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: R("mono-label shrink-0", s ? "text-fail" : "text-muted"), children: e.verb.toUpperCase() }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "min-w-0 flex-1 truncate text-[13px] leading-[19px] text-ink-soft", children: e.object }),
          o ? /* @__PURE__ */ u(N0, { startedAt: e.started_at, className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-accent-ink" }) : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "mono-value min-w-[44px] shrink-0 text-right tabular-nums text-faint", children: hn(Xn(e, Date.now())) }),
          c ? /* @__PURE__ */ u(eu, { open: n }) : null,
          /* @__PURE__ */ u("span", { className: "sr-only", children: P0(e) })
        ]
      }
    ),
    /* @__PURE__ */ y(tu, { open: n && c, id: r, className: "relative flex flex-col gap-1.5 pt-1.5 pr-2 pb-2.5 pl-7", children: [
      /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "absolute top-0 bottom-0 left-[13px] w-px bg-line-soft" }),
      a ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "INPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: a })
      ] }) : null,
      l ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
        /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "OUTPUT" }),
        /* @__PURE__ */ u("pre", { className: "max-h-[216px] overflow-y-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap text-ink-soft", children: l })
      ] }) : null
    ] })
  ] });
}
function M0(e) {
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
function E0({ steps: e, defaultCollapsed: t }) {
  const [n, i] = F(!t), r = Ne();
  O(() => {
    t && i(!1);
  }, [t]);
  const o = e.reduce((s, a) => s + Xn(a, Date.now()), 0);
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: () => i((s) => !s),
        "aria-expanded": n,
        "aria-controls": r,
        className: "flex min-h-[28px] items-center gap-2 self-start rounded-[3px] px-2 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
        children: [
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "flex shrink-0 items-center text-ink-soft", children: /* @__PURE__ */ u($, { name: "dots" }) }),
          /* @__PURE__ */ y("span", { className: "mono-label text-muted", children: [
            e.length,
            " STEPS"
          ] }),
          /* @__PURE__ */ y("span", { className: "mono-value text-faint", children: [
            /* @__PURE__ */ u("span", { "aria-hidden": "true", children: "· " }),
            hn(o)
          ] }),
          /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "ml-1.5 flex items-center", children: /* @__PURE__ */ u(eu, { open: n }) })
        ]
      }
    ),
    /* @__PURE__ */ u(tu, { open: n, id: r, className: "flex flex-col gap-[2px]", children: e.map((s) => /* @__PURE__ */ u(nu, { step: s }, s.id)) })
  ] });
}
function D0({ steps: e, defaultCollapsed: t = !0 }) {
  return /* @__PURE__ */ u("div", { className: "flex flex-col gap-[2px]", children: M0(e).map(
    (n) => n.kind === "group" ? /* @__PURE__ */ u(E0, { steps: n.steps, defaultCollapsed: t }, n.steps[0].id) : /* @__PURE__ */ u(nu, { step: n.step }, n.step.id)
  ) });
}
function R0({ findings: e, passed: t }) {
  const n = e.filter((o) => o.severity === "fail"), i = e.filter((o) => o.severity === "warn"), r = t ? i : [...n, ...i];
  return /* @__PURE__ */ y("ul", { className: "flex flex-col gap-[5px]", role: "list", children: [
    t ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u($, { name: "check" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: "Checks pass" })
    ] }) : n.length > 0 ? /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u($, { name: "xmark" }) }),
      /* @__PURE__ */ y("span", { className: "mono-id text-ink-soft uppercase [letter-spacing:0.06em]", children: [
        n.length,
        " check",
        n.length === 1 ? "" : "s",
        " failed"
      ] })
    ] }) : null,
    r.map((o, s) => /* @__PURE__ */ y("li", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ u("span", { className: R("flex h-[14px] items-center", o.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u($, { name: "warning" }) }),
      /* @__PURE__ */ u("span", { className: "mono-id shrink-0 text-ink-soft uppercase [letter-spacing:0.06em]", children: o.label || o.rule }),
      /* @__PURE__ */ u("span", { className: "min-w-0 text-xs leading-[14px] text-muted", children: o.message })
    ] }, `${o.rule}-${s}`))
  ] });
}
function L0({ startedAt: e }) {
  const [t, n] = F(() => Date.now());
  return O(() => {
    const i = setInterval(() => n(Date.now()), 100);
    return () => clearInterval(i);
  }, []), /* @__PURE__ */ u(W, { children: hn(Math.max(0, (t - new Date(e).getTime()) / 1e3)) });
}
function Qv({ build: e, collapsed: t }) {
  const n = e.status === "running", i = e.status === "passed", r = n ? "Building" : i ? "Built" : "Failed", o = e.status === "error" ? e.error?.trim().split(`
`).pop() || "Something broke on my end." : null, s = [
    e.revision != null ? nn(e.revision) : null,
    n ? /* @__PURE__ */ u(L0, { startedAt: e.started_at }, "clock") : e.elapsed_s != null ? Zc(e.elapsed_s) : null
  ].filter((a) => a != null);
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        i ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u($, { name: "check" }) }) : n ? null : /* @__PURE__ */ u("span", { className: "text-fail", children: /* @__PURE__ */ u($, { name: "xmark" }) }),
        r
      ] }),
      /* @__PURE__ */ u("span", { className: "mono-caption text-muted [letter-spacing:0.06em]", children: s.map((a, l) => /* @__PURE__ */ y("span", { children: [
        l > 0 ? " · " : "",
        a
      ] }, l)) })
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-[9px] px-3 pt-2.5 pb-3", children: [
      e.steps.length > 0 ? /* @__PURE__ */ u(D0, { steps: e.steps, defaultCollapsed: t ?? i }) : null,
      !n && e.render_url ? /* @__PURE__ */ u(
        "img",
        {
          src: e.render_url,
          alt: `${e.part_name} from four sides`,
          className: "w-full rounded-[4px] border border-line-soft bg-raised"
        }
      ) : null,
      !n && e.findings.length > 0 ? /* @__PURE__ */ u(R0, { findings: e.findings, passed: i }) : null,
      o ? /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-ink-soft", children: o }) : null
    ] })
  ] });
}
function da(e, t) {
  const n = String(e);
  if (typeof t != "string")
    throw new TypeError("Expected character");
  let i = 0, r = n.indexOf(t);
  for (; r !== -1; )
    i++, r = n.indexOf(t, r + t.length);
  return i;
}
const rn = ci(/[A-Za-z]/), ws = ci(/[\dA-Za-z]/);
function V0(e) {
  return (
    // Special whitespace codes (which have negative values), C0 and Control
    // character DEL
    e !== null && (e < 32 || e === 127)
  );
}
function Tt(e) {
  return e !== null && e < -2;
}
function ke(e) {
  return e !== null && (e < 0 || e === 32);
}
function je(e) {
  return e === -2 || e === -1 || e === 32;
}
const pn = ci(new RegExp("\\p{P}|\\p{S}", "u")), dt = ci(/\s/);
function ci(e) {
  return t;
  function t(n) {
    return n !== null && n > -1 && e.test(String.fromCharCode(n));
  }
}
function F0(e) {
  if (typeof e != "string")
    throw new TypeError("Expected a string");
  return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
}
const ui = (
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
      return $0;
    if (typeof e == "function")
      return fi(e);
    if (typeof e == "object")
      return Array.isArray(e) ? I0(e) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        O0(
          /** @type {Props} */
          e
        )
      );
    if (typeof e == "string")
      return B0(e);
    throw new Error("Expected function, string, or object as test");
  })
);
function I0(e) {
  const t = [];
  let n = -1;
  for (; ++n < e.length; )
    t[n] = ui(e[n]);
  return fi(i);
  function i(...r) {
    let o = -1;
    for (; ++o < t.length; )
      if (t[o].apply(this, r)) return !0;
    return !1;
  }
}
function O0(e) {
  const t = (
    /** @type {Record<string, unknown>} */
    e
  );
  return fi(n);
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
function B0(e) {
  return fi(t);
  function t(n) {
    return n && n.type === e;
  }
}
function fi(e) {
  return t;
  function t(n, i, r) {
    return !!(j0(n) && e.call(
      this,
      n,
      typeof i == "number" ? i : void 0,
      r || void 0
    ));
  }
}
function $0() {
  return !0;
}
function j0(e) {
  return e !== null && typeof e == "object" && "type" in e;
}
const iu = [], z0 = !0, Gt = !1, xr = "skip";
function ru(e, t, n, i) {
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
  const c = ui(o), f = r ? 1 : -1;
  d(e, void 0, [])();
  function d(h, m, p) {
    const g = (
      /** @type {Record<string, unknown>} */
      h && typeof h == "object" ? h : {}
    );
    if (typeof g.type == "string") {
      const x = (
        // `hast`
        typeof g.tagName == "string" ? g.tagName : (
          // `xast`
          typeof g.name == "string" ? g.name : void 0
        )
      );
      Object.defineProperty(b, "name", {
        value: "node (" + (h.type + (x ? "<" + x + ">" : "")) + ")"
      });
    }
    return b;
    function b() {
      const x = !o || c(h, m, p[p.length - 1] || void 0);
      let k = iu;
      if (a && x && (k = ha(a(h, p, m)), k[0] === Gt))
        return k;
      if ("children" in h && h.children) {
        const v = (
          /** @type {UnistParent} */
          h
        );
        if (v.children && k[0] !== xr) {
          let T = (r ? -1 : v.children.length) + f;
          const E = [...p, v];
          for (; T > -1 && T < v.children.length; ) {
            const C = v.children[T], S = d(C, T, E)();
            if (S[0] === Gt)
              return S;
            T = typeof S[1] == "number" ? S[1] : T + f;
          }
        }
      }
      if (l && x) {
        const v = ha(l(h, p, m));
        if (v[0] === xr)
          throw new Error(
            "Unexpected value `" + v[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        if (v[0] === Gt || typeof v[1] == "number")
          return v;
      }
      return k;
    }
  }
}
function ha(e) {
  return Array.isArray(e) ? e : typeof e == "number" ? [z0, e] : e == null ? iu : [e];
}
function _0(e, t, n) {
  const r = ui((n || {}).ignore || []), o = U0(t);
  let s = -1;
  for (; ++s < o.length; )
    ru(e, a);
  function a(c, f, d) {
    if (c.type === "text" && typeof d == "number")
      return l(c, f, d);
    if (r(c, d, f[f.length - 1])) return xr;
  }
  function l(c, f, d) {
    const h = f[f.length - 1], m = o[s][0], p = o[s][1];
    let g = 0, b = !1, x = [];
    m.lastIndex = 0;
    let k = m.exec(c.value);
    for (; k; ) {
      const T = k.index, E = {
        index: k.index,
        input: k.input,
        stack: [...f, c]
      };
      let C = p(...k, E);
      if (typeof C == "string" && (C = C.length > 0 ? { type: "text", value: C } : void 0), C === !1)
        m.lastIndex = T + 1;
      else {
        if (g !== T && v({ type: "text", value: c.value.slice(g, T) }), Array.isArray(C))
          for (const S of C) v(S);
        else C && v(C);
        g = T + k[0].length, b = !0;
      }
      if (!m.global)
        break;
      k = m.exec(c.value);
    }
    return b ? (g < c.value.length && v({ type: "text", value: c.value.slice(g) }), h.children.splice(d, 1, ...x)) : x = [c], d + x.length;
    function v(T) {
      const E = x[x.length - 1];
      E && E.type === "text" && T.type === "text" ? E.value += T.value : x.push(T);
    }
  }
}
function U0(e) {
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
    t.push([W0(r[0]), H0(r[1])]);
  }
  return t;
}
function W0(e) {
  return typeof e == "string" ? new RegExp(F0(e), "g") : e;
}
function H0(e) {
  return typeof e == "function" ? e : function() {
    return e;
  };
}
const Fi = "phrasing", Ii = ["autolink", "link", "image", "label"];
function G0() {
  return {
    transforms: [J0],
    enter: {
      literalAutolink: q0,
      literalAutolinkEmail: Oi,
      literalAutolinkHttp: Oi,
      literalAutolinkWww: Oi
    },
    exit: {
      literalAutolink: Z0,
      literalAutolinkEmail: Q0,
      literalAutolinkHttp: Y0,
      literalAutolinkWww: X0
    }
  };
}
function K0() {
  return {
    unsafe: [
      {
        character: "@",
        before: "[+\\-.\\w]",
        after: "[\\-.\\w]",
        inConstruct: Fi,
        notInConstruct: Ii
      },
      {
        character: ".",
        before: "[Ww]",
        after: "[\\-.\\w]",
        inConstruct: Fi,
        notInConstruct: Ii
      },
      {
        character: ":",
        before: "[ps]",
        after: "\\/",
        inConstruct: Fi,
        notInConstruct: Ii
      }
    ]
  };
}
function q0(e) {
  this.enter(
    { type: "link", title: null, url: "", children: [], position: void 0 },
    e
  );
}
function Oi(e) {
  this.config.enter.autolinkProtocol.call(this, e);
}
function Y0(e) {
  this.config.exit.autolinkProtocol.call(this, e);
}
function X0(e) {
  this.config.exit.data.call(this, e);
  const t = this.stack[this.stack.length - 1];
  t.type, t.url = "http://" + this.sliceSerialize(e);
}
function Q0(e) {
  this.config.exit.autolinkEmail.call(this, e);
}
function Z0(e) {
  this.exit(e);
}
function J0(e) {
  _0(
    e,
    [
      [
        new RegExp("(?<![\\da-z])(https?:\\/\\/|www(?=\\.))([\\w-]*\\.[\\w\\-.]*)([^\\t\\n\\r ]*)", "gi"),
        e1
      ],
      [
        new RegExp("(?<![\\w+\\-.@])xmpp:([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)(\\/(?:[\\w\\-/]|\\.(?=[\\dA-Za-z]))*)?", "g"),
        i1
      ],
      [new RegExp("(?<![\\w+\\-.@])mailto:([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)", "g"), n1],
      [
        new RegExp("(?<![\\w+\\-.]|(?:^|[^\\d@A-Za-z])(?:mailto|xmpp):)([\\w+\\-.]+)@([\\w-]+(?:\\.[\\w-]+)+)", "g"),
        t1
      ]
    ],
    { ignore: ["link", "linkReference"] }
  );
}
function e1(e, t, n, i, r) {
  if (!o1(r))
    return !1;
  let o = "";
  if (/^w/i.test(t) && (n = t + n, t = "", o = "http://"), pn(n.charCodeAt(0)) || !r1(n))
    return !1;
  const s = s1(n + i), a = {
    type: "link",
    title: null,
    url: o + t + s[0],
    children: [{ type: "text", value: t + s[0], position: void 0 }],
    position: void 0
  };
  return s[1] ? [a, { type: "text", value: s[1], position: void 0 }] : a;
}
function t1(e, t, n) {
  return /[\d\-_]$/.test(n) ? !1 : {
    type: "link",
    title: null,
    url: "mailto:" + t + "@" + n,
    children: [{ type: "text", value: t + "@" + n, position: void 0 }],
    position: void 0
  };
}
function n1(e, t, n) {
  if (/[\d\-_]$/.test(n))
    return !1;
  const i = "mailto:" + t + "@" + n;
  return {
    type: "link",
    title: null,
    url: i,
    children: [{ type: "text", value: i, position: void 0 }],
    position: void 0
  };
}
function i1(e, t, n, i, r) {
  if (/[\d\-_]$/.test(n) || i && (!/[A-Za-z]$/.test(i) || r.input.charAt(r.index + e.length) === "@"))
    return !1;
  const o = "xmpp:" + t + "@" + n + (i || "");
  return {
    type: "link",
    title: null,
    url: o,
    children: [{ type: "text", value: o, position: void 0 }],
    position: void 0
  };
}
function r1(e) {
  const t = e.split(".");
  return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[\dA-Za-z]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[\dA-Za-z]/.test(t[t.length - 2])));
}
function s1(e) {
  let t = e.length;
  for (; t > 0; ) {
    const s = e.charCodeAt(t - 1);
    if (s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 62 || s === 63 || s === 93 || s === 125)
      t--;
    else
      break;
  }
  if (t === e.length)
    return [e, void 0];
  let n = e.slice(t);
  e = e.slice(0, t);
  let i = n.indexOf(")");
  const r = da(e, "(");
  let o = da(e, ")");
  for (; i !== -1 && r > o; )
    e += n.slice(0, i + 1), n = n.slice(i + 1), i = n.indexOf(")"), o++;
  return [e, n];
}
function o1(e) {
  const t = e.input.charCodeAt(e.index - 1);
  return e.index === 0 || dt(t) || pn(t);
}
function mn(e) {
  return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
su.peek = m1;
function a1() {
  this.buffer();
}
function l1(e) {
  this.enter({ type: "footnoteReference", identifier: "", label: "" }, e);
}
function c1() {
  this.buffer();
}
function u1(e) {
  this.enter(
    { type: "footnoteDefinition", identifier: "", label: "", children: [] },
    e
  );
}
function f1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = mn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function d1(e) {
  this.exit(e);
}
function h1(e) {
  const t = this.resume(), n = this.stack[this.stack.length - 1];
  n.type, n.identifier = mn(
    this.sliceSerialize(e)
  ).toLowerCase(), n.label = t;
}
function p1(e) {
  this.exit(e);
}
function m1() {
  return "[";
}
function su(e, t, n, i) {
  const r = n.createTracker(i);
  let o = r.move("[^");
  const s = n.enter("footnoteReference"), a = n.enter("reference");
  return o += r.move(
    n.safe(n.associationId(e), { after: "]", before: o })
  ), a(), s(), o += r.move("]"), o;
}
function g1() {
  return {
    enter: {
      gfmFootnoteCallString: a1,
      gfmFootnoteCall: l1,
      gfmFootnoteDefinitionLabelString: c1,
      gfmFootnoteDefinition: u1
    },
    exit: {
      gfmFootnoteCallString: f1,
      gfmFootnoteCall: d1,
      gfmFootnoteDefinitionLabelString: h1,
      gfmFootnoteDefinition: p1
    }
  };
}
function y1(e) {
  let t = !1;
  return e && e.firstLineBlank && (t = !0), {
    handlers: { footnoteDefinition: n, footnoteReference: su },
    // This is on by default already.
    unsafe: [{ character: "[", inConstruct: ["label", "phrasing", "reference"] }]
  };
  function n(i, r, o, s) {
    const a = o.createTracker(s);
    let l = a.move("[^");
    const c = o.enter("footnoteDefinition"), f = o.enter("label");
    return l += a.move(
      o.safe(o.associationId(i), { before: l, after: "]" })
    ), f(), l += a.move("]:"), i.children && i.children.length > 0 && (a.shift(4), l += a.move(
      (t ? `
` : " ") + o.indentLines(
        o.containerFlow(i, a.current()),
        t ? ou : x1
      )
    )), c(), l;
  }
}
function x1(e, t, n) {
  return t === 0 ? e : ou(e, t, n);
}
function ou(e, t, n) {
  return (n ? "" : "    ") + e;
}
const b1 = [
  "autolink",
  "destinationLiteral",
  "destinationRaw",
  "reference",
  "titleQuote",
  "titleApostrophe"
];
ks.attention = S1;
ks.peek = A1;
function v1() {
  return {
    canContainEols: ["delete"],
    enter: { strikethrough: k1 },
    exit: { strikethrough: T1 }
  };
}
function w1() {
  return {
    handlers: { delete: ks },
    unsafe: [
      {
        character: "~",
        inConstruct: "phrasing",
        notInConstruct: b1
      }
    ]
  };
}
function k1(e) {
  this.enter({ type: "delete", children: [], position: void 0 }, e);
}
function T1(e) {
  this.exit(e);
}
function ks(e, t, n, i) {
  const r = n.createTracker(i), o = n.stack.includes("strikethrough") ? "~" : "~~", s = n.enter("strikethrough");
  let a = r.move(o);
  return a += n.containerPhrasing(e, {
    ...r.current(),
    before: a,
    after: "~"
  }), a += r.move(o), s(), a;
}
function S1() {
  return { construct: "strikethrough", markers: ["~"], sizes: [2, 1] };
}
function A1() {
  return "~";
}
function C1(e) {
  return e.length;
}
function N1(e, t) {
  const n = t || {}, i = (n.align || []).concat(), r = n.stringLength || C1, o = [], s = [], a = [], l = [];
  let c = 0, f = -1;
  for (; ++f < e.length; ) {
    const g = [], b = [];
    let x = -1;
    for (e[f].length > c && (c = e[f].length); ++x < e[f].length; ) {
      const k = P1(e[f][x]);
      if (n.alignDelimiters !== !1) {
        const v = r(k);
        b[x] = v, (l[x] === void 0 || v > l[x]) && (l[x] = v);
      }
      g.push(k);
    }
    s[f] = g, a[f] = b;
  }
  let d = -1;
  if (typeof i == "object" && "length" in i)
    for (; ++d < c; )
      o[d] = pa(i[d]);
  else {
    const g = pa(i);
    for (; ++d < c; )
      o[d] = g;
  }
  d = -1;
  const h = [], m = [];
  for (; ++d < c; ) {
    const g = o[d];
    let b = "", x = "";
    g === 99 ? (b = ":", x = ":") : g === 108 ? b = ":" : g === 114 && (x = ":");
    let k = n.alignDelimiters === !1 ? 1 : Math.max(
      1,
      l[d] - b.length - x.length
    );
    const v = b + "-".repeat(k) + x;
    n.alignDelimiters !== !1 && (k = b.length + k + x.length, k > l[d] && (l[d] = k), m[d] = k), h[d] = v;
  }
  s.splice(1, 0, h), a.splice(1, 0, m), f = -1;
  const p = [];
  for (; ++f < s.length; ) {
    const g = s[f], b = a[f], x = n.fillRows === !1 ? Math.max(1, s[f === 1 ? 0 : f].length) : c;
    d = -1;
    const k = [];
    for (; ++d < x; ) {
      const v = g[d] || "";
      let T = "", E = "";
      if (n.alignDelimiters !== !1) {
        const C = l[d] - (b[d] || 0), S = o[d];
        if (S === 114)
          T = " ".repeat(C);
        else if (S === 99) {
          const N = C / 2;
          C % 2 ? (T = " ".repeat(N + 0.5), E = " ".repeat(N - 0.5)) : (T = " ".repeat(N), E = T);
        } else
          E = " ".repeat(C);
      }
      n.delimiterStart !== !1 && !d && k.push("|"), n.padding !== !1 && // Don’t add the opening space if we’re not aligning and the cell is
      // empty: there will be a closing space.
      !(n.alignDelimiters === !1 && v === "") && (n.delimiterStart !== !1 || d) && k.push(" "), n.alignDelimiters !== !1 && k.push(T), k.push(v), n.alignDelimiters !== !1 && k.push(E), n.padding !== !1 && k.push(" "), (n.delimiterEnd !== !1 || d !== x - 1) && k.push("|");
    }
    p.push(
      n.delimiterEnd === !1 ? k.join("").replace(/ +$/, "") : k.join("")
    );
  }
  return p.join(`
`);
}
function P1(e) {
  return e == null ? "" : String(e);
}
function pa(e) {
  const t = typeof e == "string" ? e.codePointAt(0) : 0;
  return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function M1(e, t, n, i) {
  const r = n.enter("blockquote"), o = n.createTracker(i);
  o.move("> "), o.shift(2);
  const s = n.indentLines(
    n.containerFlow(e, o.current()),
    E1
  );
  return r(), s;
}
function E1(e, t, n) {
  return ">" + (n ? "" : " ") + e;
}
function D1(e, t) {
  return ma(e, t.inConstruct, !0) && !ma(e, t.notInConstruct, !1);
}
function ma(e, t, n) {
  if (typeof t == "string" && (t = [t]), !t || t.length === 0)
    return n;
  let i = -1;
  for (; ++i < t.length; )
    if (e.includes(t[i]))
      return !0;
  return !1;
}
function ga(e, t, n, i) {
  let r = -1;
  for (; ++r < n.unsafe.length; )
    if (n.unsafe[r].character === `
` && D1(n.stack, n.unsafe[r]))
      return /[ \t]/.test(i.before) ? "" : " ";
  return `\\
`;
}
function R1(e, t) {
  const n = String(e);
  let i = n.indexOf(t), r = i, o = 0, s = 0;
  if (typeof t != "string")
    throw new TypeError("Expected substring");
  for (; i !== -1; )
    i === r ? ++o > s && (s = o) : o = 1, r = i + t.length, i = n.indexOf(t, r);
  return s;
}
function L1(e, t) {
  return !!(t.options.fences === !1 && e.value && // If there’s no info…
  !e.lang && // And there’s a non-whitespace character…
  /[^ \r\n]/.test(e.value) && // And the value doesn’t start or end in a blank…
  !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value));
}
function V1(e) {
  const t = e.options.fence || "`";
  if (t !== "`" && t !== "~")
    throw new Error(
      "Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`"
    );
  return t;
}
function F1(e, t, n, i) {
  const r = V1(n), o = e.value || "", s = r === "`" ? "GraveAccent" : "Tilde";
  if (L1(e, n)) {
    const d = n.enter("codeIndented"), h = n.indentLines(o, I1);
    return d(), h;
  }
  const a = n.createTracker(i), l = r.repeat(Math.max(R1(o, r) + 1, 3)), c = n.enter("codeFenced");
  let f = a.move(l);
  if (e.lang) {
    const d = n.enter(`codeFencedLang${s}`);
    f += a.move(
      n.safe(e.lang, {
        before: f,
        after: " ",
        encode: ["`"],
        ...a.current()
      })
    ), d();
  }
  if (e.lang && e.meta) {
    const d = n.enter(`codeFencedMeta${s}`);
    f += a.move(" "), f += a.move(
      n.safe(e.meta, {
        before: f,
        after: `
`,
        encode: ["`"],
        ...a.current()
      })
    ), d();
  }
  return f += a.move(`
`), o && (f += a.move(o + `
`)), f += a.move(l), c(), f;
}
function I1(e, t, n) {
  return (n ? "" : "    ") + e;
}
function Ts(e) {
  const t = e.options.quote || '"';
  if (t !== '"' && t !== "'")
    throw new Error(
      "Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`"
    );
  return t;
}
function O1(e, t, n, i) {
  const r = Ts(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("definition");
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
function B1(e) {
  const t = e.options.emphasis || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`"
    );
  return t;
}
function sn(e) {
  return "&#x" + e.toString(16).toUpperCase() + ";";
}
function Qn(e) {
  if (e === null || ke(e) || dt(e))
    return 1;
  if (pn(e))
    return 2;
}
function Zn(e, t, n) {
  const i = Qn(e), r = Qn(t);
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
au.peek = $1;
function au(e, t, n, i) {
  const r = B1(n), o = n.enter("emphasis"), s = n.createTracker(i), a = s.move(r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), f = Zn(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  f.inside && (l = sn(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = Zn(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + sn(d));
  const m = s.move(r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: f.outside
  }, a + l + m;
}
function $1(e, t, n) {
  return n.options.emphasis || "*";
}
function lu(e, t, n, i) {
  let r, o, s;
  typeof t == "function" && typeof n != "function" ? (o = void 0, s = t, r = n) : (o = t, s = n, r = i), ru(e, o, a, r);
  function a(l, c) {
    const f = c[c.length - 1], d = f ? f.children.indexOf(l) : void 0;
    return s(l, d, f);
  }
}
const j1 = {};
function Ss(e, t) {
  const n = j1, i = typeof n.includeImageAlt == "boolean" ? n.includeImageAlt : !0, r = typeof n.includeHtml == "boolean" ? n.includeHtml : !0;
  return cu(e, i, r);
}
function cu(e, t, n) {
  if (z1(e)) {
    if ("value" in e)
      return e.type === "html" && !n ? "" : e.value;
    if (t && "alt" in e && e.alt)
      return e.alt;
    if ("children" in e)
      return ya(e.children, t, n);
  }
  return Array.isArray(e) ? ya(e, t, n) : "";
}
function ya(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; )
    i[r] = cu(e[r], t, n);
  return i.join("");
}
function z1(e) {
  return !!(e && typeof e == "object");
}
function _1(e, t) {
  let n = !1;
  return lu(e, function(i) {
    if ("value" in i && /\r?\n|\r/.test(i.value) || i.type === "break")
      return n = !0, Gt;
  }), !!((!e.depth || e.depth < 3) && Ss(e) && (t.options.setext || n));
}
function U1(e, t, n, i) {
  const r = Math.max(Math.min(6, e.depth || 1), 1), o = n.createTracker(i);
  if (_1(e, n)) {
    const f = n.enter("headingSetext"), d = n.enter("phrasing"), h = n.containerPhrasing(e, {
      ...o.current(),
      before: `
`,
      after: `
`
    });
    return d(), f(), h + `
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
  return /^[\t ]/.test(c) && (c = sn(c.charCodeAt(0)) + c.slice(1)), c = c ? s + " " + c : s, n.options.closeAtx && (c += " " + s), l(), a(), c;
}
uu.peek = W1;
function uu(e) {
  return e.value || "";
}
function W1() {
  return "<";
}
fu.peek = H1;
function fu(e, t, n, i) {
  const r = Ts(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.enter("image");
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
function H1() {
  return "!";
}
du.peek = G1;
function du(e, t, n, i) {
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
  const f = n.stack;
  n.stack = [], s = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = f, o(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function G1() {
  return "!";
}
hu.peek = K1;
function hu(e, t, n) {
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
function K1() {
  return "`";
}
function pu(e, t) {
  const n = Ss(e);
  return !!(!t.options.resourceLink && // If there’s a url…
  e.url && // And there’s a no title…
  !e.title && // And the content of `node` is a single text node…
  e.children && e.children.length === 1 && e.children[0].type === "text" && // And if the url is the same as the content…
  (n === e.url || "mailto:" + n === e.url) && // And that starts w/ a protocol…
  /^[a-z][a-z+.-]+:/i.test(e.url) && // And that doesn’t contain ASCII control codes (character escapes and
  // references don’t work), space, or angle brackets…
  !/[\0- <>\u007F]/.test(e.url));
}
mu.peek = q1;
function mu(e, t, n, i) {
  const r = Ts(n), o = r === '"' ? "Quote" : "Apostrophe", s = n.createTracker(i);
  let a, l;
  if (pu(e, n)) {
    const f = n.stack;
    n.stack = [], a = n.enter("autolink");
    let d = s.move("<");
    return d += s.move(
      n.containerPhrasing(e, {
        before: d,
        after: ">",
        ...s.current()
      })
    ), d += s.move(">"), a(), n.stack = f, d;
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
function q1(e, t, n) {
  return pu(e, n) ? "<" : "[";
}
gu.peek = Y1;
function gu(e, t, n, i) {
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
  const f = n.stack;
  n.stack = [], s = n.enter("reference");
  const d = n.safe(n.associationId(e), {
    before: l,
    after: "]",
    ...a.current()
  });
  return s(), n.stack = f, o(), r === "full" || !c || c !== d ? l += a.move(d + "]") : r === "shortcut" ? l = l.slice(0, -1) : l += a.move("]"), l;
}
function Y1() {
  return "[";
}
function As(e) {
  const t = e.options.bullet || "*";
  if (t !== "*" && t !== "+" && t !== "-")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`"
    );
  return t;
}
function X1(e) {
  const t = As(e), n = e.options.bulletOther;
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
function Q1(e) {
  const t = e.options.bulletOrdered || ".";
  if (t !== "." && t !== ")")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`"
    );
  return t;
}
function yu(e) {
  const t = e.options.rule || "*";
  if (t !== "*" && t !== "-" && t !== "_")
    throw new Error(
      "Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`"
    );
  return t;
}
function Z1(e, t, n, i) {
  const r = n.enter("list"), o = n.bulletCurrent;
  let s = e.ordered ? Q1(n) : As(n);
  const a = e.ordered ? s === "." ? ")" : "." : X1(n);
  let l = t && n.bulletLastUsed ? s === n.bulletLastUsed : !1;
  if (!e.ordered) {
    const f = e.children ? e.children[0] : void 0;
    if (
      // Bullet could be used as a thematic break marker:
      (s === "*" || s === "-") && // Empty first list item:
      f && (!f.children || !f.children[0]) && // Directly in two other list items:
      n.stack[n.stack.length - 1] === "list" && n.stack[n.stack.length - 2] === "listItem" && n.stack[n.stack.length - 3] === "list" && n.stack[n.stack.length - 4] === "listItem" && // That are each the first child.
      n.indexStack[n.indexStack.length - 1] === 0 && n.indexStack[n.indexStack.length - 2] === 0 && n.indexStack[n.indexStack.length - 3] === 0 && (l = !0), yu(n) === s && f
    ) {
      let d = -1;
      for (; ++d < e.children.length; ) {
        const h = e.children[d];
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
function J1(e) {
  const t = e.options.listItemIndent || "one";
  if (t !== "tab" && t !== "one" && t !== "mixed")
    throw new Error(
      "Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`"
    );
  return t;
}
function ey(e, t, n, i) {
  const r = J1(n);
  let o = n.bulletCurrent || As(n);
  t && t.type === "list" && t.ordered && (o = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + o);
  let s = o.length + 1;
  (r === "tab" || r === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (s = Math.ceil(s / 4) * 4);
  const a = n.createTracker(i);
  a.move(o + " ".repeat(s - o.length)), a.shift(s);
  const l = n.enter("listItem"), c = n.indentLines(
    n.containerFlow(e, a.current()),
    f
  );
  return l(), c;
  function f(d, h, m) {
    return h ? (m ? "" : " ".repeat(s)) + d : (m ? o : o + " ".repeat(s - o.length)) + d;
  }
}
function ty(e, t, n, i) {
  const r = n.enter("paragraph"), o = n.enter("phrasing"), s = n.containerPhrasing(e, i);
  return o(), r(), s;
}
const ny = (
  /** @type {(node?: unknown) => node is Exclude<PhrasingContent, Html>} */
  ui([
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
function iy(e, t, n, i) {
  return (e.children.some(function(s) {
    return ny(s);
  }) ? n.containerPhrasing : n.containerFlow).call(n, e, i);
}
function ry(e) {
  const t = e.options.strong || "*";
  if (t !== "*" && t !== "_")
    throw new Error(
      "Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`"
    );
  return t;
}
xu.peek = sy;
function xu(e, t, n, i) {
  const r = ry(n), o = n.enter("strong"), s = n.createTracker(i), a = s.move(r + r);
  let l = s.move(
    n.containerPhrasing(e, {
      after: r,
      before: a,
      ...s.current()
    })
  );
  const c = l.charCodeAt(0), f = Zn(
    i.before.charCodeAt(i.before.length - 1),
    c,
    r
  );
  f.inside && (l = sn(c) + l.slice(1));
  const d = l.charCodeAt(l.length - 1), h = Zn(i.after.charCodeAt(0), d, r);
  h.inside && (l = l.slice(0, -1) + sn(d));
  const m = s.move(r + r);
  return o(), n.attentionEncodeSurroundingInfo = {
    after: h.outside,
    before: f.outside
  }, a + l + m;
}
function sy(e, t, n) {
  return n.options.strong || "*";
}
function oy(e, t, n, i) {
  return n.safe(e.value, i);
}
function ay(e) {
  const t = e.options.ruleRepetition || 3;
  if (t < 3)
    throw new Error(
      "Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more"
    );
  return t;
}
function ly(e, t, n) {
  const i = (yu(n) + (n.options.ruleSpaces ? " " : "")).repeat(ay(n));
  return n.options.ruleSpaces ? i.slice(0, -1) : i;
}
const br = {
  blockquote: M1,
  break: ga,
  code: F1,
  definition: O1,
  emphasis: au,
  hardBreak: ga,
  heading: U1,
  html: uu,
  image: fu,
  imageReference: du,
  inlineCode: hu,
  link: mu,
  linkReference: gu,
  list: Z1,
  listItem: ey,
  paragraph: ty,
  root: iy,
  strong: xu,
  text: oy,
  thematicBreak: ly
};
function cy() {
  return {
    enter: {
      table: uy,
      tableData: xa,
      tableHeader: xa,
      tableRow: dy
    },
    exit: {
      codeText: hy,
      table: fy,
      tableData: Bi,
      tableHeader: Bi,
      tableRow: Bi
    }
  };
}
function uy(e) {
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
function fy(e) {
  this.exit(e), this.data.inTable = void 0;
}
function dy(e) {
  this.enter({ type: "tableRow", children: [], position: void 0 }, e);
}
function Bi(e) {
  this.exit(e);
}
function xa(e) {
  this.enter({ type: "tableCell", children: [], position: void 0 }, e);
}
function hy(e) {
  let t = this.resume();
  this.data.inTable && (t = t.replace(/\\([\\|])/g, py));
  const n = this.stack[this.stack.length - 1];
  n.type, n.value = t, this.exit(e);
}
function py(e, t) {
  return t === "|" ? t : e;
}
function my(e) {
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
    join: [gy],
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
  function s(m, p, g, b) {
    const x = f(m, g, b), k = x[0];
    if (k) {
      let v = m.align ? m.align.length : 0, T = -1;
      if (!v)
        for (; ++T < x.length; )
          x[T].length > v && (v = x[T].length);
      for (; k.length < v; ) k.push("");
    }
    return c(x, m.align);
  }
  function a(m, p, g, b) {
    const x = d(m, g, b), k = c([x]);
    return k.slice(0, k.indexOf(`
`));
  }
  function l(m, p, g, b) {
    const x = g.enter("tableCell"), k = g.enter("phrasing"), v = g.containerPhrasing(m, {
      ...b,
      before: o,
      after: o
    });
    return k(), x(), v;
  }
  function c(m, p) {
    return N1(m, {
      align: p,
      alignDelimiters: i,
      fillRows: !1,
      padding: n,
      stringLength: r
    });
  }
  function f(m, p, g) {
    const { children: b } = m;
    let x = -1;
    const k = [], v = p.enter("table");
    for (; ++x < b.length; )
      k[x] = d(b[x], p, g);
    return v(), k;
  }
  function d(m, p, g) {
    const { children: b } = m;
    let x = -1;
    const k = [], v = p.enter("tableRow");
    for (; ++x < b.length; )
      k[x] = l(b[x], m, p, g);
    return v(), k;
  }
  function h(m, p, g) {
    const b = br.inlineCode(m, p, g);
    if (!g.stack.includes("tableCell")) return b;
    const x = [];
    let k = 0, v = b.indexOf("|");
    for (; v !== -1; ) {
      let T = v;
      for (; T > k && b.charCodeAt(T - 1) === 92; )
        T--;
      x.push(b.slice(k, v)), (v - T) % 2 === 0 && x.push("\\"), k = v, v = b.indexOf("|", v + 1);
    }
    return x.push(b.slice(k)), x.join("");
  }
}
function gy(e, t, n, i) {
  if (e.type === "table" && n.type === "listItem" && n.spread === !1 && (t.type === "definition" || t.type === "heading" && yy(t, i) || t.type === "paragraph" || t.type === "table"))
    return 1;
}
function yy(e, t) {
  let n = !1;
  return lu(e, function(i) {
    if (i.type === "break" || "value" in i && /\r?\n|\r/.test(i.value))
      return n = !0, Gt;
  }), !!((!e.depth || e.depth < 3) && Ss(e) && (t.options.setext || n));
}
function xy() {
  return {
    exit: {
      taskListCheckValueChecked: ba,
      taskListCheckValueUnchecked: ba,
      paragraph: vy
    }
  };
}
function by() {
  return {
    handlers: { paragraph: wy },
    join: [ky]
  };
}
function ba(e) {
  const t = this.stack[this.stack.length - 2];
  t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function vy(e) {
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
function wy(e, t, n, i) {
  if (!t || t.type !== "listItem" || bu(t) !== e)
    return br.paragraph(e, t, n, i);
  const r = "[" + (t.checked ? "x" : " ") + "] ", o = n.createTracker(i);
  o.move(r);
  const s = br.paragraph(
    e.children.length > 0 ? e : { type: "paragraph", children: [{ type: "text", value: " " }] },
    t,
    n,
    { ...i, ...o.current() }
  );
  return r + s;
}
function ky(e, t, n) {
  if (!(e.type === "definition" && n.type === "listItem"))
    return;
  const i = bu(n);
  if (i && n.children.indexOf(e) < n.children.indexOf(i))
    return 0;
}
function bu(e) {
  if (typeof e.checked == "boolean")
    for (const t of e.children) {
      if (t.type === "paragraph")
        return t;
      if (t.type !== "definition")
        return;
    }
}
function Ty() {
  return [
    G0(),
    g1(),
    v1(),
    cy(),
    xy()
  ];
}
function Sy(e) {
  return {
    extensions: [
      K0(),
      y1(e),
      w1(),
      my(e),
      by()
    ]
  };
}
function On(e, t, n, i) {
  const r = e.length;
  let o = 0, s;
  if (t < 0 ? t = -t > r ? 0 : r + t : t = t > r ? r : t, n = n > 0 ? n : 0, i.length < 1e4)
    s = Array.from(i), s.unshift(t, n), e.splice(...s);
  else
    for (n && e.splice(t, n); o < i.length; )
      s = i.slice(o, o + 1e4), s.unshift(t, 0), e.splice(...s), o += 1e4, t += 1e4;
}
const va = {}.hasOwnProperty;
function Ay(e) {
  const t = {};
  let n = -1;
  for (; ++n < e.length; )
    Cy(t, e[n]);
  return t;
}
function Cy(e, t) {
  let n;
  for (n in t) {
    const r = (va.call(e, n) ? e[n] : void 0) || (e[n] = {}), o = t[n];
    let s;
    if (o)
      for (s in o) {
        va.call(r, s) || (r[s] = []);
        const a = o[s];
        Ny(
          // @ts-expect-error Looks like a list.
          r[s],
          Array.isArray(a) ? a : a ? [a] : []
        );
      }
  }
}
function Ny(e, t) {
  let n = -1;
  const i = [];
  for (; ++n < t.length; )
    (t[n].add === "after" ? e : i).push(t[n]);
  On(e, 0, 0, i);
}
const Py = {
  tokenize: Vy,
  partial: !0
}, vu = {
  tokenize: Fy,
  partial: !0
}, wu = {
  tokenize: Iy,
  partial: !0
}, ku = {
  tokenize: Oy,
  partial: !0
}, My = {
  tokenize: By,
  partial: !0
}, Tu = {
  name: "wwwAutolink",
  tokenize: Ry,
  previous: Au
}, Su = {
  name: "protocolAutolink",
  tokenize: Ly,
  previous: Cu
}, qe = {
  name: "emailAutolink",
  tokenize: Dy,
  previous: Nu
}, Oe = {};
function Ey() {
  return {
    text: Oe
  };
}
let it = 48;
for (; it < 123; )
  Oe[it] = qe, it++, it === 58 ? it = 65 : it === 91 && (it = 97);
Oe[43] = qe;
Oe[45] = qe;
Oe[46] = qe;
Oe[95] = qe;
Oe[72] = [qe, Su];
Oe[104] = [qe, Su];
Oe[87] = [qe, Tu];
Oe[119] = [qe, Tu];
function Dy(e, t, n) {
  const i = this;
  let r, o;
  return s;
  function s(d) {
    return !vr(d) || !Nu.call(i, i.previous) || Cs(i.events) ? n(d) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), a(d));
  }
  function a(d) {
    return vr(d) ? (e.consume(d), a) : d === 64 ? (e.consume(d), l) : n(d);
  }
  function l(d) {
    return d === 46 ? e.check(My, f, c)(d) : d === 45 || d === 95 || ws(d) ? (o = !0, e.consume(d), l) : f(d);
  }
  function c(d) {
    return e.consume(d), r = !0, l;
  }
  function f(d) {
    return o && r && rn(i.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(d)) : n(d);
  }
}
function Ry(e, t, n) {
  const i = this;
  return r;
  function r(s) {
    return s !== 87 && s !== 119 || !Au.call(i, i.previous) || Cs(i.events) ? n(s) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(Py, e.attempt(vu, e.attempt(wu, o), n), n)(s));
  }
  function o(s) {
    return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(s);
  }
}
function Ly(e, t, n) {
  const i = this;
  let r = "", o = !1;
  return s;
  function s(d) {
    return (d === 72 || d === 104) && Cu.call(i, i.previous) && !Cs(i.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), r += String.fromCodePoint(d), e.consume(d), a) : n(d);
  }
  function a(d) {
    if (rn(d) && r.length < 5)
      return r += String.fromCodePoint(d), e.consume(d), a;
    if (d === 58) {
      const h = r.toLowerCase();
      if (h === "http" || h === "https")
        return e.consume(d), l;
    }
    return n(d);
  }
  function l(d) {
    return d === 47 ? (e.consume(d), o ? c : (o = !0, l)) : n(d);
  }
  function c(d) {
    return d === null || V0(d) || ke(d) || dt(d) || pn(d) ? n(d) : e.attempt(vu, e.attempt(wu, f), n)(d);
  }
  function f(d) {
    return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(d);
  }
}
function Vy(e, t, n) {
  let i = 0;
  return r;
  function r(s) {
    return (s === 87 || s === 119) && i < 3 ? (i++, e.consume(s), r) : s === 46 && i === 3 ? (e.consume(s), o) : n(s);
  }
  function o(s) {
    return s === null ? n(s) : t(s);
  }
}
function Fy(e, t, n) {
  let i, r, o;
  return s;
  function s(c) {
    return c === 46 || c === 95 ? e.check(ku, l, a)(c) : c === null || ke(c) || dt(c) || c !== 45 && pn(c) ? l(c) : (o = !0, e.consume(c), s);
  }
  function a(c) {
    return c === 95 ? i = !0 : (r = i, i = void 0), e.consume(c), s;
  }
  function l(c) {
    return r || i || !o ? n(c) : t(c);
  }
}
function Iy(e, t) {
  let n = 0, i = 0;
  return r;
  function r(s) {
    return s === 40 ? (n++, e.consume(s), r) : s === 41 && i < n ? o(s) : s === 33 || s === 34 || s === 38 || s === 39 || s === 41 || s === 42 || s === 44 || s === 46 || s === 58 || s === 59 || s === 60 || s === 63 || s === 93 || s === 95 || s === 126 ? e.check(ku, t, o)(s) : s === null || ke(s) || dt(s) ? t(s) : (e.consume(s), r);
  }
  function o(s) {
    return s === 41 && i++, e.consume(s), r;
  }
}
function Oy(e, t, n) {
  return i;
  function i(a) {
    return a === 33 || a === 34 || a === 39 || a === 41 || a === 42 || a === 44 || a === 46 || a === 58 || a === 59 || a === 63 || a === 95 || a === 126 ? (e.consume(a), i) : a === 38 ? (e.consume(a), o) : a === 93 ? (e.consume(a), r) : (
      // `<` is an end.
      a === 60 || // So is whitespace.
      a === null || ke(a) || dt(a) ? t(a) : n(a)
    );
  }
  function r(a) {
    return a === null || a === 40 || a === 91 || ke(a) || dt(a) ? t(a) : i(a);
  }
  function o(a) {
    return rn(a) ? s(a) : n(a);
  }
  function s(a) {
    return a === 59 ? (e.consume(a), i) : rn(a) ? (e.consume(a), s) : n(a);
  }
}
function By(e, t, n) {
  return i;
  function i(o) {
    return e.consume(o), r;
  }
  function r(o) {
    return ws(o) ? n(o) : t(o);
  }
}
function Au(e) {
  return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || ke(e);
}
function Cu(e) {
  return !rn(e);
}
function Nu(e) {
  return !(e === 47 || vr(e));
}
function vr(e) {
  return e === 43 || e === 45 || e === 46 || e === 95 || ws(e);
}
function Cs(e) {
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
function $y(e, t, n) {
  const i = [];
  let r = -1;
  for (; ++r < e.length; ) {
    const o = e[r].resolveAll;
    o && !i.includes(o) && (t = o(t, n), i.push(o));
  }
  return t;
}
function ze(e, t, n, i) {
  const r = i ? i - 1 : Number.POSITIVE_INFINITY;
  let o = 0;
  return s;
  function s(l) {
    return je(l) ? (e.enter(n), a(l)) : t(l);
  }
  function a(l) {
    return je(l) && o++ < r ? (e.consume(l), a) : (e.exit(n), t(l));
  }
}
const jy = {
  partial: !0,
  tokenize: zy
};
function zy(e, t, n) {
  return i;
  function i(o) {
    return je(o) ? ze(e, r, "linePrefix")(o) : r(o);
  }
  function r(o) {
    return o === null || Tt(o) ? t(o) : n(o);
  }
}
const _y = {
  tokenize: Xy,
  partial: !0
};
function Uy() {
  return {
    document: {
      91: {
        name: "gfmFootnoteDefinition",
        tokenize: Ky,
        continuation: {
          tokenize: qy
        },
        exit: Yy
      }
    },
    text: {
      91: {
        name: "gfmFootnoteCall",
        tokenize: Gy
      },
      93: {
        name: "gfmPotentialFootnoteCall",
        add: "after",
        tokenize: Wy,
        resolveTo: Hy
      }
    }
  };
}
function Wy(e, t, n) {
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
    const c = mn(i.sliceSerialize({
      start: s.end,
      end: i.now()
    }));
    return c.codePointAt(0) !== 94 || !o.includes(c.slice(1)) ? n(l) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(l), e.exit("gfmFootnoteCallLabelMarker"), t(l));
  }
}
function Hy(e, t) {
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
function Gy(e, t, n) {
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
      d === null || d === 91 || ke(d)
    )
      return n(d);
    if (d === 93) {
      e.exit("chunkString");
      const h = e.exit("gfmFootnoteCallString");
      return r.includes(mn(i.sliceSerialize(h))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(d), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(d);
    }
    return ke(d) || (s = !0), o++, e.consume(d), d === 92 ? f : c;
  }
  function f(d) {
    return d === 91 || d === 92 || d === 93 ? (e.consume(d), o++, c) : c(d);
  }
}
function Ky(e, t, n) {
  const i = this, r = i.parser.gfmFootnotes || (i.parser.gfmFootnotes = []);
  let o, s = 0, a;
  return l;
  function l(p) {
    return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
  }
  function c(p) {
    return p === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", f) : n(p);
  }
  function f(p) {
    if (
      // Too long.
      s > 999 || // Closing brace with nothing.
      p === 93 && !a || // Space or tab is not supported by GFM for some reason.
      // `\n` and `[` not being supported makes sense.
      p === null || p === 91 || ke(p)
    )
      return n(p);
    if (p === 93) {
      e.exit("chunkString");
      const g = e.exit("gfmFootnoteDefinitionLabelString");
      return o = mn(i.sliceSerialize(g)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(p), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), h;
    }
    return ke(p) || (a = !0), s++, e.consume(p), p === 92 ? d : f;
  }
  function d(p) {
    return p === 91 || p === 92 || p === 93 ? (e.consume(p), s++, f) : f(p);
  }
  function h(p) {
    return p === 58 ? (e.enter("definitionMarker"), e.consume(p), e.exit("definitionMarker"), r.includes(o) || r.push(o), ze(e, m, "gfmFootnoteDefinitionWhitespace")) : n(p);
  }
  function m(p) {
    return t(p);
  }
}
function qy(e, t, n) {
  return e.check(jy, t, e.attempt(_y, t, n));
}
function Yy(e) {
  e.exit("gfmFootnoteDefinition");
}
function Xy(e, t, n) {
  const i = this;
  return ze(e, r, "gfmFootnoteDefinitionIndent", 5);
  function r(o) {
    const s = i.events[i.events.length - 1];
    return s && s[1].type === "gfmFootnoteDefinitionIndent" && s[2].sliceSerialize(s[1], !0).length === 4 ? t(o) : n(o);
  }
}
function Qy(e) {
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
            const f = {
              type: "strikethrough",
              start: Object.assign({}, s[c][1].start),
              end: Object.assign({}, s[l][1].end)
            }, d = {
              type: "strikethroughText",
              start: Object.assign({}, s[c][1].end),
              end: Object.assign({}, s[l][1].start)
            }, h = [["enter", f, a], ["enter", s[c][1], a], ["exit", s[c][1], a], ["enter", d, a]], m = a.parser.constructs.insideSpan.null;
            m && On(h, h.length, 0, $y(m, s.slice(c + 1, l), a)), On(h, h.length, 0, [["exit", d, a], ["enter", s[l][1], a], ["exit", s[l][1], a], ["exit", f, a]]), On(s, c - 1, l - c + 3, h), l = c + h.length - 2;
            break;
          }
      }
    for (l = -1; ++l < s.length; )
      s[l][1].type === "strikethroughSequenceTemporary" && (s[l][1].type = "data");
    return s;
  }
  function o(s, a, l) {
    const c = this.previous, f = this.events;
    let d = 0;
    return h;
    function h(p) {
      return c === 126 && f[f.length - 1][1].type !== "characterEscape" ? l(p) : (s.enter("strikethroughSequenceTemporary"), m(p));
    }
    function m(p) {
      const g = Qn(c);
      if (p === 126)
        return d > 1 ? l(p) : (s.consume(p), d++, m);
      if (d < 2 && !n) return l(p);
      const b = s.exit("strikethroughSequenceTemporary"), x = Qn(p);
      return b._open = !x || x === 2 && !!g, b._close = !g || g === 2 && !!x, a(p);
    }
  }
}
class Zy {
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
    Jy(this, t, n, i);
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
function Jy(e, t, n, i) {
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
function ex(e, t) {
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
function tx() {
  return {
    flow: {
      null: {
        name: "table",
        tokenize: nx,
        resolveAll: ix
      }
    }
  };
}
function nx(e, t, n) {
  const i = this;
  let r = 0, o = 0, s;
  return a;
  function a(w) {
    let j = i.events.length - 1;
    for (; j > -1; ) {
      const {
        type: U
      } = i.events[j][1];
      if (U === "lineEnding" || // Note: markdown-rs uses `whitespace` instead of `linePrefix`
      U === "linePrefix")
        j--;
      else
        break;
    }
    const A = j > -1 ? i.events[j][1].type : null, I = A === "tableHead" || A === "tableRow" ? C : l;
    return I === C && i.parser.lazy[i.now().line] ? n(w) : I(w);
  }
  function l(w) {
    return e.enter("tableHead"), e.enter("tableRow"), c(w);
  }
  function c(w) {
    return w === 124 || (s = !0, o += 1), f(w);
  }
  function f(w) {
    return w === null ? n(w) : Tt(w) ? o > 1 ? (o = 0, i.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(w), e.exit("lineEnding"), m) : n(w) : je(w) ? ze(e, f, "whitespace")(w) : (o += 1, s && (s = !1, r += 1), w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), s = !0, f) : (e.enter("data"), d(w)));
  }
  function d(w) {
    return w === null || w === 124 || ke(w) ? (e.exit("data"), f(w)) : (e.consume(w), w === 92 ? h : d);
  }
  function h(w) {
    return w === 92 || w === 124 ? (e.consume(w), d) : d(w);
  }
  function m(w) {
    return i.interrupt = !1, i.parser.lazy[i.now().line] ? n(w) : (e.enter("tableDelimiterRow"), s = !1, je(w) ? ze(e, p, "linePrefix", i.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(w) : p(w));
  }
  function p(w) {
    return w === 45 || w === 58 ? b(w) : w === 124 ? (s = !0, e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), g) : E(w);
  }
  function g(w) {
    return je(w) ? ze(e, b, "whitespace")(w) : b(w);
  }
  function b(w) {
    return w === 58 ? (o += 1, s = !0, e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), x) : w === 45 ? (o += 1, x(w)) : w === null || Tt(w) ? T(w) : E(w);
  }
  function x(w) {
    return w === 45 ? (e.enter("tableDelimiterFiller"), k(w)) : E(w);
  }
  function k(w) {
    return w === 45 ? (e.consume(w), k) : w === 58 ? (s = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(w), e.exit("tableDelimiterMarker"), v) : (e.exit("tableDelimiterFiller"), v(w));
  }
  function v(w) {
    return je(w) ? ze(e, T, "whitespace")(w) : T(w);
  }
  function T(w) {
    return w === 124 ? p(w) : w === null || Tt(w) ? !s || r !== o ? E(w) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(w)) : E(w);
  }
  function E(w) {
    return n(w);
  }
  function C(w) {
    return e.enter("tableRow"), S(w);
  }
  function S(w) {
    return w === 124 ? (e.enter("tableCellDivider"), e.consume(w), e.exit("tableCellDivider"), S) : w === null || Tt(w) ? (e.exit("tableRow"), t(w)) : je(w) ? ze(e, S, "whitespace")(w) : (e.enter("data"), N(w));
  }
  function N(w) {
    return w === null || w === 124 || ke(w) ? (e.exit("data"), S(w)) : (e.consume(w), w === 92 ? M : N);
  }
  function M(w) {
    return w === 92 || w === 124 ? (e.consume(w), N) : N(w);
  }
}
function ix(e, t) {
  let n = -1, i = !0, r = 0, o = [0, 0, 0, 0], s = [0, 0, 0, 0], a = !1, l = 0, c, f, d;
  const h = new Zy();
  for (; ++n < e.length; ) {
    const m = e[n], p = m[1];
    m[0] === "enter" ? p.type === "tableHead" ? (a = !1, l !== 0 && (wa(h, t, l, c, f), f = void 0, l = 0), c = {
      type: "table",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", c, t]])) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (i = !0, d = void 0, o = [0, 0, 0, 0], s = [0, n + 1, 0, 0], a && (a = !1, f = {
      type: "tableBody",
      start: Object.assign({}, p.start),
      // Note: correct end is set later.
      end: Object.assign({}, p.end)
    }, h.add(n, 0, [["enter", f, t]])), r = p.type === "tableDelimiterRow" ? 2 : f ? 3 : 1) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") ? (i = !1, s[2] === 0 && (o[1] !== 0 && (s[0] = s[1], d = Tn(h, t, o, r, void 0, d), o = [0, 0, 0, 0]), s[2] = n)) : p.type === "tableCellDivider" && (i ? i = !1 : (o[1] !== 0 && (s[0] = s[1], d = Tn(h, t, o, r, void 0, d)), o = s, s = [o[1], n, 0, 0])) : p.type === "tableHead" ? (a = !0, l = n) : p.type === "tableRow" || p.type === "tableDelimiterRow" ? (l = n, o[1] !== 0 ? (s[0] = s[1], d = Tn(h, t, o, r, n, d)) : s[1] !== 0 && (d = Tn(h, t, s, r, n, d)), r = 0) : r && (p.type === "data" || p.type === "tableDelimiterMarker" || p.type === "tableDelimiterFiller") && (s[3] = n);
  }
  for (l !== 0 && wa(h, t, l, c, f), h.consume(t.events), n = -1; ++n < t.events.length; ) {
    const m = t.events[n];
    m[0] === "enter" && m[1].type === "table" && (m[1]._align = ex(t.events, n));
  }
  return e;
}
function Tn(e, t, n, i, r, o) {
  const s = i === 1 ? "tableHeader" : i === 2 ? "tableDelimiter" : "tableData", a = "tableContent";
  n[0] !== 0 && (o.end = Object.assign({}, yt(t.events, n[0])), e.add(n[0], 0, [["exit", o, t]]));
  const l = yt(t.events, n[1]);
  if (o = {
    type: s,
    start: Object.assign({}, l),
    // Note: correct end is set later.
    end: Object.assign({}, l)
  }, e.add(n[1], 0, [["enter", o, t]]), n[2] !== 0) {
    const c = yt(t.events, n[2]), f = yt(t.events, n[3]), d = {
      type: a,
      start: Object.assign({}, c),
      end: Object.assign({}, f)
    };
    if (e.add(n[2], 0, [["enter", d, t]]), i !== 2) {
      const h = t.events[n[2]], m = t.events[n[3]];
      if (h[1].end = Object.assign({}, m[1].end), h[1].type = "chunkText", h[1].contentType = "text", n[3] > n[2] + 1) {
        const p = n[2] + 1, g = n[3] - n[2] - 1;
        e.add(p, g, []);
      }
    }
    e.add(n[3] + 1, 0, [["exit", d, t]]);
  }
  return r !== void 0 && (o.end = Object.assign({}, yt(t.events, r)), e.add(r, 0, [["exit", o, t]]), o = void 0), o;
}
function wa(e, t, n, i, r) {
  const o = [], s = yt(t.events, n);
  r && (r.end = Object.assign({}, s), o.push(["exit", r, t])), i.end = Object.assign({}, s), o.push(["exit", i, t]), e.add(n + 1, 0, o);
}
function yt(e, t) {
  const n = e[t], i = n[0] === "enter" ? "start" : "end";
  return n[1][i];
}
const rx = {
  name: "tasklistCheck",
  tokenize: ox
};
function sx() {
  return {
    text: {
      91: rx
    }
  };
}
function ox(e, t, n) {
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
    return ke(l) ? (e.enter("taskListCheckValueUnchecked"), e.consume(l), e.exit("taskListCheckValueUnchecked"), s) : l === 88 || l === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(l), e.exit("taskListCheckValueChecked"), s) : n(l);
  }
  function s(l) {
    return l === 93 ? (e.enter("taskListCheckMarker"), e.consume(l), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), a) : n(l);
  }
  function a(l) {
    return Tt(l) ? t(l) : je(l) ? e.check({
      tokenize: ax
    }, t, n)(l) : n(l);
  }
}
function ax(e, t, n) {
  return ze(e, i, "whitespace");
  function i(r) {
    return r === null ? n(r) : t(r);
  }
}
function lx(e) {
  return Ay([
    Ey(),
    Uy(),
    Qy(e),
    tx(),
    sx()
  ]);
}
const cx = {};
function ux(e) {
  const t = (
    /** @type {Processor<Root>} */
    this
  ), n = e || cx, i = t.data(), r = i.micromarkExtensions || (i.micromarkExtensions = []), o = i.fromMarkdownExtensions || (i.fromMarkdownExtensions = []), s = i.toMarkdownExtensions || (i.toMarkdownExtensions = []);
  r.push(lx(n)), o.push(Ty()), s.push(Sy(n));
}
const fx = ["img"], dx = {
  p: ({ node: e, ...t }) => /* @__PURE__ */ u("p", { className: "text-pretty [&:not(:first-child)]:mt-2", ...t }),
  ol: ({ node: e, ...t }) => /* @__PURE__ */ u("ol", { className: "mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink", ...t }),
  ul: ({ node: e, ...t }) => /* @__PURE__ */ u("ul", { className: "mt-2 list-disc space-y-2 pl-7 marker:text-faint", ...t }),
  strong: ({ node: e, ...t }) => /* @__PURE__ */ u("strong", { className: "font-semibold text-ink", ...t }),
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: e, ...t }) => /* @__PURE__ */ u("pre", { className: "mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]", ...t }),
  code: ({ node: e, className: t, ...n }) => /* @__PURE__ */ u("code", { className: R("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", t), ...n }),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: e, ...t }) => /* @__PURE__ */ u("div", { className: "mt-2 overflow-x-auto", children: /* @__PURE__ */ u("table", { className: "w-full border-collapse text-left text-[12.5px] leading-[18px]", ...t }) }),
  th: ({ node: e, ...t }) => /* @__PURE__ */ u("th", { className: "border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0", ...t }),
  td: ({ node: e, ...t }) => /* @__PURE__ */ u("td", { className: "border-b border-line px-2 py-1.5 align-top first:pl-0", ...t }),
  a: ({ node: e, ...t }) => /* @__PURE__ */ u("a", { className: "underline decoration-1 underline-offset-[3px] hover:text-accent-ink", target: "_blank", rel: "noreferrer", ...t })
}, hx = [ux];
function Zv({ content: e, streaming: t = !1 }) {
  return /* @__PURE__ */ u("div", { className: R(t && "md-streaming"), children: /* @__PURE__ */ u(
    cf,
    {
      skipHtml: !0,
      remarkPlugins: hx,
      disallowedElements: fx,
      components: dx,
      children: e
    }
  ) });
}
const px = {
  standard: "Published",
  measured: "You measured",
  asked: "You told us",
  doctrine: "Rule of thumb"
};
function mx(e) {
  if (e.source) return e.source;
  const t = e.how.toLowerCase();
  return /\b(caliper|measured|ruler|tape)\b/.test(t) ? "measured" : /\b(user|stated|asked|said|told)\b/.test(t) ? "asked" : /\b(standard|spec|published|listing|datasheet|nominal)\b/.test(t) ? "standard" : "doctrine";
}
function ka({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption shrink-0 text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function Jv({ spec: e }) {
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ u("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
      /* @__PURE__ */ u($, { name: "lock" }),
      "The plan"
    ] }) }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 px-3 pt-[11px] pb-3", children: [
      /* @__PURE__ */ u("p", { className: "text-[13px] leading-[19px] text-pretty text-ink-soft", children: e.summary }),
      /* @__PURE__ */ u("dl", { className: "flex flex-col gap-[5px]", children: e.dimensions.map((t) => {
        const n = mx(t);
        return /* @__PURE__ */ y(
          "div",
          {
            className: "flex items-baseline gap-2",
            title: t.provisional ? `${t.how} · a best guess until it is measured` : t.how,
            children: [
              /* @__PURE__ */ u("dt", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: $e(t.name) }),
              /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
                t.provisional ? "~" : "",
                t.value_mm,
                " mm"
              ] }),
              /* @__PURE__ */ u("dd", { className: n === "measured" ? "mono-caption w-24 shrink-0 text-right text-accent-ink [letter-spacing:0.06em]" : "mono-caption w-24 shrink-0 text-right text-muted [letter-spacing:0.06em]", children: px[n] })
            ]
          },
          t.name
        );
      }) }),
      e.acceptance.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ka, { children: "Done when" }),
        /* @__PURE__ */ u("ul", { className: "flex list-disc flex-col gap-1 pl-4 marker:text-faint", role: "list", children: e.acceptance.map((t, n) => /* @__PURE__ */ u("li", { className: "text-xs leading-4 text-pretty text-ink-soft", children: t.criterion }, n)) })
      ] }) : null,
      e.params.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
        /* @__PURE__ */ u(ka, { children: `${e.params.length} slider${e.params.length === 1 ? "" : "s"} to adjust` }),
        /* @__PURE__ */ u("ul", { className: "flex flex-wrap gap-1", role: "list", children: e.params.map((t) => /* @__PURE__ */ u("li", { className: "rounded-control bg-raised px-1.5 py-0.5 text-xs leading-4 text-ink-soft", title: t.description, children: $e(t.name) }, t.name)) })
      ] }) : null
    ] })
  ] });
}
function gx(e) {
  return e.previous_value_mm != null && e.previous_value_mm !== e.value_mm;
}
function e2({
  measurement: e,
  staleParts: t,
  onAccept: n,
  onEdit: i,
  onRebuild: r,
  rebuilding: o
}) {
  const s = e.stale_parts ?? [], a = t ? s.filter((f) => t.includes(f)) : s, l = gx(e), c = e.provisional && n;
  return /* @__PURE__ */ y("div", { className: "flex flex-col overflow-hidden rounded-[6px] border border-line", children: [
    /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft bg-raised px-3", children: [
      /* @__PURE__ */ y("span", { className: "mono-label flex items-center gap-2 text-ink", children: [
        /* @__PURE__ */ u($, { name: "ruler" }),
        l ? "Measurement changed" : "Measurement recorded"
      ] }),
      e.provisional ? /* @__PURE__ */ u("span", { className: "mono-caption text-warn [letter-spacing:0.1em]", children: "Provisional" }) : null
    ] }),
    /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-3 pt-[9px] pb-2.5", children: [
      /* @__PURE__ */ y("div", { className: "flex items-baseline gap-2", children: [
        /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate text-xs leading-4 text-ink-soft", children: $e(e.name) }),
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
        /* @__PURE__ */ u("span", { className: "mono-caption min-w-0 flex-1 truncate text-warn [letter-spacing:0.08em]", children: a.length === 1 ? `${a[0]} is stale` : `${a.length} parts stale · ${a.join(", ")}` }),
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
const yx = {
  accent: "bg-accent text-white hover:bg-accent-hover",
  ink: "bg-ink text-ground hover:bg-ink-soft",
  outline: "border border-line bg-ground text-ink-soft hover:border-panel-edge hover:text-ink",
  ghost: "text-muted hover:bg-raised hover:text-ink",
  danger: "bg-fail text-white hover:bg-fail/90"
}, xx = {
  sm: "h-7 px-3",
  md: "h-9 px-3",
  lg: "h-10 px-4"
}, we = Nr(function({ variant: t = "outline", size: n = "sm", icon: i, trailingIcon: r, className: o, children: s, type: a = "button", ...l }, c) {
  return /* @__PURE__ */ y(
    "button",
    {
      ref: c,
      type: a,
      className: R(
        "chrome btn-label inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        yx[t],
        xx[n],
        i && "pl-2.5",
        r && "pr-2.5",
        o
      ),
      ...l,
      children: [
        i ? /* @__PURE__ */ u($, { name: i }) : null,
        s,
        r ? /* @__PURE__ */ u($, { name: r }) : null
      ]
    }
  );
});
function Ns({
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
      className: R(
        "chrome relative inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-40",
        n ? "bg-accent-wash text-accent-ink" : "text-ink-soft hover:bg-raised hover:text-ink",
        i
      ),
      ...r,
      children: [
        /* @__PURE__ */ u($, { name: e }),
        /* @__PURE__ */ u("span", { className: "absolute top-1/2 left-1/2 size-[max(100%,3rem)] -translate-1/2 pointer-fine:hidden", "aria-hidden": "true" })
      ]
    }
  );
}
const bx = ee.out;
function Ta({
  options: e,
  label: t,
  value: n,
  onValueChange: i,
  className: r
}) {
  const o = Ne(), s = ie(), a = D([]), [l, c] = F(null), f = e.findIndex((g) => g.value === n), d = f < 0 && n ? 0 : f, h = l ?? Math.max(d, 0), m = (g) => {
    const b = (g + e.length) % e.length;
    a.current[b]?.focus();
  }, p = (g) => {
    g !== n && (Qe("toggle"), i(g));
  };
  return /* @__PURE__ */ u(
    "div",
    {
      role: "radiogroup",
      "aria-label": t,
      onBlur: (g) => {
        g.currentTarget.contains(g.relatedTarget) || c(null);
      },
      className: R(
        "chrome grid auto-cols-fr grid-flow-col gap-px rounded-[3px] border border-line bg-raised p-[2px]",
        r
      ),
      children: e.map((g, b) => /* @__PURE__ */ y(
        "button",
        {
          ref: (x) => {
            a.current[b] = x;
          },
          type: "button",
          role: "radio",
          "aria-checked": b === d,
          tabIndex: b === h ? 0 : -1,
          onFocus: () => c(b),
          onClick: () => p(g.value),
          onKeyDown: (x) => {
            if (x.key === "ArrowRight" || x.key === "ArrowDown") m(b + 1);
            else if (x.key === "ArrowLeft" || x.key === "ArrowUp") m(b - 1);
            else if (x.key === "Home") m(0);
            else if (x.key === "End") m(e.length - 1);
            else if (x.key === "Enter" || x.key === " ") p(g.value);
            else return;
            x.preventDefault();
          },
          className: R(
            "mono-label relative flex h-6 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
            b === d ? "text-ink" : "text-muted hover:text-ink-soft"
          ),
          children: [
            b === d ? /* @__PURE__ */ u(
              B.span,
              {
                layoutId: o,
                "aria-hidden": !0,
                transition: { duration: s ? 0 : _.settle, ease: bx },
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
const vx = [
  { value: "mm", label: "mm" },
  { value: "in", label: "in" }
], wx = [
  { value: "calipers", label: "Calipers" },
  { value: "ruler", label: "Ruler" },
  { value: "lookup", label: "Looked up" }
];
function t2(e) {
  const t = e.flatMap((n) => n.payload?.type === "ask" ? [{ ...n.payload.ask, id: n.id }] : []);
  return t.some((n) => n.state === "open") ? t.filter((n) => n.state === "open" || n.state !== "dropped" && !n.told) : [];
}
function n2({
  asks: e,
  onAnswer: t,
  onPhoto: n,
  wait: i
}) {
  const [r, o] = F(""), [s, a] = F(null), [l, c] = F(""), [f, d] = F(null), [h, m] = F(null), p = e.filter((C) => C.state !== "open"), g = e.find((C) => C.state === "open"), [b, x] = F(g?.id);
  if (g && b !== g.id && (x(g.id), o(""), d(null)), !g) return null;
  const k = s ?? g.unit, v = h === g.id || !!i, T = async (C) => {
    if (!(!t || v)) {
      m(g.id), d(null);
      try {
        await t(g, C);
      } catch (S) {
        d(S instanceof Error ? S.message : String(S));
      } finally {
        m(null);
      }
    }
  }, E = (C) => {
    C.preventDefault(), r.trim() && T({ size: r.trim(), unit: k, how: l || void 0 });
  };
  return /* @__PURE__ */ y("section", { "aria-label": `Size needed: ${$e(g.name)}`, className: "flex flex-col gap-3", children: [
    p.length > 0 ? /* @__PURE__ */ u("dl", { className: "flex flex-col gap-1.5", children: p.map((C) => /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ u("dt", { className: "min-w-0 truncate text-xs leading-4 text-muted", children: $e(C.name) }),
      /* @__PURE__ */ y("dd", { className: "mono-value text-ink", children: [
        C.state === "guessed" ? "~" : "",
        C.value_mm,
        " mm"
      ] })
    ] }, C.id)) }) : null,
    /* @__PURE__ */ y("form", { onSubmit: E, className: "flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground", children: [
      /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between gap-2 border-b border-line-soft bg-raised px-3", children: [
        /* @__PURE__ */ u("span", { className: "mono-label truncate text-ink", children: $e(g.name) }),
        /* @__PURE__ */ y("span", { className: "flex shrink-0 items-center gap-2.5", children: [
          e.length > 1 ? /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
            p.length + 1,
            " of ",
            e.length
          ] }) : null,
          t ? /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              "aria-label": `Skip ${$e(g.name)}`,
              disabled: v,
              onClick: () => {
                T({ skip: !0 });
              },
              className: "mono-caption rounded-[2px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50",
              children: "Skip"
            }
          ) : null
        ] })
      ] }),
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 p-3", children: [
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: g.measure }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: g.why })
        ] }),
        t ? /* @__PURE__ */ y(W, { children: [
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ y("div", { className: "flex items-stretch gap-2", children: [
              /* @__PURE__ */ u(
                "input",
                {
                  "aria-label": `${$e(g.name)} in ${k === "in" ? "inches" : "millimeters"}`,
                  "aria-invalid": f ? !0 : void 0,
                  "aria-describedby": f ? `${g.id}-problem` : void 0,
                  inputMode: "decimal",
                  autoComplete: "off",
                  placeholder: k === "in" ? "5/16" : "0",
                  maxLength: 40,
                  value: r,
                  onChange: (C) => {
                    o(C.target.value), d(null);
                  },
                  className: R(
                    "h-9 min-w-0 flex-1 rounded-[3px] border bg-ground px-2.5 font-mono text-[14px] text-ink placeholder:text-faint focus:outline-none",
                    f ? "border-fail" : "border-panel-edge focus:border-accent"
                  )
                }
              ),
              /* @__PURE__ */ u(Ta, { label: "Unit", options: vx, value: k, onValueChange: a, className: "h-9 [&>button]:h-auto" })
            ] }),
            f ? /* @__PURE__ */ u("p", { id: `${g.id}-problem`, role: "alert", className: "text-xs leading-[17px] text-fail", children: f }) : null
          ] }),
          /* @__PURE__ */ u(Ta, { label: "Measured with", options: wx, value: l, onValueChange: c }),
          /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5", children: [
            /* @__PURE__ */ u(we, { type: "submit", variant: "accent", size: "md", disabled: v || !r.trim(), children: "Use this size" }),
            /* @__PURE__ */ y("div", { className: "flex flex-wrap gap-1.5", children: [
              /* @__PURE__ */ y(we, { className: "grow whitespace-nowrap", disabled: v, onClick: () => {
                T({ guess: !0 });
              }, children: [
                "I don't know, use ",
                g.guess_mm,
                " mm"
              ] }),
              n ? /* @__PURE__ */ u(we, { className: "grow whitespace-nowrap", disabled: v, onClick: () => n(g), children: "Send a photo" }) : null
            ] }),
            i ? /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: i }) : null
          ] })
        ] }) : /* @__PURE__ */ u("p", { className: "text-xs leading-[17px] text-muted", children: "Tell your agent the size, and it goes on from there." })
      ] })
    ] }, g.id)
  ] });
}
const be = {
  stage: 15069435,
  part: 16732720,
  // Scenery stays neutral, and its albedo is pre-darkened because the key is bright enough
  // to clip the part's red: 0x78818d lit from above reads as the grey-blue token, 0xaab6c6.
  context: 7897485,
  // Text is the second filament. Off-white, pre-darkened like the rest so the key does
  // not clip it to paper, with a grey outline because the red one reads as a smudge.
  text: 14278116,
  textEdge: 9147814,
  edge: 10691593,
  gridMinor: 13623537,
  gridMajor: 12374760,
  gridBorder: 10467021,
  accent: 16732720,
  fail: 13570600,
  warn: 14714624,
  // Amber and violet are lit by the same key, so both are pre-darkened the same way.
  ghost: 8608554,
  cap: 7169436,
  // Every other piece of a part cut to fit the bed: the accent's darker neighbour, so the
  // cuts read without any piece looking like a second filament.
  pieceAlt: 9382418,
  // An edge polish left sharp: the one cool color on the stage, so it reads against the
  // red part, the amber and red findings, and both stage grounds.
  sharp: 5088255
}, wr = () => il() ? { stage: 922136, gridMinor: 1712427, gridMajor: 2436667, gridBorder: 3819095 } : { stage: be.stage, gridMinor: be.gridMinor, gridMajor: be.gridMajor, gridBorder: be.gridBorder }, kx = { fail: 0.4, warn: 0.38 }, Tx = 0.62, Sx = 25, Pu = (e, t) => e === "fail" ? t.fail : t.warn;
function Ax() {
  const e = new uf(16777215, 6);
  e.position.set(0.4, -0.9, 2.9);
  const t = new ff(16777215, be.gridMajor, 1);
  return t.position.set(0, 0, 1), [t, e];
}
const Sn = (e, t) => {
  const n = new ei();
  return n.setAttribute("position", new ti(new Float32Array(e), 3)), new qt(n, t);
};
function Cx([e, t], n = 10) {
  const i = e / 2, r = t / 2, o = n > 0 ? n : 10, s = o * 5, a = [], l = [];
  for (let m = o; m < i; m += o)
    (m % s === 0 ? l : a).push(m, -r, 0, m, r, 0, -m, -r, 0, -m, r, 0);
  for (let m = o; m < r; m += o)
    (m % s === 0 ? l : a).push(-i, m, 0, i, m, 0, -i, -m, 0, i, -m, 0);
  const c = [0, -r, 0, 0, r, 0, -i, 0, 0, i, 0, 0], f = [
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
  ], d = wr(), h = new Kt();
  return h.add(
    Sn(a, new Xe({ color: d.gridMinor })),
    Sn(l, new Xe({ color: d.gridMajor })),
    Sn(f, new Xe({ color: d.gridBorder })),
    Sn(c, new Xe({ color: be.accent, transparent: !0, opacity: 0.35 }))
  ), h;
}
const An = 1.2;
function Nx(e) {
  const t = new Je(
    new bf(1, An, An),
    new Nt({ color: be.accent, transparent: !0, opacity: 0.9 })
  );
  return t.position.set(0, -e / 2 + An * 2, An / 2), t;
}
const Mu = (e) => {
  const t = e.getSize(new pe());
  return Math.max(t.x, t.y, t.z) || 10;
};
function Px(e, t, n) {
  const i = n.getCenter(new pe()), r = Mu(n), o = r / (2 * Math.tan(e.fov * Math.PI / 180 / 2)) * 2.1, s = [0.7, -0.75, 0.6];
  e.up.set(0, 0, 1), e.position.set(i.x + o * s[0], i.y + o * s[1], i.z + o * s[2]), t.target.copy(i), e.near = r / 100, e.far = r * 100, e.updateProjectionMatrix(), t.update();
}
function Eu(e, t, n) {
  const i = Mu(n), r = e.distanceTo(t);
  return !n.containsPoint(e) && n.clone().expandByScalar(i * 2).containsPoint(t) && r > i / 100 && r < i * 50;
}
function Du(e, t) {
  return e.updateMatrixWorld(), new yf().setFromProjectionMatrix(
    new xf().multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
  ).intersectsBox(t);
}
const Mx = /^color-([0-9a-f]{6})-/, Ex = /^piece-\d+-1$/;
function Dx(e) {
  const t = Mx.exec(e);
  return t ? parseInt(t[1], 16) : null;
}
const Rx = 0.4, Lx = (e) => {
  const t = e >> 16 & 255, n = e >> 8 & 255, i = e & 255;
  return Math.round(t * 0.5) << 16 | Math.round(n * 0.5) << 8 | Math.round(i * 0.5);
};
function Vx(e, t, n) {
  const i = [];
  e.traverse((o) => {
    o.isMesh && i.push(o);
  });
  const r = new Kt();
  for (const o of i) {
    const s = o.geometry;
    s.attributes.normal || s.computeVertexNormals();
    const a = new Pr({
      color: n.part,
      // Flat and matte: printed plastic, no specular sheen over the accent.
      metalness: 0,
      roughness: 0.85,
      // Pushed back a hair so the edge overlay draws without z-fighting the surface.
      polygonOffset: !0,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      clippingPlanes: [t]
    });
    s.attributes.color && (a.vertexColors = !0);
    const l = new Je(s, a);
    for (const c of [].concat(o.material)) c.dispose();
    if (l.name = o.name || o.parent?.name || "", l.name === "context")
      a.color.setHex(n.context), a.transparent = !0, a.opacity = 0.3;
    else {
      const c = Dx(l.name);
      l.name === "text" && a.color.setHex(n.text), Ex.test(l.name) && a.color.setHex(n.pieceAlt), c !== null && a.color.setHex(c).multiplyScalar(Rx);
      const f = new qt(
        new Qa(s, Sx),
        new Xe({
          color: c !== null ? Lx(c) : l.name === "text" ? n.textEdge : n.edge,
          transparent: !0,
          opacity: 0.35,
          clippingPlanes: [t]
        })
      );
      l.add(f);
    }
    r.add(l);
  }
  return r;
}
const Ru = (e) => e.children.filter((t) => t.isMesh && t.name !== "context" && t.name !== "target");
function Fx(e) {
  e.position.set(0, 0, 0), e.updateMatrixWorld(!0);
  const t = new Yt();
  for (const s of e.children) s.name !== "target" && t.expandByObject(s);
  const n = new Yt();
  for (const s of Ru(e)) n.expandByObject(s);
  n.isEmpty() && n.copy(t);
  const i = n.getCenter(new pe()), r = new pe(-i.x, -i.y, -n.min.z), o = e.parent ? e.parent.getWorldQuaternion(new Ls()) : new Ls();
  return e.position.copy(r).applyQuaternion(o.invert()), e.updateMatrixWorld(!0), t.translate(r);
}
function Ix(e) {
  const t = new Yt();
  for (const n of Ru(e)) t.expandByObject(n);
  return t;
}
const Sa = {
  depthWrite: !1,
  depthTest: !1,
  colorWrite: !1,
  stencilWrite: !0,
  stencilFunc: mf
};
function Ox(e, t) {
  const n = new Nt({
    ...Sa,
    clippingPlanes: [t],
    side: pf,
    stencilFail: hi,
    stencilZFail: hi,
    stencilZPass: hi
  }), i = new Nt({
    ...Sa,
    clippingPlanes: [t],
    side: gf,
    stencilFail: pi,
    stencilZFail: pi,
    stencilZPass: pi
  });
  return [n, i].map((r) => {
    const o = new Je(e.geometry, r);
    return o.matrixAutoUpdate = !1, o.matrix = e.matrixWorld, o.renderOrder = 1, o;
  });
}
function Bx() {
  const e = new Je(
    new df(1, 1),
    new Pr({
      // Violet, because the cap is the one surface that is not part material and must not
      // impersonate a signal: amber is a warn, red a fail, orange the part itself.
      color: be.cap,
      metalness: 0,
      roughness: 0.85,
      side: Mr,
      stencilWrite: !0,
      stencilRef: 0,
      stencilFunc: hf,
      stencilFail: di,
      stencilZFail: di,
      stencilZPass: di
    })
  );
  return e.renderOrder = 1.1, e.visible = !1, e.onAfterRender = (t) => t.clearStencil(), e;
}
function $x(e, t, n, i) {
  const r = new ei();
  r.setAttribute("position", new ti(new Float32Array(e), 3));
  const o = new Nt({
    color: Pu(t, i),
    transparent: !0,
    opacity: kx[t],
    side: Mr,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    depthWrite: !1,
    clippingPlanes: [n]
  });
  return new Je(r, o);
}
function jx(e, t, n) {
  const i = new ei();
  i.setAttribute("position", new ti(new Float32Array(e), 3));
  const r = new qt(
    new Qa(i, 1),
    new Xe({ color: n.accent, depthTest: !1, clippingPlanes: [t] })
  );
  return r.renderOrder = 998, i.dispose(), r;
}
function zx(e, t, n, i, r) {
  const o = [];
  for (let d = 0; d + 5 < e.length; d += 3) o.push(...e.slice(d, d + 6));
  const s = new ei();
  s.setAttribute("position", new ti(new Float32Array(o), 3));
  const a = new Kt(), l = new qt(s, new Xe({ color: r.sharp, clippingPlanes: [i] })), c = new qt(
    s,
    new Xe({ color: r.sharp, transparent: !0, opacity: 0.35, depthTest: !1, depthWrite: !1, clippingPlanes: [i] })
  );
  c.renderOrder = 997;
  const f = new Je(new Za(1, 12, 8), new Nt({ color: r.sharp, depthTest: !1, depthWrite: !1 }));
  return f.position.set(t[0], t[1], t[2]), f.scale.setScalar(n * 0.8), f.renderOrder = 999, a.add(l, c, f), a;
}
function _x(e, t, n, i) {
  const r = new Nt({ color: Pu(t, i), depthTest: !1, depthWrite: !1 }), o = new Je(new Za(1, 12, 8), r);
  return o.position.set(e[0], e[1], e[2]), o.scale.setScalar(n), o.renderOrder = 999, o;
}
const Ux = (e) => {
  for (const t of Array.isArray(e) ? e : [e]) t.dispose();
};
function xe(e) {
  e.traverse((t) => {
    const n = t;
    !n.geometry || t.name === "target" || (n.geometry.dispose(), Ux(n.material));
  });
}
const kr = 1e6, Wx = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, Aa = 10, Hx = 42, Gx = 4e3, Kx = Math.PI / 12, Ca = 1.8, qx = 2, Na = 0.9, Yx = 320, Ps = () => {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? !1;
  } catch {
    return !1;
  }
};
function Lu(e, t) {
  if (e <= 0) return 0;
  if (e >= 1) return 1;
  const [n, i, r, o] = t, s = (l, c, f) => 3 * (1 - l) ** 2 * l * c + 3 * (1 - l) * l ** 2 * f + l ** 3;
  let a = e;
  for (let l = 0; l < 8; l++) {
    const c = s(a, n, r) - e;
    if (Math.abs(c) < 1e-4) break;
    const f = 3 * (1 - a) ** 2 * n + 6 * (1 - a) * a * (r - n) + 3 * a ** 2 * (1 - r);
    if (Math.abs(f) < 1e-6) break;
    a -= c / f;
  }
  return s(a, i, o);
}
const Pa = (e) => {
  const t = [];
  return e.traverse((n) => {
    const i = n.material;
    if (i)
      for (const r of Array.isArray(i) ? i : [i])
        t.push({ material: r, opacity: r.opacity, transparent: r.transparent, depthWrite: r.depthWrite });
  }), t;
}, Ma = (e) => {
  for (const t of e)
    t.material.opacity = t.opacity, t.material.transparent = t.transparent, t.material.depthWrite = t.depthWrite;
};
function Xx(e, t, n) {
  const i = n.now ?? (() => performance.now()), r = n.schedule ?? ((m) => requestAnimationFrame(() => m())), o = n.unschedule ?? ((m) => cancelAnimationFrame(m)), s = t ? Pa(t) : [], a = e ? Pa(e) : [];
  for (const m of s)
    m.material.transparent = !0, m.material.opacity = 0;
  for (const m of a)
    m.material.transparent = !0, m.material.depthWrite = !1;
  const l = i(), c = Math.max(1, n.seconds * 1e3);
  let f = 0, d = !0;
  const h = () => {
    if (f = 0, !d) return;
    const m = Math.min(1, (i() - l) / c);
    for (const p of s) p.material.opacity = p.opacity * m;
    for (const p of a) p.material.opacity = p.opacity * (1 - m);
    if (n.render(), m < 1) {
      f = r(h);
      return;
    }
    d = !1, Ma(s), n.onDone();
  };
  return f = r(h), () => {
    d && (d = !1, f && o(f), Ma(s));
  };
}
const Qx = (e, t) => !e || !t ? e === t : e.position.every((n, i) => n === t.position[i]) && e.target.every((n, i) => n === t.target[i]), Zx = (e) => {
  let t = null;
  return e.traverse((n) => {
    n.isMesh && !t && (t = n.geometry);
  }), t;
};
function Vu(e, t, n) {
  if (!e.controls) return !1;
  const i = new pe().fromArray(t.position), r = new pe().fromArray(t.target);
  if (!Eu(i, r, n)) return !1;
  e.camera.position.copy(i), e.controls.target.copy(r);
  const o = n.getSize(new pe()), s = Math.max(o.x, o.y, o.z) || 10;
  return e.camera.near = s / 100, e.camera.far = s * 100, e.camera.updateProjectionMatrix(), e.controls.update(), Du(e.camera, n);
}
function Jx(e, t) {
  return !e.controls || !Eu(e.camera.position, e.controls.target, t) ? !1 : Du(e.camera, t);
}
function eb(e) {
  const t = e.controls;
  t && (t._sphericalDelta?.set(0, 0, 0), t._panOffset?.set(0, 0, 0), t._scale = 1);
}
function pt(e, t) {
  e.plate && (e.scene.remove(e.plate), xe(e.plate), e.plate = null);
  const n = t ?? tb(e);
  e.plateSize = n, n && (e.plate = Cx(n, e.pitch), e.scene.add(e.plate));
}
function tb(e) {
  if (!e.part) return null;
  const t = new Yt().setFromObject(e.part).getSize(new pe()), n = Math.max(100, Math.ceil(Math.max(t.x, t.y) * 1.8 / 50) * 50);
  return [n, n];
}
function Ea(e, t) {
  if (!e.part) return;
  e.box = Fx(e.part), e.size = e.box.getSize(new pe()).length(), e.quiet = !0, !(e.framed ? Jx(e, e.box) : t && Vu(e, t, e.box)) && e.controls && Px(e.camera, e.controls, e.box), e.quiet = !1, e.framed = !0;
}
function Da(e) {
  const t = e.fading;
  t && (e.fading = null, t.cancel(), e.root.remove(t.group), xe(t.group));
}
function nb(e) {
  const t = e.controls;
  if (!t || Ps()) return;
  e.nudgeRaf && cancelAnimationFrame(e.nudgeRaf);
  const n = t.target.clone(), i = e.camera.position.clone().sub(n), r = e.camera.up.clone().normalize(), o = performance.now(), s = _.coast * 1e3;
  e.quiet = !0;
  const a = () => {
    e.nudgeRaf = 0;
    const l = Math.min(1, (performance.now() - o) / s);
    l >= 1 && (e.quiet = !1), e.camera.position.copy(i).applyAxisAngle(r, Kx * Lu(l, ee.out)).add(n), t.update(), e.render(), l < 1 && (e.nudgeRaf = requestAnimationFrame(a));
  };
  e.nudgeRaf = requestAnimationFrame(a);
}
function Fu(e) {
  e.purgeRaf && cancelAnimationFrame(e.purgeRaf), e.purgeRaf = 0, e.purge && (e.scene.remove(e.purge), xe(e.purge), e.purge = null);
}
function ib(e) {
  if (!e.plate || !e.plateSize || Ps()) return !1;
  const [t, n] = e.plateSize, i = Nx(n);
  e.purge = i, e.scene.add(i);
  const r = i.material, o = performance.now(), s = () => {
    e.purgeRaf = 0;
    const a = (performance.now() - o) / 1e3, l = Math.max(1e-3, t * Lu(a / Ca, ee.out));
    i.scale.x = l, i.position.x = -t / 2 + l / 2;
    const c = a - Ca - qx;
    if (r.opacity = c <= 0 ? Na : Na * (1 - Math.min(1, c / _.settle)), e.render(), c < _.settle) {
      e.purgeRaf = requestAnimationFrame(s);
      return;
    }
    Fu(e), e.render();
  };
  return e.purgeRaf = requestAnimationFrame(s), !0;
}
function Ra(e, t, n) {
  !t || n.current || (n.current = ib(e));
}
function Bn(e) {
  for (const t of e.writers)
    e.scene.remove(t), t.material.dispose();
  e.writers = [];
}
function rb(e) {
  if (Bn(e), !!e.part) {
    e.part.updateMatrixWorld(!0);
    for (const t of e.part.children)
      if (!(!t.isMesh || t.name === "context" || t.name === "target"))
        for (const n of Ox(t, e.plane))
          n.visible = e.cutting, e.scene.add(n), e.writers.push(n);
  }
}
function Ot(e, t) {
  if (!t) {
    e.cutting = !1, e.cutSign = 0, e.cap.visible = !1;
    for (const f of e.writers) f.visible = !1;
    e.plane.constant = kr, e.render();
    return;
  }
  if ((!e.cutting || e.cutAxis !== t.axis) && (e.cutting = !0, e.cutAxis = t.axis, e.cutSign = 0), !e.part) {
    e.cap.visible = !1, e.plane.constant = kr, e.render();
    return;
  }
  const n = Ix(e.part), i = t.axis, r = n.min[i], o = n.max[i];
  e.cutSign || (e.cutSign = e.camera.position[i] >= (r + o) / 2 ? 1 : -1);
  const s = e.cutSign === 1 ? t.t : 1 - t.t, a = r + (o - r) * (0.02 + 0.96 * s), l = Wx[i];
  e.plane.normal.set(-e.cutSign * l[0], -e.cutSign * l[1], -e.cutSign * l[2]), e.plane.constant = e.cutSign * a, e.cap.visible = !0;
  for (const f of e.writers) f.visible = !0;
  const c = n.getSize(new pe()).length();
  e.cap.scale.set(c, c, 1), e.plane.projectPoint(n.getCenter(new pe()), e.cap.position), e.cap.lookAt(
    e.cap.position.x - e.plane.normal.x,
    e.cap.position.y - e.plane.normal.y,
    e.cap.position.z - e.plane.normal.z
  ), e.render();
}
function Bt(e, t, n, i) {
  for (const s of e.marks.children) xe(s);
  if (e.marks.clear(), e.glows = [], !e.part) {
    e.render();
    return;
  }
  const r = e.part.position, o = Math.max(0.6, e.size / 90);
  t.forEach((s, a) => {
    if (s.face && s.face.length) {
      const c = $x(s.face, s.severity, e.plane, be);
      c.position.copy(r), c.userData.finding = a, a === n && (c.material.opacity = Tx, c.add(jx(s.face, e.plane, be))), e.marks.add(c), e.glows.push(c);
    }
    if (!s.where) return;
    const l = _x(
      [s.where[0] + r.x, s.where[1] + r.y, s.where[2] + r.z],
      s.severity,
      o,
      be
    );
    e.marks.add(l);
  });
  for (const s of i ?? []) {
    const a = zx(s.line, s.at, o, e.plane, be);
    a.position.copy(r), e.marks.add(a);
  }
  e.render();
}
function La(e, t) {
  for (const n of e?.children ?? []) n.name === "context" && (n.visible = t);
}
function i2(e) {
  const { glbUrl: t, targetUrl: n, targetOffset: i, findings: r, highlight: o, sharpEdges: s, bed: a, up: l, section: c, camera: f, settleKey: d, purge: h, className: m } = e, [p, g] = F(!1), b = D(null), x = D(null), k = D(null), v = D(null), T = D(e);
  T.current = e;
  const E = D(!1), C = D([]), S = e.anchors ?? [], N = S.map((A) => `${A.key}@${A.point.join(",")}`).join("|");
  O(() => {
    x.current?.render();
  }, [N]), O(() => {
    const A = b.current;
    if (!A) return;
    const I = new vf();
    I.background = new Vs(wr().stage);
    const U = new wf(45, 1, 0.1, 1e4);
    U.up.set(0, 0, 1);
    const Q = new Kt(), Y = new Kt();
    Q.add(Y), I.add(Q);
    for (const K of Ax()) I.add(K);
    const z = Bx();
    I.add(z);
    const P = {
      renderer: null,
      scene: I,
      camera: U,
      controls: null,
      plane: new kf(new pe(0, 0, -1), kr),
      root: Q,
      marks: Y,
      cap: z,
      part: null,
      fading: null,
      ghost: null,
      plate: null,
      plateSize: null,
      pitch: Aa,
      purge: null,
      writers: [],
      glows: [],
      box: new Yt(),
      size: 0,
      cutting: !1,
      cutAxis: "z",
      cutSign: 0,
      framed: !1,
      generation: 0,
      loaded: 0,
      targetGeneration: 0,
      quiet: !1,
      lastW: 0,
      lastH: 0,
      raf: 0,
      nudgeRaf: 0,
      purgeRaf: 0,
      camTimer: null,
      render: () => {
      },
      place: () => {
      }
    };
    x.current = P, A.__nurbViewer = P;
    const Z = document.createElement("canvas");
    Z.addEventListener("webglcontextrestored", (K) => {
      P.renderer?.getContext().isContextLost() ? K.stopImmediatePropagation() : P.render();
    });
    try {
      P.renderer = new Tf({ canvas: Z, antialias: !0, stencil: !0 });
    } catch {
      A.setAttribute("data-nogl", "");
    }
    const re = P.renderer?.domElement ?? null;
    P.renderer && re && (P.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)), P.renderer.localClippingEnabled = !0, re.className = "block h-full w-full", A.appendChild(re), P.controls = new Cf(U, re), P.controls.enableDamping = !0, P.controls.dampingFactor = 0.0533);
    const se = () => {
      if (P.raf = 0, !P.renderer || !P.controls) return;
      const K = P.controls.update();
      K || eb(P), P.renderer.render(I, U), P.place(), K && P.render();
    };
    P.place = () => {
      const K = P.part?.children.find((fe) => fe.isMesh && fe.name !== "context");
      for (const [fe, Te] of (T.current.anchors ?? []).entries()) {
        const ye = C.current[fe];
        if (!ye) continue;
        const tt = K ? K.localToWorld(new pe(...Te.point)).project(U) : null;
        if (!tt || tt.z > 1) {
          ye.style.visibility = "hidden";
          continue;
        }
        const Vt = (tt.x + 1) / 2 * P.lastW, Pe = Vt > P.lastW - Yx;
        ye.toggleAttribute("data-flip", Pe), ye.style.visibility = "visible", ye.style.transform = `translate(${Vt}px, ${(1 - tt.y) / 2 * P.lastH}px)${Pe ? " translateX(-100%)" : ""}`;
      }
    }, P.render = () => {
      !P.renderer || P.raf || (P.raf = requestAnimationFrame(se));
    };
    const V = (K, fe) => {
      const Te = Math.floor(K), ye = Math.floor(fe);
      !Te || !ye || Te === P.lastW && ye === P.lastH || (P.lastW = Te, P.lastH = ye, P.renderer?.setSize(Te, ye, !1), U.aspect = Te / ye, U.updateProjectionMatrix(), P.render());
    }, H = new ResizeObserver((K) => {
      const fe = K[K.length - 1].contentRect;
      V(fe.width, fe.height);
    });
    H.observe(A), V(A.clientWidth, A.clientHeight);
    const te = () => {
      P.render(), !P.quiet && (P.camTimer && clearTimeout(P.camTimer), P.camTimer = setTimeout(() => {
        const K = T.current.onCamera;
        !K || !P.controls || K({
          position: P.camera.position.toArray(),
          target: P.controls.target.toArray()
        });
      }, 250));
    };
    P.controls?.addEventListener("change", te);
    const X = new MutationObserver(() => {
      I.background = new Vs(wr().stage), P.plateSize && pt(P, P.plateSize), P.render();
    });
    return X.observe(document.documentElement, { attributes: !0, attributeFilter: ["data-theme"] }), () => {
      X.disconnect(), H.disconnect(), P.raf && cancelAnimationFrame(P.raf), P.nudgeRaf && cancelAnimationFrame(P.nudgeRaf), P.camTimer && clearTimeout(P.camTimer), P.generation++, P.targetGeneration++, P.controls?.removeEventListener("change", te), P.controls?.dispose(), Bn(P), Fu(P);
      for (const K of Y.children) xe(K);
      Da(P), P.part && xe(P.part), P.ghost && (P.ghost.geometry.dispose(), P.ghost.material.dispose()), P.plate && xe(P.plate), xe(z), P.renderer?.setAnimationLoop(null), P.renderer?.forceContextLoss(), P.renderer?.dispose(), re?.remove(), delete A.__nurbViewer, x.current = null;
    };
  }, []), O(() => {
    const A = x.current;
    if (!A || !A.controls) return;
    const I = ++A.generation;
    Da(A);
    const U = () => {
      A.part && (A.root.remove(A.part), A.ghost && A.part.remove(A.ghost), xe(A.part), A.part = null);
    };
    if (!t) {
      U(), pt(A, T.current.bed), Bn(A), Bt(A, [], null, null), Ot(A, T.current.section);
      return;
    }
    new Fs().loadAsync(t).then((Q) => {
      if (I !== A.generation) {
        xe(Q.scene);
        return;
      }
      const Y = Vx(Q.scene, A.plane, be);
      if (A.loaded = I, !Y.children.length) {
        U(), xe(Y), Bn(A), Bt(A, [], null, null), Ot(A, T.current.section);
        return;
      }
      const z = A.part;
      z && A.ghost && z.remove(A.ghost), A.ghost && Y.add(A.ghost), La(Y, T.current.scenery ?? !0), A.root.add(Y), A.part = Y, Ea(A, T.current.camera), pt(A, T.current.bed), Ra(A, T.current.purge, E), v.current = T.current.camera ?? null, rb(A), Ot(A, T.current.section), Bt(A, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges), z && Ps() ? (A.root.remove(z), xe(z)) : z && (A.fading = {
        group: z,
        cancel: Xx(z, Y, {
          seconds: _.settle,
          render: A.render,
          onDone: () => {
            A.fading = null, A.root.remove(z), xe(z), A.render();
          }
        })
      }), A.render();
    }).catch((Q) => {
      I === A.generation && console.warn(`ViewerIsland: could not load ${t}`, Q);
    });
  }, [t]);
  const M = (i ?? [0, 0, 0]).join(",");
  O(() => {
    const A = x.current;
    if (!A || !A.controls) return;
    const I = ++A.targetGeneration;
    if (A.ghost && (A.ghost.parent?.remove(A.ghost), A.ghost.geometry.dispose(), A.ghost.material.dispose(), A.ghost = null), !n) {
      A.render();
      return;
    }
    new Fs().loadAsync(n).then((U) => {
      if (I !== A.targetGeneration) {
        xe(U.scene);
        return;
      }
      const Q = Zx(U.scene);
      if (!Q) return;
      Q.attributes.normal || Q.computeVertexNormals();
      const Y = new Je(
        Q,
        new Pr({
          color: be.ghost,
          metalness: 0,
          roughness: 0.9,
          transparent: !0,
          opacity: 0.3,
          depthWrite: !1,
          side: Mr,
          clippingPlanes: [A.plane]
        })
      );
      Y.name = "target";
      const z = M.split(",").map(Number);
      Y.position.set(z[0], z[1], z[2]), A.ghost = Y, A.part?.add(Y), A.render();
    }).catch(() => {
    });
  }, [n, M]), O(() => {
    const A = x.current;
    !A || A.loaded !== A.generation || Bt(A, r ?? [], o, s);
  }, [r, o, s]), O(() => {
    const A = x.current;
    A && (La(A.part, e.scenery ?? !0), A.render());
  }, [e.scenery]), O(() => {
    const A = x.current;
    A && (pt(A, a), A.render());
  }, [a?.[0], a?.[1], !a]);
  const w = D(d);
  O(() => {
    const A = x.current, I = w.current;
    w.current = d, !(!A || d === void 0 || d === I) && nb(A);
  }, [d]), O(() => {
    const A = x.current;
    A && Ra(A, h, E);
  }, [h, a?.[0], a?.[1]]), O(() => {
    let A = null;
    const I = () => {
      g(!0), A && clearTimeout(A), A = setTimeout(() => g(!1), Gx);
    };
    return window.addEventListener("nurb:gridfinity", I), () => {
      window.removeEventListener("nurb:gridfinity", I), A && clearTimeout(A);
    };
  }, []), O(() => {
    const A = x.current;
    A && (A.pitch = p ? Hx : Aa, pt(A, T.current.bed), A.render());
  }, [p]);
  const j = (l ?? [0, 0, 1]).join(",");
  return O(() => {
    const A = x.current;
    if (!A) return;
    const I = new pe(...j.split(",").map(Number)).normalize();
    A.root.quaternion.setFromUnitVectors(I, new pe(0, 0, 1)), A.root.updateMatrixWorld(!0), A.part && (Ea(A, T.current.camera), pt(A, T.current.bed), Ot(A, T.current.section), Bt(A, T.current.findings ?? [], T.current.highlight, T.current.sharpEdges)), A.render();
  }, [j]), O(() => {
    const A = x.current;
    A && Ot(A, c);
  }, [c]), O(() => {
    const A = x.current;
    if (!A || !A.part || !f || Qx(f, v.current)) return;
    v.current = f, A.quiet = !0;
    const I = Vu(A, f, A.box);
    A.quiet = !1, I && A.render();
  }, [f]), /* @__PURE__ */ y(
    "div",
    {
      ref: b,
      className: R("relative block h-full w-full", e.onPick && "cursor-crosshair", m),
      onPointerDown: (A) => {
        k.current = [A.clientX, A.clientY];
      },
      onPointerUp: (A) => {
        const I = k.current;
        k.current = null;
        const U = x.current, { onHighlight: Q, onPick: Y } = T.current;
        if (!I || !U || !Q && !Y || Math.hypot(A.clientX - I[0], A.clientY - I[1]) > 5) return;
        const z = A.currentTarget.getBoundingClientRect();
        if (!z.width || !z.height) return;
        const P = new Sf(
          (A.clientX - z.left) / z.width * 2 - 1,
          -((A.clientY - z.top) / z.height) * 2 + 1
        ), Z = new Af();
        if (Z.setFromCamera(P, U.camera), Y) {
          const se = (U.part?.children ?? []).filter((X) => X.isMesh), V = (X) => !U.cutting || U.plane.distanceToPoint(X.point) >= 0, H = Z.intersectObjects(se.filter((X) => X.name !== "context"), !1).find(V), te = H ?? Z.intersectObjects(se.filter((X) => X.name === "context" && X.visible), !1).find(V);
          if (te?.face) {
            const X = te.object.worldToLocal(te.point.clone()), K = te.face.normal;
            Y({ point: [X.x, X.y, X.z], normal: [K.x, K.y, K.z], on: H ? "part" : "object" });
          }
          return;
        }
        if (!Q) return;
        const re = Z.intersectObjects(U.glows, !1).find((se) => !U.cutting || U.plane.distanceToPoint(se.point) >= 0);
        Q(re ? re.object.userData.finding : null);
      },
      children: [
        S.map((A, I) => /* @__PURE__ */ u(
          "div",
          {
            ref: (U) => {
              C.current[I] = U;
            },
            className: "group pointer-events-none absolute top-0 left-0 z-10 *:pointer-events-auto",
            style: { visibility: "hidden" },
            onPointerDown: (U) => U.stopPropagation(),
            onPointerUp: (U) => U.stopPropagation(),
            children: A.node
          },
          A.key
        )),
        p && /* @__PURE__ */ u("div", { className: "mono-caption pointer-events-none absolute bottom-3 left-3 text-faint [letter-spacing:0.12em]", children: "GRID 42.0 MM" })
      ]
    }
  );
}
const sb = ee.out, ob = { duration: _.settle, ease: sb }, ab = { duration: 0 };
function lb({
  action: e,
  resetAfter: t = 1400
}) {
  const [n, i] = F("idle"), r = D("idle"), o = D(0), s = D(null), a = D(!0), l = D(e);
  l.current = e;
  const c = J(() => {
    s.current && clearTimeout(s.current), s.current = null;
  }, []), f = J(() => {
    if (r.current === "pending") return;
    c();
    const d = ++o.current;
    r.current = "pending", i("pending");
    const h = (m) => {
      !a.current || d !== o.current || (r.current = m, i(m), s.current = setTimeout(() => {
        !a.current || d !== o.current || (r.current = "idle", i("idle"));
      }, t));
    };
    Promise.resolve().then(() => l.current()).then(
      () => h("success"),
      () => h("error")
    );
  }, [c, t]);
  return O(() => (a.current = !0, () => {
    a.current = !1, c();
  }), [c]), { status: n, run: f, pending: n === "pending" };
}
function cb({ still: e }) {
  return /* @__PURE__ */ y(
    B.svg,
    {
      width: "11",
      height: "11",
      viewBox: "0 0 12 12",
      fill: "none",
      "aria-hidden": "true",
      className: "shrink-0",
      animate: e ? void 0 : { rotate: 360 },
      transition: e ? void 0 : { duration: _.coast * 0.6, repeat: 1 / 0, ease: "linear" },
      children: [
        /* @__PURE__ */ u("circle", { cx: "6", cy: "6", r: "4.5", stroke: "currentColor", strokeWidth: "1.5", strokeOpacity: "0.22" }),
        /* @__PURE__ */ u("path", { d: "M10.5 6A4.5 4.5 0 0 0 6 1.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
      ]
    }
  );
}
function Va({ d: e, extra: t }) {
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
function ub({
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
  const c = ie(), { status: f, run: d, pending: h } = lb({ action: r, resetAfter: o }), m = c ? ab : ob, p = [
    { key: "idle", text: e, color: void 0, icon: null },
    {
      key: "pending",
      text: t,
      color: "var(--color-muted)",
      icon: /* @__PURE__ */ u(cb, { still: c === !0 || f !== "pending" })
    },
    {
      key: "success",
      text: n,
      color: "var(--color-pass)",
      icon: /* @__PURE__ */ u(Va, { d: "M2.6 6.3 4.9 8.6 9.4 3.6" })
    },
    {
      key: "error",
      text: i,
      color: "var(--color-fail)",
      icon: /* @__PURE__ */ u(Va, { d: "M6 2.9v3.5", extra: "M6 9.05h.01" })
    }
  ], g = p.find((b) => b.key === f) ?? p[0];
  return /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u(
      we,
      {
        variant: s,
        disabled: a,
        "aria-label": g.text,
        "aria-busy": h || void 0,
        "aria-disabled": h || void 0,
        className: l,
        onClick: () => {
          h || (Qe("press"), d());
        },
        children: /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "relative grid place-items-center", children: p.map((b) => /* @__PURE__ */ y(
          B.span,
          {
            initial: !1,
            animate: b.key === f ? { opacity: 1, y: 0 } : { opacity: 0, y: 2 },
            transition: m,
            style: { color: b.color },
            className: "col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap",
            children: [
              b.icon,
              b.text
            ]
          },
          b.key
        )) })
      }
    ),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: f === "success" ? n : f === "error" ? i : "" })
  ] });
}
function $t(e) {
  return Math.round(e * 1e6) / 1e6;
}
function fb({
  value: e,
  onValueChange: t,
  min: n,
  max: i,
  step: r,
  detents: o,
  pull: s
}) {
  const a = he(() => o.map((b) => typeof b == "number" ? { value: b } : b), [o]), l = s ?? (i - n) * 0.045, c = D(t);
  c.current = t;
  const f = he(() => a.findIndex((b) => $t(b.value) === $t(e)), [a, e]), d = D(f);
  d.current = f;
  const h = D(!1), m = J(
    (b) => {
      let x = -1, k = l;
      for (let v = 0; v < a.length; v += 1) {
        const T = Math.abs(b - a[v].value);
        T <= k && (k = T, x = v);
      }
      return x >= 0 ? a[x].value : n + Math.round((b - n) / r) * r;
    },
    [l, a, n, r]
  ), p = J(
    (b) => {
      const x = Number(b.target.value);
      if (!Number.isFinite(x)) return;
      const k = h.current;
      h.current = !1;
      const v = $t(Math.min(i, Math.max(n, k ? x : m(x)))), T = a.findIndex((E) => $t(E.value) === v);
      T >= 0 && T !== d.current && Qe("tick"), v !== $t(e) && c.current(v);
    },
    [a, i, n, m, e]
  ), g = J((b) => {
    (b.key.startsWith("Arrow") || b.key === "PageUp" || b.key === "PageDown") && (h.current = !0);
  }, []);
  return { onChange: p, onKeyDown: g, activeDetent: f, detents: a, activeLabel: a[f]?.label };
}
function db({
  detents: e,
  min: t,
  max: n,
  activeDetent: i,
  className: r
}) {
  const o = n - t;
  return (
    // Inset by half the 12px thumb, because that is the width the thumb's centre actually travels.
    /* @__PURE__ */ u("div", { "aria-hidden": !0, className: R("pointer-events-none absolute inset-x-[6px] bottom-0", r), children: e.map((s, a) => /* @__PURE__ */ u(
      "span",
      {
        title: s.label,
        className: R(
          "absolute bottom-0 block h-[3px] w-px -translate-x-1/2",
          a === i ? "bg-accent" : "bg-line"
        ),
        style: { left: o > 0 ? `${(s.value - t) / o * 100}%` : "0%" }
      },
      s.value
    )) })
  );
}
function hb(e, t) {
  let n, i;
  if (e === 0 ? (n = 0, i = t ? 8 : 1) : e < 0 ? (n = e * 2, i = e / 2) : (n = e / 2, i = e * 2), t)
    return n = Math.floor(n), i = Math.ceil(i), e >= 1 && (n = Math.max(1, n)), i - n < 4 && (i = n + 4), { lo: n, hi: i, step: 1 };
  const r = Math.min(10 ** (Math.floor(Math.log10(i - n)) - 1), 10 ** -Ou(e));
  return { lo: Mt(Math.floor(n / r) * r, r), hi: Mt(Math.ceil(i / r) * r, r), step: r };
}
function Iu(e, t) {
  const n = hb(e.default, t);
  return {
    lo: e.min ?? n.lo,
    hi: e.max ?? n.hi,
    step: e.step ?? n.step
  };
}
function Ou(e) {
  const t = String(e), n = t.indexOf(".");
  return n === -1 || t.includes("e") ? 0 : Math.min(t.length - n - 1, 4);
}
function Mt(e, t) {
  const n = Math.max(0, -Math.floor(Math.log10(t)));
  return +e.toFixed(n);
}
const pb = /* @__PURE__ */ new Set(["bool", "int", "float", "str", "choice", "color"]);
function Tr(e) {
  return (e.kind === "int" || e.kind === "float") && typeof e.default != "number" ? !1 : pb.has(e.kind);
}
const $i = 200;
function mb(e, t) {
  const n = {};
  for (const i of e) {
    if (!Tr(i)) continue;
    const r = t[i.name];
    r === void 0 || r === i.default || (n[i.name] = r);
  }
  return n;
}
const gb = /wall|thickness|lip|rim|shell/;
function yb(e, t, n = 0.4, i = "default") {
  if (e.kind !== "float" || typeof e.default != "number") return [];
  const { lo: r, hi: o, step: s } = Iu(e, !1), a = (f) => Number.isFinite(f) && f >= r && f <= o, l = [{ value: e.default, label: i }];
  for (const f of t ?? [])
    a(f.value_mm) && l.push({ value: f.value_mm, label: "measured" });
  if (gb.test(e.name.toLowerCase()) && n > 0)
    for (let f = 2; f * n <= o; f += 1) {
      const d = Mt(f * n, 1e-3);
      a(d) && l.push({ value: d, label: `${f} lines` });
    }
  const c = /* @__PURE__ */ new Map();
  for (const f of l) {
    const d = Mt(f.value, s);
    c.has(d) || c.set(d, f);
  }
  return [...c.values()].sort((f, d) => f.value - d.value);
}
const Fa = ee.out, Ia = "mm", Oa = 4, xb = 60, Ba = 6;
function mt(e, t, n) {
  return String(t ? Math.round(e) : Mt(e, n));
}
function bb(e) {
  const t = e.map((n) => n.split("/").pop() ?? n);
  return t.length < 3 ? t.join(" and ") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function Ge(e) {
  return e.replace(/_/g, " ");
}
function Cn({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function gn({ param: e, onReset: t }) {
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
function vb({
  id: e,
  param: t,
  value: n,
  dirty: i,
  measurements: r,
  nozzle: o,
  restLabel: s,
  onValue: a
}) {
  const l = t.kind === "int", c = Iu(t, l), f = Math.min(c.lo, n), d = Math.max(c.hi, n), h = l ? 1 : Math.min(c.step, 10 ** -Ou(n)), [m, p] = F(() => mt(n, l, h)), g = D(!1);
  if (!g.current) {
    const V = mt(n, l, h);
    V !== m && p(V);
  }
  const b = ie(), x = he(
    () => yb(t, r, o, s),
    [t, r, o, s]
  ), k = fb({
    value: n,
    onValueChange: a,
    min: f,
    max: d,
    step: h,
    detents: x,
    pull: (d - f) * 0.045
  }), [v, T] = F(null), [E, C] = F(0);
  O(() => {
    if (!v) return;
    C(v.end === "max" ? 3 : -3);
    const V = setTimeout(() => C(0), b ? 0 : _.tick * 1e3), H = setTimeout(() => T(null), 1200);
    return () => {
      clearTimeout(V), clearTimeout(H);
    };
  }, [v, b]);
  const S = (V) => T({ end: V }), N = (V) => {
    if (l) {
      a(Math.round(Number(V.target.value)));
      return;
    }
    k.onChange(V);
  }, M = D(!1), w = D(!1), j = (V) => {
    V.button === 0 && (M.current = !0, w.current = !1);
  }, A = (V) => {
    if (!M.current) return;
    const H = V.currentTarget.getBoundingClientRect(), te = V.clientX > H.right + Ba ? "max" : V.clientX < H.left - Ba ? "min" : null;
    if (!te) {
      w.current = !1;
      return;
    }
    w.current || (te === "max" && n >= d ? (w.current = !0, S("max")) : te === "min" && n <= f && (w.current = !0, S("min")));
  }, I = () => {
    M.current = !1, w.current = !1;
  }, U = (V) => {
    const H = V.key === "ArrowRight" || V.key === "ArrowUp" || V.key === "PageUp", te = V.key === "ArrowLeft" || V.key === "ArrowDown" || V.key === "PageDown";
    H && n >= d ? S("max") : te && n <= f && S("min"), k.onKeyDown(V);
  }, Q = () => {
    g.current = !1;
    const V = Number(m), H = l ? Math.round(V) : V;
    if (m.trim() === "" || !Number.isFinite(V) || H === n) {
      p(mt(n, l, h));
      return;
    }
    a(H);
  }, Y = (V, H, te) => {
    const X = l ? Math.round(V + H * te) : Mt(V + H * te, te);
    return X !== n && a(X), X;
  }, z = D(null), P = D(0), Z = (V) => {
    V.button === 0 && (z.current = { x: V.clientX, from: n, step: h, scrubbing: !1 });
  }, re = (V) => {
    const H = z.current;
    if (!H) return;
    const te = V.clientX - H.x;
    if (!H.scrubbing) {
      if (Math.abs(te) < Oa) return;
      H.scrubbing = !0, V.currentTarget.setPointerCapture?.(V.pointerId);
    }
    const X = n;
    if (Y(H.from, Math.round(te / Oa), H.step) === X) return;
    const fe = Date.now();
    fe - P.current >= xb && (P.current = fe, Qe("tick"));
  }, se = (V) => {
    const H = z.current;
    z.current = null, H?.scrubbing && V.currentTarget.hasPointerCapture?.(V.pointerId) && V.currentTarget.releasePointerCapture(V.pointerId);
  };
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: R("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ge(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(gn, { param: t, onReset: () => a(t.default) }) : null
      ] }),
      /* @__PURE__ */ y("div", { className: "flex shrink-0 items-baseline gap-1.5", children: [
        k.activeLabel ? /* @__PURE__ */ u("span", { className: "mono-caption text-faint", children: k.activeLabel }) : null,
        /* @__PURE__ */ u(
          "input",
          {
            value: m,
            onChange: (V) => {
              g.current = !0, p(V.target.value);
            },
            onBlur: Q,
            onPointerDown: Z,
            onPointerMove: re,
            onPointerUp: se,
            onPointerCancel: se,
            onKeyDown: (V) => {
              if (V.key === "Enter" && Q(), V.key === "Escape") {
                const H = z.current;
                z.current = null, g.current = !1, H?.scrubbing ? a(H.from) : p(mt(n, l, h));
              }
              (V.key === "ArrowUp" || V.key === "ArrowDown") && (V.preventDefault(), Y(n, (V.key === "ArrowUp" ? 1 : -1) * (V.shiftKey ? 10 : 1), h));
            },
            inputMode: l ? "numeric" : "decimal",
            "aria-label": `${t.name} value`,
            className: R(
              "mono-value w-16 cursor-ew-resize rounded-control border-0 bg-transparent p-0 text-right focus:bg-raised focus:outline-1 focus:outline-accent",
              i ? "text-accent-ink" : "text-ink"
            )
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ y(
      B.div,
      {
        className: "relative",
        animate: { x: E },
        transition: { duration: b ? 0 : _.tick, ease: Fa },
        children: [
          /* @__PURE__ */ u(
            "input",
            {
              id: e,
              type: "range",
              min: f,
              max: d,
              step: h,
              value: n,
              onChange: N,
              onKeyDown: U,
              onPointerDown: j,
              onPointerMove: A,
              onPointerUp: I,
              onPointerCancel: I,
              onLostPointerCapture: I,
              "aria-label": Ge(t.name),
              "aria-valuetext": `${n}`,
              className: "param-slider w-full",
              style: { "--pct": d === f ? 0 : (n - f) / (d - f) }
            }
          ),
          /* @__PURE__ */ u(db, { detents: k.detents, min: f, max: d, activeDetent: k.activeDetent })
        ]
      }
    ),
    /* @__PURE__ */ u(ge, { children: v ? /* @__PURE__ */ u(
      B.p,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: b ? 0 : _.settle, ease: Fa },
        className: "mono-caption text-accent-ink",
        children: v.end === "max" ? `${mt(d, l, h)} ${Ia} · widest this will go` : `${mt(f, l, h)} ${Ia} · thinnest this will go`
      }
    ) : null })
  ] });
}
function wb({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  return /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-4 py-1", children: [
    /* @__PURE__ */ u(
      "label",
      {
        htmlFor: e,
        title: t.description,
        className: R("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
        children: Ge(t.name)
      }
    ),
    i ? /* @__PURE__ */ u(gn, { param: t, onReset: () => r(t.default) }) : null,
    /* @__PURE__ */ u("span", { className: "flex-1" }),
    /* @__PURE__ */ u(
      "button",
      {
        id: e,
        type: "button",
        role: "switch",
        "aria-checked": n,
        "aria-label": Ge(t.name),
        onClick: () => r(!n),
        className: R(
          "relative h-4 w-7 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          n ? "bg-accent" : "bg-line"
        ),
        children: /* @__PURE__ */ u(
          "span",
          {
            className: R(
              "absolute top-0.5 size-3 rounded-full bg-ground transition-[left]",
              n ? "left-3.5" : "left-0.5"
            )
          }
        )
      }
    )
  ] });
}
function kb({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = D(n);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "label",
          {
            htmlFor: e,
            title: t.description,
            className: R("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ge(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(gn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      n.length > $i * 0.8 ? /* @__PURE__ */ y("span", { className: "mono-caption shrink-0 text-faint tabular-nums", children: [
        n.length,
        " / ",
        $i
      ] }) : null
    ] }),
    /* @__PURE__ */ u(
      "input",
      {
        id: e,
        type: "text",
        value: n,
        maxLength: $i,
        spellCheck: !1,
        autoComplete: "off",
        onFocus: () => {
          o.current = n;
        },
        onChange: (s) => r(s.target.value),
        onKeyDown: (s) => {
          s.key === "Escape" && r(o.current);
        },
        className: R(
          "w-full rounded-control border bg-raised px-2.5 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent",
          i ? "border-accent/60" : "border-line"
        )
      }
    )
  ] });
}
function Tb({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = t.options ?? [], s = o.length <= 3 && o.every((a) => a.length <= 10);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ u(
        "label",
        {
          htmlFor: e,
          id: `${e}-label`,
          title: t.description,
          className: R("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
          children: Ge(t.name)
        }
      ),
      i ? /* @__PURE__ */ u(gn, { param: t, onReset: () => r(t.default) }) : null
    ] }),
    s ? /* @__PURE__ */ u(
      "div",
      {
        id: e,
        role: "radiogroup",
        "aria-labelledby": `${e}-label`,
        className: "grid overflow-hidden rounded-control border border-line",
        style: { gridTemplateColumns: `repeat(${o.length}, minmax(0, 1fr))` },
        children: o.map((a, l) => /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": a === n,
            onClick: () => r(a),
            className: R(
              "truncate px-2 py-1.5 text-xs capitalize transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
              l > 0 && "border-l border-line",
              a === n ? "bg-raised font-medium text-ink" : "text-muted hover:text-ink"
            ),
            children: a
          },
          a
        ))
      }
    ) : /* @__PURE__ */ u(
      "select",
      {
        id: e,
        value: n,
        onChange: (a) => r(a.target.value),
        className: "w-full rounded-control border border-line bg-raised px-2 py-1.5 text-sm text-ink outline-none focus:border-accent",
        children: o.map((a) => /* @__PURE__ */ u("option", { value: a, children: a }, a))
      }
    )
  ] });
}
const $a = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f2f2ef" },
  { name: "Gray", hex: "#8e9094" },
  { name: "Red", hex: "#c8312a" },
  { name: "Orange", hex: "#f2752e" },
  { name: "Yellow", hex: "#f4c430" },
  { name: "Green", hex: "#3a9a4a" },
  { name: "Blue", hex: "#2a5bb8" }
];
function Sb({
  id: e,
  param: t,
  value: n,
  dirty: i,
  onValue: r
}) {
  const o = n.toLowerCase(), s = $a.some((a) => a.hex === o);
  return /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4", children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ y("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ u(
          "span",
          {
            id: `${e}-label`,
            title: t.description,
            className: R("mono-caption min-w-0 truncate", i ? "font-medium text-ink" : "text-muted"),
            children: Ge(t.name)
          }
        ),
        i ? /* @__PURE__ */ u(gn, { param: t, onReset: () => r(t.default) }) : null
      ] }),
      /* @__PURE__ */ u("span", { className: R("mono-value shrink-0 uppercase", i ? "text-accent-ink" : "text-ink"), children: o })
    ] }),
    /* @__PURE__ */ y("div", { role: "radiogroup", "aria-labelledby": `${e}-label`, className: "flex items-center gap-1.5", children: [
      $a.map((a) => /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": a.hex === o,
          "aria-label": a.name,
          title: a.name,
          onClick: () => r(a.hex),
          className: R(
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
          className: R(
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
              "aria-label": `${Ge(t.name)}, any other color`,
              className: "absolute inset-0 cursor-pointer opacity-0"
            }
          )
        }
      )
    ] })
  ] });
}
function r2({
  params: e,
  measurements: t,
  nozzle: n,
  values: i,
  onChange: r,
  onApply: o,
  building: s,
  applying: a,
  stats: l,
  error: c,
  note: f,
  onSuggestColors: d
}) {
  const h = he(() => e.filter(Tr), [e]), m = he(() => e.filter((C) => !Tr(C)), [e]), p = h.filter((C) => C.kind === "bool"), g = h.filter((C) => C.kind === "int" || C.kind === "float"), b = [...h.filter((C) => C.kind === "str"), ...h.filter((C) => C.kind === "choice")], x = h.filter((C) => C.kind === "color"), k = he(() => mb(e, i), [e, i]), v = Object.keys(k).length, T = Ne(), E = (C, S) => {
    r({ ...i, [C]: S });
  };
  return h.length === 0 && !d ? null : /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col", role: "group", "aria-label": "Part parameters", children: [
    c ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-4 py-2.5", children: [
      /* @__PURE__ */ y("p", { className: "mono-label flex items-center gap-2 text-fail", children: [
        /* @__PURE__ */ u($, { name: "warning" }),
        "Build failed at these values"
      ] }),
      /* @__PURE__ */ u("p", { className: "mt-1 text-xs leading-4 text-ink-soft", children: c }),
      /* @__PURE__ */ u("p", { className: "mt-0.5 text-xs leading-4 text-muted", children: "Showing the last part that built." })
    ] }) : null,
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto pb-3", children: [
      m.length > 0 ? /* @__PURE__ */ y(W, { children: [
        /* @__PURE__ */ u(Cn, { children: "Set by the plan" }),
        /* @__PURE__ */ u("dl", { className: "flex flex-col", children: m.map((C) => /* @__PURE__ */ y("div", { className: "flex items-center gap-[9px] px-4 py-1.5", title: C.description, children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u($, { name: "lock" }) }),
          /* @__PURE__ */ u("dt", { className: "mono-id min-w-0 flex-1 truncate uppercase text-muted [letter-spacing:0.06em]", children: Ge(C.name) }),
          /* @__PURE__ */ u("dd", { className: "mono-value text-muted", children: String(i[C.name] ?? C.default) })
        ] }, C.name)) })
      ] }) : null,
      b.length > 0 ? /* @__PURE__ */ y(W, { children: [
        /* @__PURE__ */ u(Cn, { children: "Yours to set" }),
        /* @__PURE__ */ u("div", { className: "flex flex-col gap-3 pb-2", children: b.map((C) => {
          const S = C.kind === "str" ? kb : Tb;
          return /* @__PURE__ */ u(
            S,
            {
              id: `${T}${C.name}`,
              param: C,
              value: String(i[C.name] ?? C.default),
              dirty: C.name in k,
              onValue: (N) => E(C.name, N)
            },
            C.name
          );
        }) })
      ] }) : null,
      x.length > 0 || d ? /* @__PURE__ */ y(W, { children: [
        /* @__PURE__ */ u(Cn, { children: "Colors" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-3 pb-2", children: [
          x.map((C) => /* @__PURE__ */ u(
            Sb,
            {
              id: `${T}${C.name}`,
              param: C,
              value: String(i[C.name] ?? C.default),
              dirty: C.name in k,
              onValue: (S) => E(C.name, S)
            },
            C.name
          )),
          d ? /* @__PURE__ */ u("div", { className: "flex flex-col gap-1 px-4", children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              title: "Writes the request in the chat for you to send",
              onClick: () => d(x.length > 0),
              className: "mono-label flex h-7 items-center justify-center gap-1.5 rounded-control border border-line text-ink-soft transition-colors hover:border-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
              children: [
                /* @__PURE__ */ u($, { name: "chat" }),
                x.length > 0 ? "Suggest other colors" : "Suggest colors"
              ]
            }
          ) }) : null
        ] })
      ] }) : null,
      p.length + g.length > 0 ? /* @__PURE__ */ u(Cn, { children: "Yours to drag" }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-3", children: [
        p.map((C) => /* @__PURE__ */ u(
          wb,
          {
            id: `${T}${C.name}`,
            param: C,
            value: i[C.name] ?? C.default,
            dirty: C.name in k,
            onValue: (S) => E(C.name, S)
          },
          C.name
        )),
        g.map((C) => /* @__PURE__ */ u(
          vb,
          {
            id: `${T}${C.name}`,
            param: C,
            value: i[C.name] ?? C.default,
            dirty: C.name in k,
            measurements: t,
            nozzle: n,
            onValue: (S) => E(C.name, S)
          },
          C.name
        ))
      ] })
    ] }),
    l?.size_mm ? /* @__PURE__ */ y("div", { className: "chrome flex shrink-0 flex-col gap-0.5 border-t border-line-soft px-4 py-2", children: [
      /* @__PURE__ */ y("span", { className: "mono-caption text-muted", children: [
        l.size_mm.map((C) => Math.round(C * 10) / 10).join(" × "),
        " mm",
        l.pieces && l.pieces > 1 ? ` · prints in ${l.pieces} pieces` : null,
        s ? " · rebuilding" : null
      ] }),
      l.meshes?.length ? (
        // A part cut from an attached file is triangles, not a solid: say which
        // files, so the missing chamfers and STEP export have a visible reason.
        /* @__PURE__ */ y("span", { className: "text-xs leading-4 text-ink-soft", "data-testid": "mesh-sources", children: [
          "Made from ",
          bb(l.meshes)
        ] })
      ) : null
    ] }) : null,
    /* @__PURE__ */ u(
      "p",
      {
        role: "status",
        className: f ? "mx-4 mb-3 rounded-content bg-raised px-3 py-2 text-xs leading-4 text-ink-soft" : "sr-only",
        children: f
      }
    ),
    v > 0 ? /* @__PURE__ */ y("div", { className: "chrome mx-4 mb-3 flex flex-col gap-2 rounded-content bg-accent-wash p-2 pl-3", children: [
      /* @__PURE__ */ y("div", { className: "flex h-6 items-center gap-2", children: [
        /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-accent" }),
        /* @__PURE__ */ y("span", { className: "mono-id flex-1 whitespace-nowrap uppercase text-accent-ink tabular-nums [letter-spacing:0.08em]", children: [
          v,
          " ",
          v === 1 ? "change" : "changes"
        ] }),
        /* @__PURE__ */ u(
          "button",
          {
            type: "button",
            onClick: () => r({}),
            className: "mono-label shrink-0 rounded-control px-2 py-1 text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent",
            children: "Reset"
          }
        )
      ] }),
      /* @__PURE__ */ u("span", { className: "flex [&>*]:w-full", title: "Make these values the part's defaults, so it opens and downloads this way.", children: /* @__PURE__ */ u(
        ub,
        {
          label: "Save as default",
          pendingLabel: "Saving",
          successLabel: "Saved",
          errorLabel: "Try again",
          resetAfter: 1400,
          variant: "ink",
          disabled: a,
          onAction: () => o(k)
        }
      ) })
    ] }) : null
  ] });
}
const Bu = Nr(function({ anchor: t, width: n, align: i = "right", gap: r = 6, className: o, children: s, ...a }, l) {
  const [c, f] = F(null), d = J(() => {
    const h = t.current?.getBoundingClientRect();
    if (!h) return;
    const m = i === "right" ? h.right - n : h.left;
    f({
      left: Math.max(8, Math.min(m, window.innerWidth - n - 8)),
      bottom: Math.max(8, window.innerHeight - h.top + r)
    });
  }, [t, n, i, r]);
  return Dt(d, [d]), O(() => (window.addEventListener("resize", d), window.addEventListener("scroll", d, !0), () => {
    window.removeEventListener("resize", d), window.removeEventListener("scroll", d, !0);
  }), [d]), typeof document > "u" ? null : Ja(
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
}), $u = [
  { format: "3mf", caption: "Print-ready, keeps units and orientation.", recommended: !0 },
  { format: "stl", caption: "Print-ready mesh. Works in every slicer." },
  { format: "step", caption: "Solid model, for another CAD tool." }
];
function Ab(e) {
  if (e.state === "queued") return "Estimate · slicing…";
  if (e.state === "failed") return `Estimate · ${e.error ?? "unavailable"}`;
  const t = [
    e.grams ? `${Math.round(e.grams)} g` : null,
    e.seconds ? `${(e.seconds / 3600).toFixed(1)} hr` : null
  ].filter(Boolean);
  return `Estimate · ${t.length ? t.join(" · ") : "unavailable"}`;
}
const ju = "nurb.exportFormat";
function Cb() {
  try {
    const e = localStorage.getItem(ju);
    if ($u.some((t) => t.format === e)) return e;
  } catch {
  }
  return "3mf";
}
function s2({ partId: e, export: t, status: n, revision: i, runId: r, openIn: o }) {
  const [s, a] = F(Cb), [l, c] = F(!1), [f, d] = F(null), [h, m] = F(null), p = D(null), g = D(null), b = D(null), x = D(null), k = D(0), v = D({ partId: e, revision: i, runId: r });
  O(() => {
    const S = v.current;
    S.partId === e && Object.is(S.revision, i) && Object.is(S.runId, r) || (v.current = { partId: e, revision: i, runId: r }, k.current += 1, d(null), m(null));
  }, [e, i, r]), O(() => {
    if (!l) return;
    const S = (M) => {
      const w = M.target;
      p.current?.contains(w) || x.current?.contains(w) || c(!1);
    }, N = (M) => {
      if (M.key === "Escape") {
        c(!1), g.current?.focus();
        return;
      }
      if (M.key !== "ArrowDown" && M.key !== "ArrowUp") return;
      const w = Array.from(b.current?.querySelectorAll('[role="menuitem"]') ?? []);
      if (w.length === 0) return;
      M.preventDefault();
      const j = M.key === "ArrowDown" ? 1 : -1, A = w.indexOf(document.activeElement), I = A === -1 ? j === 1 ? 0 : w.length - 1 : (A + j + w.length) % w.length;
      w[I].focus();
    };
    return document.addEventListener("pointerdown", S), document.addEventListener("keydown", N), () => {
      document.removeEventListener("pointerdown", S), document.removeEventListener("keydown", N);
    };
  }, [l]);
  const T = async (S, N) => {
    const M = ++k.current;
    d(S), m(null);
    try {
      await N(), M === k.current && c(!1);
    } catch (w) {
      if (M !== k.current) return;
      m(w instanceof Error ? w.message : "The export did not finish."), c(!0);
    } finally {
      M === k.current && d(null);
    }
  }, E = (S) => T(S, () => t(S)), C = (S) => {
    a(S);
    try {
      localStorage.setItem(ju, S);
    } catch {
    }
    E(S);
  };
  return /* @__PURE__ */ y("div", { ref: p, className: "relative flex-1", children: [
    /* @__PURE__ */ y("div", { className: "flex h-9 w-full overflow-hidden rounded-control bg-accent text-white", children: [
      /* @__PURE__ */ y(
        "button",
        {
          type: "button",
          disabled: f !== null,
          onClick: () => {
            E(s);
          },
          className: "chrome btn-label inline-flex flex-1 items-center justify-center gap-2 px-3 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white disabled:hover:bg-transparent",
          children: [
            /* @__PURE__ */ u($, { name: "download" }),
            f ? "Preparing…" : `Download ${s.toUpperCase()}`
          ]
        }
      ),
      /* @__PURE__ */ u(
        "button",
        {
          ref: g,
          type: "button",
          "aria-haspopup": "menu",
          "aria-expanded": l,
          "aria-label": "Choose file type",
          title: "Choose file type",
          onClick: () => c((S) => !S),
          className: "inline-flex w-9 shrink-0 items-center justify-center border-l border-white/25 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
          children: /* @__PURE__ */ u($, { name: "chevron-down" })
        }
      )
    ] }),
    l ? /* @__PURE__ */ y(
      Bu,
      {
        ref: x,
        anchor: g,
        width: 254,
        align: "left",
        gap: 8,
        className: "z-30 overflow-hidden rounded-content border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ y("div", { className: "chrome flex h-[30px] items-center justify-between border-b border-line-soft px-3", children: [
            /* @__PURE__ */ u("span", { className: "mono-label text-muted", children: "File type" }),
            i != null ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: nn(i) }) : null
          ] }),
          h ? /* @__PURE__ */ y("div", { className: "border-b border-line-soft bg-fail-wash px-3 py-2 text-[11px] leading-4 text-ink-soft", children: [
            /* @__PURE__ */ u("p", { className: "mono-label text-fail", children: "Download failed" }),
            /* @__PURE__ */ u("p", { className: "mt-0.5", children: h })
          ] }) : null,
          /* @__PURE__ */ y(
            "div",
            {
              ref: b,
              role: "menu",
              "aria-label": "Download format",
              className: "flex flex-col py-1",
              children: [
                $u.map((S) => {
                  const N = f === S.format, M = s === S.format;
                  return /* @__PURE__ */ y(
                    "button",
                    {
                      type: "button",
                      role: "menuitem",
                      disabled: f !== null,
                      "aria-current": M || void 0,
                      onClick: () => C(S.format),
                      className: R(
                        "flex w-full flex-col gap-0.5 px-3 py-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                        M && "bg-raised/60"
                      ),
                      children: [
                        /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                          /* @__PURE__ */ u("span", { className: "mono-value uppercase text-ink", children: S.format }),
                          M ? /* @__PURE__ */ u($, { name: "check", className: "ml-1.5 text-accent-ink" }) : null,
                          N ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                            /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                            "preparing"
                          ] }) : S.recommended ? /* @__PURE__ */ u("span", { className: "mono-caption ml-auto text-accent-ink", children: "Recommended" }) : null
                        ] }),
                        /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: S.caption })
                      ]
                    },
                    S.format
                  );
                }),
                o ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    role: "menuitem",
                    disabled: f !== null,
                    onClick: () => {
                      T("slicer", o.open);
                    },
                    className: "mt-1 flex w-full flex-col gap-0.5 border-t border-line-soft px-3 pt-2.5 pb-2 text-left transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent",
                    children: [
                      /* @__PURE__ */ y("span", { className: "flex w-full items-center", children: [
                        /* @__PURE__ */ y("span", { className: "mono-value uppercase text-ink", children: [
                          "Open in ",
                          o.name
                        ] }),
                        f === "slicer" ? /* @__PURE__ */ y("span", { className: "mono-caption ml-auto flex items-center gap-1.5 text-muted", children: [
                          /* @__PURE__ */ u("span", { className: "size-1.5 rounded-full bg-accent" }),
                          "preparing"
                        ] }) : null
                      ] }),
                      /* @__PURE__ */ u("span", { className: "text-xs leading-4 text-ink-soft", children: "Saves a 3MF and opens it there." })
                    ]
                  }
                ) : null
              ]
            }
          ),
          n ? /* @__PURE__ */ u("div", { className: "chrome border-t border-line-soft bg-raised px-3 py-2", children: /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: Ab(n) }) }) : null
        ]
      }
    ) : null
  ] });
}
function o2({
  printers: e,
  current: t,
  defaultName: n,
  onPick: i,
  onAdd: r,
  onManage: o,
  triggerRef: s,
  onClose: a
}) {
  const l = D(null);
  return O(() => {
    const c = (d) => {
      const h = d.target;
      l.current?.contains(h) || s.current?.contains(h) || a();
    }, f = (d) => {
      d.key === "Escape" && a();
    };
    return document.addEventListener("pointerdown", c), document.addEventListener("keydown", f), () => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", f);
    };
  }, [a, s]), /* @__PURE__ */ y(
    Bu,
    {
      ref: l,
      anchor: s,
      width: 254,
      align: "right",
      gap: 6,
      role: "menu",
      "aria-label": "Print on",
      className: "z-30 overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
      children: [
        /* @__PURE__ */ y("div", { className: "flex h-6 items-center justify-between px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: [
          /* @__PURE__ */ u("span", { children: "Print on" }),
          /* @__PURE__ */ u("span", { children: "This part" })
        ] }),
        e.map((c) => {
          const f = c.name === t;
          return /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              role: "menuitemradio",
              "aria-checked": f,
              onClick: () => i(c.name),
              className: R(
                "chrome flex h-7 w-full items-center gap-2 px-3 text-left font-mono text-[10.5px] leading-4 transition-colors hover:bg-raised focus-visible:bg-raised focus-visible:outline-none",
                f ? "text-ink" : "text-ink-soft hover:text-ink"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: f ? /* @__PURE__ */ u($, { name: "check" }) : null }),
                /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: c.label }),
                c.name === n ? /* @__PURE__ */ u("span", { className: "shrink-0 rounded-[2px] border border-line px-1 font-mono text-[9px] leading-[14px] tracking-[0.08em] text-muted uppercase", children: "Default" }) : null
              ]
            },
            c.name
          );
        }),
        /* @__PURE__ */ u("div", { className: "border-t border-line-soft", role: "separator" }),
        /* @__PURE__ */ y(
          "button",
          {
            type: "button",
            role: "menuitem",
            onClick: r,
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
            className: "chrome flex w-full items-center gap-2 border-t border-line-soft bg-raised px-3 py-2 text-left font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase transition-colors hover:text-ink focus-visible:outline-none",
            children: [
              /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: "Manage printers in Settings" }),
              /* @__PURE__ */ u("span", { className: "shrink-0 rotate-180", children: /* @__PURE__ */ u($, { name: "chevron-left" }) })
            ]
          }
        ) : null
      ]
    }
  );
}
function Ms({
  label: e,
  trailing: t,
  inset: n = 18
}) {
  return /* @__PURE__ */ y(
    "div",
    {
      className: `chrome flex h-[30px] shrink-0 items-center justify-between border-b border-line-soft ${n === 16 ? "px-4" : "px-[18px]"}`,
      children: [
        /* @__PURE__ */ u("div", { className: "mono-label shrink-0 text-muted", children: e }),
        t ? /* @__PURE__ */ u("div", { className: "mono-caption min-w-0 text-muted tabular-nums [letter-spacing:0.1em]", children: t }) : null
      ]
    }
  );
}
const Nb = (e) => e && e.length === 3 ? e.map((t) => Math.round(t)).join(" × ") : "";
function a2({
  catalogue: e,
  owned: t,
  busy: n,
  error: i,
  onAdd: r,
  onClose: o
}) {
  const [s, a] = F(""), [l, c] = F(null), f = he(() => new Set(t), [t]);
  O(() => {
    const h = (m) => {
      m.key === "Escape" && o();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [o]);
  const d = he(() => {
    const h = s.trim().toLowerCase(), m = h ? e.filter((b) => b.label.toLowerCase().includes(h)) : e, p = [], g = /* @__PURE__ */ new Map();
    for (const b of m)
      g.has(b.brand) || (g.set(b.brand, []), p.push(b.brand)), g.get(b.brand).push(b);
    return p.map((b) => ({ brand: b, rows: g.get(b) }));
  }, [e, s]);
  return /* @__PURE__ */ u(
    "div",
    {
      className: "fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6",
      onClick: (h) => h.target === h.currentTarget && o(),
      children: /* @__PURE__ */ y(
        "div",
        {
          className: "panel flex max-h-full w-[520px] flex-col overflow-hidden",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Add a printer",
          children: [
            /* @__PURE__ */ u(
              Ms,
              {
                label: "Add a printer",
                inset: 16,
                trailing: /* @__PURE__ */ u(Ns, { icon: "xmark", label: "Close", onClick: o, className: "-mr-2" })
              }
            ),
            /* @__PURE__ */ y("div", { className: "flex shrink-0 flex-col gap-3 px-5 pt-4", children: [
              /* @__PURE__ */ u("p", { className: "text-[13.5px] leading-[18px] text-ink-soft", children: "Pick the machine on your bench. Checks use its bed size; the slicer brings its own profile." }),
              /* @__PURE__ */ y("div", { className: "flex h-8 shrink-0 items-center gap-2 rounded-[3px] border border-line bg-ground px-2.5", children: [
                /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u($, { name: "search" }) }),
                /* @__PURE__ */ u(
                  "input",
                  {
                    name: "printer-search",
                    "aria-label": "Search printers",
                    placeholder: "SEARCH PRINTERS",
                    value: s,
                    onChange: (h) => a(h.target.value),
                    autoFocus: !0,
                    className: "min-w-0 flex-1 bg-transparent font-mono text-[10.5px] tracking-[0.08em] text-ink uppercase placeholder:text-faint focus:outline-none"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u("div", { className: "mt-3 min-h-0 flex-1 overflow-y-auto border-t border-line-soft", children: d.length === 0 ? /* @__PURE__ */ u("p", { className: "px-5 py-4 text-[13px] leading-[18px] text-muted", children: "No printer matches that." }) : d.map((h) => /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
              /* @__PURE__ */ u("div", { className: "flex h-6 items-center bg-raised px-5 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: h.brand }),
              h.rows.map((m) => {
                const p = f.has(m.name), g = l === m.name;
                return /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    disabled: p,
                    "aria-pressed": g,
                    onClick: () => c(m.name),
                    className: R(
                      "chrome flex h-[30px] w-full items-center gap-2 px-5 text-left transition-colors focus-visible:outline-none",
                      p ? "cursor-default text-faint" : g ? "bg-accent-wash text-ink" : "text-ink-soft hover:bg-raised hover:text-ink"
                    ),
                    children: [
                      /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: g ? /* @__PURE__ */ u($, { name: "check" }) : null }),
                      /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate font-mono text-[11px] leading-4", children: m.label }),
                      /* @__PURE__ */ u("span", { className: "shrink-0 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted tabular-nums", children: p ? "On your bench" : Nb(m.bed) })
                    ]
                  },
                  m.name
                );
              })
            ] }, h.brand)) }),
            i ? /* @__PURE__ */ u("p", { className: "shrink-0 bg-fail-wash px-5 py-2 text-[12px] leading-4 text-fail", role: "alert", children: i }) : null,
            /* @__PURE__ */ y("div", { className: "flex shrink-0 items-center gap-4 border-t border-line-soft px-5 py-4", children: [
              /* @__PURE__ */ u("p", { className: "min-w-0 flex-1 text-[12px] leading-4 text-muted", children: "Not listed? Pick the one with the closest bed size. That is all the checks use." }),
              /* @__PURE__ */ u(we, { size: "md", className: "px-3.5", onClick: o, children: "Cancel" }),
              /* @__PURE__ */ u(
                we,
                {
                  variant: "accent",
                  size: "md",
                  className: "px-3.5",
                  disabled: !l || n,
                  onClick: () => l && r(l),
                  children: n ? "Adding" : "Add printer"
                }
              )
            ] })
          ]
        }
      )
    }
  );
}
const Pb = "" + new URL("nurb-lockup.svg", import.meta.url).href, Mb = "" + new URL("nurb-mark-16.svg", import.meta.url).href, Eb = "" + new URL("nurb-mark-outline.svg", import.meta.url).href, Db = "" + new URL("nurb-mark-small.svg", import.meta.url).href, Rb = "" + new URL("favicon.svg", import.meta.url).href, Lb = "" + new URL("auth-plane.svg", import.meta.url).href, Vb = "" + new URL("ghost-bracket.svg", import.meta.url).href, Fb = "" + new URL("404-squiggle.svg", import.meta.url).href, zu = { lockup: Pb, mark: Mb, markOutline: Eb, markSmall: Db, favicon: Rb, authPlane: Lb, ghostBracket: Vb, squiggle: Fb }, _u = (e) => ({
  WebkitMask: `url("${e}") center / contain no-repeat`,
  mask: `url("${e}") center / contain no-repeat`
}), jt = 240, Nn = 148;
function Ye(e, t, n) {
  return [(e - t) * 0.866, (e + t) * 0.5 - n];
}
function Uu({ bbox: e, ghost: t = !1, className: n }) {
  const i = e && e.length === 3 && e.every((w) => w > 0) ? e : null, r = i ?? [1, 1, 1], o = Math.max(...r), [s, a, l] = r.map((w) => w / o), c = [
    Ye(0, 0, 0),
    Ye(s, 0, 0),
    Ye(s, a, 0),
    Ye(0, a, 0),
    Ye(0, 0, l),
    Ye(s, 0, l),
    Ye(s, a, l),
    Ye(0, a, l)
  ], f = c.map((w) => w[0]), d = c.map((w) => w[1]), h = Math.min(...f), m = Math.max(...f), p = Math.min(...d), g = Math.max(...d), b = Math.min((jt - 60) / (m - h), (Nn - 40) / (g - p)), x = jt / 2 - (h + m) / 2 * b, k = Nn / 2 - (p + g) / 2 * b, v = (w) => `${(c[w][0] * b + x).toFixed(1)},${(c[w][1] * b + k).toFixed(1)}`, T = `${v(4)} ${v(5)} ${v(6)} ${v(7)}`, E = `${v(3)} ${v(2)} ${v(6)} ${v(7)}`, C = `${v(1)} ${v(2)} ${v(6)} ${v(5)}`, S = jt / 2, N = Math.max(...c.map((w) => w[1])) * b + k + 6, M = (m - h) * b / 2 + 8;
  return t || !i ? /* @__PURE__ */ u("svg", { viewBox: `0 0 ${jt} ${Nn}`, className: n, "aria-hidden": "true", children: /* @__PURE__ */ y("g", { fill: "none", stroke: "var(--color-panel-edge)", strokeWidth: "1.5", strokeLinejoin: "round", strokeDasharray: "5 4", children: [
    /* @__PURE__ */ u("polygon", { points: T }),
    /* @__PURE__ */ u("polygon", { points: E }),
    /* @__PURE__ */ u("polygon", { points: C })
  ] }) }) : /* @__PURE__ */ y("svg", { viewBox: `0 0 ${jt} ${Nn}`, className: n, "aria-hidden": "true", children: [
    /* @__PURE__ */ u("ellipse", { cx: S, cy: N, rx: M, ry: M * 0.16, fill: "var(--color-raised)" }),
    /* @__PURE__ */ y("g", { stroke: "var(--color-part-edge)", strokeWidth: "1.2", strokeLinejoin: "round", children: [
      /* @__PURE__ */ u("polygon", { points: T, fill: "var(--color-part-top)" }),
      /* @__PURE__ */ u("polygon", { points: E, fill: "var(--color-part-front)" }),
      /* @__PURE__ */ u("polygon", { points: C, fill: "var(--color-part-side)" })
    ] })
  ] });
}
const Ib = ee.out;
function Wu({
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
  triggerClassName: f,
  onOpenChange: d,
  filter: h
}) {
  const [m, p] = F(!1), [g, b] = F(""), [x, k] = F(), v = D(null), T = D(null), E = D(null), C = Ne(), S = D(d);
  S.current = d, O(() => {
    S.current?.(m), m || b("");
  }, [m]);
  const N = g.trim().toLowerCase(), M = N ? t.filter((w) => typeof w.label == "string" && w.label.toLowerCase().includes(N)) : t;
  return Dt(() => {
    if (!m || !l) return;
    const w = E.current?.getBoundingClientRect();
    w && k({
      position: "fixed",
      ...i ? { bottom: window.innerHeight - w.top + 4 } : { top: w.bottom + 4 },
      ...n === "right" ? { right: window.innerWidth - w.right } : { left: w.left }
    });
  }, [m, l, n, i]), O(() => {
    if (!m) return;
    const w = (A) => {
      const I = A.target;
      !v.current?.contains(I) && !T.current?.contains(I) && p(!1);
    }, j = (A) => {
      A.key === "Escape" && (p(!1), E.current?.focus());
    };
    return document.addEventListener("pointerdown", w), document.addEventListener("keydown", j), () => {
      document.removeEventListener("pointerdown", w), document.removeEventListener("keydown", j);
    };
  }, [m]), /* @__PURE__ */ y("div", { ref: v, className: R("relative", r), children: [
    /* @__PURE__ */ u(
      "button",
      {
        ref: E,
        type: "button",
        "aria-label": e,
        title: e,
        "aria-haspopup": "menu",
        "aria-expanded": m,
        "aria-controls": C,
        disabled: c,
        onClick: (w) => {
          w.preventDefault(), w.stopPropagation(), p((j) => !j);
        },
        onKeyDown: (w) => w.stopPropagation(),
        className: R(
          "chrome inline-flex items-center justify-center rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          f ?? (s ? "rounded-full" : "size-5"),
          !s && (m ? "bg-raised text-ink" : "text-muted hover:bg-raised hover:text-ink")
        ),
        children: s ? s(m) : /* @__PURE__ */ u($, { name: "dots" })
      }
    ),
    qu(
      l,
      /* @__PURE__ */ u(ge, { children: m ? /* @__PURE__ */ y(
        Ku,
        {
          id: C,
          ref: T,
          style: l ? x ?? { position: "fixed", top: 0, left: 0, visibility: "hidden" } : void 0,
          className: R(
            "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground shadow-[var(--shadow-panel)]",
            // A sticky find field sits flush with the top, so nothing scrolls past above it.
            h ? a ? null : "pb-1" : a ? "pt-1" : "py-1",
            !l && (i ? "absolute bottom-full mb-1" : "absolute top-full mt-1"),
            !l && (n === "right" ? "right-0" : "left-0"),
            o
          ),
          children: [
            h ? /* @__PURE__ */ y("div", { className: "sticky top-0 z-10 mb-1 flex h-8 items-center gap-2 border-b border-line-soft bg-ground px-3", children: [
              /* @__PURE__ */ u($, { name: "search", className: "text-muted" }),
              /* @__PURE__ */ u(
                "input",
                {
                  ref: Ob,
                  value: g,
                  onChange: (w) => b(w.target.value),
                  onKeyDown: (w) => {
                    w.key === "Enter" && M[0] && (M[0].onSelect(), p(!1));
                  },
                  placeholder: h,
                  "aria-label": h,
                  className: "mono-id min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
                }
              )
            ] }) : null,
            h && M.length === 0 ? /* @__PURE__ */ u("div", { className: "mono-id flex h-7 items-center px-3 text-faint", children: "Nothing matches" }) : null,
            /* @__PURE__ */ u(
              Gu,
              {
                items: M,
                onPick: (w) => {
                  w.onSelect(), w.keepOpen || p(!1);
                }
              }
            ),
            a ? /* @__PURE__ */ u("div", { className: "sticky bottom-0 mt-1 border-t border-line-soft bg-raised px-3 py-2 font-mono text-[9.5px] leading-3 tracking-[0.08em] text-muted uppercase", children: a }) : null
          ]
        }
      ) : null })
    )
  ] });
}
function Hu() {
  const [e, t] = F(null), [n, i] = F(), r = D(null), o = Ne();
  Dt(() => {
    if (!e || !r.current) return;
    const { width: l, height: c } = r.current.getBoundingClientRect();
    i({
      position: "fixed",
      left: Math.max(8, Math.min(e.x, window.innerWidth - l - 8)),
      top: Math.max(8, Math.min(e.y, window.innerHeight - c - 8))
    });
  }, [e]), O(() => {
    if (!e) return;
    const l = (d) => {
      r.current?.contains(d.target) || t(null);
    }, c = (d) => d.key === "Escape" && t(null), f = () => t(null);
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), window.addEventListener("blur", f), window.addEventListener("scroll", f, !0), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c), window.removeEventListener("blur", f), window.removeEventListener("scroll", f, !0);
    };
  }, [e]);
  const s = (l, c) => {
    c?.length && (l.preventDefault(), l.stopPropagation(), i({ position: "fixed", left: l.clientX, top: l.clientY, visibility: "hidden" }), t({ x: l.clientX, y: l.clientY, items: c }));
  }, a = qu(
    !0,
    /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ u(
      Ku,
      {
        id: o,
        ref: r,
        style: n,
        className: "z-30 min-w-[168px] overflow-hidden rounded-[6px] border border-panel-edge bg-ground py-1 shadow-[var(--shadow-panel)]",
        children: /* @__PURE__ */ u(
          Gu,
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
function Gu({ items: e, onPick: t }) {
  const n = e.some((i) => i.checked !== void 0);
  return /* @__PURE__ */ u(W, { children: e.map((i, r) => /* @__PURE__ */ y(Cr, { children: [
    i.section && i.section !== e[r - 1]?.section ? /* @__PURE__ */ y(W, { children: [
      r > 0 ? /* @__PURE__ */ u("div", { className: "my-1 border-t border-line-soft", role: "separator" }) : null,
      /* @__PURE__ */ u("div", { className: "flex h-6 items-center px-3 font-mono text-[9.5px] leading-3 font-medium tracking-[0.12em] text-faint uppercase", children: i.section })
    ] }) : null,
    /* @__PURE__ */ y(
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
        className: R(
          "chrome mono-id flex h-7 w-full items-center gap-2 px-3 text-left transition-colors focus-visible:bg-raised focus-visible:outline-none disabled:text-faint disabled:hover:bg-transparent",
          i.separated && "mt-1 border-t border-line-soft pt-px",
          i.tone === "danger" ? "text-fail hover:bg-fail-wash" : i.checked ? "text-ink hover:bg-raised" : "text-ink-soft hover:bg-raised hover:text-ink"
        ),
        children: [
          n ? /* @__PURE__ */ u("span", { className: "flex size-3 shrink-0 items-center justify-center", children: i.checked ? /* @__PURE__ */ u($, { name: "check" }) : null }) : null,
          i.icon ? /* @__PURE__ */ u($, { name: i.icon }) : null,
          /* @__PURE__ */ u("span", { className: "min-w-0 flex-1 truncate", children: i.label }),
          i.trailing ? /* @__PURE__ */ u("span", { className: "shrink-0", children: i.trailing }) : null
        ]
      }
    )
  ] }, r)) });
}
function Ku({
  id: e,
  ref: t,
  style: n,
  className: i,
  children: r
}) {
  const o = Xm();
  return /* @__PURE__ */ u(
    B.div,
    {
      id: e,
      ref: t,
      role: o ? "menu" : "presentation",
      "aria-hidden": o ? void 0 : !0,
      initial: { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -4 },
      transition: { duration: _.tick, ease: Ib },
      style: n,
      className: i,
      children: r
    }
  );
}
function Ob(e) {
  e?.focus({ preventScroll: !0 });
}
function qu(e, t) {
  return e && typeof document < "u" ? Ja(t, document.body) : t;
}
const Yu = ee.out, Xu = 2.5, Pn = 20, Bb = 10;
function $b({
  onConfirm: e,
  holdMs: t = 1800,
  disabled: n = !1
}) {
  const [i, r] = F(0), [o, s] = F("idle"), a = D("idle"), l = D(!1), c = D(0), f = D(0), d = D(0), h = D(null), m = D(e);
  m.current = e;
  const p = J((v) => {
    a.current = v, s(v);
  }, []), g = J(() => {
    cancelAnimationFrame(d.current), d.current = 0, l.current = !1, c.current = 0, h.current = null, r(0), p("idle");
  }, [p]), b = J(
    (v) => {
      if (n || a.current === "committed" || a.current === "holding" || (h.current = v ?? null, l.current = !0, p("holding"), Qe("press"), d.current)) return;
      f.current = performance.now();
      const T = (E) => {
        const C = Math.min(64, E - f.current);
        if (f.current = E, c.current += l.current ? C : -C * Xu, c.current >= t) {
          d.current = 0, c.current = t, l.current = !1, h.current = null, r(Pn), p("committed"), m.current();
          return;
        }
        if (c.current <= 0) {
          d.current = 0, c.current = 0, h.current = null, r(0), p("idle");
          return;
        }
        const S = Math.min(Pn, Math.floor(c.current / t * Pn));
        r((N) => N === S ? N : S), d.current = requestAnimationFrame(T);
      };
      d.current = requestAnimationFrame(T);
    },
    [n, t, p]
  ), x = J(() => {
    a.current === "holding" && (l.current = !1, h.current = null, p("releasing"));
  }, [p]);
  return O(() => {
    const v = () => x(), T = () => {
      document.hidden && x();
    };
    return window.addEventListener("blur", v), document.addEventListener("visibilitychange", T), () => {
      window.removeEventListener("blur", v), document.removeEventListener("visibilitychange", T), cancelAnimationFrame(d.current), d.current = 0;
    };
  }, [x]), { bind: {
    onPointerDown: (v) => {
      v.pointerType === "mouse" && v.button !== 0 || (v.currentTarget.setPointerCapture?.(v.pointerId), b({ x: v.clientX, y: v.clientY }));
    },
    onPointerMove: (v) => {
      const T = h.current;
      a.current !== "holding" || !T || Math.hypot(v.clientX - T.x, v.clientY - T.y) > Bb && x();
    },
    onPointerUp: x,
    onPointerCancel: x,
    onPointerLeave: x,
    onKeyDown: (v) => {
      if (v.key === "Escape") {
        (a.current === "holding" || a.current === "releasing") && (v.preventDefault(), g());
        return;
      }
      v.repeat || (v.key === " " || v.key === "Enter") && (v.preventDefault(), b());
    },
    onKeyUp: (v) => {
      (v.key === " " || v.key === "Enter") && x();
    },
    onBlur: x,
    onClick: (v) => v.preventDefault(),
    onContextMenu: (v) => v.preventDefault()
  }, phase: o, progress: i / Pn, reset: g };
}
function jb({
  label: e,
  confirmLabel: t = "Confirmed",
  holdMs: n = 1800,
  onConfirm: i,
  variant: r = "danger",
  disabled: o = !1,
  className: s
}) {
  const { bind: a, phase: l, reset: c } = $b({ onConfirm: i, holdMs: n, disabled: o }), f = ie(), d = Ne(), h = l === "committed", m = Math.round(n / 100) / 10, p = qc(0), g = a0(p, (b) => `inset(0 ${(1 - b) * 100}% 0 0)`);
  return O(() => {
    if (!h) return;
    const b = setTimeout(c, 1600);
    return () => clearTimeout(b);
  }, [h, c]), O(() => {
    if (f) {
      p.set(l === "holding" || l === "committed" ? 1 : 0);
      return;
    }
    if (l === "committed") {
      const k = Vi(p, 1, { duration: _.tick, ease: "linear" });
      return () => k.stop();
    }
    const b = p.get();
    if (l === "holding") {
      const k = Vi(p, 1, { duration: n * (1 - b) / 1e3, ease: "linear" });
      return () => k.stop();
    }
    const x = Vi(p, 0, { duration: n * b / Xu / 1e3, ease: Yu });
    return () => x.stop();
  }, [l, n, f, p]), /* @__PURE__ */ y(
    we,
    {
      variant: r,
      "aria-label": e,
      "aria-disabled": o || h,
      "aria-describedby": d,
      className: `relative isolate select-none overflow-hidden ${s ?? ""}`,
      ...a,
      children: [
        /* @__PURE__ */ u(ja, { committed: h, label: e, confirmLabel: t }),
        /* @__PURE__ */ u(
          B.span,
          {
            "aria-hidden": "true",
            style: { clipPath: g },
            className: "absolute inset-0 grid place-items-center bg-ink text-ground",
            children: /* @__PURE__ */ u(ja, { committed: h, label: e, confirmLabel: t })
          }
        ),
        /* @__PURE__ */ y("span", { id: d, className: "sr-only", children: [
          "Press and hold for ",
          m,
          " seconds to confirm. Let go early and nothing happens."
        ] }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: h ? t : "" })
      ]
    }
  );
}
function ja({ committed: e, label: t, confirmLabel: n }) {
  const i = { duration: _.settle, ease: Yu };
  return /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "col-start-1 row-start-1 grid", children: [
    /* @__PURE__ */ u(
      B.span,
      {
        initial: !1,
        animate: { opacity: e ? 0 : 1 },
        transition: i,
        className: "col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap",
        children: t
      }
    ),
    /* @__PURE__ */ y(
      B.span,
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
const zb = ee.out;
function l2({
  title: e,
  children: t,
  confirmLabel: n = "Delete",
  hold: i = !1,
  onConfirm: r,
  onCancel: o
}) {
  const s = D(null), a = D(null);
  return O(() => {
    s.current?.showModal(), a.current?.focus();
  }, []), /* @__PURE__ */ y(
    B.dialog,
    {
      ref: s,
      "aria-labelledby": "confirm-title",
      initial: { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: _.settle, ease: zb },
      onCancel: (l) => {
        l.preventDefault(), o();
      },
      onClick: (l) => {
        l.target === l.currentTarget && o();
      },
      className: "panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30 backdrop:transition-colors backdrop:duration-[240ms] starting:backdrop:bg-scrim/0",
      children: [
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-4 pt-4 pb-3.5", children: [
          /* @__PURE__ */ u("h2", { id: "confirm-title", className: "font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink", children: e }),
          /* @__PURE__ */ u("p", { className: "text-xs leading-4 text-muted", children: t })
        ] }),
        /* @__PURE__ */ y("div", { className: "flex justify-end gap-1.5 border-t border-line-soft px-4 py-3", children: [
          /* @__PURE__ */ u(we, { ref: a, variant: "outline", onClick: o, children: "Cancel" }),
          i ? /* @__PURE__ */ u(jb, { label: n, confirmLabel: "Done", holdMs: 1200, onConfirm: r }) : /* @__PURE__ */ u(we, { variant: "danger", onClick: r, children: n })
        ] })
      ]
    }
  );
}
const _b = '<svg xmlns="http://www.w3.org/2000/svg" width="166" height="46" viewBox="0 0 165.53 45.81"><g transform="translate(0,0.00)"><g transform="translate(0,4.23) scale(1.8900)"><polygon points="3.34,7.00 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2.00 12.15,2.00 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7.00 17.36,8.90 6.64,8.90" fill="#FF7050" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="12.00,22.00 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.10,21.80 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.20,7.27 3.27,7.13 3.34,7.00 6.64,8.90 12.00,18.19" fill="#F0421F" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="20.66,7.00 20.73,7.13 20.80,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.90,21.80 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12.00,22.00 12.00,18.19 17.36,8.90" fill="#C42D12" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/><polygon points="6.64,8.90 17.36,8.90 12.00,18.19" fill="#FF8A6B" stroke="#A32409" stroke-width="0.5" stroke-linejoin="round"/></g><g transform="translate(51.03,0)"><path d="M11.503875968992247 40.91472868217054H3.147286821705426V13.782945736434108H11.015503875968992L11.55813953488372 16.604651162790695Q12.806201550387597 14.868217054263564 15.003875968992247 13.891472868217052Q17.2015503875969 12.91472868217054 19.86046511627907 12.91472868217054Q24.689922480620154 12.91472868217054 27.375968992248062 15.872093023255813Q30.06201550387597 18.829457364341085 30.06201550387597 24.147286821705425V40.91472868217054H21.705426356589147V26.155038759689923Q21.705426356589147 23.604651162790695 20.4031007751938 22.05813953488372Q19.100775193798448 20.51162790697674 16.930232558139533 20.51162790697674Q14.434108527131782 20.51162790697674 12.968992248062015 22.003875968992247Q11.503875968992247 23.49612403100775 11.503875968992247 26.046511627906973Z M51.06201550387597 13.782945736434108H59.41860465116279V40.91472868217054H51.55038759689923L51.007751937984494 37.87596899224806Q49.75968992248062 39.55813953488372 47.45348837209302 40.58914728682171Q45.14728682170542 41.62015503875969 42.70542635658914 41.62015503875969Q38.093023255813954 41.62015503875969 35.406976744186046 38.71705426356589Q32.72093023255814 35.81395348837209 32.72093023255814 30.821705426356587V13.782945736434108H41.07751937984496V27.782945736434108Q41.07751937984496 31.093023255813954 42.27131782945736 32.63953488372093Q43.46511627906976 34.18604651162791 46.01550387596899 34.18604651162791Q48.72868217054263 34.18604651162791 49.8953488372093 32.6937984496124Q51.06201550387597 31.201550387596896 51.06201550387597 27.89147286821705Z M81.12403100775194 13.782945736434108V21.651162790697672H78.46511627906978Q74.88372093023256 21.651162790697672 72.84883720930233 23.387596899224803Q70.81395348837209 25.124031007751938 70.81395348837209 29.139534883720927V40.91472868217054H62.457364341085274V13.83720930232558H70.32558139534883L70.97674418604652 19.643410852713178H70.2170542635659Q70.75968992248062 16.930232558139533 72.68604651162791 15.166666666666664Q74.6124031007752 13.403100775193796 77.92248062015504 13.403100775193796Q78.68217054263566 13.403100775193796 79.46899224806202 13.484496124031006Q80.25581395348837 13.565891472868216 81.12403100775194 13.782945736434108Z M90.7829457364341 40.91472868217054H82.91472868217053V0.0H91.27131782945736V16.930232558139533Q92.51937984496124 15.085271317829456 94.98837209302326 13.972868217054263Q97.45736434108527 12.86046511627907 100.3875968992248 12.86046511627907Q104.18604651162791 12.86046511627907 106.98062015503876 14.705426356589147Q109.7751937984496 16.550387596899224 111.29457364341084 19.860465116279066Q112.81395348837208 23.17054263565891 112.81395348837208 27.620155038759687Q112.81395348837208 31.798449612403097 111.15891472868216 34.972868217054256Q109.50387596899225 38.14728682170542 106.54651162790697 39.883720930232556Q103.5891472868217 41.62015503875969 99.73643410852713 41.62015503875969Q96.91472868217053 41.62015503875969 94.60852713178294 40.45348837209302Q92.30232558139534 39.286821705426355 91.21705426356588 37.44186046511628ZM91.32558139534883 27.186046511627907Q91.32558139534883 29.1937984496124 92.16666666666666 30.74031007751938Q93.0077519379845 32.286821705426355 94.5 33.127906976744185Q95.9922480620155 33.968992248062015 97.94573643410853 33.968992248062015Q99.95348837209302 33.968992248062015 101.39147286821705 33.10077519379845Q102.82945736434108 32.23255813953488 103.61627906976744 30.71317829457364Q104.40310077519379 29.1937984496124 104.40310077519379 27.186046511627907Q104.40310077519379 25.17829457364341 103.61627906976744 23.65891472868217Q102.82945736434108 22.139534883720927 101.39147286821705 21.27131782945736Q99.95348837209302 20.403100775193796 97.94573643410853 20.403100775193796Q95.9922480620155 20.403100775193796 94.5 21.244186046511626Q93.0077519379845 22.085271317829456 92.16666666666666 23.604651162790695Q91.32558139534883 25.124031007751938 91.32558139534883 27.186046511627907Z" fill="#121821"/></g></g></svg>', Ub = _b.replace('fill="#121821"', 'fill="currentColor"').replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"');
function c2({
  size: e = "header",
  onNavigate: t
}) {
  const n = { header: "h-[18px] w-[65px]", panel: "h-6 w-[87px]", about: "h-9 w-[130px]" }[e], i = /* @__PURE__ */ u(
    "span",
    {
      role: "img",
      "aria-label": "nurb",
      className: `${n} shrink-0 text-ink`,
      dangerouslySetInnerHTML: { __html: Ub }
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
const Wb = ee.out, Hb = { duration: 0 }, Gb = typeof window > "u" ? O : Dt;
function Kb({
  src: e,
  onReady: t,
  onError: n
}) {
  const i = D(null), [r, o] = F({ status: "loading", instant: !1 }), s = D(t);
  s.current = t;
  const a = D(n);
  return a.current = n, Gb(() => {
    const l = i.current, c = (p, g) => o((b) => b.status === p && b.instant === g ? b : { status: p, instant: g });
    if (!l || !e) {
      c("loading", !1);
      return;
    }
    let f = !0;
    const d = l.complete && l.naturalWidth > 0, h = () => {
      f && (c("ready", d), s.current?.());
    }, m = () => {
      f && (c("error", d), a.current?.());
    };
    return l.complete ? (d ? h() : m(), () => {
      f = !1;
    }) : (c("loading", !1), l.addEventListener("load", h), l.addEventListener("error", m), () => {
      f = !1, l.removeEventListener("load", h), l.removeEventListener("error", m);
    });
  }, [e]), { ref: i, status: r.status, instant: r.instant, loaded: r.status === "ready" };
}
function qb({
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
  className: f
}) {
  const d = ie() === !0, { ref: h, status: m, instant: p } = Kb({ src: e, onReady: l, onError: c }), g = m === "ready", b = d || p, x = b ? Hb : { duration: _.arrive, ease: Wb };
  return /* @__PURE__ */ y(
    "div",
    {
      "aria-busy": m === "loading",
      "data-status": m,
      style: { aspectRatio: `${n} / ${i}`, backgroundColor: r },
      className: R("relative w-full overflow-hidden rounded-[6px]", f),
      children: [
        /* @__PURE__ */ u(
          B.img,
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
              b ? { opacity: g ? 1 : 0, filter: "blur(0px)", scale: 1 } : g ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: `blur(${o}px)`, scale: 1.06 }
            ),
            transition: x
          }
        ),
        m === "error" ? /* @__PURE__ */ u("div", { "aria-hidden": "true", className: "absolute inset-0 grid place-items-center bg-raised text-faint", children: /* @__PURE__ */ u($, { name: "image" }) }) : null
      ]
    }
  );
}
const za = 3e4;
function Yb(e, t) {
  const n = t ? Date.parse(t) : NaN, [i, r] = F(() => Date.now());
  return O(() => {
    if (!e || Number.isNaN(n)) return;
    const o = n + za - Date.now();
    if (o <= 0) return;
    const s = setTimeout(() => r(Date.now()), o);
    return () => clearTimeout(s);
  }, [e, n]), e ? Number.isNaN(n) ? !0 : i - n < za : !1;
}
function u2({
  part: e,
  onOpen: t,
  menu: n,
  renaming: i,
  onRename: r
}) {
  const o = T0(e.bbox), s = e.folder && e.folder.toLowerCase() !== e.name.toLowerCase() ? e.folder : null, a = Jc(e.builtAt), l = e.status === "failed", c = e.status === "building", f = e.status === "draft", d = Yb(c, e.buildingSince), h = Hu(), m = rl(), p = e.thumbnailUrl && m ? `${e.thumbnailUrl}&theme=dark` : e.thumbnailUrl ?? void 0;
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
            className: `relative h-[148px] overflow-hidden rounded-t-[6px] border-b border-line-soft ${f ? "bg-raised/60" : "bg-ground"}`,
            children: f ? null : e.thumbnailUrl ? (
              // The card owns the box, so the frame fills it instead of its own ratio,
              // and the whole part stays in frame rather than being cropped to it.
              /* @__PURE__ */ u(
                qb,
                {
                  src: p,
                  alt: "",
                  width: 4,
                  height: 3,
                  placeholder: "transparent",
                  className: "h-full rounded-none! [&_img]:object-contain [&_img]:p-2"
                }
              )
            ) : /* @__PURE__ */ u(Uu, { bbox: e.bbox, ghost: !e.bbox, className: "size-full" })
          }
        ),
        n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
          Wu,
          {
            label: `More for ${e.name}`,
            className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
            items: n
          }
        ) }) : null,
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
          /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
            i ? /* @__PURE__ */ u(Xb, { name: e.name, onDone: (g) => r?.(g) }) : /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name }),
            l ? /* @__PURE__ */ u("span", { className: "text-warn", children: /* @__PURE__ */ u($, { name: "warning" }) }) : c ? /* @__PURE__ */ u(
              "span",
              {
                "data-build": d ? "running" : "stalled",
                className: `size-1.5 rounded-full bg-accent${d ? " motion-safe:animate-pulse" : ""}`
              }
            ) : e.status === "built" ? /* @__PURE__ */ u("span", { className: "text-pass", children: /* @__PURE__ */ u($, { name: "check" }) }) : null
          ] }),
          /* @__PURE__ */ u("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [o ? `${o} mm` : null, e.pieces ? `${e.pieces} ${e.pieces === 1 ? "part" : "parts"}` : null].filter(Boolean).join(" · ") || " " })
        ] }),
        /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
          f ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
            e.designing ? "Being designed" : "No design yet"
          ] }) : /* @__PURE__ */ u("span", { children: a ? `Built ${a}` : "Not built yet" }),
          /* @__PURE__ */ u("span", { className: l ? "text-warn" : void 0, children: l ? "Failed" : s ?? (f ? "" : nn(e.revision)) })
        ] })
      ]
    }
  );
}
function Xb({ name: e, onDone: t }) {
  const [n, i] = F(e), r = D(!1), o = (s) => {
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
function f2({
  project: e,
  onOpen: t,
  menu: n
}) {
  const i = Hu(), r = rl(), o = Jc(e.builtAt), s = e.pictures.slice(0, 4);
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
          className: R(
            "grid h-[148px] gap-px overflow-hidden rounded-t-[6px] border-b border-line-soft bg-line-soft",
            s.length > 1 ? "grid-cols-2" : "grid-cols-1",
            s.length > 2 ? "grid-rows-2" : "grid-rows-1"
          ),
          children: s.length === 0 ? /* @__PURE__ */ u("div", { className: "flex items-center justify-center bg-raised/60 text-faint", children: /* @__PURE__ */ u($, { name: "folder" }) }) : (
            // Three pictures leave the fourth cell, which stays the card's own ground.
            [...s, ...s.length === 3 ? [null] : []].map((a, l) => /* @__PURE__ */ u("div", { className: "min-h-0 bg-ground", children: a ? a.thumbnailUrl ? /* @__PURE__ */ u(
              "img",
              {
                src: r ? `${a.thumbnailUrl}&theme=dark` : a.thumbnailUrl,
                alt: "",
                className: "size-full object-contain p-1.5"
              }
            ) : /* @__PURE__ */ u(Uu, { bbox: a.bbox, ghost: !a.bbox, className: "size-full" }) : null }, l))
          )
        }
      ),
      n && n.length > 0 ? /* @__PURE__ */ u("div", { className: "absolute top-2 right-2 z-20 flex items-center gap-1 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:has-[[aria-expanded=true]]:opacity-100", children: /* @__PURE__ */ u(
        Wu,
        {
          label: `More for ${e.name}`,
          className: "[&>button]:size-7 [&>button]:rounded-[4px] [&>button]:border [&>button]:border-panel-edge [&>button]:bg-ground [&>button]:shadow-[var(--shadow-control)]",
          items: n
        }
      ) }) : null,
      /* @__PURE__ */ y("div", { className: "flex flex-col gap-1.5 px-[13px] py-[11px]", children: [
        /* @__PURE__ */ y("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "text-muted", children: /* @__PURE__ */ u($, { name: "folder" }) }),
          /* @__PURE__ */ u("h2", { className: "min-w-0 flex-1 truncate text-[13.5px] leading-[18px] font-semibold tracking-[-0.01em] text-ink", children: e.name })
        ] }),
        /* @__PURE__ */ y("p", { className: "mono-caption truncate text-muted normal-case [letter-spacing:0.08em]", children: [
          e.parts,
          " ",
          e.parts === 1 ? "part" : "parts"
        ] })
      ] }),
      /* @__PURE__ */ y("div", { className: "mono-caption flex items-center justify-between border-t border-line-soft px-[13px] py-2 text-muted [letter-spacing:0.08em]", children: [
        /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
          e.designing ? /* @__PURE__ */ u("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-accent motion-safe:animate-pulse" }) : null,
          e.designing ? "Being designed" : o ? `Built ${o}` : e.parts ? "Not built yet" : "No parts yet"
        ] }),
        /* @__PURE__ */ u("span", { children: "Project" })
      ] })
    ] })
  ] });
}
function d2({
  caption: e = "Describe a part and it builds here, live.",
  firstRun: t = !1,
  primary: n,
  secondary: i
}) {
  return /* @__PURE__ */ y("div", { className: "flex flex-1 flex-col items-center justify-center gap-7 pb-16", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: _u(zu.ghostBracket), className: "h-[300px] w-[231px] bg-panel-edge" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("h2", { className: "font-display text-[20px] leading-[26px] tracking-[-0.022em] text-balance text-ink", children: "Empty shelf. What’s rattling around your bench?" }),
      /* @__PURE__ */ u("p", { className: "mono-caption text-on-stage-muted [letter-spacing:0.11em]", children: e }),
      t ? /* @__PURE__ */ u("p", { className: "mt-1 max-w-[42ch] text-center text-[13px] leading-5 text-balance text-on-stage-muted", children: "Nothing on the plate yet. Your first part goes here, and the first layer is the one that matters." }) : null
    ] }),
    n || i ? /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-3", children: [
      n ? /* @__PURE__ */ u(we, { variant: "accent", size: "lg", icon: n.icon, onClick: n.onClick, children: n.label }) : null,
      i ? /* @__PURE__ */ u(we, { variant: "outline", size: "md", icon: i.icon, onClick: i.onClick, disabled: i.disabled, children: i.label }) : null
    ] }) : null
  ] });
}
function h2({
  title: e = "No part yet",
  caption: t = "It appears here, live, as soon as the plan is set."
}) {
  return /* @__PURE__ */ y("div", { className: "relative flex min-h-[320px] flex-1 flex-col items-center justify-center gap-5 text-center", children: [
    /* @__PURE__ */ u("span", { "aria-hidden": "true", style: _u(zu.markOutline), className: "size-14 bg-ink" }),
    /* @__PURE__ */ y("div", { className: "flex flex-col items-center gap-2", children: [
      /* @__PURE__ */ u("p", { className: "mono-label text-on-stage-muted", children: e }),
      /* @__PURE__ */ u("p", { className: "max-w-[34ch] text-[15px] leading-[22px] text-balance text-ink-soft", children: t })
    ] })
  ] });
}
function p2({ header: e, children: t, className: n, style: i, topInset: r, dragRegion: o }) {
  return /* @__PURE__ */ y(
    "div",
    {
      className: R("isolate flex h-dvh flex-col gap-4 bg-stage p-4 antialiased", n),
      style: r == null ? i : { ...i, paddingTop: r },
      ...o ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        /* @__PURE__ */ u("div", { className: "flex min-h-0 flex-1 gap-4", children: t })
      ]
    }
  );
}
function Qb({
  children: e,
  className: t,
  onContextMenu: n
}) {
  return /* @__PURE__ */ u(
    "div",
    {
      onContextMenu: n,
      className: R("relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden", t),
      children: e
    }
  );
}
function m2({ children: e, className: t }) {
  return /* @__PURE__ */ u(Qb, { className: R("items-center justify-center", t), children: e });
}
function g2({ start: e, cells: t, end: n, children: i, dragRegion: r }) {
  return /* @__PURE__ */ y(
    "header",
    {
      className: "panel chrome flex h-[52px] shrink-0 items-center overflow-hidden",
      ...r ? { "data-tauri-drag-region": !0 } : {},
      children: [
        e,
        t,
        i,
        n ? /* @__PURE__ */ y(W, { children: [
          /* @__PURE__ */ u("div", { className: "flex-1" }),
          n
        ] }) : null
      ]
    }
  );
}
function y2() {
  return /* @__PURE__ */ u("div", { className: "h-full w-px bg-line" });
}
function Zb({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: R("flex h-full items-center px-4", t), children: e });
}
function x2({ label: e, value: t, className: n }) {
  return /* @__PURE__ */ u(Zb, { className: n, children: /* @__PURE__ */ y("div", { className: "flex flex-col gap-[3px]", children: [
    /* @__PURE__ */ u("span", { className: "mono-label text-[9px] leading-[10px] text-faint", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: t })
  ] }) });
}
function b2({ children: e, className: t }) {
  return /* @__PURE__ */ u("div", { className: R("flex h-full items-center gap-1 px-3", t), children: e });
}
function v2({ strip: e, picker: t, children: n, composer: i, hidden: r, dragRegion: o }) {
  return /* @__PURE__ */ y("section", { className: "panel flex w-[372px] shrink-0 flex-col overflow-hidden", hidden: r, children: [
    /* @__PURE__ */ u("div", { ...o ? { "data-tauri-drag-region": !0 } : {}, children: /* @__PURE__ */ u(
      Ms,
      {
        label: e.label,
        inset: 16,
        trailing: t || e.trailing ? /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
          e.trailing,
          t
        ] }) : void 0
      }
    ) }),
    /* @__PURE__ */ u("div", { className: "min-h-0 flex-1 overflow-y-auto", children: n }),
    /* @__PURE__ */ u("div", { className: "shrink-0 p-4 pt-0", children: i })
  ] });
}
function Jb(e) {
  const t = Math.max(0, Math.round(e / 60));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
function ji({ value: e, unit: t }) {
  return /* @__PURE__ */ y("span", { className: "flex items-baseline gap-1", children: [
    /* @__PURE__ */ u("span", { className: "mono-value text-ink", children: e }),
    /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t })
  ] });
}
function ev({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "chrome flex items-center gap-2 px-4 pt-[11px] pb-2", children: [
    /* @__PURE__ */ u("span", { className: "mono-caption text-faint [letter-spacing:0.12em]", children: e }),
    /* @__PURE__ */ u("span", { className: "h-px flex-1 bg-line-soft" })
  ] });
}
function w2({
  count: e,
  pinned: t,
  params: n,
  readouts: i,
  warnCount: r = 0,
  failCount: o = 0,
  disclosures: s,
  actions: a
}) {
  const l = o > 0 ? o : r;
  return /* @__PURE__ */ y("aside", { className: "panel flex w-[288px] shrink-0 flex-col overflow-hidden", children: [
    /* @__PURE__ */ u(Ms, { label: "Parameters", inset: 16, trailing: e }),
    /* @__PURE__ */ y("div", { className: "flex min-h-0 flex-1 flex-col overflow-y-auto", children: [
      t && t.length > 0 ? /* @__PURE__ */ y(W, { children: [
        /* @__PURE__ */ u(ev, { children: "Set by the plan" }),
        /* @__PURE__ */ u("ul", { className: "flex flex-col gap-1.5 px-4 pb-1", children: t.map((c) => /* @__PURE__ */ y("li", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ u("span", { className: "shrink-0 text-faint", children: /* @__PURE__ */ u($, { name: "lock" }) }),
          /* @__PURE__ */ u("span", { className: "mono-label truncate text-muted", children: $e(c.name) }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          /* @__PURE__ */ u("span", { className: "mono-value text-right text-ink", children: c.value })
        ] }, c.name)) })
      ] }) : null,
      n
    ] }),
    /* @__PURE__ */ y("div", { className: "min-h-0 overflow-y-auto border-t border-line bg-ground", children: [
      i ? /* @__PURE__ */ y("div", { className: "chrome flex items-center justify-between px-4 py-2.5", children: [
        /* @__PURE__ */ u(ji, { value: i.grams == null ? "-" : String(Math.round(i.grams)), unit: "g" }),
        /* @__PURE__ */ u(ji, { value: i.seconds == null ? "-" : Jb(i.seconds), unit: "hr" }),
        /* @__PURE__ */ u(ji, { value: i.heightMm == null ? "-" : String(Math.round(i.heightMm)), unit: "mm" })
      ] }) : null,
      /* @__PURE__ */ u("div", { className: "h-px bg-line-soft" }),
      l > 0 && !s ? /* @__PURE__ */ y("div", { className: "flex items-center gap-2 px-4 py-2", children: [
        /* @__PURE__ */ u("span", { className: o > 0 ? "text-fail" : "text-warn", children: /* @__PURE__ */ u($, { name: o > 0 ? "xmark" : "warning" }) }),
        /* @__PURE__ */ y("span", { className: "mono-label text-ink", children: [
          l,
          " ",
          o > 0 ? l === 1 ? "fail" : "fails" : l === 1 ? "warn" : "warns"
        ] })
      ] }) : null,
      s,
      /* @__PURE__ */ u("div", { className: "flex gap-2 p-4", children: a })
    ] })
  ] });
}
const tv = {
  warn: "warning",
  fail: "xmark",
  pass: "check",
  none: null
}, nv = {
  warn: "text-warn",
  fail: "text-fail",
  pass: "text-pass",
  none: "text-muted"
};
function k2({ label: e, summary: t, tone: n = "none", open: i, onToggle: r, children: o }) {
  const s = tv[n];
  return /* @__PURE__ */ y("div", { className: "flex flex-col", children: [
    /* @__PURE__ */ y(
      "button",
      {
        type: "button",
        onClick: r,
        "aria-expanded": i,
        className: "chrome flex h-8 w-full items-center gap-2 px-4 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        children: [
          s ? /* @__PURE__ */ u("span", { className: R("shrink-0", nv[n]), children: /* @__PURE__ */ u($, { name: s }) }) : null,
          /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e }),
          /* @__PURE__ */ u("span", { className: "flex-1" }),
          t ? /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: t }) : null,
          /* @__PURE__ */ u("span", { className: R("shrink-0 text-muted transition-transform", i && "rotate-180"), children: /* @__PURE__ */ u($, { name: "chevron-down" }) })
        ]
      }
    ),
    /* @__PURE__ */ u("div", { hidden: !i, className: "max-h-48 overflow-y-auto border-t border-line-soft", children: o })
  ] });
}
const _a = ee.out;
function Qu(e, t = 900) {
  const [n, i] = F({ direction: null, from: e, changeId: 0, flashing: !1 }), r = D(e), o = D(null);
  return O(() => {
    const s = r.current;
    Object.is(s, e) || (r.current = e, e - s !== 0 && (i((a) => ({
      direction: e > s ? "up" : "down",
      from: s,
      changeId: a.changeId + 1,
      flashing: !0
    })), o.current && clearTimeout(o.current), o.current = setTimeout(() => {
      o.current = null, i((a) => a.flashing ? { ...a, flashing: !1 } : a);
    }, t)));
  }, [e, t]), O(() => () => o.current ? clearTimeout(o.current) : void 0, []), n;
}
function T2({ value: e, format: t, label: n, hold: i = 900, className: r }) {
  const { direction: o, flashing: s, changeId: a } = Qu(e, i), l = ie(), c = t ? t(e) : String(e), [f, d] = F(c);
  O(() => {
    const p = setTimeout(() => d(c), 700);
    return () => clearTimeout(p);
  }, [c]);
  const h = { duration: l ? 0 : _.settle, ease: _a }, m = { duration: l ? 0 : _.tick * 2, ease: _a };
  return /* @__PURE__ */ y(
    "span",
    {
      "data-direction": s ? o : void 0,
      className: R(
        "mono-value relative inline-grid grid-flow-col items-center gap-1 rounded-[3px] px-1 py-px transition-colors",
        s ? o === "up" ? "text-pass" : "text-fail" : "text-ink",
        r
      ),
      children: [
        o ? /* @__PURE__ */ u(
          B.span,
          {
            "aria-hidden": !0,
            initial: { opacity: 0 },
            animate: { opacity: s ? 1 : 0 },
            transition: h,
            className: R(
              "pointer-events-none absolute inset-0 rounded-[3px]",
              o === "up" ? "bg-pass-wash" : "bg-fail-wash"
            )
          }
        ) : null,
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative inline-grid overflow-hidden", children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
          B.span,
          {
            initial: l ? { opacity: 0 } : { opacity: 0, y: o === "down" ? "-0.85em" : "0.85em" },
            animate: { opacity: 1, y: "0em" },
            exit: { opacity: 0, y: o === "down" ? "0.7em" : "-0.7em", transition: m },
            transition: m,
            className: "col-start-1 row-start-1",
            children: c
          },
          a
        ) }) }),
        /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "relative grid size-[1em] place-items-center", children: /* @__PURE__ */ u(ge, { initial: !1, children: s && o ? /* @__PURE__ */ u(
          B.svg,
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
        /* @__PURE__ */ u("span", { className: "sr-only", "aria-live": "polite", children: n ? `${n}: ${f}` : f })
      ]
    }
  );
}
const iv = ee.out;
function S2({ findings: e, verdict: t, highlight: n, onHighlight: i }) {
  const r = ie(), o = e.length, { direction: s, flashing: a } = Qu(o), l = a && !r, c = s === "up", f = o > 0 ? `${o} ${o === 1 ? "finding" : "findings"} to fix.` : t === "none" ? "Nothing checked yet" : t === "fail" ? "The build stopped before the checks ran" : "Nothing to fix. Checks pass at these numbers.", d = /* @__PURE__ */ u(
    "p",
    {
      "aria-live": "polite",
      className: R(
        "mono-caption py-1 text-center transition-colors duration-(--duration-settle) ease-out-strong",
        l ? c ? "bg-fail-wash text-fail" : "bg-pass-wash text-pass" : "text-muted"
      ),
      children: f
    }
  );
  return o === 0 ? d : /* @__PURE__ */ y(W, { children: [
    d,
    /* @__PURE__ */ u("ul", { className: "flex flex-col", children: e.map((h, m) => (
      // Keyed by what the finding says, not by where it sits, so a rebuild that
      // changes nothing leaves the rows alone instead of replaying the entrance.
      /* @__PURE__ */ u(
        B.li,
        {
          initial: { opacity: 0, y: 4 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: r ? 0 : _.settle, ease: iv, delay: r ? 0 : m * 0.06 },
          children: /* @__PURE__ */ y(
            "button",
            {
              type: "button",
              "aria-pressed": n === m,
              onMouseEnter: () => i?.(m),
              onClick: () => i?.(n === m ? null : m),
              className: R(
                "flex w-full items-start gap-2 px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
                n === m && "bg-raised"
              ),
              children: [
                /* @__PURE__ */ u("span", { className: R("mt-0.5 shrink-0", h.severity === "fail" ? "text-fail" : "text-warn"), children: /* @__PURE__ */ u($, { name: h.severity === "fail" ? "xmark" : "warning" }) }),
                /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-col gap-1", children: [
                  /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: h.label || h.rule }),
                  /* @__PURE__ */ u("span", { className: "text-chat text-ink-soft", children: h.message })
                ] })
              ]
            }
          )
        },
        `${h.rule}:${h.message}`
      )
    )) })
  ] });
}
function A2({ asked: e, kept: t, placed: n, shown: i, onToggle: r }) {
  const o = e - t;
  return o <= 0 ? null : /* @__PURE__ */ y(
    "button",
    {
      type: "button",
      "aria-pressed": i,
      onClick: r,
      className: R(
        "flex w-full items-start gap-2 border-t border-line-soft px-4 py-2 text-left hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
        i && "bg-raised"
      ),
      children: [
        /* @__PURE__ */ u("span", { className: R("mt-0.5 shrink-0", i ? "text-sharp" : "text-muted"), children: /* @__PURE__ */ u($, { name: "eye" }) }),
        /* @__PURE__ */ y("span", { className: "flex min-w-0 flex-1 flex-col gap-1", children: [
          /* @__PURE__ */ y("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ y("span", { className: "mono-label text-ink", children: [
              o,
              " sharp ",
              o === 1 ? "edge" : "edges"
            ] }),
            /* @__PURE__ */ u("span", { className: "flex-1" }),
            /* @__PURE__ */ u("span", { className: "mono-caption text-accent-ink", children: i ? "Hide" : "Show" })
          ] }),
          /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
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
          ] })
        ] })
      ]
    }
  );
}
const rv = ee.out;
function C2({
  open: e = !0,
  revision: t,
  shownRevision: n,
  error: i
}) {
  const r = ie();
  return /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ y(
    B.div,
    {
      initial: { opacity: 0, y: -8 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -8 },
      transition: { duration: r ? 0 : _.settle, ease: rv },
      className: "flex items-start gap-2 bg-fail-wash px-4 py-2.5",
      children: [
        /* @__PURE__ */ u("span", { className: "mt-0.5 shrink-0 text-fail", children: /* @__PURE__ */ u($, { name: "warning" }) }),
        /* @__PURE__ */ y("span", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("span", { className: "mono-label text-fail", children: [
            nn(t),
            " failed at these values"
          ] }),
          i ? /* @__PURE__ */ u("span", { className: "text-chat text-ink", children: i }) : null,
          n != null ? /* @__PURE__ */ y("span", { className: "text-chat text-ink-soft", children: [
            "Showing ",
            nn(n).toLowerCase(),
            ", the last one that built."
          ] }) : null
        ] })
      ]
    }
  ) : null });
}
function N2({ children: e }) {
  return /* @__PURE__ */ y("div", { className: "panel chrome absolute top-4 left-4 flex h-7 items-center gap-2 rounded-full px-3", children: [
    /* @__PURE__ */ u("span", { className: "size-1.5 shrink-0 rounded-full bg-fail" }),
    /* @__PURE__ */ u("span", { className: "mono-label text-ink", children: e })
  ] });
}
const sv = ee.out;
function P2({ open: e, expected: t }) {
  return /* @__PURE__ */ u(ge, { children: e ? /* @__PURE__ */ u(ov, { expected: t ?? null }, "building") : null });
}
function ov({ expected: e }) {
  const t = ie(), [n] = F(() => performance.now()), [i, r] = F(0), [o, s] = F(!1);
  return O(() => {
    const a = setInterval(() => r((performance.now() - n) / 1e3), 100), l = requestAnimationFrame(() => s(!0));
    return () => {
      clearInterval(a), cancelAnimationFrame(l);
    };
  }, [n]), /* @__PURE__ */ y(
    B.div,
    {
      role: "status",
      initial: { opacity: 0, y: t ? 0 : -6 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: t ? 0 : -6 },
      transition: { duration: _.settle, ease: sv },
      className: "panel chrome pointer-events-none absolute top-4 left-1/2 z-10 flex h-8 -translate-x-1/2 items-center gap-2.5 overflow-hidden rounded-full pr-3.5 pl-3",
      children: [
        /* @__PURE__ */ u(
          "span",
          {
            "aria-hidden": !0,
            className: "size-3 shrink-0 rounded-full border-[1.5px] border-accent/25 border-t-accent motion-safe:animate-spin"
          }
        ),
        /* @__PURE__ */ u("span", { className: "mono-label whitespace-nowrap text-ink", children: "Rebuilding" }),
        /* @__PURE__ */ u("span", { className: "mono-label w-9 text-right whitespace-nowrap text-muted tabular-nums", children: hn(i) }),
        e ? /* @__PURE__ */ u("span", { "aria-hidden": !0, className: "absolute inset-x-0 bottom-0 h-0.5 bg-accent/15", children: /* @__PURE__ */ u(
          "span",
          {
            className: "block h-full origin-left bg-accent ease-out",
            style: {
              transform: `scaleX(${o ? 0.92 : 0})`,
              transitionProperty: "transform",
              transitionDuration: t ? "0ms" : `${Math.max(0.3, e) * 1e3}ms`
            }
          }
        ) }) : null
      ]
    }
  );
}
const av = ee.out;
function M2({
  version: e,
  installing: t = !1,
  onLater: n,
  onInstall: i,
  className: r
}) {
  const o = ie() === !0, s = o ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } };
  return /* @__PURE__ */ y(
    B.div,
    {
      ...s,
      transition: { duration: o ? 0 : _.settle, ease: av },
      className: R("panel flex w-[260px] flex-col gap-2 p-4", r),
      role: "status",
      children: [
        /* @__PURE__ */ u("span", { className: "mono-caption text-muted", children: "Update" }),
        /* @__PURE__ */ y("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ y("h2", { className: "font-display text-[15px] leading-5 tracking-[-0.02em] text-ink", children: [
            "nurb ",
            e,
            " is ready"
          ] }),
          /* @__PURE__ */ u("p", { className: "text-[13px] leading-[18px] text-muted", children: t ? "Closing and reopening nurb." : "Downloaded. Restart to finish." })
        ] }),
        /* @__PURE__ */ y("div", { className: "mt-1 flex items-center gap-2", children: [
          t || !n ? null : /* @__PURE__ */ u(we, { variant: "outline", onClick: n, children: "Later" }),
          /* @__PURE__ */ u(we, { variant: "accent", disabled: t, onClick: i, children: t ? "Restarting…" : "Restart now" })
        ] })
      ]
    }
  );
}
const lv = ee.out, Ua = [100, 93, 97, 88, 95, 91];
function cv(e, t) {
  return t > 1 && e === t - 1 ? 62 : Ua[(e * 7 + 3) % Ua.length];
}
function uv({ loading: e, delay: t = 120, minVisible: n = 380 }) {
  const [i, r] = F(!1), o = D(0);
  return O(() => {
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
function E2({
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
  const { showSkeleton: c } = uv({ loading: e, delay: o, minVisible: s }), f = ie(), d = D(null), h = D(null), [m, p] = F(!1), g = r ?? n * i, b = { duration: f ? 0 : _.settle, ease: lv };
  return O(() => {
    const x = d.current;
    if (!x || typeof ResizeObserver > "u") return;
    const k = () => p(x.scrollHeight - x.clientHeight > 1);
    k();
    const v = new ResizeObserver(k);
    return v.observe(x), h.current && v.observe(h.current), () => v.disconnect();
  }, []), /* @__PURE__ */ y(
    "div",
    {
      ref: d,
      "aria-busy": e,
      "aria-label": a,
      tabIndex: m ? 0 : void 0,
      style: { height: g },
      className: R("relative grid overflow-y-auto overscroll-contain text-ink-soft", l),
      children: [
        /* @__PURE__ */ u(
          B.div,
          {
            ref: h,
            className: "col-start-1 row-start-1 min-w-0",
            initial: !1,
            animate: { opacity: c ? 0 : 1 },
            transition: b,
            style: { pointerEvents: c ? "none" : void 0 },
            children: t
          }
        ),
        /* @__PURE__ */ u(ge, { initial: !1, children: c ? /* @__PURE__ */ u(
          B.div,
          {
            "aria-hidden": !0,
            "data-skeleton": !0,
            className: "pointer-events-none col-start-1 row-start-1 w-full self-start",
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
            transition: b,
            children: Array.from({ length: n }, (x, k) => /* @__PURE__ */ u("div", { className: "flex items-center", style: { height: i }, children: /* @__PURE__ */ u("div", { className: "h-[8px] rounded-[3px] bg-raised", style: { width: `${cv(k, n)}%` } }) }, k))
          },
          "skeleton"
        ) : null }),
        a ? /* @__PURE__ */ u("span", { role: "status", className: "sr-only", children: e ? "" : `${a} loaded` }) : null
      ]
    }
  );
}
const Wa = ee.out, Ha = 0.35, fv = 2200;
function D2({
  value: e,
  max: t = 100,
  segments: n,
  label: i = "Progress",
  pendingLabel: r = "Working",
  completeLabel: o = "Complete",
  className: s
}) {
  const a = ie(), l = Ne(), [c, f] = F(0), d = e === null;
  O(() => {
    if (!d || a) return;
    const v = performance.now();
    let T = requestAnimationFrame(function E() {
      const C = Ha * (1 - Math.exp(-(performance.now() - v) / fv));
      f((S) => Math.max(S, C)), Ha - C > 2e-3 && (T = requestAnimationFrame(E));
    });
    return () => cancelAnimationFrame(T);
  }, [d, a]);
  const h = e === null || t <= 0 ? 0 : Math.min(1, Math.max(0, e / t)), m = Math.max(d ? c : 0, h), p = n ? Math.round(m * n) / n : m, g = Math.round(p * 100), b = !d && p >= 1, x = d ? {} : { "aria-valuenow": Math.round(h * t * 100) / 100, "aria-valuetext": `${g}%` }, k = { duration: a ? 0 : _.settle, ease: Wa };
  return /* @__PURE__ */ y("div", { className: R("w-full", s), children: [
    /* @__PURE__ */ y("div", { className: "flex items-baseline justify-between gap-3", children: [
      /* @__PURE__ */ u("span", { id: l, className: "mono-label truncate text-ink-soft", children: i }),
      /* @__PURE__ */ y("span", { "aria-hidden": !0, className: "grid shrink-0 justify-items-end", children: [
        /* @__PURE__ */ u(
          B.span,
          {
            className: "mono-label col-start-1 row-start-1 whitespace-nowrap text-muted",
            initial: !1,
            animate: { opacity: d ? 1 : 0 },
            transition: k,
            children: r
          }
        ),
        /* @__PURE__ */ y(
          B.span,
          {
            className: "mono-value col-start-1 row-start-1 whitespace-nowrap text-ink",
            initial: !1,
            animate: { opacity: d ? 0 : 1 },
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
        ...x,
        className: "mt-2 h-[8px] overflow-hidden rounded-[3px] bg-raised",
        children: n ? /* @__PURE__ */ u("div", { className: "flex h-full gap-px", "data-cells": n, children: Array.from({ length: n }, (v, T) => /* @__PURE__ */ u(
          B.span,
          {
            "data-lit": T < Math.round(p * n) ? "" : void 0,
            className: "h-full flex-1 bg-accent first:rounded-l-[3px] last:rounded-r-[3px]",
            initial: !1,
            animate: { opacity: T < Math.round(p * n) ? 1 : 0.12 },
            transition: { duration: a ? 0 : _.tick, ease: Wa }
          },
          T
        )) }) : /* @__PURE__ */ u(
          B.span,
          {
            className: "block h-full origin-left rounded-[3px] bg-accent",
            initial: !1,
            animate: { scaleX: p },
            transition: k
          }
        )
      }
    ),
    /* @__PURE__ */ u("span", { "aria-live": "polite", className: "sr-only", children: b ? o : d ? r : "" })
  ] });
}
const zi = ee.out, Ga = { duration: 0 }, Ka = {
  warn: { surface: "bg-warn-wash border-warn/25", mark: "text-warn" },
  fail: { surface: "bg-fail-wash border-fail/25", mark: "text-fail" },
  neutral: { surface: "bg-raised border-line", mark: "text-ink" }
};
function dv({
  state: e,
  defaultState: t = "open",
  onStateChange: n,
  onDismiss: i
} = {}) {
  const [r, o] = F(t), s = e ?? r, a = D(n);
  a.current = n;
  const l = D(i);
  l.current = i;
  const c = J((p) => {
    o(p), a.current?.(p);
  }, []), f = J(() => c("folded"), [c]), d = J(() => c("open"), [c]), h = J(() => c(s === "open" ? "folded" : "open"), [c, s]), m = J(() => {
    c("dismissed"), l.current?.();
  }, [c]);
  return {
    state: s,
    open: s === "open",
    folded: s === "folded",
    dismissed: s === "dismissed",
    fold: f,
    expand: d,
    toggle: h,
    dismiss: m
  };
}
function R2({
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
  dismissLabel: f = "Dismiss notice",
  className: d
}) {
  const h = ie() === !0, m = Ne(), p = `${m}-body`, g = `${m}-title`, { state: b, open: x, dismissed: k, toggle: v, fold: T, dismiss: E } = dv({
    state: s,
    defaultState: a,
    onStateChange: l,
    onDismiss: c
  }), C = !!(t || n || i), S = { duration: h ? 0 : _.settle, ease: zi };
  return /* @__PURE__ */ y(W, { children: [
    /* @__PURE__ */ u(
      B.div,
      {
        initial: { height: 0, opacity: 0 },
        animate: { height: k ? 0 : "auto", opacity: k ? 0 : 1 },
        transition: S,
        style: { overflow: "hidden" },
        children: /* @__PURE__ */ y(
          "div",
          {
            role: "region",
            "aria-labelledby": g,
            className: R("rounded-[12px] border", Ka[r].surface, d),
            children: [
              /* @__PURE__ */ y("div", { className: "flex items-center gap-2 p-2.5", children: [
                /* @__PURE__ */ u("span", { "aria-hidden": "true", className: R("flex shrink-0", Ka[r].mark), children: /* @__PURE__ */ u($, { name: r === "neutral" ? "box" : "warning" }) }),
                C ? /* @__PURE__ */ y(
                  "button",
                  {
                    type: "button",
                    onClick: v,
                    onKeyDown: (N) => {
                      N.key !== "Escape" || !x || (N.stopPropagation(), T());
                    },
                    "aria-expanded": x,
                    "aria-controls": p,
                    className: "chrome group flex min-w-0 flex-1 items-center gap-2 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    children: [
                      /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                      /* @__PURE__ */ u(
                        B.span,
                        {
                          "aria-hidden": "true",
                          className: "flex shrink-0 text-muted group-hover:text-ink",
                          initial: !1,
                          animate: { rotate: x ? 180 : 0 },
                          transition: h ? Ga : { duration: _.tick, ease: zi },
                          children: /* @__PURE__ */ u($, { name: "chevron-down" })
                        }
                      )
                    ]
                  }
                ) : /* @__PURE__ */ u("span", { id: g, className: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-ink", children: e }),
                o ? /* @__PURE__ */ u(Ns, { icon: "xmark", label: f, onClick: E }) : null
              ] }),
              C ? /* @__PURE__ */ u(
                B.div,
                {
                  id: p,
                  inert: !x,
                  initial: !1,
                  animate: { height: x ? "auto" : 0, opacity: x ? 1 : 0 },
                  transition: h ? Ga : { height: S, opacity: { duration: _.tick, ease: zi, delay: x ? 0.05 : 0 } },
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
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: b === "dismissed" ? "Notice dismissed." : "" })
  ] });
}
const hv = ee.out, Sr = { duration: 0 }, pv = { duration: _.coast, ease: "linear", repeat: 1 / 0 };
function L2({ linger: e = 2e3 } = {}) {
  const [t, n] = F(null), i = D(0), r = D(null), o = J(() => {
    r.current && clearTimeout(r.current), r.current = null;
  }, []), s = J(
    (d) => {
      o(), i.current += 1;
      const h = `activity-${i.current}`;
      return n({ ...d, id: h, tone: "working" }), h;
    },
    [o]
  ), a = J((d) => {
    n((h) => h && { ...h, ...d });
  }, []), l = J(() => {
    o(), n(null);
  }, [o]), c = J(
    (d) => {
      n((h) => h && { ...h, ...d, tone: "done" }), o(), r.current = setTimeout(() => {
        r.current = null, n(null);
      }, e);
    },
    [o, e]
  ), f = J(
    (d) => {
      o(), n((h) => h && { ...h, ...d, tone: "fail" });
    },
    [o]
  );
  return O(() => o, [o]), { activity: t, start: s, update: a, succeed: c, fail: f, dismiss: l };
}
function V2({
  activity: e,
  onDismiss: t,
  label: n = "Activity",
  className: i
}) {
  const r = ie() === !0, [o, s] = F(""), a = D(/* @__PURE__ */ new Set()), l = e?.tone ?? "working";
  return O(() => {
    if (!e) return;
    const c = `${e.id}:${l}`;
    a.current.has(c) || (a.current.add(c), s(
      l === "working" ? `${e.title} started.` : l === "done" ? `${e.title} finished.` : `${e.title} failed.`
    ));
  }, [e, l]), /* @__PURE__ */ y("div", { role: "region", "aria-label": n, className: R("pointer-events-none flex justify-center", i), children: [
    /* @__PURE__ */ u(ge, { initial: !1, mode: "wait", children: e ? /* @__PURE__ */ y(
      B.div,
      {
        initial: r ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: r ? { opacity: 0, transition: Sr } : { opacity: 0, y: -8, scale: 0.97 },
        transition: r ? Sr : { duration: _.settle, ease: hv },
        style: { transformOrigin: "50% 0%" },
        className: "pointer-events-auto flex max-w-[320px] items-center gap-2 rounded-[12px] border border-line bg-ground px-3 py-2 shadow-[var(--shadow-panel)]",
        children: [
          /* @__PURE__ */ u(mv, { tone: l, reduced: r }),
          /* @__PURE__ */ y("span", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ u("span", { className: "block truncate text-[13px] leading-5 font-medium text-ink", children: e.title }),
            e.detail ? /* @__PURE__ */ u("span", { className: "mono-caption block truncate text-muted", children: e.detail }) : null
          ] }),
          t && l !== "working" ? /* @__PURE__ */ u(Ns, { icon: "xmark", label: "Dismiss activity", onClick: t }) : null
        ]
      },
      e.id
    ) : null }),
    /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: o })
  ] });
}
function mv({ tone: e, reduced: t }) {
  return e === "done" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-pass", "data-tone": "done", children: /* @__PURE__ */ u($, { name: "check" }) }) : e === "fail" ? /* @__PURE__ */ u("span", { className: "flex shrink-0 text-fail", "data-tone": "fail", children: /* @__PURE__ */ u($, { name: "warning" }) }) : /* @__PURE__ */ u(
    B.span,
    {
      className: "flex shrink-0 text-accent",
      "data-tone": "working",
      style: { transformOrigin: "50% 50%" },
      animate: t ? void 0 : { rotate: 360 },
      transition: t ? Sr : pv,
      children: /* @__PURE__ */ u($, { name: "loader" })
    }
  );
}
const gv = ee.out, qa = { duration: 0 }, yv = (e) => `${e} new ${e === 1 ? "item" : "items"}`;
function F2({
  count: e,
  onClick: t,
  anchor: n = "bottom",
  label: i = yv,
  className: r
}) {
  const o = ie() === !0, [s, a] = F(0);
  O(() => {
    if (e === 0) {
      a(0);
      return;
    }
    const f = setTimeout(() => a(e), 700);
    return () => clearTimeout(f);
  }, [e]);
  const l = i(e), c = n === "bottom" ? 10 : -10;
  return /* @__PURE__ */ y(
    "div",
    {
      className: R(
        "pointer-events-none absolute inset-x-0 z-10 flex justify-center",
        n === "bottom" ? "bottom-2" : "top-2",
        r
      ),
      children: [
        /* @__PURE__ */ u(ge, { initial: !1, children: e > 0 ? /* @__PURE__ */ y(
          B.button,
          {
            type: "button",
            onClick: t,
            "aria-label": l,
            initial: o ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: c },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: o ? { opacity: 0, transition: qa } : { opacity: 0, scale: 0.96, y: c * 0.5 },
            transition: o ? qa : { duration: _.settle, ease: gv },
            className: "chrome btn-label pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-line bg-ground pr-3 pl-2.5 text-ink-soft shadow-[var(--shadow-panel)] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            children: [
              /* @__PURE__ */ u("span", { "aria-hidden": "true", className: R("flex text-accent", n === "bottom" && "rotate-180"), children: /* @__PURE__ */ u($, { name: "arrow-up" }) }),
              /* @__PURE__ */ u("span", { className: "tabular-nums", "aria-hidden": "true", children: l })
            ]
          }
        ) : null }),
        /* @__PURE__ */ u("span", { role: "status", "aria-live": "polite", className: "sr-only", children: s > 0 ? i(s) : "" })
      ]
    }
  );
}
const Zu = ee.out, xt = { duration: 0 };
function xv({ steps: e, current: t, failed: n = !1 }) {
  const i = !n && t >= e.length, r = e.map((a, l) => ({
    ...a,
    status: l < t ? "done" : l === t && n ? "failed" : l === t && !i ? "active" : "pending"
  })), o = r.find((a) => a.status === "active"), s = n ? `Failed at ${e[Math.min(t, e.length - 1)]?.label ?? "step"}` : i ? `All ${e.length} steps complete` : o ? `${o.label}, step ${t + 1} of ${e.length}` : "";
  return { rows: r, complete: i, failed: n, sentence: s };
}
function bv({ reduced: e }) {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "11", height: "11", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u(
    B.polyline,
    {
      points: "216 72 104 184 48 128",
      stroke: "currentColor",
      strokeWidth: "26",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      initial: { pathLength: 0 },
      animate: { pathLength: 1 },
      transition: { duration: e ? 0 : _.settle, ease: Zu }
    }
  ) });
}
function vv() {
  return /* @__PURE__ */ u("svg", { viewBox: "0 0 256 256", width: "10", height: "10", fill: "none", "aria-hidden": !0, children: /* @__PURE__ */ u("path", { d: "M200 56 56 200 M56 56l144 144", stroke: "currentColor", strokeWidth: "26", strokeLinecap: "round" }) });
}
function wv({ reduced: e }) {
  return /* @__PURE__ */ y(
    B.svg,
    {
      viewBox: "0 0 16 16",
      className: "size-3",
      "aria-hidden": !0,
      animate: { rotate: e ? 0 : 360 },
      transition: e ? xt : { duration: _.coast / 2, ease: "linear", repeat: 1 / 0 },
      children: [
        /* @__PURE__ */ u("circle", { cx: "8", cy: "8", r: "6", fill: "none", stroke: "currentColor", strokeOpacity: "0.25", strokeWidth: "2" }),
        /* @__PURE__ */ u("path", { d: "M8 2 a6 6 0 0 1 6 6", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })
      ]
    }
  );
}
const kv = {
  done: "text-ink-soft",
  active: "font-medium text-ink",
  failed: "font-medium text-fail",
  pending: "text-faint"
};
function I2({
  steps: e,
  current: t,
  failed: n = !1,
  label: i = "Task progress",
  className: r
}) {
  const { rows: o, complete: s, sentence: a } = xv({ steps: e, current: t, failed: n }), l = ie() === !0, [c, f] = F("");
  O(() => {
    if (!a) return;
    const h = setTimeout(() => f(a), 500);
    return () => clearTimeout(h);
  }, [a]);
  const d = { duration: l ? 0 : _.settle, ease: Zu };
  return /* @__PURE__ */ y("div", { className: R("w-full", r), children: [
    /* @__PURE__ */ u("ol", { "aria-label": i, className: "space-y-0.5", children: o.map((h) => /* @__PURE__ */ y(
      "li",
      {
        "data-status": h.status,
        "aria-current": h.status === "active" ? "step" : void 0,
        className: "flex h-7 items-center gap-2.5 px-1",
        children: [
          /* @__PURE__ */ u("span", { className: "relative grid size-4 shrink-0 place-items-center", children: /* @__PURE__ */ u(ge, { initial: !1, children: h.status === "done" ? /* @__PURE__ */ u(
            B.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-pass-wash text-pass",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: xt },
              transition: d,
              children: /* @__PURE__ */ u(bv, { reduced: l })
            },
            "done"
          ) : h.status === "failed" ? /* @__PURE__ */ u(
            B.span,
            {
              className: "col-start-1 row-start-1 grid size-4 place-items-center rounded-[3px] bg-fail-wash text-fail",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: xt },
              transition: d,
              children: /* @__PURE__ */ u(vv, {})
            },
            "failed"
          ) : h.status === "active" ? /* @__PURE__ */ u(
            B.span,
            {
              className: "col-start-1 row-start-1 text-accent",
              initial: { opacity: l ? 1 : 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: xt },
              transition: d,
              children: /* @__PURE__ */ u(wv, { reduced: l })
            },
            "active"
          ) : /* @__PURE__ */ u(
            B.span,
            {
              className: "col-start-1 row-start-1 size-[5px] rounded-[3px] bg-line",
              initial: { opacity: 1 },
              animate: { opacity: 1 },
              exit: { opacity: 0, transition: xt },
              transition: xt
            },
            "pending"
          ) }) }),
          /* @__PURE__ */ u("span", { className: R("mono-id min-w-0 flex-1 truncate transition-colors", kv[h.status]), children: h.label }),
          h.meta ? /* @__PURE__ */ u(
            "span",
            {
              "aria-hidden": h.status !== "done",
              className: R(
                "mono-caption shrink-0 text-faint transition-opacity",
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
const Tv = ee.out, Ju = /-?\d*\.?\d+/g, Sv = "12", Av = {
  "check-close": [
    ["M 5 12.5 L 10 17.5 L 19.5 7", "M 12 12 L 12 12 L 12 12"],
    ["M 6.5 6.5 L 12 12 L 17.5 17.5", "M 17.5 6.5 L 12 12 L 6.5 17.5"]
  ],
  "plus-minus": [
    ["M 5 12 L 19 12", "M 12 5 L 12 19"],
    ["M 5 12 L 19 12", "M 5 12 L 19 12"]
  ]
};
function Cv(e) {
  const t = e.match(Ju);
  return !t || t.length < 4 ? !1 : t.every((n, i) => n === t[i % 2]);
}
function Nv(e, t) {
  const n = e.reduce((r, o) => Math.max(r, o.length), 0), i = e[t] ?? e[0];
  return Array.from({ length: n }, (r, o) => {
    const s = i[o], a = e.find((c) => c[o] !== void 0)?.[o] ?? "", l = s ?? a.replace(Ju, Sv);
    return { key: o, d: l, visible: !Cv(l) };
  });
}
function O2({
  preset: e = "check-close",
  active: t = 0,
  size: n = 12,
  strokeWidth: i = 1.75,
  label: r,
  className: o
}) {
  const s = Av[e], a = typeof t == "boolean" ? t ? 1 : 0 : Math.min(Math.max(Math.trunc(t), 0), 1), l = he(() => Nv(s, a), [s, a]), f = ie() ? { duration: 0 } : { duration: _.settle, ease: Tv };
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
      children: l.map((d) => /* @__PURE__ */ u(
        B.path,
        {
          initial: !1,
          animate: { d: d.d, opacity: d.visible ? 1 : 0 },
          transition: f
        },
        d.key
      ))
    }
  );
}
const ef = ee.out;
function Pv({ value: e }) {
  const t = ie() === !0;
  return /* @__PURE__ */ u("span", { className: "relative inline-flex h-[13px] overflow-hidden leading-[13px] tabular-nums", children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ u(
    B.span,
    {
      initial: t ? { opacity: 0 } : { y: 13, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      exit: t ? { opacity: 0 } : { y: -13, opacity: 0 },
      transition: { duration: t ? 0 : _.tick, ease: ef },
      children: e
    },
    e
  ) }) });
}
function B2({
  questions: e,
  onAnswer: t,
  className: n
}) {
  const [i, r] = F(0), o = D(!1), s = e.length;
  O(() => {
    if (s === 0) {
      o.current = !1, r(0);
      return;
    }
    o.current || (o.current = !0, Qe("scan"));
  }, [s]);
  const a = vs(!0), l = e[0];
  if (!l) return null;
  const c = i + s, f = Math.min(i + 1, c), d = (h) => {
    r((m) => m + 1), t(l.id, h);
  };
  return /* @__PURE__ */ y("div", { className: R("flex flex-col gap-2.5 rounded-[6px] bg-raised p-3", n), children: [
    c > 1 ? /* @__PURE__ */ y("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ y("span", { "aria-hidden": "true", className: "mono-caption flex items-center gap-1 text-faint", children: [
        /* @__PURE__ */ u(Pv, { value: f }),
        "of ",
        c
      ] }),
      /* @__PURE__ */ y("span", { className: "sr-only", children: [
        "Question ",
        f,
        " of ",
        c
      ] })
    ] }) : null,
    /* @__PURE__ */ u(B.div, { style: a.style, animate: a.animate, transition: a.transition, onAnimationComplete: a.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: a.ref, children: /* @__PURE__ */ u(ge, { initial: !1, mode: "popLayout", children: /* @__PURE__ */ y(
      B.div,
      {
        initial: { y: 12, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: _.settle, ease: ef },
        className: "flex flex-col gap-2.5",
        children: [
          /* @__PURE__ */ u("p", { className: "text-chat text-ink", children: l.title }),
          l.detail ? /* @__PURE__ */ u("p", { className: "mono-caption text-muted", children: l.detail }) : null,
          /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1.5", children: l.actions.map((h) => /* @__PURE__ */ u(we, { variant: h.variant ?? "outline", onClick: () => d(h.id), children: h.label }, h.id)) })
        ]
      },
      l.id
    ) }) }) })
  ] });
}
const Mv = /def\s+\w+\s*\(([\s\S]*?)\)\s*(?:->[^:]*?)?:/;
function Ev(e) {
  const t = [];
  let n = 0, i = 0;
  for (let r = 0; r < e.length; r++) {
    const o = e[r];
    o === "(" || o === "[" || o === "{" ? n++ : o === ")" || o === "]" || o === "}" ? n-- : o === "," && n === 0 && (t.push(e.slice(i, r)), i = r + 1);
  }
  return t.push(e.slice(i)), t;
}
function Ya(e) {
  const t = /* @__PURE__ */ new Map(), n = e.match(Mv);
  if (!n) return t;
  for (const i of Ev(n[1])) {
    const r = i.indexOf("=");
    if (r < 0) continue;
    const o = i.slice(0, r).split(":")[0].trim(), s = i.slice(r + 1).trim();
    !/^[A-Za-z_]\w*$/.test(o) || !s || t.set(o, s);
  }
  return t;
}
function Dv(e, t) {
  const n = Ya(e), i = Ya(t), r = [];
  for (const [o, s] of i) {
    const a = n.get(o);
    a === void 0 ? r.push(`added ${o}`) : a !== s && r.push(`${o} ${a} to ${s}`);
  }
  for (const o of n.keys())
    i.has(o) || r.push(`removed ${o}`);
  return r;
}
function Rv(e, t) {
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
function Lv(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = typeof t.part_name == "string" ? t.part_name : null;
  return n ? typeof t.old_string == "string" && typeof t.new_string == "string" ? { name: n, before: t.old_string, after: t.new_string } : typeof t.source == "string" ? { name: n, after: t.source } : null : null;
}
const Xa = 12;
function $2({ input: e, className: t }) {
  const [n, i] = F(null), [r, o] = F(!1), s = vs(n !== null), a = Lv(e), l = a?.before !== void 0 ? Dv(a.before, a.after) : [];
  if (!a) return null;
  const c = l.length > 0 ? l : [`edited ${a.name}`], f = Rv(a.before ?? "", a.after), d = r ? f : f.slice(0, Xa);
  return /* @__PURE__ */ y("div", { className: R("flex flex-col gap-1.5", t), children: [
    /* @__PURE__ */ u("div", { className: "flex flex-wrap gap-1", children: c.map((h) => /* @__PURE__ */ u(
      "button",
      {
        type: "button",
        "aria-expanded": n === h,
        onClick: () => i((m) => m === h ? null : h),
        className: R(
          "mono-caption rounded-[3px] bg-raised px-1.5 py-0.5 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
          n === h && "text-ink"
        ),
        children: h
      },
      h
    )) }),
    /* @__PURE__ */ u(B.div, { style: s.style, animate: s.animate, transition: s.transition, onAnimationComplete: s.onAnimationComplete, children: /* @__PURE__ */ u("div", { ref: s.ref, children: n !== null && f.length > 0 ? /* @__PURE__ */ y("div", { className: "flex flex-col rounded-[3px] bg-raised py-1", children: [
      d.map((h, m) => /* @__PURE__ */ y(
        "span",
        {
          className: R(
            "px-2 font-mono text-[11.5px] leading-[17px] break-words whitespace-pre-wrap",
            h.sign === "+" ? "bg-pass-wash text-ink-soft" : "bg-fail-wash text-ink-soft"
          ),
          children: [
            h.sign,
            " ",
            h.text
          ]
        },
        m
      )),
      !r && f.length > Xa ? /* @__PURE__ */ u(
        "button",
        {
          type: "button",
          onClick: () => o(!0),
          className: "mono-caption self-start px-2 pt-1 text-faint hover:text-ink",
          children: "show more"
        }
      ) : null
    ] }) : null }) })
  ] });
}
const tf = ee.out;
function j2({ active: e, label: t = "Drop the photo here" }) {
  const n = ie() === !0;
  return /* @__PURE__ */ u(ge, { initial: !1, children: e ? /* @__PURE__ */ u(
    B.div,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: n ? 0 : _.tick, ease: tf },
      className: "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-[6px] border border-dashed border-accent bg-accent-wash",
      children: /* @__PURE__ */ u("span", { className: "btn-label text-accent-ink", children: t })
    }
  ) : null });
}
function z2({
  lines: e,
  active: t,
  everyMs: n = 4e3,
  className: i
}) {
  const [r, o] = F(0), s = ie() === !0;
  return O(() => {
    if (!t || e.length < 2) return;
    const a = setInterval(() => o((l) => (l + 1) % e.length), n);
    return () => clearInterval(a);
  }, [t, e.length, n]), !t || e.length === 0 ? null : /* @__PURE__ */ u("span", { "aria-hidden": "true", className: R("pointer-events-none absolute inset-0 block", i), children: /* @__PURE__ */ u(ge, { initial: !1, children: /* @__PURE__ */ u(
    B.span,
    {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: s ? 0 : _.settle, ease: tf },
      className: "absolute inset-x-0 top-0 block",
      children: e[r % e.length]
    },
    r % e.length
  ) }) });
}
export {
  fx as ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS,
  a2 as AddPrinterDialog,
  B2 as ApprovalCard,
  Zv as AssistantMarkdown,
  qb as BlurUpImage,
  Qv as BuildCard,
  C2 as BuildFailedBanner,
  we as Button,
  v2 as ChatPanel,
  R2 as CollapsibleBanner,
  l2 as ConfirmDialog,
  z2 as CyclingPlaceholder,
  db as DetentMarks,
  j2 as DropHint,
  $2 as EditChips,
  h2 as EmptyProject,
  d2 as EmptyShelf,
  s2 as ExportMenu,
  S2 as FindingsList,
  Bu as Floating,
  g2 as FloatingHeader,
  Zb as HeaderCell,
  y2 as HeaderDivider,
  b2 as HeaderIcons,
  x2 as HeaderStack,
  jb as HoldToConfirm,
  $ as Icon,
  Ns as IconButton,
  O2 as IconMorph,
  Uu as IsoBox,
  V2 as LiveActivity,
  ub as LoadingButton,
  c2 as Lockup,
  e2 as MeasurementCard,
  Wu as Menu,
  F2 as NewItemsPill,
  Ms as PanelStrip,
  w2 as ParamRail,
  vb as ParamSlider,
  r2 as ParamsPanel,
  u2 as PartCard,
  o2 as PrinterMenu,
  D2 as ProgressBar,
  f2 as ProjectCard,
  k2 as RailDisclosure,
  Ta as SegmentedControl,
  A2 as SharpEdges,
  n2 as SizeCard,
  E2 as SkeletonSwap,
  Jv as SpecCard,
  p2 as Stage,
  P2 as StageBuilding,
  Qb as StageColumn,
  m2 as StageEmpty,
  N2 as StageNotice,
  I2 as TaskSteps,
  nu as ToolStepCard,
  D0 as ToolStepGroup,
  M2 as UpdateCard,
  T2 as ValueFlash,
  i2 as ViewerIsland,
  Tr as adjustable,
  t2 as askedSizes,
  Nb as bedLine,
  zu as brand,
  Rv as changedLines,
  gx as changedSize,
  Zc as clock,
  Qe as cue,
  Ou as decimals,
  Dv as diffDefaults,
  mb as dirtyValues,
  _ as duration,
  ee as ease,
  hn as elapsedLabel,
  T0 as formatBbox,
  Xv as initials,
  il as isDark,
  Ya as keywordDefaults,
  _v as readSoundPrefs,
  _f as readThemeChoice,
  Jc as relativeTime,
  nn as rev,
  Uv as setSoundEnabled,
  Wv as setSoundVolume,
  Hv as setThemeChoice,
  hb as sliderRange,
  Lv as sourceEdit,
  Yv as stackLabel,
  Gv as startTheme,
  Mt as tidy,
  lb as useAsyncAction,
  vs as useAutoHeight,
  Kb as useBlurUpImage,
  dv as useCollapsibleBanner,
  Hu as useContextMenu,
  Kv as useCopyToClipboard,
  $b as useHoldToConfirm,
  rl as useIsDark,
  L2 as useLiveActivity,
  uv as useSkeletonSwap,
  fb as useSliderDetents,
  xv as useTaskSteps,
  Qu as useValueFlash,
  $e as words
};
