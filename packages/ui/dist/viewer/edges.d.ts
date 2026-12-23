import { BufferGeometry } from 'three';
/**
 * Three's EdgesGeometry, the same lines in the same order, without a string for every corner
 * and every edge. On an assembly of 700,000 triangles those strings held the page still for
 * over a second each time it opened. Pairs of end points, x, y, z each.
 */
export declare function edgesOf(geometry: BufferGeometry, degrees: number): Float32Array;
