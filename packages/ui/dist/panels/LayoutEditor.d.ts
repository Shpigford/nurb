import { ReactNode } from 'react';
import { Param } from '../types';
/**
 * A layout parameter drawn as the tray seen from above, back at the top. Drag across
 * cells (or click one, shift-click another) to pick them, then join them into one
 * compartment or split a compartment back into its cells. Each edit goes out as the
 * layout text, through the same path a slider takes.
 */
export default function LayoutEditor({ param, value, dirty, reset, footprint, sizes, compact, onValue, }: {
    param: Param;
    value: string;
    dirty: boolean;
    /** The reset dot, drawn by the panel beside the name. */
    reset: ReactNode;
    /** The part's size across and deep in mm, so the plan has the tray's proportions. */
    footprint?: [number, number] | null;
    /** Each compartment's inside size in mm, by name, measured by a build of this exact layout. */
    sizes?: Record<string, [number, number]> | null;
    /** In the print card, whose row already says the name and the count. */
    compact?: boolean;
    onValue: (value: string) => void;
}): import("react").JSX.Element;
