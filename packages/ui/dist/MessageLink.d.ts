import { ReactNode } from 'react';
/** Takes somebody to a message of this chat by its number, or undefined when the chat has none with it. */
export declare const MessageLinks: import('react').Context<(number: number) => (() => void) | undefined>;
/** Words that name a message, like "message 4". A number this chat doesn't have stays plain text. */
export declare function MessageLink({ number, children }: {
    number: number;
    children?: ReactNode;
}): import("react").JSX.Element;
type Node = {
    type: string;
    value?: string;
    url?: string;
    children?: Node[];
};
export declare const messageOf: (href?: string) => number | undefined;
/** Makes "message 4" in a reply a link to it. */
export declare function remarkMessages(): (node: Node) => void;
export {};
