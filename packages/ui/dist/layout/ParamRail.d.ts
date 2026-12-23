import { ReactNode, Ref } from 'react';
export interface PinnedParam {
    name: string;
    value: string;
}
export interface ParamRailProps {
    /** What the closed button calls what is behind it, such as "6 sizes". Left out where there is nothing to open. */
    label?: string;
    /** The part has settings to pick, so its card stays while the sizes in it are closed. */
    choices?: boolean;
    /** How many of them are changed and not saved. */
    unsaved?: number;
    /** The part's saved variants, a choice like any other. */
    variantPicker?: ReactNode;
    /** What the spec fixed. These carry a lock and are never offered as a control. */
    pinned?: PinnedParam[];
    /** Rows about the part itself: its sharp edges, its hardware. */
    notes?: ReactNode;
    /** Draws <ParamsPanel/>, which puts `top` over the choices and `details` under the sizes. */
    params: (rows: {
        top: ReactNode;
        details: ReactNode;
    }) => ReactNode;
    /** A change being made by hand on the part. It takes the settings' place while its size is chosen. */
    hand?: ReactNode;
    /** The change is made and only says so, above the settings. */
    handDone?: boolean;
    /** What is wrong with the part, for the print card to say while the sizes that explain it are closed. */
    problem?: {
        text: string;
        onShow: () => void;
    } | null;
    /** The print card's rows, over its button. */
    print?: ReactNode;
    actions: ReactNode;
    /** The print card, for the stage to keep clear of. */
    printRef?: Ref<HTMLElement>;
    cardRef?: Ref<HTMLElement>;
    handRef?: Ref<HTMLElement>;
    folded?: boolean;
    onFold?: (folded: boolean) => void;
}
export default function ParamRail({ label, choices, unsaved, variantPicker, pinned, notes, params, hand, handDone, problem, print, actions, printRef, cardRef, handRef, folded, onFold, }: ParamRailProps): import("react").JSX.Element;
