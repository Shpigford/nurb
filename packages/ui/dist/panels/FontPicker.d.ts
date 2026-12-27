import { FontChoice } from '../types';
export declare function fontFamily(name: string): string;
export default function FontPicker({ id, options, fonts, value, sample, onValue, onOpen, }: {
    id: string;
    options: string[];
    fonts: FontChoice[];
    value: string;
    /** The words drawn in each font: the part's own text, or the font's name when there is none. */
    sample: string;
    onValue: (value: string) => void;
    onOpen?: (open: boolean) => void;
}): import("react").JSX.Element;
