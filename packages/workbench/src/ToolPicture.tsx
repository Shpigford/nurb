import clsx from "clsx";
import { useIsDark } from "@nurb/ui";

const FILES = import.meta.glob<string>("./tool-pictures/*.png", { eager: true, query: "?url", import: "default" });

const HEIGHT = { 28: 28, 40: 40, 56: 42, 96: 72 } as const;

/** A tool or a material, drawn for exactly this size: the lines are too thin or too thick at any other.
 *  13 tools and a cutting service at 40 and 28, that service and the twelve tiles of the setup at 96 and 56 too, and six materials at 40 and 28. */
export default function ToolPicture({ tool, size, tape, className }: { tool: string; size: keyof typeof HEIGHT; /** The letters on a toolbox, from `tapes`, for a tool without a drawing of its own. */ tape?: string; className?: string }) {
  const theme = useIsDark() ? ".dark" : "";
  const taped = tape && tool === "other" && (size === 28 || size === 40);
  const file = (scale: string) => FILES[`./tool-pictures/${tool}-${size}${scale}${theme}.png`];
  const picture = (
    <img
      src={file("")}
      srcSet={`${file("")} 1x, ${file("@2x")} 2x`}
      width={size}
      height={HEIGHT[size]}
      alt=""
      draggable={false}
      className={clsx("shrink-0", !taped && className)}
    />
  );
  if (!taped) return picture;
  return (
    <span className={clsx("relative shrink-0", className)}>
      {picture}
      <Tape size={size as 28 | 40}>{tape}</Tape>
    </span>
  );
}

// The toolbox's front, in each drawing's own px: the strip's left edge from top to bottom, how far it goes and how
// steeply it falls. The bigger drawing has two clasps, and the strip goes between them.
const FRONT = { 28: { x: 3.5, top: 10.3, tall: 8.4, wide: 11 }, 40: { x: 9.1, top: 17.7, tall: 9.6, wide: 9.6 } } as const;
const FALLS = 0.4727;
// Letters that stand on a line. The others fill their whole square, and Arabic ones hang below the line.
const ON_A_LINE = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{N}]+$/u;

/** A strip of masking tape with what somebody would write on it. The name stands beside every one of them, so nobody has to read it. */
function Tape({ size, children }: { size: 28 | 40; children: string }) {
  const { x, top, tall, wide } = FRONT[size];
  const line = ON_A_LINE.test(children);
  const type = children.length > 1 ? Math.min(tall * 0.8, wide * 0.6) : Math.min(tall, wide * 0.88) * (line ? 1 : 0.86);
  return (
    <svg aria-hidden width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="pointer-events-none absolute inset-0">
      <g transform={`matrix(1 ${FALLS} 0 1 ${x} ${top})`}>
        <rect width={wide} height={tall} fill="#FFF3C9" stroke="#A8925A" strokeWidth="0.7" strokeLinejoin="round" />
        <text x={wide / 2} y={tall / 2 + type * (line ? 0.35 : /\p{Script=Arabic}/u.test(children) ? 0.2 : 0.38)} textAnchor="middle" fontSize={type} fontWeight="700" fill="#121821" style={{ fontFamily: "var(--font-sans)" }}>{children}</text>
      </g>
    </svg>
  );
}
