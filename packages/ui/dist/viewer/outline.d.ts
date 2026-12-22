import { Mesh, PerspectiveCamera, WebGLRenderer } from 'three';
/**
 * The line around the piece that was clicked. The piece is drawn flat into a mask, and the
 * line is every pixel near the mask that is not in it, so it follows the silhouette, holes
 * included, shows through whatever stands in front, and keeps its width at any zoom.
 */
export declare class PieceOutline {
    private mask;
    private flat;
    private pieces;
    private screen;
    private eye;
    private ink;
    constructor();
    /** Over a frame that has just been drawn. */
    draw(renderer: WebGLRenderer, camera: PerspectiveCamera, meshes: Mesh[], color: number): void;
    dispose(): void;
}
