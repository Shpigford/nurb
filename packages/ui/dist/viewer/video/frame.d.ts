import { Room } from '../steps/stage';
/** The room of one picture, or one farther back where something would stick out. What comes and goes at once can fall between two measurements. */
export declare function inside(room: Room, into: Room, now: Room): Room;
/** Finds for every moment the room in which all that is there fills the picture and stands in its middle. `reach` says how far it goes when it is given a room. */
export declare function framed(seconds: number, room: Room, reach: (at: number, room: Room) => Room, turn: () => Promise<void>): Promise<(at: number) => Room>;
