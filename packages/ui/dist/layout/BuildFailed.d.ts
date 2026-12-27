import { ReactNode } from 'react';
/** One change to a setting: where it stood in the last build that worked, and where it is now. */
export interface ValueChange {
    name: string;
    from: number | boolean | string;
    to: number | boolean | string;
}
export declare function StageNotice({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
