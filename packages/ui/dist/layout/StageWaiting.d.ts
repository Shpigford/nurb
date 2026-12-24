import { ReactNode } from 'react';
type Waits = {
    title: string;
    doing: string;
    done?: number | null;
    total?: number | null;
    /** Said once the wait is long. */
    longer?: ReactNode;
};
/**
 * The stage while there is nothing to show yet but something is being made: what, right now,
 * and how far along when that is known. `done` of `total` is a count of real things and never
 * a guess, so without one there is no tape measure.
 *
 * It owns its presence, like StageBuilding: flip `open` and what comes next can be there at once.
 * The tape snaps back under it.
 */
export declare function StageWaiting({ open, ...waits }: Waits & {
    open?: boolean;
}): import("react").JSX.Element;
export {};
