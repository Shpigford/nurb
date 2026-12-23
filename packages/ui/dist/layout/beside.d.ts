import { RefObject } from 'react';
export interface Beside {
    /** Which edge of the anchor the panel lines its own edge up with. */
    align?: "left" | "right";
    /** Open upward, for an anchor near the bottom of the window. */
    above?: boolean;
    /** Clear space between the anchor and the panel. */
    gap?: number;
}
/** Room every panel keeps from the window's edge. */
export declare const EDGE = 8;
/**
 * Where a panel goes beside its anchor, whole and inside the window. It takes the place it
 * asked for when it fits there, slides along the anchor no further than the window's edge, and
 * opens the other way only when that side has more room. What still does not fit is `maxHeight`.
 */
export declare function beside(anchor: {
    left: number;
    right: number;
    top: number;
    bottom: number;
}, panel: {
    width: number;
    height: number;
}, view: {
    width: number;
    height: number;
}, { align, above, gap }?: Beside): {
    left?: number;
    right?: number;
    top?: number;
    bottom?: number;
    maxWidth: number;
    maxHeight: number;
};
/**
 * Keep an open panel beside its anchor. Every menu and popover is placed here. The panel is
 * drawn on the body with the class `fixed`, and scrolls inside when the window is short.
 * `again` places it once more when it changes, for a panel that changes size while it is open.
 */
export declare function useBeside(panel: RefObject<HTMLElement | null>, anchor: RefObject<HTMLElement | null>, open: boolean, { align, above, gap }?: Beside, again?: unknown): void;
