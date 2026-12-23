import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export declare class PartControls extends OrbitControls {
    private _sphericalDelta;
    private _panOffset;
    private _scale;
    private _pointers;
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
    hasTouchPair(): boolean;
    stopMotion(): void;
}
