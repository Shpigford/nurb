/** A shipped profile, as the catalogue lists it. */
export interface PrinterCatalogueEntry {
    name: string;
    label: string;
    brand: string;
    bed: number[];
}
/** A slicer option the user can pair with a printer. */
export interface SlicerChoice {
    name: string;
    label: string;
}
/** Fields submitted when creating a custom printer or editing an existing one. */
export interface CustomPrinterInput {
    label?: string;
    bed: [number, number, number];
    slicer?: string;
    slicer_app?: string;
}
export interface AddPrinterDialogProps {
    catalogue: PrinterCatalogueEntry[];
    /** Names already on the bench: they show, dimmed, so the list stays the same shape. */
    owned: string[];
    /** Installed and custom slicers, offered as an optional preferred slicer on custom printers. */
    slicers?: SlicerChoice[];
    busy?: boolean;
    error?: string | null;
    onAdd: (name: string) => void;
    onCreateCustom?: (input: CustomPrinterInput) => void;
    onClose: () => void;
}
export declare const bedLine: (bed: number[] | null | undefined) => string;
export default function AddPrinterDialog({ catalogue, owned, slicers, busy, error, onAdd, onCreateCustom, onClose, }: AddPrinterDialogProps): import("react").JSX.Element;
