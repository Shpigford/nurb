export declare function rev(n: number | null | undefined): string;
export declare function stackLabel(model: string | null | undefined, effort?: string | null): string | null;
export declare function clock(seconds: number | null | undefined): string | null;
export declare function elapsedLabel(seconds: number): string;
export declare function relativeTime(iso: string | null | undefined, now?: number): string | null;
export declare function inches(mm: number, exact?: boolean): string;
export declare function formatBbox(bbox?: number[] | null, unit?: "in" | "mm"): string | null;
export declare function initials(nameOrEmail: string | null | undefined): string;
/** A code name as a person reads it: `case_width` is "Case width". */
export declare function words(name: string): string;
