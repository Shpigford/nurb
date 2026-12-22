export declare function StageBuilding({ open, expected, label, low }: {
    open: boolean;
    expected?: number | null;
    label?: string;
    low?: boolean;
}): import("react").JSX.Element;
/** The size being dragged, where the stage says it is rebuilding a moment later. `hint` says what happens next, for a size the stage cannot draw. */
export declare function StageSize({ children, hint, low }: {
    children: string;
    hint?: string;
    low?: boolean;
}): import("react").JSX.Element;
