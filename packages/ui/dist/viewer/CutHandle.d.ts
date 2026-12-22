import { Ref } from 'react';
import { Section } from './section';
/**
 * The arrow on the edge of a section cut. Dragging it moves the cut through the part. The
 * slider in the bar does the same from the keyboard, so this one stays out of the tab order.
 */
export default function CutHandle({ ref, section, onSection, spot }: {
    ref: Ref<HTMLButtonElement>;
    section: Section;
    onSection: (section: Section) => void;
    /** Which way a drag goes on screen, and how much of the part each pixel is. */
    spot: () => {
        dir: [number, number];
        perPx: number;
    } | null;
}): import("react").JSX.Element;
