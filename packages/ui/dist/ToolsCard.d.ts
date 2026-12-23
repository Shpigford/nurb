import { ToolsAnswer, ToolsAsk } from './types';
export type AskedTools = ToolsAsk & {
    id: string;
};
/** The card that still waits for an answer, if there is one. */
export declare function askedTools(messages: {
    id: string;
    payload?: {
        type: string;
    } | null;
}[]): AskedTools | null;
export default function ToolsCard({ ask, onAnswer, wait, }: {
    ask: AskedTools | null;
    /** Rejects with the sentence to show under the field. */
    onAnswer?: (ask: AskedTools, answer: ToolsAnswer) => Promise<void>;
    /** Why it cannot be answered this moment. What is ticked stays. */
    wait?: string | null;
}): import("react").JSX.Element | null;
