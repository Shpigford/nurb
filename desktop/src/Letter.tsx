import clsx from "clsx";
import { CARVED, carved, EDGE, FRONT } from "./carved";

/** The picture of somebody who hasn't chosen one: the first letter of their name, cut out of wood. */
export default function Letter({ name, className }: { name: string; className: string }) {
  return (
    <svg viewBox="0 0 52 52" className={clsx("shrink-0", className)} aria-hidden="true">
      {carved().map(({ x, y, front }, n) => (
        <text key={n} x={x} y={y} textAnchor={CARVED["text-anchor"]} fontSize={CARVED["font-size"]} fontWeight={CARVED["font-weight"]} strokeWidth={CARVED["stroke-width"]} strokeLinejoin={CARVED["stroke-linejoin"]} fill={front ? FRONT : EDGE} stroke={front ? "none" : EDGE}>
          {[...(name.trim() || "?")][0].toUpperCase()}
        </text>
      ))}
    </svg>
  );
}
