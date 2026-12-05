import { HeaderDivider } from "@nurb/ui";
import { trafficLightSpace } from "./platform";

/** The room macOS paints the window's own buttons into. Linux has a title bar instead. */
export default function WindowControlsSpace() {
  if (!trafficLightSpace) return null;
  return (
    <>
      <div className="h-full w-[92px] shrink-0" data-tauri-drag-region />
      <HeaderDivider />
    </>
  );
}
