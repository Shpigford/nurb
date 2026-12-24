import { useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Lockup } from "@nurb/ui";

// When each part of it ends, in ms: the whole cube, the arc, the bounce, the words.
const WHOLE = 120;
const LANDS = 420;
const RESTS = 560;
const SAID = 800;

// Where the corner sits in the cube, and where it lies beside the name, in px from the row's top left.
const HOME = [20.3, 29.1];
const BESIDE = [170, 36.6];
const ARC = 28;

const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));

/** The logo on the About page. It is a cube with a corner cut off, and a click gets that corner out. The row keeps
 *  its height, so nothing on the page moves for it. */
export default function Offcut() {
  const still = useReducedMotion() === true;
  const [out, setOut] = useState(false);
  // One clock for all of it, so a second click turns round wherever the corner is.
  const t = useMotionValue(0);
  const whole = useTransform(t, (t) => (t > 0 && t < WHOLE ? 1 : 0));
  const loose = useTransform(t, (t) => (t >= WHOLE ? 1 : 0));
  const said = useTransform(t, (t) => part(t, RESTS, SAID));
  const way = useTransform(t, (t) => {
    const p = part(t, WHOLE, LANDS);
    const x = HOME[0] + (BESIDE[0] - HOME[0]) * p;
    const y = HOME[1] + (BESIDE[1] - HOME[1]) * p - 4 * ARC * p * (1 - p) - 2 * Math.sin(Math.PI * part(t, LANDS, RESTS));
    return `translate(${x}px, ${y}px) rotate(${60 * (1 - p)}deg)`;
  });
  const click = () => {
    setOut(!out);
    const to = out ? 0 : SAID;
    if (still) t.jump(to);
    else animate(t, to, { duration: Math.abs(to - t.get()) / 1000, ease: "linear" });
  };
  return (
    <div className="relative flex h-[46px] shrink-0 items-end">
      <button
        type="button"
        aria-label={`nurb. ${out ? "Put back" : "Show"} the corner cut off the logo`}
        onClick={click}
        className="relative flex cursor-default rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <Lockup size="about" />
        <motion.svg aria-hidden width="148" height="41" viewBox="0 0 165.53 45.81" className="absolute inset-0" style={{ opacity: whole }}>
          <g transform="translate(0 4.23) scale(1.89)" stroke="#A32409" strokeWidth="0.5" strokeLinejoin="round">
            <polygon fill="#FF7050" points="3.34,7 3.42,6.86 3.51,6.74 3.61,6.62 3.72,6.51 3.84,6.41 3.96,6.32 4.09,6.24 10.97,2.27 11.25,2.14 11.54,2.05 11.85,2 12.15,2 12.46,2.05 12.75,2.14 13.03,2.27 19.91,6.24 20.04,6.32 20.16,6.41 20.28,6.51 20.39,6.62 20.49,6.74 20.58,6.86 20.66,7 12,12" />
            <polygon fill="#F0421F" points="12,22 11.85,21.99 11.69,21.98 11.54,21.95 11.39,21.91 11.25,21.86 11.1,21.8 10.97,21.72 4.09,17.75 3.84,17.58 3.61,17.37 3.42,17.13 3.27,16.86 3.15,16.57 3.08,16.27 3.06,15.97 3.06,8.03 3.07,7.87 3.08,7.72 3.11,7.57 3.15,7.42 3.2,7.27 3.27,7.13 3.34,7 12,12" />
            <polygon fill="#C42D12" points="20.66,7 20.73,7.13 20.8,7.27 20.85,7.42 20.89,7.57 20.92,7.72 20.93,7.87 20.94,8.03 20.94,15.97 20.92,16.27 20.85,16.57 20.73,16.86 20.58,17.13 20.39,17.37 20.16,17.58 19.91,17.75 13.03,21.72 12.9,21.8 12.75,21.86 12.61,21.91 12.46,21.95 12.31,21.98 12.15,21.99 12,22 12,12" />
          </g>
        </motion.svg>
      </button>
      <motion.svg aria-hidden width="1" height="1" className="pointer-events-none absolute top-0 left-0 overflow-visible" style={{ opacity: loose, transform: way, transformOrigin: "0 0" }}>
        <g stroke="#A32409" strokeLinejoin="round">
          <polygon points="0,-10.4 -9,5.2 0,0" fill="#FF7050" />
          <polygon points="0,-10.4 0,0 9,5.2" fill="#C42D12" />
          <polygon points="-9,5.2 9,5.2 0,0" fill="#F0421F" />
        </g>
      </motion.svg>
      <motion.p aria-hidden style={{ opacity: said }} className="pointer-events-none absolute bottom-0.5 left-[192px] text-[13px] leading-[18px] whitespace-nowrap text-ink-soft">
        The corner we cut off. We kept it, in case.
      </motion.p>
      <span role="status" className="sr-only">{out ? "The corner cut off the logo is beside it now." : ""}</span>
    </div>
  );
}
