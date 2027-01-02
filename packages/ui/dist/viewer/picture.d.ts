import { PerspectiveCamera, Scene, Group, Object3D, WebGLRenderer } from 'three';
import { Studio } from './light';
export interface PictureWish {
    /** What it stands on. `none` leaves the ground see-through, and the shadow with it. */
    ground: "light" | "dark" | "none";
    /** A picture, or a drawing of real lines and real text. */
    as: "png" | "svg";
}
export type TakePicture = (wish: PictureWish) => Promise<Blob>;
interface Taken {
    renderer: WebGLRenderer;
    scene: Scene;
    camera: PerspectiveCamera;
    part: Group;
    studio: Studio;
    /** What is on the stage and not in a picture. */
    away: (Object3D | null)[];
    /** What a piece is called, or null for a picture without names. */
    called: ((part: string) => string) | null;
}
/**
 * The design as it stands on the stage, drawn anew and much larger, with its names beside it. The same renderer draws it,
 * because a second one would need the whole model again. All of that is over before the browser paints, so nobody sees it.
 */
export declare function takePicture({ renderer, scene, camera, part, studio, away, called }: Taken, { ground, as }: PictureWish): Promise<Blob>;
export {};
