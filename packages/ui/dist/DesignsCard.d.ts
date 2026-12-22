import { DesignOption, Message } from './types';
/** The comparisons nobody has to choose from: the agent saved that part itself before the
    person said anything. `messages` is the conversation in order. */
export declare function settledDesigns(messages: Message[]): Set<string>;
export default function DesignsCard({ designs, onChoose }: {
    designs: DesignOption[];
    onChoose?: (design: DesignOption) => void;
}): import("react").JSX.Element;
