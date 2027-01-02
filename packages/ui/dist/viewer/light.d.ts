import { Box3, Scene, WebGLRenderer } from 'three';
/** The room a part is seen in: soft light from all around, one lamp overhead, and the shadow it leaves on the bed. */
export declare class Studio {
    private scene;
    private dark;
    private lamp;
    private ground;
    private room;
    /** Takes the place of the room for what is lit in a simple way. */
    private even;
    constructor(scene: Scene, dark?: () => boolean);
    /** For a computer that is slow at drawing. */
    simple(renderer: WebGLRenderer, { plain, shadow }: {
        plain: boolean;
        shadow: boolean;
    }): void;
    /** Light the room, on a new renderer or on one whose context came back empty. */
    furnish(renderer: WebGLRenderer, mirrored?: boolean): void;
    /** Point the lamp at what stands on the bed, and have its shadow drawn again. */
    cast(renderer: WebGLRenderer, box: Box3, floor?: boolean): void;
    /** The bed is almost black in the dark theme, so a shadow has to be stronger there to be seen at all. */
    tint(): void;
    /** The floor and its shadow as a large picture needs them, on that ground. What comes back puts them as they were. */
    forPicture(ground: "light" | "dark" | "none"): () => void;
    dispose(): void;
}
