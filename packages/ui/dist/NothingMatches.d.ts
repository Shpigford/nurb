/** A search that finds nothing: what it looked for, and the way to have it made. It waits for a pause in the typing, so it never flickers under a word that is half there. */
export default function NothingMatches({ query, onAsk }: {
    query: string; /** Takes the word to the chat. */
    onAsk: (word: string) => void;
}): import("react").JSX.Element;
