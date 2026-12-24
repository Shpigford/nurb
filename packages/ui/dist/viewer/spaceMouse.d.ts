import { PartControls } from './PartControls';
/** Where a 3D mouse's cap stands, as desktop/src-tauri/src/spacemouse.rs tells it: right, toward the person
 * and down, then the turn about each of those by the right hand, all -1 to 1. Bit 0 of the buttons is the left one. */
export interface Cap {
    axes: number[];
    buttons: number;
}
/** What the cap did to the view since the last of these, where the maker's own software works that out: the part
 * right and down as shares of the view's height, closer as a power of e, and its turns in radians. */
export interface Step {
    right: number;
    sink: number;
    closer: number;
    tip: number;
    twist: number;
}
interface Stage {
    root: HTMLElement;
    /** Draw a frame, which asks for the next push. */
    wake: () => void;
    /** All of the part, from the same side or the one it opened on. */
    whole: (sameSide: boolean) => void;
}
/** What the cap says now. `speed` is 1 as made, and below zero moves the camera rather than the part. */
export declare function steer({ axes, buttons }: Cap, speed?: number): void;
/** The maker's software moved its view by this much. */
export declare function step(by: Step, speed?: number): void;
/** Lets the cap move this stage's camera, by the controls a hand on the mouse uses. */
export declare function capMoves(root: HTMLElement, controls: PartControls, does: Omit<Stage, "root">): {
    /** Moves the camera by what the cap did since the last frame. Answers whether it is still held. */
    push(): boolean;
    holds: () => boolean;
    leave(): void;
};
export {};
