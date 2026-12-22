import { Detent } from '../motion/useSliderDetents';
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
export declare function decimals(value: number): number;
export declare function tidy(value: number, step: number): number;
export declare function adjustable(param: Param): boolean;
export declare const TEXT_MAX = 200;
export declare function dirtyValues(params: Param[], values: Params): Params;
/** The saved variant the sliders are standing on, if any: every adjustable parameter
 * reads what that variant saved, or its default where the variant is silent. Two can
 * hold the same values, so `prefer` (the one last picked or saved) wins a tie. */
export declare function currentVariant(params: Param[], values: Params, variants: Variant[], prefer?: string | null): Variant | null;
export interface Measurement {
    value_mm: number;
}
export declare function detentsFor(param: Param, measurements: Measurement[] | undefined, nozzle?: number, restLabel?: string): Detent[];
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
/** Every number in a part is in mm unless its name says otherwise. */
export declare function unitOf(param: Param): string;
