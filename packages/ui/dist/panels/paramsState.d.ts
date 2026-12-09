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
