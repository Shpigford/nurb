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
    /** Before the update of a frame that comes this many ms after the last. Three takes the same share of the coast in each
     * frame, so on a screen with 120 of them it would last half as long. */
    settle(ms: number): void;
    hasPointer(): boolean;
    hasTouchPair(): boolean;
    stopMotion(): void;
}
