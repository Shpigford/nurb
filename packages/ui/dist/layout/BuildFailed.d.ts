import { ReactNode } from 'react';
import { Finding } from '../types';
type Value = number | boolean | string;
/** One slider move: where it stood in the last build that worked, and where it is now. */
export interface ValueChange {
    name: string;
    from: Value;
    to: Value;
}
export declare function BuildFailedBanner({ open, revision, shownRevision, error, changes, onUndo, onAsk, }: {
    /** False sends the banner back up the way it came. */
    open?: boolean;
    revision: number;
    shownRevision?: number | null;
    /** Why, in a sentence about the part. */
    error?: string | null;
    /** The slider moves that broke it. With any, the values are at fault and not the revision. */
    changes?: ValueChange[];
    /** Puts those sliders back where they built. */
    onUndo?: () => void;
    /** Drafts a request for a fix in the chat. */
    onAsk?: () => void;
}): import("react").JSX.Element;
export declare function ProblemsBanner({ problems, unprinted, highlight, onHighlight, onAsk, }: {
    problems: Finding[];
    /** Nothing in the project is printed, so there is no print to fix it before. */
    unprinted?: boolean;
    highlight?: number | null;
    onHighlight?: (index: number | null) => void;
    /** Drafts a request for a fix in the chat. */
    onAsk?: () => void;
}): import("react").JSX.Element;
export declare function StageNotice({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
export {};
