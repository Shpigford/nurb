import { Ref } from 'react';
import { PerspectiveCamera } from 'three';
type Direction = readonly [number, number, number];
export type CameraView = Direction | "home";
export declare function orientCube(cube: HTMLDivElement, camera: PerspectiveCamera): void;
export declare function ViewCube({ cube, snap }: {
    cube: Ref<HTMLDivElement>;
    snap: (view: CameraView) => void;
}): import("react").JSX.Element;
export {};
