import { Variant } from '../types';
export interface VariantPickerProps {
    variants: Variant[];
    /** The variant the sliders are standing on, or null. */
    current: Variant | null;
    /** The sliders are off the part's defaults. */
    dirty: boolean;
    onPick: (variant: Variant | null) => void;
    /** Rejects with the sentence to show when the name is refused. */
    onSave: (name: string) => Promise<void>;
    onDelete: (name: string) => void;
}
export default function VariantPicker({ variants, current, dirty, onPick, onSave, onDelete }: VariantPickerProps): import("react").JSX.Element;
