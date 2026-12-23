import { ReactNode, Ref } from 'react';
export interface PinnedParam {
    name: string;
    value: string;
}
export interface ParamRailProps {
    /** The part has nothing to set, so there is no card and no button for one. */
    empty?: boolean;
    /** Something in the folded card still has to be read or answered: changes that are not saved, or what saving them said. */
    pending?: boolean;
    /** The saved variant the part stands on, which the folded button names. */
    variant?: string | null;
    /** The part's saved variants, a choice like any other. */
    variantPicker?: ReactNode;
    /** What the spec fixed. These carry a lock and are never offered as a control. */
    pinned?: PinnedParam[];
    /** Rows about the part itself: its sharp edges, its hardware. */
    notes?: ReactNode;
    /** Draws <ParamsPanel/>, which puts `top` over the choices and `details` under the sizes. Folded, it draws only what is pending. */
    params: (rows: {
        top: ReactNode;
        details: ReactNode;
    }) => ReactNode;
    /** A change being made by hand on the part. It takes the settings' place while its size is chosen. */
    hand?: ReactNode;
    /** The change is made and only says so, above the settings. */
    handDone?: boolean;
    /** What is wrong with the part, for the print card to say while the card that explains it is folded. */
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
export default function ParamRail({ empty, pending, variant, variantPicker, pinned, notes, params, hand, handDone, problem, print, actions, printRef, cardRef, handRef, folded, onFold, }: ParamRailProps): import("react").JSX.Element;
