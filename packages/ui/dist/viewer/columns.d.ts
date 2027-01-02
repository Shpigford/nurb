/** What stands in a column: how large it is, and the spot its line goes to. */
export interface Row {
    at: [number, number];
    wide: number;
    tall: number;
    /** How much of it can be seen. Where there is no room for all, the one with the least goes first. */
    seen: number;
}
export type Side = -1 | 1;
/** Who stands on which side, from the top down. */
export type Order<K> = Record<Side, K[]>;
export interface Room {
    left: number;
    top: number;
    right: number;
    bottom: number;
    /** A panel in the lower right corner, by its top left. */
    card?: [number, number];
}
/** From a name to the line that belongs to it, and between two names. */
export declare const BESIDE = 6;
/** From the thing to where the lines of a column begin. */
export declare const AWAY = 30;
/** Whether two lines cross. Two that only meet, like those to the same spot, don't. */
export declare const crosses: (a: number[], b: number[]) => boolean;
/** The tops of things in a column: each as near as it can to where it wants to be, in their order and without touching. */
export declare function spread(want: number[], tall: number[], top: number, bottom: number): number[];
/**
 * Two columns beside a thing that reaches from `from` to `to`. Whoever had a place keeps it, and two trade theirs only when
 * their lines would cross: with the ends exchanged, both lines together are shorter, so that comes to an end.
 */
export declare function columns<K>(rows: Map<K, Row>, was: Order<K>, room: Room, from: number, to: number): {
    order: Order<K>;
    tops: Map<K, number>;
    ends: Record<Side, number>;
    traded: Set<K>;
};
