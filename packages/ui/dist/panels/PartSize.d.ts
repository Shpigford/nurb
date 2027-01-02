import { ReactNode } from 'react';
import { BuildStats, MadeFrom } from '../types';
/** "holster.stl and truck_insert.stl", the names the person attached them under. */
export declare function meshNames(files: MadeFrom[]): string;
/** How big the part is, and in how many pieces it prints. */
export declare function PartSize({ stats, unit, building, now, room, line, onChooseJoint }: {
    stats?: BuildStats | null;
    /** The size line with numbers to type in, in place of the plain one. */
    line?: ReactNode;
    /** What the size is said in: mm unless it says inches. */
    unit?: "in";
    /** A rebuild is on its way, so these are the numbers of the shape still on the stage. */
    building?: boolean;
    /** Its size with the pieces where a motion has put them. */
    now?: [number, number, number];
    /** What it needs around it to move. */
    room?: {
        text: string;
        title: string;
    };
    /** Writes a request in the chat to offer the joint between a split part's pieces as a choice. */
    onChooseJoint?: () => void;
}): import("react").JSX.Element | null;
