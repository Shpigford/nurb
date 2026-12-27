import { Mesh, MeshBasicMaterial, RingGeometry, Plane } from 'three';
import { HoleControl } from '../types';
export declare function holeRims(hole: HoleControl, plane: Plane, size: number): Mesh<RingGeometry, MeshBasicMaterial, import('three').Object3DEventMap>[];
