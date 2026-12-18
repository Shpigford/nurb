import { Mesh, MeshBasicMaterial, RingGeometry, Vector3, Plane } from 'three';
import { HoleControl } from '../types';
export declare function holeRims(hole: HoleControl, plane: Plane, size: number): Mesh<RingGeometry, MeshBasicMaterial, import('three').Object3DEventMap>[];
export declare function rimAt(holes: HoleControl[], point: Vector3, normal: Vector3, size: number): HoleControl | null;
