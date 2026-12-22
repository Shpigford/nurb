/**
 * Who is at work on the part: a frame around the stage and a bar naming them, what they
 * are doing and how to stop them. `finished` says a turn that just ended did what it was
 * asked, and the bar says so for a moment.
 */
export declare function StageWorking({ who, doing, finished, onStop }: {
    who?: string | null;
    doing?: string;
    finished?: boolean;
    onStop?: () => void;
}): import("react").JSX.Element;
