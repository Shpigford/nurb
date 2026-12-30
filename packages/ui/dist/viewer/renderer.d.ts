import { WebGLRenderer } from 'three';
/** A renderer on a canvas nobody else draws to. Throws where there is no WebGL. */
export declare function takeRenderer(smooth?: boolean): WebGLRenderer;
/** Give a renderer back, once everything drawn with it is disposed of. */
export declare function leaveRenderer(renderer: WebGLRenderer): void;
