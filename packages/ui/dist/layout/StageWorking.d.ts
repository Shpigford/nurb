/** A frame around the window while somebody works in the project on screen, on this part or beside it. It goes beside the stage's own stacks, not inside one: WebKit paints none of it there. */
export declare function WorkingFrame({ on }: {
    on: boolean;
}): import("react").JSX.Element;
/**
 * Who is at work: a bar naming them, what they are doing and how to stop them. `elsewhere` is what they work on when it is not what this
 * stage shows, with the way there. `finished` says a turn that just ended did what it was asked, and the bar says so for a moment.
 */
export declare function StageWorking({ who, elsewhere, doing, finished, stopping: ending, onStop }: {
    who?: string | null;
    elsewhere?: {
        where: string;
        open: string;
        onOpen: () => void;
    } | null;
    doing?: string;
    finished?: boolean;
    /** Somebody already stopped it, here or on another screen, and it has not ended yet. */
    stopping?: boolean;
    onStop?: () => void;
}): import("react").JSX.Element;
