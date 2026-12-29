import type { ReactNode } from "react";
import { Button, FloatingHeader, HeaderCell, HeaderDivider, Lockup } from "@nurb/ui";
import WindowControls, { TrafficLights } from "./WindowControls";

/** The top bar of a place that has nothing of its own to put there: what is open, and New part. */
export default function PlaceHeader({ tabs, onHome, onNewPart, quiet = false }: {
  /** What is open, the same cells as on every other screen. */
  tabs: ReactNode;
  onHome: () => void;
  onNewPart: () => void;
  /** Something on the page is the one thing to press. */
  quiet?: boolean;
}) {
  return (
    <FloatingHeader
      dragRegion
      start={
        <>
          <TrafficLights />
          <HeaderCell>
            <Lockup onNavigate={onHome} />
          </HeaderCell>
          <HeaderDivider />
          {tabs}
        </>
      }
      end={
        <div className="flex h-full shrink-0 items-center">
          <div className="px-3">
            <Button variant={quiet ? "outline" : "accent"} size="md" icon="plus" onClick={onNewPart}>New part</Button>
          </div>
          <WindowControls />
        </div>
      }
    />
  );
}
