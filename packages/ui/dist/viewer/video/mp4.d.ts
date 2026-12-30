/** Pictures a second, and the only clock in the file. */
export declare const RATE = 30;
/** How the colors are to be read: BT.709's, with its own curve or sRGB's, and the matrix that the encoder made them with. */
export interface Colors {
    /** 13 is sRGB, which a page shows exactly as its own colors. 1 is what every app and site expects of a video. */
    curve: 1 | 13;
    /** 1 is BT.709, 6 is BT.601. Edge's encoder uses that one, whatever the size. */
    matrix: 1 | 6;
}
/**
 * Everything before the pictures. It follows from what is given here and nothing else: no time, no name of a program or a
 * computer. The site puts it together again and compares (`published.film_head`, docs/people/PROTOCOL.md), so change all three.
 */
export declare function head(w: number, h: number, sps: Uint8Array, pps: Uint8Array, sizes: number[], keys: number[], { curve, matrix }: Colors): Uint8Array;
/** The parameter sets in the encoder's `description` (an avcC). */
export declare function setsOf(description: Uint8Array): [sps: Uint8Array, pps: Uint8Array];
/** The parameters with these colors in them, and the matrix they had. Chrome goes by this place and Safari by the head, so both say the same. */
export declare function colored(sps: Uint8Array, curve: Colors["curve"], otherwise?: Colors["matrix"]): {
    sps: Uint8Array;
    matrix: Colors["matrix"];
};
/** Only the picture itself, slices of kind 1 and 5. An encoder can put notes beside it, like its name and its settings. */
export declare function pictureOf(chunk: Uint8Array): {
    data: Uint8Array;
    key: boolean;
};
