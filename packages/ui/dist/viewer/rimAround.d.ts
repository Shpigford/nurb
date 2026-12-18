import { Camera, Mesh, Plane } from 'three';
/** Every triangle of the meshes as the six numbers of its corners on screen, in px. */
export declare function flatten(meshes: Mesh[], camera: Camera, box: {
    left: number;
    top: number;
    width: number;
    height: number;
}, cut: Plane | null): number[];
/**
 * A click through a hole meets nothing, though the person means the hole. With the part on
 * every side of the click, the nearest edge around it is what they pointed at. Gives the way
 * to that edge and how far it is, in px.
 */
export declare function rimAround(triangles: number[], x: number, y: number): {
    off: number;
    way: [number, number];
} | undefined;
