import { Mesh, Intersection, Raycaster } from 'three';
/**
 * Three's own ray test, given only the triangles whose box the ray goes through, so it finds
 * exactly what it would have. Asking all 700,000 triangles of an assembly on every pointer
 * move took longer than a frame.
 */
export declare function raycastInChunks(this: Mesh, raycaster: Raycaster, found: Intersection[]): void;
