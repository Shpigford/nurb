/** Pictures a second, and the only clock in the file. */
export declare const RATE = 30;
/**
 * Everything before the pictures. It follows from what is given here and nothing else: no time, no name of a program or a
 * computer. The site puts it together again and compares (`published.film_head`, docs/people/PROTOCOL.md), so change all three.
 */
export declare function head(w: number, h: number, sps: Uint8Array, pps: Uint8Array, sizes: number[], keys: number[]): Uint8Array;
/** The parameter sets in the encoder's `description` (an avcC). */
export declare function setsOf(description: Uint8Array): [sps: Uint8Array, pps: Uint8Array];
/** Only the picture itself, slices of kind 1 and 5. An encoder can put notes beside it, like its name and its settings. */
export declare function pictureOf(chunk: Uint8Array): {
    data: Uint8Array;
    key: boolean;
};
