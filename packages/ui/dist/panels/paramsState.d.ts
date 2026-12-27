import { Variant, Param, Params } from '../types';
export declare function sliderRange(defaultValue: number, int: boolean): {
    lo: number;
    hi: number;
    step: number;
};
export declare function rangeFor(param: Param, int: boolean): {
    lo: number;
    hi: number;
    step: number;
};
/** A typed size: "2.5", "2,5" or "2.5 mm". NaN for anything else. */
export declare function typedNumber(text: string): number;
/** A size whose number isn't in the unit its design is said in: how to say it, and how to take what is typed. */
export interface Said {
    unit: "in" | "mm";
    text: (value: number) => string;
    read: (text: string) => number;
    /** Is this what the size already reads, with its unit or without? A box can say less than it holds. */
    same: (text: string, value: number) => boolean;
    /** A sixteenth, or a sixty-fourth of something under an inch, in the size's own numbers. */
    step: number;
    snap: (value: number) => number;
}
/** Null for a size that is said as it is written, which is every size of a printed design. */
export declare function saidIn(param: Pick<Param, "kind" | "default" | "unit" | "mm">): Said | null;
/** What was typed for a size, in the size's own numbers: "4 in" and "4-1/2 in" too where that is mm. NaN for anything else, also
 * for a fraction that doesn't say what of. */
export declare function readSize(param: Param, text: string): number;
/** "28-9/16 in", or null for a size that is said as it is written. */
export declare function sizeSaid(param: Pick<Param, "kind" | "default" | "unit" | "mm"> | undefined, value: unknown): string | null;
export declare function decimals(value: number): number;
export declare function tidy(value: number, step: number): number;
export declare function adjustable(param: Param): boolean;
export declare const TEXT_MAX = 200;
export declare function dirtyValues(params: Param[], values: Params): Params;
/** The saved variant the sliders are standing on, if any: every adjustable parameter
 * reads what that variant saved, or its default where the variant is silent. Two can
 * hold the same values, so `prefer` (the one last picked or saved) wins a tie. One that
 * holds the part's own values is only stood on by name, or nobody could get to the part. */
export declare function currentVariant(params: Param[], values: Params, variants: Variant[], prefer?: string | null): Variant | null;
export interface Fold {
    name: string;
    params: Param[];
}
export declare const MORE = "More";
export declare function paramLayout(rows: Param[]): {
    lead: Param[];
    folds: Fold[];
};
/** A whole number that counts something. */
export declare const isCount: (p: Pick<Param, "name" | "kind">) => boolean;
/**
 * What a person picks on a part, apart from how big its details are: counts, options, on and
 * off, words and colors, and whatever the part marks as main. Every other number is a size.
 * Anything the part put in a group of its own stays in that group.
 */
export declare function splitParams(rows: Param[]): {
    choices: Param[];
    rest: Param[];
};
/** "10 sizes", or "12 settings" where some of them are not sizes. */
export declare function restLabel(rest: Pick<Param, "name" | "kind">[]): string;
/** "Brackets" for bracket_count: beside a stepper, the word count says nothing. A word that
 * takes more than an s keeps its count. */
export declare function countName(name: string): string;
/** The choices as rows: grid_x and grid_y, one after the other, share one. */
export declare function choiceRows(choices: Param[]): (Param | [Param, Param])[];
/** Settings the part numbers, such as tag_01 to tag_05, as one row with a small box for each. */
export interface Numbered {
    /** What they share: "Tag". */
    label: string;
    /** Each with its number, written as the part writes it: "01". */
    items: {
        number: string;
        param: Param;
    }[];
}
/**
 * Puts a numbered run in one row, where its first setting stood. Only when it is plain: the
 * same name but for one number at the end, the same kind of setting, and numbers that count
 * up from 0 or 1 with none missing. So `m3` and `m4` stay apart, and so does a lone `tag_01`.
 */
export declare function numberedRows<T extends Param | [Param, Param]>(rows: T[]): (T | Numbered)[];
/** Every number in a part is in mm unless its name says otherwise. */
export declare function unitOf(param: Param): string;
/** A setting's name as a person reads it. The unit is left to the box beside it: shelf_01_mm is "Shelf 01". */
export declare const paramWords: (param: Pick<Param, "name" | "kind">) => string;
