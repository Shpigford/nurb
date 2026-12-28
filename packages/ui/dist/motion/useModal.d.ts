/** The time a modal takes to go. How it comes is `modal` in tokens.css, and nurb's modal with a window of its own goes in the same time (`FADE` in private_window.rs). */
export declare const LEAVES = 140;
/**
 * Every modal in nurb opens and fades with this. Mount it to open it and unmount it to close it: give the ref to a `<dialog className="modal">`,
 * or to an overlay with `modal-over`. What somebody closes is out of React at once, and only its look stays for a moment.
 */
export declare function useModal<T extends HTMLElement = HTMLDialogElement>(): import('react').RefObject<T | null>;
