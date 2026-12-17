import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export declare class PartControls extends OrbitControls {
    private _quat;
    private _quatInverse;
    private _sphericalDelta;
    private _panOffset;
    private _scale;
    private _pointers;
    private _updateZoomParameters;
    zoomToCursor: boolean;
    free: boolean;
    pinchAt(x: number, y: number, ratio: number): void;
    hasTouchPair(): boolean;
    stopMotion(): void;
    setFree(free: boolean): void;
    update(deltaTime?: number | null): boolean;
}
