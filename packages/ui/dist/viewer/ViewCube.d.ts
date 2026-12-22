import { Ref } from 'react';
import { PerspectiveCamera } from 'three';
import { NamedView } from './views';
type Direction = readonly [number, number, number];
export type CameraView = Direction | "home";
export declare function orientCube(cube: HTMLDivElement, camera: PerspectiveCamera): void;
export declare function ViewCube({ cube, snap, views, at, onView, onSave, onRemove }: {
    cube: Ref<HTMLDivElement>;
    snap: (view: CameraView) => void;
    /** Views saved with the part, listed over the six sides. */
    views?: NamedView[];
    /** The saved view the camera is at. */
    at?: string | null;
    onView?: (view: NamedView) => void;
    onSave?: (name: string) => Promise<void>;
    onRemove?: (name: string) => Promise<void>;
}): import("react").JSX.Element;
export {};
