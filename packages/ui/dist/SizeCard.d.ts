import { SizeAnswer, SizeAsk } from './types';
export type AskedSize = SizeAsk & {
    id: string;
};
/** The sizes a card is still of use for: open, or answered and waiting for the others. */
export declare function askedSizes(messages: {
    id: string;
    payload?: {
        type: string;
    } | null;
}[]): AskedSize[];
export default function SizeCard({ asks, onAnswer, onPhoto, wait, }: {
    asks: AskedSize[];
    /** Rejects with the sentence to show under the field. */
    onAnswer?: (ask: AskedSize, answer: SizeAnswer) => Promise<void>;
    onPhoto?: (ask: AskedSize) => void;
    /** Why it cannot be answered this moment. What is typed stays. */
    wait?: string | null;
}): import("react").JSX.Element | null;
