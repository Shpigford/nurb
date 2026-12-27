import { ReactNode } from 'react';
/** One change to a setting: where it stood in the last build that worked, and where it is now. */
export interface ValueChange {
    name: string;
    from: number | boolean | string;
    to: number | boolean | string;
}
/** `plain` is for what is no trouble: it has no red dot. */
export declare function StageNotice({ children, plain }: {
    children: ReactNode;
    plain?: boolean;
}): import("react").JSX.Element;
