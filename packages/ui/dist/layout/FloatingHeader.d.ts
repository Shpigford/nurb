import { ReactNode } from 'react';
export interface FloatingHeaderProps {
    /** The lockup end. */
    start?: ReactNode;
    /** The identity and status cells between the lockup and the tabs. */
    cells?: ReactNode;
    /** Tabs, icons and the avatar, pushed right. */
    end?: ReactNode;
    children?: ReactNode;
    /** The desktop drags its window by everything in the header that is not a control. */
    dragRegion?: boolean;
}
export default function FloatingHeader({ start, cells, end, children, dragRegion }: FloatingHeaderProps): import("react").JSX.Element;
export declare function HeaderDivider(): import("react").JSX.Element;
export declare function HeaderCell({ children, className }: {
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export declare function HeaderStack({ label, value, className }: {
    label: string;
    value: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export declare function HeaderIcons({ children, className }: {
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
