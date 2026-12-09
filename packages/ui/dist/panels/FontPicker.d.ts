import { ShippedFont } from '../types';
export declare function fontFamily(name: string): string;
export default function FontPicker({ id, options, fonts, value, sample, onValue, }: {
    id: string;
    options: string[];
    fonts: ShippedFont[];
    value: string;
    /** The words drawn in each font: the part's own text, or the font's name when there is none. */
    sample: string;
    onValue: (value: string) => void;
}): import("react").JSX.Element;
