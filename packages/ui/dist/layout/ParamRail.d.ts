import { ReactNode } from 'react';
export interface PinnedParam {
    name: string;
    value: string;
}
export interface RailReadouts {
    grams?: number | null;
    seconds?: number | null;
    heightMm?: number | null;
    /** Seconds for one copy on a plate of them. Takes the height's place. */
    eachSeconds?: number | null;
    /** The slicer is working the numbers out, so the blanks are not the answer. */
    pending?: boolean;
}
export interface ParamRailProps {
    count: number;
    /** Takes the count's place in the title, for a part with saved variants. */
    variantPicker?: ReactNode;
    /** What the spec fixed. These carry a lock and never get a slider. */
    pinned?: PinnedParam[];
    /** Where the consumer drops <ParamsPanel/>. */
    params: ReactNode;
    /** How many to print, at the top of the footer, above what they cost. */
    copies?: ReactNode;
    readouts?: RailReadouts;
    warnCount?: number;
    failCount?: number;
    disclosures?: ReactNode;
    actions: ReactNode;
}
export default function ParamRail({ count, variantPicker, pinned, params, copies, readouts, warnCount, failCount, disclosures, actions, }: ParamRailProps): import("react").JSX.Element;
