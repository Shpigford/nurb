import { CommonTool, Units } from './ToolPicker';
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
export default function ToolsCard({ ask, common, units, onAnswer, wait, }: {
    ask: AskedTools | null;
    /** The engine's list, with the models to pick from. Without it the names alone can be ticked. */
    common?: CommonTool[];
    units?: Units | null;
    /** Rejects with the sentence to show under the field. */
    onAnswer?: (ask: AskedTools, answer: ToolsAnswer) => Promise<void>;
    /** Why it cannot be answered this moment. What is ticked stays. */
    wait?: string | null;
}): import("react").JSX.Element | null;
