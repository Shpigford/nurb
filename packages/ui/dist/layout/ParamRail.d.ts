import { ReactNode, Ref } from 'react';
export interface PinnedParam {
    name: string;
    value: string;
}
export interface ParamRailProps {
    /** How many sizes the part has, said while they are folded away. */
    count: number;
    /** How many of them are changed and not saved. */
    unsaved?: number;
    /** Sits in the title, for a part with saved variants. */
    variantPicker?: ReactNode;
    /** What the spec fixed. These carry a lock and never get a slider. */
    pinned?: PinnedParam[];
    /** Where the consumer drops <ParamsPanel/>. */
    params: ReactNode;
    /** Rows about the part itself: its sharp edges, its hardware. */
    notes?: ReactNode;
    /** What is wrong with the part, for the print card to say while the sizes are folded. */
    problem?: {
        text: string;
        onShow: () => void;
    } | null;
    /** The print card's rows, over its button. */
    print?: ReactNode;
    actions: ReactNode;
    /** The print card, for the stage to keep clear of. */
    printRef?: Ref<HTMLElement>;
    folded?: boolean;
    onFold?: (folded: boolean) => void;
}
export default function ParamRail({ count, unsaved, variantPicker, pinned, params, notes, problem, print, actions, printRef, folded, onFold, }: ParamRailProps): import("react").JSX.Element;
