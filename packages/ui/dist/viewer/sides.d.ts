import { Vector3, Mesh } from 'three';
import { Found } from './measure';
/**
 * The flat side of a piece that a click means, if the piece could stand on it: every flat bit
 * level with the one that was hit, with nothing of the piece past it. A face inside a pocket
 * never touches the bed, so it is not a side. `meshes` are all the meshes of that piece.
 */
export declare function sideAt(meshes: Mesh[], hit: {
    mesh: Mesh;
    point: Vector3;
    normal: Vector3;
}): Found | null;
