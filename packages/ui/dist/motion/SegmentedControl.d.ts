export interface SegmentedOption {
    value: string;
    label: string;
}
export default function SegmentedControl({ options, label, value, onValueChange, fit, tall, className, }: {
    options: SegmentedOption[];
    /** Accessible name. An unlabelled group of radios announces nothing about what it switches. */
    label: string;
    /** Empty while nothing is picked yet. */
    value: string;
    onValueChange: (value: string) => void;
    /** Each segment as wide as its own word, for where room is short. Otherwise they are all as wide as the widest. */
    fit?: boolean;
    /** As high as the buttons beside it in the header. */
    tall?: boolean;
    className?: string;
}): import("react").JSX.Element;
