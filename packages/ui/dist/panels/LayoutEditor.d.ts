import { Param } from '../types';
/**
 * A layout parameter drawn as the tray seen from above, back at the top. Drag across
 * cells (or click one, shift-click another) to pick them, then join them into one
 * compartment or split a compartment back into its cells. Each edit goes out as the
 * layout text. The row it opens under says its name and how many compartments there are.
 */
export default function LayoutEditor({ param, value, footprint, sizes, onValue, }: {
    param: Param;
    value: string;
    /** The part's size across and deep in mm, so the plan has the tray's proportions. */
    footprint?: [number, number] | null;
    /** Each compartment's inside size in mm, by name, measured by a build of this exact layout. */
    sizes?: Record<string, [number, number]> | null;
    onValue: (value: string) => void;
}): import("react").JSX.Element;
