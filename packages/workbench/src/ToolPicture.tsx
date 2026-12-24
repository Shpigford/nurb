import clsx from "clsx";
import { useIsDark } from "@nurb/ui";

const FILES = import.meta.glob<string>("./tool-pictures/*.png", { eager: true, query: "?url", import: "default" });

const HEIGHT = { 28: 28, 40: 40, 56: 42, 96: 72 } as const;

/** A tool or a material, drawn for exactly this size: the lines are too thin or too thick at any other.
 *  12 tools and a cutting service at 40 and 28, that service and the ten tools in the setup at 96 and 56 too, and six materials at 40 and 28. */
export default function ToolPicture({ tool, size, className }: { tool: string; size: keyof typeof HEIGHT; className?: string }) {
  const theme = useIsDark() ? ".dark" : "";
  const file = (scale: string) => FILES[`./tool-pictures/${tool}-${size}${scale}${theme}.png`];
  return (
    <img
      src={file("")}
      srcSet={`${file("")} 1x, ${file("@2x")} 2x`}
      width={size}
      height={HEIGHT[size]}
      alt=""
      draggable={false}
      className={clsx("shrink-0", className)}
    />
  );
}
