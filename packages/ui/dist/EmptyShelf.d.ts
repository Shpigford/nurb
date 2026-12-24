import { ReactNode } from 'react';
import { IconName } from './Icon';
export default function EmptyShelf({ title, caption, firstRun, primary, secondary, children, }: {
    /** For a shelf that is empty for another reason than a bench nobody has started on. */
    title?: string;
    caption?: string;
    /** The library has never held a part. Said once, and never again after the first one. */
    firstRun?: boolean;
    primary?: {
        label: string;
        onClick: () => void;
        icon?: IconName;
    };
    /** The quieter way in, under the primary: importing a folder you already have. */
    secondary?: {
        label: string;
        icon?: IconName;
        onClick: () => void;
        disabled?: boolean;
    };
    /** Ways in that show what can go on it, under the buttons. They stand in for the ghost bracket. */
    children?: ReactNode;
}): import("react").JSX.Element;
