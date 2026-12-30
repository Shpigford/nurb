import { Room } from '../steps/stage';
/** Finds for every moment the room in which all that is there fills the picture and stands in its middle. `reach` says how far it goes when it is given a room. */
export declare function framed(seconds: number, room: Room, reach: (at: number, room: Room) => Room, turn: () => Promise<void>): Promise<(at: number) => Room>;
