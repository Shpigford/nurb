import { ReactNode } from 'react';
/**
 * The stage while there is nothing to show yet but something is being made: what, right now,
 * and how far along when that is known. `done` of `total` is a count of real things and never
 * a guess, so without one there is no bar.
 */
export declare function StageWaiting({ title, doing, done, total, longer }: {
    title: string;
    doing: string;
    done?: number | null;
    total?: number | null;
    /** Said once the wait is long. */
    longer?: ReactNode;
}): import("react").JSX.Element;
