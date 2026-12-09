export default function EmptyProject({ title, caption, compact, }: {
    title?: string;
    caption?: string;
    /** Only as tall as its words, for a stage that shows more under it. */
    compact?: boolean;
}): import("react").JSX.Element;
