/** Where the marks go: one for each thing, or for every 2, 5, 10 and so on when there are too many to tell apart. */
export declare function marksOf(total: number): {
    at: number;
    long: boolean;
}[];
/**
 * How far a job is, as a tape measure: `done` of `total` real things. It pulls out as they get done. With `over` it snaps
 * back and calls `onGone`. Nothing may wait for that, so what comes next goes over it.
 */
export default function TapeMeasure({ done, total, label, over, onGone }: {
    done: number;
    total: number;
    label: string;
    over?: boolean;
    onGone?: () => void;
}): import("react").JSX.Element;
