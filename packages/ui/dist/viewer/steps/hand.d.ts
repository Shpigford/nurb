import { StepStage } from './stage';
/** Turning the thing with the mouse or the fingers, sliding it with the other button and going in close with the wheel. Gives back what ends it. */
export declare function handOn(element: HTMLElement, host: HTMLElement, stage: () => StepStage | null): () => void;
