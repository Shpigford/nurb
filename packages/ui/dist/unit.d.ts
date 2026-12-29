/** What the open project's sizes read in: "in" for somebody who writes in inches, and nothing for mm. The engine decides it
 * by their words, so nothing here is a setting, and every number stays in mm underneath. */
export declare const UnitContext: import('react').Context<"in" | undefined>;
export declare const useUnit: () => "in" | undefined;
/** Says a size in that unit: "4-3/4 in" or "120 mm". `places` is how fine it reads in mm. */
export declare function useSizeSaid(): (mm: number, places?: number) => string;
