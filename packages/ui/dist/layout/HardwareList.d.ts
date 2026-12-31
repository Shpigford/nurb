import { HardwareItem } from '../types';
export declare function onHand(item: HardwareItem, saved: HardwareItem[]): boolean;
/** Is it surely in the person's saved hardware? A kind nobody can save is never called theirs. */
export declare const owned: (item: HardwareItem, saved: HardwareItem[]) => boolean;
export interface HardwareListProps {
    items: HardwareItem[];
    /** The person's saved hardware. Null or empty marks nothing: they have not said what they own. */
    saved?: HardwareItem[] | null;
    /** Opens where the saved hardware is kept. The served page has none. */
    onManage?: () => void;
    /** Part of a longer list: no rules between the rows, and no dot to match a piece on the stage. */
    plain?: boolean;
    /** The names of what is being used right now, which stand out. */
    using?: string[];
    /** The names of what is all in its place by now, in a plain list. */
    done?: string[];
    /** Where the person keeps each, by its name, when that is known. */
    places?: Record<string, string>;
}
/** A row of a plain list, and the same row while its thing is being used. */
export declare const plainRow: (used: boolean) => "mx-2.5 flex items-start gap-2 rounded-[4px] bg-raised px-1.5 py-[3px] font-semibold text-ink" | "flex items-start gap-2 px-4 py-[3px] text-ink-soft";
/** How many of a thing a plain list asks for, and a check in its place once all of them are in. */
export declare function PlainCount({ count, used, done }: {
    count: number;
    used?: boolean;
    done?: boolean;
}): import("react").JSX.Element | null;
export default function HardwareList({ items, saved, onManage, plain, using, done, places }: HardwareListProps): import("react").JSX.Element;
/** Rows from several builds added together, for a project's whole list. */
export declare function totalHardware(lists: (HardwareItem[] | undefined)[]): HardwareItem[];
