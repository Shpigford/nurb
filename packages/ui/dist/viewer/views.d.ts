import { Vector3, Object3D, PerspectiveCamera } from 'three';
type Triple = [number, number, number];
/** A camera view kept with a part, in the part's own mm so it means the same in any window. */
export interface NamedView {
    name: string;
    /** The spot in the middle of the picture. */
    at: Triple;
    /** The way from that spot to the camera. */
    from: Triple;
    /** How many mm the picture spans, across its shorter side. */
    across: number;
}
/** What the camera shows of `part` right now, under a name. */
export declare function viewOf(name: string, part: Object3D, camera: PerspectiveCamera, target: Vector3): NamedView;
/** Where the camera stands for a view, and what it looks at. */
export declare function cameraOf(view: Omit<NamedView, "name"> & {
    name?: string;
}, part: Object3D, camera: PerspectiveCamera): {
    position: Vector3;
    target: Vector3;
};
export {};
