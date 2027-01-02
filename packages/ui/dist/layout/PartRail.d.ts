import { ReactNode, Ref } from 'react';
export interface PartRailProps {
    /** A change being made by hand on the part, over the print card. */
    hand?: ReactNode;
    /** What is wrong with the part, at the top of the print card. */
    problem?: ReactNode;
    /** The print card's rows, over its button. */
    print?: ReactNode;
    actions: ReactNode;
    /** Under the button: what can be done with it once it is finished. */
    after?: ReactNode;
    /** Cards of their own over the print card: what nurb asks or has to say once. */
    beside?: ReactNode;
    /** The cards, for the stage to keep clear of. */
    printRef?: Ref<HTMLElement>;
    handRef?: Ref<HTMLElement>;
    besideRef?: Ref<HTMLDivElement>;
}
export default function PartRail({ hand, problem, print, actions, after, beside, printRef, handRef, besideRef }: PartRailProps): import("react").JSX.Element;
