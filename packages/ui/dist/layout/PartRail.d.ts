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
    /** The two cards, for the stage to keep clear of. */
    printRef?: Ref<HTMLElement>;
    handRef?: Ref<HTMLElement>;
}
export default function PartRail({ hand, problem, print, actions, after, printRef, handRef }: PartRailProps): import("react").JSX.Element;
