import { FontChoice } from '../types';
export declare function fontFamily(name: string): string;
export default function FontPicker({ id, options, fonts, value, sample, onValue, compact, onOpen, }: {
    id: string;
    options: string[];
    fonts: FontChoice[];
    value: string;
    /** The words drawn in each font: the part's own text, or the font's name when there is none. */
    sample: string;
    onValue: (value: string) => void;
    /** In the print card: a field in the second column of its row, and the list under the whole row, a few fonts first. */
    compact?: boolean;
    onOpen?: (open: boolean) => void;
}): import("react").JSX.Element;
