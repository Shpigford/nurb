/** Is the pointer on words that are selected? Then the web view's own menu has Copy, and one of ours stays away. */
export declare function onSelection(target: EventTarget | null): boolean;
/**
 * Call once at startup. A selection begins only on words (what can be selected is in tokens.css), so a drag that
 * starts on the ground never turns half the window blue, and neither does Select All.
 */
export declare function startSelecting(): void;
