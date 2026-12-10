import { Variant } from '../types';
export interface VariantPickerProps {
    variants: Variant[];
    /** The variant the sliders are standing on, or null. */
    current: Variant | null;
    /** The sliders are off the part's defaults. */
    dirty: boolean;
    onPick: (variant: Variant | null) => void;
    onDelete: (name: string) => void;
}
export default function VariantPicker({ variants, current, dirty, onPick, onDelete }: VariantPickerProps): import("react").JSX.Element | null;
export interface VariantNamerProps {
    variants: Variant[];
    /** Rejects with the sentence to show when the name is refused. */
    onSave: (name: string) => Promise<void>;
    onDone: () => void;
}
export declare function VariantNamer({ variants, onSave, onDone }: VariantNamerProps): import("react").JSX.Element;
