/** How many pixels to a point a picture needs here. It follows the window onto another screen, and a page that is zoomed. */
export declare const useDensity: () => number;
/** A picture that the engine draws, for an `<img>`, in the pixels this screen has. `at` says where it is with so many to a point, and
 * it is as large on the page at each. The one that is there stays until the next one is loaded, so nothing blinks or moves. */
export declare function usePicture(at: (density: number) => string): {
    src: string;
    srcSet: string;
};
