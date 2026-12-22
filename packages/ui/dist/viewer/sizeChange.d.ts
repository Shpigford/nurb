import { Group, Box3 } from 'three';
import { FaceControl, HoleControl } from '../types';
/** Where a size on its way to a new number puts the part, before anything is rebuilt. Only what is known to move. */
export interface SizeChange {
    /** The part's own box, in mm along each axis that changes. */
    outline?: {
        x?: number;
        y?: number;
        z?: number;
    };
    /** Flat sides, and how far each one's parameter has moved. */
    sides?: {
        face: FaceControl;
        by: number;
    }[];
    /** Holes at the diameter they are going to. */
    holes?: {
        hole: HoleControl;
        diameter: number;
    }[];
}
/** The box the part is on its way to. A rebuilt part is centered on the bed again and stands on it, so a side never has to be guessed. */
export declare function changedBox(box: Box3, outline: SizeChange["outline"]): Box3;
/** The change as see-through shapes over the part, in its own coordinates and the sketch's blue: what is planned, not what is made. */
export declare function changeGroup(change: SizeChange, part: Group, box: Box3 | null): Group;
