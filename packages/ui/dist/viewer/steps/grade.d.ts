/** How richly the moving steps are drawn. A computer without a graphics chip draws them with less, and what cost it the most goes first. */
export interface Grade {
    /** Four samples for each pixel. A canvas has that or not from the start. */
    smooth: boolean;
    /** Edges one pixel wide, which any computer draws by itself, in place of ones made of triangles. */
    thin: boolean;
    /** Lit in a simple way, without the room mirrored in each face. */
    plain: boolean;
    shadow: boolean;
    /** So many pixels at most, however large the window is. */
    pixels: number;
}
export declare const GRADES: Grade[];
/** ms until one picture is really drawn. Up to the first a film runs well, and up to the second it still reads as moving. That is longer than
 * from one picture of a film to the next, because the next one is begun before: measured without a graphics chip, 45 ms were 50 pictures a second, 90 ms 20 and 125 ms 14. */
export declare const WELL: number, MOST: number;
/** The first grade that this computer keeps up with, or null when it can't with any just now. That isn't kept, because it can have been busy with something else. `tries` draws a design in a grade and says how long
 * a picture takes, or null when nobody can say because the page was hidden meanwhile: then nothing is concluded from it. */
export declare function gradeFor(design: string, tries: (grade: Grade) => Promise<number | null>): Promise<Grade | null>;
