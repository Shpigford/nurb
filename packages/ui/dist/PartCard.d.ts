import { MenuItem } from './Menu';
export interface PartCardPart {
    id: string;
    name: string;
    bbox?: number[] | null;
    /** What its size is said in: mm unless it says inches. */
    unit?: "in";
    /** A draft is described and not written yet, so there is nothing to build. */
    /** "fix" built, but fails a check, so it is not ready to print. */
    status: "built" | "fix" | "failed" | "building" | "unbuilt" | "draft";
    /** A draft whose agent turn is running right now. */
    designing?: boolean;
    revision?: number | null;
    builtAt?: string | null;
    thumbnailUrl?: string | null;
    /** The folder the part sits in. The footer says that instead of the revision. */
    folder?: string | null;
    /** When the running build started, so a stalled one stops claiming to be alive. */
    buildingSince?: string | null;
    /** How many parts an assembly places; the card stands for all of them. */
    pieces?: number;
    /** Whether others can see it, on nurb.app. The footer says that instead of the revision. */
    mark?: {
        says: string;
        seen: boolean;
    };
    /** In a system: whether they have it. The footer says that alone. */
    printed?: boolean;
    /** Some of it is cut, ordered or bought instead of printed. */
    mixed?: boolean;
}
/** A card's last line. Whether others can see it is said in full: in a narrow card the day gives way, onto a line that isn't shown. */
export declare const markedFoot: (marked: boolean) => "h-[33px] flex-row-reverse flex-wrap content-start overflow-hidden [&>*]:h-8 [&>*]:leading-8" | "py-2";
export declare function SeenMark({ says, seen }: {
    says: string;
    seen: boolean;
}): import("react").JSX.Element;
export default function PartCard({ part, onOpen, menu, renaming, onRename, }: {
    part: PartCardPart;
    onOpen: () => void;
    menu?: MenuItem[];
    /** The title is a field: Enter or leaving it hands back the name, Escape hands back null. */
    renaming?: boolean;
    onRename?: (name: string | null) => void;
}): import("react").JSX.Element;
