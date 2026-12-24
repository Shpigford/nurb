import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export declare class PartControls extends OrbitControls {
    private _sphericalDelta;
    private _panOffset;
    private _scale;
    private _pointers;
    private _pan;
    private _rotateLeft;
    private _rotateUp;
    private _dollyOut;
    private _updateZoomParameters;
    private _interceptControlDown;
    private _interceptControlUp;
    private page?;
    zoomToCursor: boolean;
    enableDamping: boolean;
    dampingFactor: number;
    connect(element: HTMLElement): void;
    disconnect(): void;
    pinchAt(x: number, y: number, ratio: number): void;
    push(x: number, y: number, left: number, up: number, ratio: number): void;
    hasPointer(): boolean;
    hasTouchPair(): boolean;
    stopMotion(): void;
}
