import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export declare class PartControls extends OrbitControls {
    private _quat;
    private _quatInverse;
    private _sphericalDelta;
    private _panOffset;
    private _scale;
    private _pointers;
    free: boolean;
    hasTouchPair(): boolean;
    stopMotion(): void;
    setFree(free: boolean): void;
    update(deltaTime?: number | null): boolean;
}
