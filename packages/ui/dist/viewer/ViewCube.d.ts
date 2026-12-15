import { Ref } from 'react';
import { PerspectiveCamera } from 'three';
type Direction = readonly [number, number, number];
export type CameraView = Direction | "clockwise" | "counterclockwise" | "home";
export declare function orientCube(cube: HTMLDivElement, camera: PerspectiveCamera): void;
export declare function ViewCube({ cube, snap, free }: {
    cube: Ref<HTMLDivElement>;
    snap: (view: CameraView) => void;
    free: boolean;
}): import("react").JSX.Element;
export {};
