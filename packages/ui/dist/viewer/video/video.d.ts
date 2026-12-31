import { Room } from '../steps/stage';
import { Told } from '../steps/way';
export type VideoShape = "wide" | "upright" | "square";
/** 1080 pixels on the short side, or 720 for a slow computer and for a project's page. */
export type VideoSize = 1080 | 720;
export interface VideoWish {
    shape: VideoShape;
    title: string;
    /** Ends with "Made with nurb", which is for the ones that somebody sends around. */
    made: boolean;
    size?: VideoSize;
    /** For a project's page: much smaller, and never larger than this many bytes. */
    most?: number;
    /** For a dark page. Without it, as this page is. */
    dark?: boolean;
    signal?: AbortSignal;
    /** From 0 to 1. */
    progress?: (done: number) => void;
}
/** Whether this computer's web view can make a video that every site takes. On Linux that hangs on what is installed. Found out once. */
export declare const canMakeVideo: () => Promise<boolean>;
/** The film of a thing for one shape: how long it is, and a way to draw any moment of it. Light or dark as the page is. */
export declare function videoOf(told: Told, numbers: ArrayBuffer, order: string[], { shape, title, made, size, most, dark, signal, progress }: VideoWish): Promise<{
    canvas: HTMLCanvasElement;
    seconds: number;
    draw: (t: number, ends?: boolean) => void;
    says: string[];
    reach: () => Room;
    dispose: () => void;
}>;
/** Makes the video, an mp4 with H.264, on this computer. */
export declare function makeVideo(told: Told, numbers: ArrayBuffer, order: string[], wish: VideoWish): Promise<Blob>;
