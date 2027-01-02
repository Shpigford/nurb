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
    name?: string;
    nozzle?: string;
    bed: [number, number, number];
    slicer?: string;
    slicer_app?: string;
}
export interface AddPrinterDialogProps {
    catalogue: PrinterCatalogueEntry[];
    /** Installed and custom slicers, offered as an optional preferred slicer on custom printers. */
    slicers?: SlicerChoice[];
    busy?: boolean;
    error?: string | null;
    onAdd: (name: string) => void;
    onCreateCustom?: (input: CustomPrinterInput) => void;
    onClose: () => void;
}
export declare const bedLine: (bed: number[] | null | undefined) => string;
/** The printers a search finds: every word has to be in the name or the brand, or be a side or all of the bed. */
export declare function findPrinters(catalogue: PrinterCatalogueEntry[], query: string): PrinterCatalogueEntry[];
export default function AddPrinterDialog({ catalogue, slicers, busy, error, onAdd, onCreateCustom, onClose, }: AddPrinterDialogProps): import('react').ReactPortal;
