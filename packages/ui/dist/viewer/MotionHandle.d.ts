import { Ref } from 'react';
import { MotionTrack } from './assemblyMotion';
/** Where one motion's handle and its number stand on screen. */
export interface HandleEls {
    handle: HTMLButtonElement | null;
    tag: HTMLDivElement | null;
}
/**
 * The handle beside what moves: curved arrows on a hinge, straight ones on a slide. It is drawn small, and answers the pointer all round. Dragging it takes
 * the piece along its own path, to the positions that were checked, and the number beside it says
 * where. The slider in the Move bar does the same from the keyboard, so this one stays out of the tab order.
 */
export default function MotionHandle({ ref, track, frame, path, onSeek }: {
    ref: Ref<HandleEls>;
    track: MotionTrack;
    frame: number;
    /** Where a hand on it would be at each position, on screen now. */
    path: () => {
        x: number;
        y: number;
    }[];
    onSeek: (frame: number) => void;
}): import("react").JSX.Element;
