import { Box3, Scene, WebGLRenderer } from 'three';
/** The room a part is seen in: soft light from all around, one lamp overhead, and the shadow it leaves on the bed. */
export declare class Studio {
    private scene;
    private lamp;
    private ground;
    private room;
    constructor(scene: Scene);
    /** Light the room, on a new renderer or on one whose context came back empty. */
    furnish(renderer: WebGLRenderer): void;
    /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
    cast(renderer: WebGLRenderer, box: Box3): void;
    /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
    tint(): void;
    dispose(): void;
}
